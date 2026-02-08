const db = require("../config/db");

const verifierAuth = async (req, res, next) => {
  try {
    const userId = req.headers["user-id"];

    if (!userId) {
      return res.status(401).json({ message: "Non authentifié" });
    }

    const [utilisateurs] = await db.query(
      "SELECT user_id, email, role, status FROM users WHERE user_id = ?",
      [userId],
    );

    if (utilisateurs.length === 0) {
      return res.status(401).json({ message: "Utilisateur non trouvé" });
    }

    if (utilisateurs[0].status !== "active") {
      return res.status(403).json({ message: "Compte suspendu ou inactif" });
    }

    req.user = utilisateurs[0];
    next();
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

const verifierAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Accès réservé aux administrateurs" });
  }
  next();
};

/**
 * Vérifier si l'utilisateur a un abonnement actif
 */
const verifierAbonnement = async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    // Les admins sont exemptés
    if (req.user.role === "admin") {
      return next();
    }

    const [subscriptions] = await db.query(
      `SELECT s.*, sp.name as plan_name 
       FROM subscriptions s 
       JOIN subscription_plans sp ON s.plan_id = sp.plan_id 
       WHERE s.user_id = ? 
       AND s.status IN ('active', 'trial') 
       AND s.end_date >= CURDATE() 
       ORDER BY s.subscription_id DESC LIMIT 1`,
      [userId],
    );

    if (subscriptions.length > 0) {
      req.user.subscription = subscriptions[0];
      return next();
    }

    // Vérifier si l'abonnement est requis
    const [settings] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'subscription_required'",
    );
    const abonnementRequis = settings[0]?.setting_value === "true";

    if (abonnementRequis) {
      return res.status(403).json({
        message: "Abonnement requis",
        error:
          "Vous devez avoir un abonnement actif pour accéder à cette fonctionnalité",
        code: "SUBSCRIPTION_REQUIRED",
        besoinAbonnement: true,
      });
    }

    next();
  } catch (error) {
    console.error("Erreur verifierAbonnement:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

module.exports = { verifierAuth, verifierAdmin, verifierAbonnement };
