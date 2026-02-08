/**
 * Contrôleur de Paiement - Flutterwave
 * Gère les paiements Mobile Money et Cartes pour le Bénin
 */

const db = require("../config/db");
const { getFlutterwaveConfig } = require("../config/flutterwave");
const crypto = require("crypto");

// ============================================================
// FONCTIONS UTILITAIRES FLUTTERWAVE
// ============================================================

function getFlutterwaveHeaders() {
  const config = getFlutterwaveConfig();
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + config.secretKey,
  };
}

function generateTransactionId() {
  return (
    "TXN_" +
    Date.now() +
    "_" +
    crypto.randomBytes(4).toString("hex").toUpperCase()
  );
}

function getFlutterwaveProvider(phoneNumber) {
  if (
    ["67", "68", "69", "97", "98", "99"].some((p) => phoneNumber.startsWith(p))
  ) {
    return "mtn";
  }
  if (
    ["64", "65", "66", "94", "95", "96"].some((p) => phoneNumber.startsWith(p))
  ) {
    return "moov";
  }
  return "mtn";
}

async function makeFlutterwaveRequest(endpoint, method, body) {
  const config = getFlutterwaveConfig();
  const fetch = (await import("node-fetch")).default;

  const response = await fetch(config.baseUrl + endpoint, {
    method: method,
    headers: getFlutterwaveHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });

  return await response.json();
}

// ============================================================
// API FLUTTERWAVE
// ============================================================

exports.initiateMobileMoneyPayment = async (req, res) => {
  try {
    const { userId } = req.user;
    const { planId, phoneNumber, provider } = req.body;

    if (!planId || !phoneNumber) {
      return res.status(400).json({ message: "Plan et numero requis" });
    }

    const [plans] = await db.query(
      "SELECT * FROM subscription_plans WHERE plan_id = ? AND is_active = TRUE",
      [planId],
    );

    if (plans.length === 0) {
      return res.status(404).json({ message: "Plan non trouve" });
    }

    const plan = plans[0];
    const [users] = await db.query("SELECT * FROM users WHERE user_id = ?", [
      userId,
    ]);
    const user = users[0];

    const [existingCards] = await db.query(
      "SELECT * FROM user_cards WHERE user_id = ? AND trial_used = TRUE",
      [userId],
    );
    const hasTrial = existingCards.length > 0;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration_days);

    const [subscriptionResult] = await db.query(
      "INSERT INTO subscriptions (user_id, plan_id, status, start_date, end_date, free_trial_used) VALUES (?, ?, 'pending', ?, ?, ?)",
      [userId, planId, startDate, endDate, hasTrial],
    );
    const subscriptionId = subscriptionResult.insertId;

    const flutterwaveProvider = provider || getFlutterwaveProvider(phoneNumber);
    const transactionId = generateTransactionId();

    const [paymentResult] = await db.query(
      "INSERT INTO payments (user_id, subscription_id, amount, currency, payment_method, provider, provider_transaction_id, phone_number, status) VALUES (?, ?, ?, ?, 'mobile_money', 'flutterwave', ?, ?, 'pending')",
      [
        userId,
        subscriptionId,
        plan.price,
        plan.currency,
        transactionId,
        phoneNumber,
      ],
    );
    const paymentId = paymentResult.insertId;

    const responseData = await makeFlutterwaveRequest("/payments", "POST", {
      tx_ref: transactionId,
      amount: plan.price,
      currency: plan.currency,
      payment_options: "mobile_money",
      customer: {
        email: user.email,
        phonenumber: phoneNumber,
        name: user.first_name + " " + user.last_name,
      },
      customizations: {
        title: "Abonnement Libra - " + plan.name,
        description: "Paiement pour " + plan.name,
        logo: "https://libra-bj.com/logo.png",
      },
      mobile_money: {
        phone: phoneNumber,
        provider: flutterwaveProvider,
      },
      redirect_url:
        (process.env.APP_URL || "http://localhost:3000") +
        "/payment-callback.html",
      meta: {
        subscription_id: subscriptionId,
        payment_id: paymentId,
        user_id: userId,
      },
    });

    if (responseData.status !== "success") {
      await db.query(
        "UPDATE payments SET status = 'failed', metadata = ? WHERE payment_id = ?",
        [JSON.stringify(responseData), paymentId],
      );
      return res.status(400).json({
        message: "Echec de l'initialisation du paiement",
        error: responseData.message || "Erreur inconnue",
      });
    }

    await db.query(
      "UPDATE payments SET flutterwave_payment_id = ?, metadata = ? WHERE payment_id = ?",
      [responseData.data.id, JSON.stringify(responseData), paymentId],
    );

    res.json({
      message: "Paiement initialise avec succes",
      paymentId,
      subscriptionId,
      flutterwavePaymentId: responseData.data.id,
      status: responseData.data.status,
      note: "Veuillez verifier votre telephone pour valider le paiement",
    });
  } catch (error) {
    console.error("Erreur initiateMobileMoneyPayment:", error);
    res.status(500).json({
      message: "Erreur lors de l'initialisation du paiement",
      error: error.message,
    });
  }
};

exports.initiateCardPayment = async (req, res) => {
  try {
    const { userId } = req.user;
    const { planId, cardNumber, expiryMonth, expiryYear, cvv } = req.body;

    if (!planId || !cardNumber || !expiryMonth || !expiryYear || !cvv) {
      return res
        .status(400)
        .json({ message: "Informations de carte incompletes" });
    }

    const [plans] = await db.query(
      "SELECT * FROM subscription_plans WHERE plan_id = ? AND is_active = TRUE",
      [planId],
    );

    if (plans.length === 0) {
      return res.status(404).json({ message: "Plan non trouve" });
    }

    const plan = plans[0];
    const [users] = await db.query("SELECT * FROM users WHERE user_id = ?", [
      userId,
    ]);
    const user = users[0];

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration_days);

    const [subscriptionResult] = await db.query(
      "INSERT INTO subscriptions (user_id, plan_id, status, start_date, end_date) VALUES (?, ?, 'pending', ?, ?)",
      [userId, planId, startDate, endDate],
    );
    const subscriptionId = subscriptionResult.insertId;

    const transactionId = generateTransactionId();
    const lastFour = cardNumber.slice(-4);
    const cardType = cardNumber.startsWith("4") ? "visa" : "mastercard";

    const [paymentResult] = await db.query(
      "INSERT INTO payments (user_id, subscription_id, amount, currency, payment_method, provider, provider_transaction_id, status) VALUES (?, ?, ?, ?, 'card', 'flutterwave', ?, 'pending')",
      [userId, subscriptionId, plan.price, plan.currency, transactionId],
    );
    const paymentId = paymentResult.insertId;

    const responseData = await makeFlutterwaveRequest("/payments", "POST", {
      tx_ref: transactionId,
      amount: plan.price,
      currency: plan.currency,
      payment_options: "card",
      customer: {
        email: user.email,
        phonenumber: user.phone || "",
        name: user.first_name + " " + user.last_name,
      },
      customizations: {
        title: "Abonnement Libra - " + plan.name,
        description: "Paiement pour " + plan.name,
        logo: "https://libra-bj.com/logo.png",
      },
      card: {
        card_number: cardNumber,
        cvv: cvv,
        expiry_month: expiryMonth,
        expiry_year: expiryYear,
        pin: "1234",
      },
      redirect_url:
        (process.env.APP_URL || "http://localhost:3000") +
        "/payment-callback.html",
      meta: {
        subscription_id: subscriptionId,
        payment_id: paymentId,
        user_id: userId,
      },
    });

    if (responseData.status !== "success") {
      await db.query(
        "UPDATE payments SET status = 'failed', metadata = ? WHERE payment_id = ?",
        [JSON.stringify(responseData), paymentId],
      );
      return res.status(400).json({
        message: "Echec de l'initialisation du paiement",
        error: responseData.message || "Erreur inconnue",
      });
    }

    await db.query(
      "UPDATE payments SET flutterwave_payment_id = ?, metadata = ? WHERE payment_id = ?",
      [responseData.data.id, JSON.stringify(responseData), paymentId],
    );

    res.json({
      message: "Paiement par carte initialise",
      paymentId,
      subscriptionId,
      flutterwavePaymentId: responseData.data.id,
      status: responseData.data.status,
    });
  } catch (error) {
    console.error("Erreur initiateCardPayment:", error);
    res.status(500).json({
      message: "Erreur lors du paiement par carte",
      error: error.message,
    });
  }
};

exports.activateFreeTrial = async (req, res) => {
  try {
    const { userId } = req.user;
    const { cardNumber, expiryMonth, expiryYear, cvv } = req.body;

    if (!cardNumber || !expiryMonth || !expiryYear || !cvv) {
      return res
        .status(400)
        .json({ message: "Informations de carte incompletes" });
    }

    const [existingTrial] = await db.query(
      "SELECT * FROM user_cards WHERE user_id = ? AND trial_used = TRUE",
      [userId],
    );

    if (existingTrial.length > 0) {
      return res
        .status(400)
        .json({ message: "Vous avez deja utilise votre essai gratuit" });
    }

    const [settingsResult] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'free_trial_days'",
    );
    const trialDays = parseInt(settingsResult[0]?.setting_value || 7);

    const [users] = await db.query("SELECT * FROM users WHERE user_id = ?", [
      userId,
    ]);
    const user = users[0];

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + trialDays);

    const [subscriptionResult] = await db.query(
      "INSERT INTO subscriptions (user_id, plan_id, status, start_date, end_date, free_trial_used) VALUES (?, 1, 'trial', ?, ?, TRUE)",
      [userId, startDate, endDate],
    );
    const subscriptionId = subscriptionResult.insertId;

    const lastFour = cardNumber.slice(-4);
    const cardType = cardNumber.startsWith("4") ? "visa" : "mastercard";

    await db.query(
      "INSERT INTO user_cards (user_id, card_type, last_four, provider_reference, trial_used, is_active) VALUES (?, ?, ?, ?, TRUE, TRUE)",
      [userId, cardType, lastFour, "TRIAL_" + Date.now()],
    );

    await db.query(
      "INSERT INTO payments (user_id, subscription_id, amount, currency, payment_method, provider, status) VALUES (?, ?, 0, 'XOF', 'trial', 'trial', 'completed')",
      [userId, subscriptionId],
    );

    await db.query(
      "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Essai gratuit active', ?)",
      [
        userId,
        "Votre essai gratuit de " +
          trialDays +
          " jours est maintenant actif. Profitez de tous les avantages de votre abonnement!",
      ],
    );

    res.json({
      message: "Essai gratuit active avec succes!",
      subscriptionId,
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      trialDays,
    });
  } catch (error) {
    console.error("Erreur activateFreeTrial:", error);
    res.status(500).json({
      message: "Erreur lors de l'activation de l'essai gratuit",
      error: error.message,
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { userId } = req.user;

    const [payments] = await db.query(
      "SELECT * FROM payments WHERE payment_id = ? AND user_id = ?",
      [paymentId, userId],
    );

    if (payments.length === 0) {
      return res.status(404).json({ message: "Paiement non trouve" });
    }

    const payment = payments[0];

    if (payment.flutterwave_payment_id) {
      const responseData = await makeFlutterwaveRequest(
        "/transactions/" + payment.flutterwave_payment_id + "/verify",
        "GET",
      );

      if (
        responseData.status === "success" &&
        responseData.data.status === "successful"
      ) {
        await db.query(
          "UPDATE payments SET status = 'completed', completed_at = NOW(), metadata = ? WHERE payment_id = ?",
          [JSON.stringify(responseData), paymentId],
        );

        await db.query(
          "UPDATE subscriptions SET status = 'active' WHERE subscription_id = ?",
          [payment.subscription_id],
        );

        return res.json({
          message: "Paiement verifie avec succes",
          status: "completed",
        });
      }
    }

    res.json({
      message: "Statut du paiement",
      status: payment.status,
    });
  } catch (error) {
    console.error("Erreur verifyPayment:", error);
    res.status(500).json({
      message: "Erreur lors de la verification du paiement",
      error: error.message,
    });
  }
};

exports.flutterwaveCallback = async (req, res) => {
  try {
    const { event, data } = req.body;
    console.log("Flutterwave Callback:", event, data);

    await db.query(
      "INSERT INTO payment_callbacks (flutterwave_event_type, flutterwave_event_id, raw_data) VALUES (?, ?, ?)",
      [event, data.tx_ref || data.id, JSON.stringify(req.body)],
    );

    if (event === "charge.completed" && data.status === "successful") {
      const metadata = data.meta || {};
      const paymentId = metadata.payment_id;

      if (paymentId) {
        await db.query(
          "UPDATE payments SET status = 'completed', completed_at = NOW(), flutterwave_payment_id = ? WHERE payment_id = ?",
          [data.id, paymentId],
        );

        await db.query(
          "UPDATE subscriptions SET status = 'active' WHERE subscription_id = ?",
          [metadata.subscription_id],
        );
      }
    }

    if (event === "charge.completed" && data.status === "failed") {
      const metadata = data.meta || {};
      const paymentId = metadata.payment_id;

      if (paymentId) {
        await db.query(
          "UPDATE payments SET status = 'failed' WHERE payment_id = ?",
          [paymentId],
        );
      }
    }

    res.json({ status: "received" });
  } catch (error) {
    console.error("Erreur flutterwaveCallback:", error);
    res.status(500).json({ status: "error", message: error.message });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.user;

    const [payments] = await db.query(
      "SELECT p.*, sp.name as plan_name FROM payments p LEFT JOIN subscriptions s ON p.subscription_id = s.subscription_id LEFT JOIN subscription_plans sp ON s.plan_id = sp.plan_id WHERE p.user_id = ? ORDER BY p.created_at DESC",
      [userId],
    );

    res.json({ payments });
  } catch (error) {
    console.error("Erreur getPaymentHistory:", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation de l'historique",
      error: error.message,
    });
  }
};

async function getActiveSubscription(userId) {
  const [subscriptions] = await db.query(
    "SELECT s.*, sp.name as plan_name, sp.price, sp.currency, sp.features FROM subscriptions s JOIN subscription_plans sp ON s.plan_id = sp.plan_id WHERE s.user_id = ? AND s.status IN ('active', 'trial') AND s.end_date >= CURDATE() ORDER BY s.subscription_id DESC LIMIT 1",
    [userId],
  );
  return subscriptions[0] || null;
}

exports.getActiveSubscription = async (req, res) => {
  try {
    const { userId } = req.user;
    const subscription = await getActiveSubscription(userId);

    if (!subscription) {
      const [trialCheck] = await db.query(
        "SELECT s.*, sp.name as plan_name, sp.features FROM subscriptions s JOIN subscription_plans sp ON s.plan_id = sp.plan_id WHERE s.user_id = ? AND s.status = 'trial' AND s.end_date >= CURDATE()",
        [userId],
      );

      if (trialCheck.length > 0) {
        return res.json({
          subscription: trialCheck[0],
          isTrial: true,
          daysRemaining: Math.ceil(
            (new Date(trialCheck[0].end_date) - new Date()) /
              (1000 * 60 * 60 * 24),
          ),
        });
      }
    }

    if (!subscription) {
      return res.json({ subscription: null, hasSubscription: false });
    }

    const daysRemaining = Math.ceil(
      (new Date(subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24),
    );

    res.json({
      subscription,
      hasSubscription: true,
      daysRemaining,
      isTrial: subscription.status === "trial",
    });
  } catch (error) {
    console.error("Erreur getActiveSubscription:", error);
    res.status(500).json({
      message: "Erreur lors de la verification de l'abonnement",
      error: error.message,
    });
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const { userId } = req.user;
    const { subscriptionId } = req.params;

    const [subscriptions] = await db.query(
      "SELECT * FROM subscriptions WHERE subscription_id = ? AND user_id = ?",
      [subscriptionId, userId],
    );

    if (subscriptions.length === 0) {
      return res.status(404).json({ message: "Abonnement non trouve" });
    }

    const subscription = subscriptions[0];

    if (subscription.status !== "active") {
      return res
        .status(400)
        .json({ message: "Cet abonnement ne peut pas etre annule" });
    }

    await db.query(
      "UPDATE subscriptions SET status = 'cancelled' WHERE subscription_id = ?",
      [subscriptionId],
    );

    await db.query(
      "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Abonnement annule', 'Votre abonnement a ete annule. Vous conservez l\'acces jusqu\'a la date de fin de votre periode payee.')",
      [userId],
    );

    res.json({ message: "Abonnement annule avec succes" });
  } catch (error) {
    console.error("Erreur cancelSubscription:", error);
    res.status(500).json({
      message: "Erreur lors de l'annulation",
      error: error.message,
    });
  }
};

exports.getSubscriptionPlans = async (req, res) => {
  try {
    const [plans] = await db.query(
      "SELECT * FROM subscription_plans WHERE is_active = TRUE ORDER BY price ASC",
    );
    res.json({ plans });
  } catch (error) {
    console.error("Erreur getSubscriptionPlans:", error);
    res.status(500).json({
      message: "Erreur lors de la recuperation des plans",
      error: error.message,
    });
  }
};

exports.checkSubscriptionRequired = async (req, res, next) => {
  try {
    const { userId } = req.user;

    const [subscription] = await db.query(
      "SELECT * FROM subscriptions WHERE user_id = ? AND status IN ('active', 'trial') AND end_date >= CURDATE() ORDER BY subscription_id DESC LIMIT 1",
      [userId],
    );

    if (subscription.length > 0) {
      req.user.subscription = subscription[0];
      return next();
    }

    const [settings] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'subscription_required'",
    );
    const subscriptionRequired = settings[0]?.setting_value === "true";

    if (subscriptionRequired) {
      return res.status(403).json({
        message: "Abonnement requis",
        error:
          "Vous devez avoir un abonnement actif pour acceder a cette fonctionnalite",
        code: "SUBSCRIPTION_REQUIRED",
      });
    }

    next();
  } catch (error) {
    console.error("Erreur checkSubscriptionRequired:", error);
    res.status(500).json({
      message: "Erreur lors de la verification de l'abonnement",
      error: error.message,
    });
  }
};
