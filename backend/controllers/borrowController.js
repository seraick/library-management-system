const db = require("../config/db");

exports.creerDemandeEmprunt = async (req, res) => {
  try {
    const { livreId } = req.body;
    const userId = req.user.user_id;

    // Vérifier si l'utilisateur a un abonnement actif (sauf admin)
    if (req.user.role !== "admin") {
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

      if (subscriptions.length === 0) {
        const [settings] = await db.query(
          "SELECT setting_value FROM settings WHERE setting_key = 'subscription_required'",
        );
        const abonnementRequis = settings[0]?.setting_value === "true";

        if (abonnementRequis) {
          return res.status(403).json({
            message: "Abonnement requis",
            error:
              "Vous devez avoir un abonnement actif pour emprunter des livres",
            code: "SUBSCRIPTION_REQUIRED",
            besoinAbonnement: true,
            urlAbonnement: "/subscription.html",
          });
        }
      } else {
        // Stocker l'abonnement dans la requête pour usage ultérieur
        req.user.subscription = subscriptions[0];
      }
    }

    const [livre] = await db.query(
      "SELECT available_copies FROM books WHERE book_id = ?",
      [livreId],
    );

    if (livre.length === 0) {
      return res.status(404).json({ message: "Livre non trouvé" });
    }

    if (livre[0].available_copies === 0) {
      return res.status(400).json({ message: "Aucun exemplaire disponible" });
    }

    const [empruntsActifs] = await db.query(
      'SELECT COUNT(*) as count FROM borrows WHERE user_id = ? AND status IN ("borrowed", "pending", "approved")',
      [userId],
    );

    const [maxEmprunts] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "max_borrows_per_user"',
    );

    if (empruntsActifs[0].count >= parseInt(maxEmprunts[0].setting_value)) {
      return res.status(400).json({
        message: "Vous avez atteint le nombre maximum d'emprunts autorisés",
      });
    }

    const [dejaEmprunte] = await db.query(
      'SELECT borrow_id FROM borrows WHERE user_id = ? AND book_id = ? AND status IN ("borrowed", "pending", "approved")',
      [userId, livreId],
    );

    if (dejaEmprunte.length > 0) {
      return res
        .status(400)
        .json({ message: "Vous avez déjà une demande active pour ce livre" });
    }

    const [exemplaire] = await db.query(
      'SELECT copy_id FROM book_copies WHERE book_id = ? AND status = "available" LIMIT 1',
      [livreId],
    );

    if (exemplaire.length === 0) {
      return res.status(400).json({ message: "Aucun exemplaire disponible" });
    }

    const [resultat] = await db.query(
      'INSERT INTO borrows (user_id, copy_id, book_id, status) VALUES (?, ?, ?, "pending")',
      [userId, exemplaire[0].copy_id, livreId],
    );

    res.status(201).json({
      message: "Demande d'emprunt créée avec succès",
      empruntId: resultat.insertId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la création de la demande",
      error: error.message,
    });
  }
};

exports.obtenirMesEmprunts = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [emprunts] = await db.query(
      `
            SELECT br.*, b.title, b.cover_image, CONCAT(a.first_name, ' ', a.last_name) as auteur_nom
            FROM borrows br
            JOIN books b ON br.book_id = b.book_id
            LEFT JOIN authors a ON b.author_id = a.author_id
            WHERE br.user_id = ?
            ORDER BY br.request_date DESC
        `,
      [userId],
    );

    res.json({ emprunts });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirTousLesEmprunts = async (req, res) => {
  try {
    const { statut } = req.query;

    let query = `
            SELECT br.*, b.title, CONCAT(u.first_name, ' ', u.last_name) as nom_utilisateur, u.email, u.phone
            FROM borrows br
            JOIN books b ON br.book_id = b.book_id
            JOIN users u ON br.user_id = u.user_id
            WHERE 1=1
        `;

    const params = [];

    if (statut) {
      query += " AND br.status = ?";
      params.push(statut);
    }

    query += " ORDER BY br.request_date DESC";

    const [emprunts] = await db.query(query, params);
    res.json({ emprunts });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.approuverEmprunt = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.user_id;

    const [emprunt] = await db.query(
      "SELECT * FROM borrows WHERE borrow_id = ?",
      [id],
    );

    if (emprunt.length === 0) {
      return res.status(404).json({ message: "Emprunt non trouvé" });
    }

    if (emprunt[0].status !== "pending") {
      return res
        .status(400)
        .json({ message: "Cet emprunt ne peut pas être approuvé" });
    }

    const [duree] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "borrow_duration_days"',
    );
    const dureeDays = parseInt(duree[0].setting_value);

    await db.query(
      `UPDATE borrows SET status = 'approved', approved_by = ?, borrow_date = CURDATE(), due_date = DATE_ADD(CURDATE(), INTERVAL ? DAY)
             WHERE borrow_id = ?`,
      [adminId, dureeDays, id],
    );

    res.json({ message: "Emprunt approuvé avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'approbation", error: error.message });
  }
};

exports.rejeterEmprunt = async (req, res) => {
  try {
    const { id } = req.params;
    const { raison } = req.body;

    await db.query(
      'UPDATE borrows SET status = "rejected", notes = ? WHERE borrow_id = ?',
      [raison, id],
    );

    res.json({ message: "Emprunt rejeté" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors du rejet", error: error.message });
  }
};

exports.marquerCommeEmprunte = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      'UPDATE borrows SET status = "borrowed" WHERE borrow_id = ?',
      [id],
    );

    res.json({ message: "Livre marqué comme emprunté" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.retournerLivre = async (req, res) => {
  try {
    const { id } = req.params;

    const [emprunt] = await db.query(
      "SELECT * FROM borrows WHERE borrow_id = ?",
      [id],
    );

    if (emprunt.length === 0) {
      return res.status(404).json({ message: "Emprunt non trouvé" });
    }

    await db.query(
      'UPDATE borrows SET status = "returned", return_date = CURDATE() WHERE borrow_id = ?',
      [id],
    );

    res.json({ message: "Retour enregistré avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors du retour", error: error.message });
  }
};

exports.prolongerEmprunt = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    const [emprunt] = await db.query(
      "SELECT * FROM borrows WHERE borrow_id = ? AND user_id = ?",
      [id, userId],
    );

    if (emprunt.length === 0) {
      return res.status(404).json({ message: "Emprunt non trouvé" });
    }

    if (emprunt[0].status !== "borrowed") {
      return res
        .status(400)
        .json({ message: "Cet emprunt ne peut pas être prolongé" });
    }

    const [maxProlongations] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "max_extensions"',
    );

    if (
      emprunt[0].extended_count >= parseInt(maxProlongations[0].setting_value)
    ) {
      return res
        .status(400)
        .json({ message: "Nombre maximum de prolongations atteint" });
    }

    const [reservations] = await db.query(
      'SELECT reservation_id FROM reservations WHERE book_id = ? AND status = "active"',
      [emprunt[0].book_id],
    );

    if (reservations.length > 0) {
      return res
        .status(400)
        .json({ message: "Ce livre est réservé par un autre utilisateur" });
    }

    const [dureeProlongation] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "extension_duration_days"',
    );
    const dureeDays = parseInt(dureeProlongation[0].setting_value);

    await db.query(
      `UPDATE borrows SET due_date = DATE_ADD(due_date, INTERVAL ? DAY), extended_count = extended_count + 1 WHERE borrow_id = ?`,
      [dureeDays, id],
    );

    res.json({ message: "Emprunt prolongé avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la prolongation",
      error: error.message,
    });
  }
};

exports.creerReservation = async (req, res) => {
  try {
    const { livreId } = req.body;
    const userId = req.user.user_id;

    const [livre] = await db.query(
      "SELECT available_copies FROM books WHERE book_id = ?",
      [livreId],
    );

    if (livre.length === 0) {
      return res.status(404).json({ message: "Livre non trouvé" });
    }

    if (livre[0].available_copies > 0) {
      return res.status(400).json({
        message:
          "Ce livre est disponible, vous pouvez faire une demande d'emprunt directement",
      });
    }

    const [existante] = await db.query(
      'SELECT reservation_id FROM reservations WHERE user_id = ? AND book_id = ? AND status = "active"',
      [userId, livreId],
    );

    if (existante.length > 0) {
      return res.status(400).json({
        message: "Vous avez déjà une réservation active pour ce livre",
      });
    }

    const [dureeExpiration] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "reservation_expiry_days"',
    );
    const dureeDays = parseInt(dureeExpiration[0].setting_value);

    await db.query(
      `INSERT INTO reservations (user_id, book_id, expiry_date) VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL ? DAY))`,
      [userId, livreId, dureeDays],
    );

    res.status(201).json({ message: "Réservation créée avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la création de la réservation",
      error: error.message,
    });
  }
};

exports.obtenirMesReservations = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [reservations] = await db.query(
      `
            SELECT r.*, b.title, b.cover_image, CONCAT(a.first_name, ' ', a.last_name) as auteur_nom
            FROM reservations r
            JOIN books b ON r.book_id = b.book_id
            LEFT JOIN authors a ON b.author_id = a.author_id
            WHERE r.user_id = ? AND r.status = 'active'
            ORDER BY r.reservation_date DESC
        `,
      [userId],
    );

    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.annulerReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    await db.query(
      'UPDATE reservations SET status = "cancelled" WHERE reservation_id = ? AND user_id = ?',
      [id, userId],
    );

    res.json({ message: "Réservation annulée avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'annulation", error: error.message });
  }
};
