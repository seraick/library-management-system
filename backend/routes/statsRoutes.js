const express = require("express");
const router = express.Router();
const statsController = require("../controllers/statsController");
const { verifierAuth, verifierAdmin } = require("../middleware/auth");

router.get(
  "/generales",
  verifierAuth,
  verifierAdmin,
  statsController.obtenirStatistiquesGenerales,
);
router.get(
  "/livres",
  verifierAuth,
  verifierAdmin,
  statsController.obtenirStatistiquesLivres,
);
router.get(
  "/utilisateurs",
  verifierAuth,
  verifierAdmin,
  statsController.obtenirStatistiquesUtilisateurs,
);
router.get(
  "/retards",
  verifierAuth,
  verifierAdmin,
  statsController.obtenirEmpruntsRetard,
);
router.get(
  "/exporter",
  verifierAuth,
  verifierAdmin,
  statsController.exporterDonnees,
);

router.get(
  "/notifications",
  verifierAuth,
  statsController.obtenirNotifications,
);
router.put(
  "/notifications/:id/lire",
  verifierAuth,
  statsController.marquerNotificationLue,
);
router.put(
  "/notifications/tout-lire",
  verifierAuth,
  statsController.marquerToutesNotificationsLues,
);

module.exports = router;
