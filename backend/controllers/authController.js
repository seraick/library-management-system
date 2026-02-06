const db = require("../config/db");
const crypto = require("crypto");
const {
  sendPasswordResetCode,
  sendPasswordChangeConfirmation,
} = require("../utils/email");

exports.inscription = async (req, res) => {
  try {
    const { prenom, nom, email, motDePasse, telephone, adresse } = req.body;

    const [existant] = await db.query(
      "SELECT email FROM users WHERE email = ?",
      [email],
    );

    if (existant.length > 0) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }

    const [resultat] = await db.query(
      "INSERT INTO users (first_name, last_name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [prenom, nom, email, motDePasse, telephone, adresse, "user"],
    );

    res.status(201).json({
      message: "Inscription réussie",
      userId: resultat.insertId,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'inscription", error: error.message });
  }
};

exports.connexion = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    const [utilisateurs] = await db.query(
      "SELECT user_id, first_name, last_name, email, role, status FROM users WHERE email = ? AND password = ?",
      [email, motDePasse],
    );

    if (utilisateurs.length === 0) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect" });
    }

    const utilisateur = utilisateurs[0];

    if (utilisateur.status !== "active") {
      return res
        .status(403)
        .json({ message: "Votre compte est suspendu ou inactif" });
    }

    res.json({
      message: "Connexion réussie",
      utilisateur: {
        id: utilisateur.user_id,
        prenom: utilisateur.first_name,
        nom: utilisateur.last_name,
        email: utilisateur.email,
        role: utilisateur.role,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la connexion", error: error.message });
  }
};

exports.obtenirProfil = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [utilisateurs] = await db.query(
      "SELECT user_id, first_name, last_name, email, phone, address, profile_image, created_at FROM users WHERE user_id = ?",
      [userId],
    );

    if (utilisateurs.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.json({ utilisateur: utilisateurs[0] });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.modifierProfil = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { prenom, nom, telephone, adresse } = req.body;

    await db.query(
      "UPDATE users SET first_name = ?, last_name = ?, phone = ?, address = ? WHERE user_id = ?",
      [prenom, nom, telephone, adresse, userId],
    );

    res.json({ message: "Profil mis à jour avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la mise à jour", error: error.message });
  }
};

/**
 * Générer un code de réinitialisation de mot de passe
 * @returns {string} Code à 6 chiffres
 */
function generateResetCode() {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

/**
 * Demander la réinitialisation du mot de passe
 * Envoie un code par email
 */
exports.motDePasseOublie = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "L'email est requis" });
    }

    // Vérifier si l'email existe
    const [utilisateurs] = await db.query(
      "SELECT user_id, first_name, last_name, email FROM users WHERE email = ?",
      [email],
    );

    if (utilisateurs.length === 0) {
      // Pour des raisons de sécurité, on retourne toujours un message de succès
      // même si l'email n'existe pas
      return res.json({
        message:
          "Si un compte existe avec cet email, un code de réinitialisation a été envoyé.",
      });
    }

    const utilisateur = utilisateurs[0];

    // Générer le code de reset
    const code = generateResetCode();

    // Supprimer les anciens codes non utilisés pour cet email
    await db.query(
      "DELETE FROM password_reset_codes WHERE email = ? AND used = FALSE",
      [email],
    );

    // Stocker le nouveau code (valide 15 minutes)
    await db.query(
      "INSERT INTO password_reset_codes (email, code, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))",
      [email, code],
    );

    // Envoyer le code par email
    const userName = `${utilisateur.first_name} ${utilisateur.last_name}`;
    await sendPasswordResetCode(email, code, userName);

    res.json({
      message:
        "Si un compte existe avec cet email, un code de réinitialisation a été envoyé.",
      // En mode développement, retourner le code (à retirer en production)
      ...(process.env.NODE_ENV !== "production" && { code }),
    });
  } catch (error) {
    console.error("Erreur motDePasseOublie:", error);
    res.status(500).json({
      message: "Erreur lors de la demande de réinitialisation",
      error: error.message,
    });
  }
};

/**
 * Vérifier le code de réinitialisation
 */
exports.verifierCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: "Email et code requis" });
    }

    // Vérifier le code
    const [resultats] = await db.query(
      "SELECT reset_id FROM password_reset_codes WHERE email = ? AND code = ? AND used = FALSE AND expires_at > NOW()",
      [email, code],
    );

    if (resultats.length === 0) {
      return res.status(400).json({ message: "Code invalide ou expiré" });
    }

    res.json({ message: "Code valide" });
  } catch (error) {
    console.error("Erreur verifierCode:", error);
    res
      .status(500)
      .json({
        message: "Erreur lors de la vérification du code",
        error: error.message,
      });
  }
};

/**
 * Réinitialiser le mot de passe avec le code
 */
exports.reinitialiserMotDePasse = async (req, res) => {
  try {
    const { email, code, nouveauMotDePasse } = req.body;

    if (!email || !code || !nouveauMotDePasse) {
      return res
        .status(400)
        .json({ message: "Email, code et nouveau mot de passe requis" });
    }

    // Vérifier le code et qu'il n'est pas expiré
    const [resultats] = await db.query(
      "SELECT reset_id FROM password_reset_codes WHERE email = ? AND code = ? AND used = FALSE AND expires_at > NOW()",
      [email, code],
    );

    if (resultats.length === 0) {
      return res.status(400).json({ message: "Code invalide ou expiré" });
    }

    // Mettre à jour le mot de passe
    await db.query("UPDATE users SET password = ? WHERE email = ?", [
      nouveauMotDePasse,
      email,
    ]);

    // Marquer le code comme utilisé
    await db.query(
      "UPDATE password_reset_codes SET used = TRUE WHERE email = ? AND code = ?",
      [email, code],
    );

    // Supprimer les anciens codes
    await db.query(
      "DELETE FROM password_reset_codes WHERE email = ? AND used = TRUE",
      [email],
    );

    // Envoyer email de confirmation
    const [utilisateurs] = await db.query(
      "SELECT first_name, last_name FROM users WHERE email = ?",
      [email],
    );

    if (utilisateurs.length > 0) {
      const userName = `${utilisateurs[0].first_name} ${utilisateurs[0].last_name}`;
      await sendPasswordChangeConfirmation(email, userName);
    }

    res.json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (error) {
    console.error("Erreur reinitialiserMotDePasse:", error);
    res.status(500).json({
      message: "Erreur lors de la réinitialisation du mot de passe",
      error: error.message,
    });
  }
};
