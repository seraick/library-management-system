const db = require("../config/db");

exports.obtenirStatistiquesGenerales = async (req, res) => {
  try {
    const [totalLivres] = await db.query("SELECT COUNT(*) as total FROM books");
    const [totalExemplaires] = await db.query(
      "SELECT SUM(total_copies) as total FROM books",
    );
    const [exemplairesDisponibles] = await db.query(
      "SELECT SUM(available_copies) as total FROM books",
    );
    const [totalUtilisateurs] = await db.query(
      'SELECT COUNT(*) as total FROM users WHERE role = "user"',
    );
    const [empruntsActifs] = await db.query(
      'SELECT COUNT(*) as total FROM borrows WHERE status = "borrowed"',
    );
    const [demandesEnAttente] = await db.query(
      'SELECT COUNT(*) as total FROM borrows WHERE status = "pending"',
    );
    const [empruntsRetard] = await db.query(
      'SELECT COUNT(*) as total FROM borrows WHERE status = "overdue"',
    );
    const [reservationsActives] = await db.query(
      'SELECT COUNT(*) as total FROM reservations WHERE status = "active"',
    );
    const [amendesImpayees] = await db.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM fines WHERE status = "pending"',
    );

    const [livresPlusEmpruntes] = await db.query(`
            SELECT b.title, COUNT(br.borrow_id) as nombre_emprunts, b.cover_image
            FROM books b
            LEFT JOIN borrows br ON b.book_id = br.book_id
            GROUP BY b.book_id
            ORDER BY nombre_emprunts DESC
            LIMIT 5
        `);

    const [categoriesPopulaires] = await db.query(`
            SELECT c.category_name, COUNT(br.borrow_id) as nombre_emprunts
            FROM categories c
            LEFT JOIN books b ON c.category_id = b.category_id
            LEFT JOIN borrows br ON b.book_id = br.book_id
            GROUP BY c.category_id
            ORDER BY nombre_emprunts DESC
            LIMIT 5
        `);

    const [empruntsParMois] = await db.query(`
            SELECT 
                DATE_FORMAT(request_date, '%Y-%m') as mois,
                COUNT(*) as nombre_emprunts
            FROM borrows
            WHERE request_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(request_date, '%Y-%m')
            ORDER BY mois
        `);

    res.json({
      statistiques: {
        total_livres: totalLivres[0].total,
        total_exemplaires: totalExemplaires[0].total || 0,
        exemplaires_disponibles: exemplairesDisponibles[0].total || 0,
        total_utilisateurs: totalUtilisateurs[0].total,
        emprunts_actifs: empruntsActifs[0].total,
        demandes_en_attente: demandesEnAttente[0].total,
        emprunts_retard: empruntsRetard[0].total,
        reservations_actives: reservationsActives[0].total,
        amendes_impayees: parseFloat(amendesImpayees[0].total),
      },
      livres_plus_empruntes: livresPlusEmpruntes,
      categories_populaires: categoriesPopulaires,
      emprunts_par_mois: empruntsParMois,
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirStatistiquesLivres = async (req, res) => {
  try {
    const [stats] = await db.query(`
            SELECT 
                b.book_id,
                b.title,
                b.total_copies,
                b.available_copies,
                COUNT(DISTINCT br.borrow_id) as total_emprunts,
                COUNT(DISTINCT CASE WHEN br.status = 'borrowed' THEN br.borrow_id END) as emprunts_actifs,
                COALESCE(AVG(r.rating), 0) as note_moyenne,
                COUNT(DISTINCT r.review_id) as nombre_avis
            FROM books b
            LEFT JOIN borrows br ON b.book_id = br.book_id
            LEFT JOIN reviews r ON b.book_id = r.book_id
            GROUP BY b.book_id
            ORDER BY total_emprunts DESC
        `);

    res.json({ statistiques: stats });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirStatistiquesUtilisateurs = async (req, res) => {
  try {
    const [stats] = await db.query(`
            SELECT 
                u.user_id,
                CONCAT(u.first_name, ' ', u.last_name) as nom_complet,
                u.email,
                COUNT(DISTINCT CASE WHEN br.status = 'borrowed' THEN br.borrow_id END) as emprunts_actifs,
                COUNT(DISTINCT CASE WHEN br.status = 'returned' THEN br.borrow_id END) as emprunts_termines,
                COUNT(DISTINCT CASE WHEN br.status = 'overdue' THEN br.borrow_id END) as emprunts_retard,
                COALESCE(SUM(CASE WHEN f.status = 'pending' THEN f.amount ELSE 0 END), 0) as amendes_impayees
            FROM users u
            LEFT JOIN borrows br ON u.user_id = br.user_id
            LEFT JOIN fines f ON u.user_id = f.user_id
            WHERE u.role = 'user'
            GROUP BY u.user_id
            ORDER BY emprunts_actifs DESC, emprunts_termines DESC
        `);

    res.json({ statistiques: stats });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirEmpruntsRetard = async (req, res) => {
  try {
    const [retards] = await db.query(`
            SELECT 
                br.borrow_id,
                br.user_id,
                CONCAT(u.first_name, ' ', u.last_name) as nom_utilisateur,
                u.email,
                u.phone,
                b.book_id,
                b.title,
                br.due_date,
                DATEDIFF(CURDATE(), br.due_date) as jours_retard,
                (SELECT setting_value FROM settings WHERE setting_key = 'fine_per_day') * DATEDIFF(CURDATE(), br.due_date) as amende_calculee
            FROM borrows br
            JOIN users u ON br.user_id = u.user_id
            JOIN books b ON br.book_id = b.book_id
            WHERE br.status = 'borrowed' AND br.due_date < CURDATE()
            ORDER BY jours_retard DESC
        `);

    res.json({ emprunts_retard: retards });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.exporterDonnees = async (req, res) => {
  try {
    const { type } = req.query;

    let donnees = {};

    if (type === "emprunts" || !type) {
      const [emprunts] = await db.query(`
                SELECT 
                    br.borrow_id,
                    CONCAT(u.first_name, ' ', u.last_name) as utilisateur,
                    b.title as livre,
                    br.request_date as date_demande,
                    br.borrow_date as date_emprunt,
                    br.due_date as date_retour_prevue,
                    br.return_date as date_retour_effective,
                    br.status as statut
                FROM borrows br
                JOIN users u ON br.user_id = u.user_id
                JOIN books b ON br.book_id = b.book_id
                ORDER BY br.request_date DESC
            `);
      donnees.emprunts = emprunts;
    }

    if (type === "livres" || !type) {
      const [livres] = await db.query(`
                SELECT 
                    b.book_id,
                    b.isbn,
                    b.title as titre,
                    c.category_name as categorie,
                    CONCAT(a.first_name, ' ', a.last_name) as auteur,
                    b.publisher as editeur,
                    b.publication_year as annee,
                    b.total_copies as exemplaires_total,
                    b.available_copies as exemplaires_disponibles
                FROM books b
                LEFT JOIN categories c ON b.category_id = c.category_id
                LEFT JOIN authors a ON b.author_id = a.author_id
                ORDER BY b.title
            `);
      donnees.livres = livres;
    }

    if (type === "utilisateurs" || !type) {
      const [utilisateurs] = await db.query(`
                SELECT 
                    user_id,
                    CONCAT(first_name, ' ', last_name) as nom_complet,
                    email,
                    phone as telephone,
                    role,
                    status as statut,
                    created_at as date_inscription
                FROM users
                ORDER BY created_at DESC
            `);
      donnees.utilisateurs = utilisateurs;
    }

    res.json({ donnees });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirNotifications = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [notifications] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20",
      [userId],
    );

    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.marquerNotificationLue = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE notification_id = ? AND user_id = ?",
      [id, userId],
    );

    res.json({ message: "Notification marquée comme lue" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.marquerToutesNotificationsLues = async (req, res) => {
  try {
    const userId = req.user.user_id;

    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = ?",
      [userId],
    );

    res.json({
      message: "Toutes les notifications ont été marquées comme lues",
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
