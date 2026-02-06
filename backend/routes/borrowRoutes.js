const express = require("express");
const router = express.Router();
const borrowController = require("../controllers/borrowController");
const { verifierAuth, verifierAdmin } = require("../middleware/auth");

router.post("/demande", verifierAuth, borrowController.creerDemandeEmprunt);
router.get("/mes-emprunts", verifierAuth, borrowController.obtenirMesEmprunts);
router.get(
  "/mes-reservations",
  verifierAuth,
  borrowController.obtenirMesReservations,
);
router.put("/:id/prolonger", verifierAuth, borrowController.prolongerEmprunt);

router.post("/reservation", verifierAuth, borrowController.creerReservation);
router.delete(
  "/reservation/:id",
  verifierAuth,
  borrowController.annulerReservation,
);

router.get(
  "/",
  verifierAuth,
  verifierAdmin,
  borrowController.obtenirTousLesEmprunts,
);
router.put(
  "/:id/approuver",
  verifierAuth,
  verifierAdmin,
  borrowController.approuverEmprunt,
);
router.put(
  "/:id/rejeter",
  verifierAuth,
  verifierAdmin,
  borrowController.rejeterEmprunt,
);
router.put(
  "/:id/emprunter",
  verifierAuth,
  verifierAdmin,
  borrowController.marquerCommeEmprunte,
);
router.put(
  "/:id/retourner",
  verifierAuth,
  verifierAdmin,
  borrowController.retournerLivre,
);

module.exports = router;
