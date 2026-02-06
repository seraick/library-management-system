const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { verifierAuth, verifierAdmin } = require("../middleware/auth");

router.get(
  "/",
  verifierAuth,
  verifierAdmin,
  userController.obtenirTousLesUtilisateurs,
);
router.get(
  "/amendes",
  verifierAuth,
  verifierAdmin,
  userController.obtenirAmendes,
);
router.get(
  "/:id",
  verifierAuth,
  verifierAdmin,
  userController.obtenirUtilisateurParId,
);
router.put(
  "/:id",
  verifierAuth,
  verifierAdmin,
  userController.modifierUtilisateur,
);
router.delete(
  "/:id",
  verifierAuth,
  verifierAdmin,
  userController.supprimerUtilisateur,
);
router.put(
  "/:id/suspendre",
  verifierAuth,
  verifierAdmin,
  userController.suspendreUtilisateur,
);
router.put(
  "/:id/activer",
  verifierAuth,
  verifierAdmin,
  userController.activerUtilisateur,
);

router.put(
  "/amendes/:id/payer",
  verifierAuth,
  verifierAdmin,
  userController.marquerAmendePayee,
);
router.put(
  "/amendes/:id/annuler",
  verifierAuth,
  verifierAdmin,
  userController.annulerAmende,
);

module.exports = router;
