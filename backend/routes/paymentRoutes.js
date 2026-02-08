/**
 * Routes de Paiement - Flutterwave
 */

const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const { verifierAuth } = require("../middleware/auth");

// Routes publiques
router.get("/plans", paymentController.getSubscriptionPlans);

// Routes protégées (authentification requise)
router.post(
  "/mobile-money",
  verifierAuth,
  paymentController.initiateMobileMoneyPayment,
);
router.post("/card", verifierAuth, paymentController.initiateCardPayment);
router.post("/free-trial", verifierAuth, paymentController.activateFreeTrial);

// Vérification et statut
router.get("/verify/:paymentId", verifierAuth, paymentController.verifyPayment);
router.get(
  "/subscription",
  verifierAuth,
  paymentController.getActiveSubscription,
);
router.get("/history", verifierAuth, paymentController.getPaymentHistory);

// Gestion des abonnements
router.post(
  "/subscription/:subscriptionId/cancel",
  verifierAuth,
  paymentController.cancelSubscription,
);

// Webhook Flutterwave (sans authentification)
router.post("/flutterwave/callback", paymentController.flutterwaveCallback);

module.exports = router;
