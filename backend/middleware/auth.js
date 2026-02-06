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

module.exports = { verifierAuth, verifierAdmin };
