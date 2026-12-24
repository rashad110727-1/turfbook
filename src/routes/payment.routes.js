import express from "express";
import crypto from "crypto";
import { Booking } from "../models/Booking.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

const getBaseUrl = () =>
  process.env.SSL_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

// Helper: verify transaction with SSLCommerz server (never trust redirect alone)
const validateWithSSLCommerz = async (valId) => {
  const url =
    `${getBaseUrl()}/validator/api/validationserverAPI.php` +
    `?val_id=${encodeURIComponent(valId)}` +
    `&store_id=${encodeURIComponent(process.env.SSL_STORE_ID)}` +
    `&store_passwd=${encodeURIComponent(process.env.SSL_STORE_PASSWD)}` +
    `&v=1&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to contact SSLCommerz validation API");
  }
  return response.json();
};

// Step 1: Initialize payment session
router.post("/init", verifyToken, async (req, res) => {
  const { bookingId } = req.body;
  const booking = await Booking.findById(bookingId).populate("turf", "name city sportType");

  if (!booking) return res.status(404).json({ message: "Booking not found." });
  if (booking.player.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return res.status(403).json({ message: "You can only pay for your own booking." });
  }
  if (booking.paymentStatus === "Paid") {
    return res.status(400).json({ message: "This booking is already paid." });
  }

  const tranId = `TB-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  booking.tranId = tranId;
  await booking.save();

  const serverUrl = process.env.SERVER_URL;
  const formBody = new URLSearchParams({
    store_id: process.env.SSL_STORE_ID,
    store_passwd: process.env.SSL_STORE_PASSWD,
    total_amount: String(booking.amount),
    currency: "BDT",
    tran_id: tranId,
    success_url: `${serverUrl}/api/payments/ssl-success`,
    fail_url: `${serverUrl}/api/payments/ssl-fail`,
    cancel_url: `${serverUrl}/api/payments/ssl-cancel`,
    ipn_url: `${serverUrl}/api/payments/ssl-ipn`,
    shipping_method: "NO",
    num_of_item: "1",
    product_name: `${booking.turf.name} (${booking.date} ${booking.slot})`,
    product_category: booking.turf.sportType || "Sports",
    product_profile: "non-physical-goods",
    cus_name: req.user.name,
    cus_email: req.user.email,
    cus_add1: booking.turf.city || "Dhaka",
    cus_city: booking.turf.city || "Dhaka",
    cus_postcode: "1207",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
  });

  const sslRes = await fetch(`${getBaseUrl()}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formBody.toString(),
  });

  const data = await sslRes.json();
  if (!data?.GatewayPageURL) {
    return res.status(502).json({
      message: data?.failedreason || "Could not create SSLCommerz payment session.",
    });
  }

  res.json({ url: data.GatewayPageURL, tranId });
});

const finalizePayment = async ({ tran_id, val_id }) => {
  const booking = await Booking.findOne({ tranId: tran_id });
  if (!booking) return { ok: false, reason: "booking_not_found" };
  if (booking.paymentStatus === "Paid") return { ok: true, booking };

  const validation = await validateWithSSLCommerz(val_id);
  const validStatus = validation?.status === "VALID" || validation?.status === "VALIDATED";
  const amountMatches = Number(validation?.amount) === Number(booking.amount);

  if (!validStatus || !amountMatches || validation?.tran_id !== tran_id) {
    booking.paymentStatus = "Failed";
    await booking.save();
    return { ok: false, reason: "validation_failed" };
  }

  booking.paymentStatus = "Paid";
  booking.status = "Paid";
  booking.valId = val_id;
  booking.bankTranId = validation.bank_tran_id || "";
  booking.paymentMethod = validation.card_type || validation.card_issuer || "SSLCommerz";
  booking.paidAt = new Date();
  await booking.save();

  return { ok: true, booking };
};

// Step 2: SSLCommerz redirects user browser here with POST body
router.post("/ssl-success", async (req, res) => {
  const clientUrl = process.env.CLIENT_URL;
  const { tran_id, val_id } = req.body || {};

  if (!tran_id || !val_id) {
    return res.redirect(303, `${clientUrl}/payment/fail?reason=missing_params`);
  }

  try {
    const result = await finalizePayment({ tran_id, val_id });
    if (!result.ok) {
      return res.redirect(303, `${clientUrl}/payment/fail?tran_id=${encodeURIComponent(tran_id)}`);
    }
    return res.redirect(303, `${clientUrl}/payment/success?tran_id=${encodeURIComponent(tran_id)}`);
  } catch (err) {
    console.error("SSL success error:", err);
    return res.redirect(303, `${clientUrl}/payment/fail?tran_id=${encodeURIComponent(tran_id)}`);
  }
});

router.post("/ssl-fail", async (req, res) => {
  const { tran_id } = req.body || {};
  if (tran_id) {
    await Booking.findOneAndUpdate(
      { tranId: tran_id, paymentStatus: { $ne: "Paid" } },
      { paymentStatus: "Failed" }
    );
  }
  return res.redirect(303, `${process.env.CLIENT_URL}/payment/fail?tran_id=${encodeURIComponent(tran_id || "")}`);
});

router.post("/ssl-cancel", async (req, res) => {
  const { tran_id } = req.body || {};
  if (tran_id) {
    await Booking.findOneAndUpdate(
      { tranId: tran_id, paymentStatus: { $ne: "Paid" } },
      { paymentStatus: "Cancelled" }
    );
  }
  return res.redirect(303, `${process.env.CLIENT_URL}/payment/cancel?tran_id=${encodeURIComponent(tran_id || "")}`);
});

router.post("/ssl-ipn", async (req, res) => {
  const { tran_id, val_id } = req.body || {};
  if (!tran_id || !val_id) return res.status(400).json({ message: "Missing tran_id or val_id" });
  const result = await finalizePayment({ tran_id, val_id });
  return res.status(result.ok ? 200 : 400).json({ ok: result.ok });
});

export default router;
