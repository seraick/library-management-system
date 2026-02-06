const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const { verifierAuth, verifierAdmin } = require("../middleware/auth");

router.get("/", bookController.obtenirTousLesLivres);
router.get("/categories", bookController.obtenirCategories);
router.get("/auteurs", bookController.obtenirAuteurs);
router.get("/:id", bookController.obtenirLivreParId);

router.post("/", verifierAuth, verifierAdmin, bookController.ajouterLivre);
router.put("/:id", verifierAuth, verifierAdmin, bookController.modifierLivre);
router.delete(
  "/:id",
  verifierAuth,
  verifierAdmin,
  bookController.supprimerLivre,
);

router.post("/:id/avis", verifierAuth, bookController.ajouterAvis);

module.exports = router;
