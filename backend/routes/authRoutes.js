const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { verifierAuth } = require("../middleware/auth");

router.post("/inscription", authController.inscription);
router.post("/connexion", authController.connexion);
router.get("/profil", verifierAuth, authController.obtenirProfil);
router.put("/profil", verifierAuth, authController.modifierProfil);
router.post("/mot-de-passe-oublie", authController.motDePasseOublie);
router.post("/verifier-code", authController.verifierCode);
router.post(
  "/reinitialiser-mot-de-passe",
  authController.reinitialiserMotDePasse,
);

module.exports = router;
