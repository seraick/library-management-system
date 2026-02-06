const db = require("../config/db");

exports.obtenirTousLesUtilisateurs = async (req, res) => {
  try {
    const { role, statut, recherche } = req.query;

    let query =
      "SELECT user_id, first_name, last_name, email, phone, address, role, status, created_at FROM users WHERE 1=1";
    const params = [];

    if (role) {
      query += " AND role = ?";
      params.push(role);
    }

    if (statut) {
      query += " AND status = ?";
      params.push(statut);
    }

    if (recherche) {
      query += " AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)";
      const searchTerm = `%${recherche}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += " ORDER BY created_at DESC";

    const [utilisateurs] = await db.query(query, params);
    res.json({ utilisateurs });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirUtilisateurParId = async (req, res) => {
  try {
    const { id } = req.params;

    const [utilisateurs] = await db.query(
      "SELECT user_id, first_name, last_name, email, phone, address, role, status, profile_image, created_at FROM users WHERE user_id = ?",
      [id],
    );

    if (utilisateurs.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const [statsEmprunts] = await db.query(
      `
            SELECT 
                COUNT(CASE WHEN status = 'borrowed' THEN 1 END) as emprunts_actifs,
                COUNT(CASE WHEN status = 'returned' THEN 1 END) as emprunts_termines,
                COUNT(CASE WHEN status = 'overdue' THEN 1 END) as emprunts_retard
            FROM borrows WHERE user_id = ?
        `,
      [id],
    );

    const [amendes] = await db.query(
      'SELECT SUM(amount) as total_amendes FROM fines WHERE user_id = ? AND status = "pending"',
      [id],
    );

    res.json({
      utilisateur: utilisateurs[0],
      statistiques: statsEmprunts[0],
      amendes: amendes[0].total_amendes || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.modifierUtilisateur = async (req, res) => {
  try {
    const { id } = req.params;
    const { prenom, nom, email, telephone, adresse, role, statut } = req.body;

    await db.query(
      "UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ?, address = ?, role = ?, status = ? WHERE user_id = ?",
      [prenom, nom, email, telephone, adresse, role, statut, id],
    );

    res.json({ message: "Utilisateur modifié avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la modification",
      error: error.message,
    });
  }
};

exports.supprimerUtilisateur = async (req, res) => {
  try {
    const { id } = req.params;

    const [empruntsActifs] = await db.query(
      'SELECT COUNT(*) as count FROM borrows WHERE user_id = ? AND status IN ("borrowed", "pending", "approved")',
      [id],
    );

    if (empruntsActifs[0].count > 0) {
      return res.status(400).json({
        message:
          "Impossible de supprimer un utilisateur avec des emprunts actifs",
      });
    }

    await db.query("DELETE FROM users WHERE user_id = ?", [id]);
    res.json({ message: "Utilisateur supprimé avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la suppression", error: error.message });
  }
};

exports.suspendreUtilisateur = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('UPDATE users SET status = "suspended" WHERE user_id = ?', [
      id,
    ]);
    res.json({ message: "Utilisateur suspendu" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.activerUtilisateur = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('UPDATE users SET status = "active" WHERE user_id = ?', [
      id,
    ]);
    res.json({ message: "Utilisateur activé" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirAmendes = async (req, res) => {
  try {
    const { userId } = req.query;

    let query = `
            SELECT f.*, CONCAT(u.first_name, ' ', u.last_name) as nom_utilisateur, b.title
            FROM fines f
            JOIN users u ON f.user_id = u.user_id
            JOIN borrows br ON f.borrow_id = br.borrow_id
            JOIN books b ON br.book_id = b.book_id
            WHERE 1=1
        `;

    const params = [];

    if (userId) {
      query += " AND f.user_id = ?";
      params.push(userId);
    }

    query += " ORDER BY f.issued_date DESC";

    const [amendes] = await db.query(query, params);
    res.json({ amendes });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.marquerAmendePayee = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      'UPDATE fines SET status = "paid", paid_date = CURDATE() WHERE fine_id = ?',
      [id],
    );

    res.json({ message: "Amende marquée comme payée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.annulerAmende = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('UPDATE fines SET status = "waived" WHERE fine_id = ?', [
      id,
    ]);
    res.json({ message: "Amende annulée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
