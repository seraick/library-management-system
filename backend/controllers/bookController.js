const db = require("../config/db");

exports.obtenirTousLesLivres = async (req, res) => {
  try {
    const { categorie, auteur, recherche, disponible } = req.query;

    let query = `
            SELECT b.*, c.category_name, 
                   CONCAT(a.first_name, ' ', a.last_name) as auteur_nom,
                   COALESCE(AVG(r.rating), 0) as note_moyenne,
                   COUNT(DISTINCT r.review_id) as nombre_avis
            FROM books b
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN reviews r ON b.book_id = r.book_id
            WHERE 1=1
        `;

    const params = [];

    if (categorie) {
      query += " AND b.category_id = ?";
      params.push(categorie);
    }

    if (auteur) {
      query += " AND b.author_id = ?";
      params.push(auteur);
    }

    if (recherche) {
      query += " AND (b.title LIKE ? OR b.description LIKE ? OR b.isbn LIKE ?)";
      const searchTerm = `%${recherche}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (disponible === "true") {
      query += " AND b.available_copies > 0";
    }

    query += " GROUP BY b.book_id ORDER BY b.title";

    const [livres] = await db.query(query, params);
    res.json({ livres });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirLivreParId = async (req, res) => {
  try {
    const { id } = req.params;

    const [livres] = await db.query(
      `
            SELECT b.*, c.category_name, 
                   CONCAT(a.first_name, ' ', a.last_name) as auteur_nom,
                   a.biography as auteur_bio,
                   COALESCE(AVG(r.rating), 0) as note_moyenne,
                   COUNT(DISTINCT r.review_id) as nombre_avis
            FROM books b
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN reviews r ON b.book_id = r.book_id
            WHERE b.book_id = ?
            GROUP BY b.book_id
        `,
      [id],
    );

    if (livres.length === 0) {
      return res.status(404).json({ message: "Livre non trouvé" });
    }

    const [avis] = await db.query(
      `
            SELECT r.*, CONCAT(u.first_name, ' ', u.last_name) as nom_utilisateur
            FROM reviews r
            JOIN users u ON r.user_id = u.user_id
            WHERE r.book_id = ?
            ORDER BY r.created_at DESC
        `,
      [id],
    );

    res.json({ livre: livres[0], avis });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.ajouterLivre = async (req, res) => {
  try {
    const {
      isbn,
      titre,
      categorieId,
      auteurId,
      editeur,
      anneePublication,
      langue,
      pages,
      description,
      nombreExemplaires,
    } = req.body;

    const [resultat] = await db.query(
      `INSERT INTO books (isbn, title, category_id, author_id, publisher, publication_year, language, pages, description, total_copies, available_copies)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        isbn,
        titre,
        categorieId,
        auteurId,
        editeur,
        anneePublication,
        langue,
        pages,
        description,
        nombreExemplaires,
        nombreExemplaires,
      ],
    );

    const bookId = resultat.insertId;

    for (let i = 1; i <= nombreExemplaires; i++) {
      const numeroExemplaire = `${isbn}-${String(i).padStart(3, "0")}`;
      await db.query(
        "INSERT INTO book_copies (book_id, copy_number, acquisition_date) VALUES (?, ?, CURDATE())",
        [bookId, numeroExemplaire],
      );
    }

    res
      .status(201)
      .json({ message: "Livre ajouté avec succès", livreId: bookId });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'ajout", error: error.message });
  }
};

exports.modifierLivre = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      titre,
      categorieId,
      auteurId,
      editeur,
      anneePublication,
      langue,
      pages,
      description,
      nombreExemplaires,
      ancienTotalExemplaires,
    } = req.body;

    let availableCopies;

    // Récupérer available_copies actuel de la base de données
    const [livres] = await db.query(
      "SELECT available_copies FROM books WHERE book_id = ?",
      [id],
    );

    if (livres.length === 0) {
      return res.status(404).json({ message: "Livre non trouvé" });
    }

    const disponibleActuel = livres[0].available_copies;

    // Si on modifie le nombre d'exemplaires, ajuster available_copies
    if (
      nombreExemplaires &&
      ancienTotalExemplaires &&
      parseInt(nombreExemplaires) !== parseInt(ancienTotalExemplaires)
    ) {
      const difference =
        parseInt(nombreExemplaires) - parseInt(ancienTotalExemplaires);
      availableCopies = Math.max(0, disponibleActuel + difference);
    } else {
      availableCopies = disponibleActuel;
    }

    await db.query(
      `UPDATE books SET title = ?, category_id = ?, author_id = ?, publisher = ?, publication_year = ?, language = ?, pages = ?, description = ?, total_copies = ?, available_copies = ?
             WHERE book_id = ?`,
      [
        titre,
        categorieId,
        auteurId,
        editeur,
        anneePublication,
        langue,
        pages,
        description,
        nombreExemplaires,
        availableCopies,
        id,
      ],
    );

    res.json({ message: "Livre modifié avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la modification",
      error: error.message,
    });
  }
};

exports.supprimerLivre = async (req, res) => {
  try {
    const { id } = req.params;

    const [empruntsActifs] = await db.query(
      'SELECT COUNT(*) as count FROM borrows WHERE book_id = ? AND status IN ("borrowed", "pending", "approved")',
      [id],
    );

    if (empruntsActifs[0].count > 0) {
      return res.status(400).json({
        message: "Impossible de supprimer un livre avec des emprunts actifs",
      });
    }

    await db.query("DELETE FROM books WHERE book_id = ?", [id]);
    res.json({ message: "Livre supprimé avec succès" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la suppression", error: error.message });
  }
};

exports.ajouterAvis = async (req, res) => {
  try {
    const { id } = req.params;
    const { note, commentaire } = req.body;
    const userId = req.user.user_id;

    const [existant] = await db.query(
      "SELECT review_id FROM reviews WHERE user_id = ? AND book_id = ?",
      [userId, id],
    );

    if (existant.length > 0) {
      await db.query(
        "UPDATE reviews SET rating = ?, comment = ? WHERE user_id = ? AND book_id = ?",
        [note, commentaire, userId, id],
      );
      return res.json({ message: "Avis modifié avec succès" });
    }

    await db.query(
      "INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)",
      [userId, id, note, commentaire],
    );

    res.status(201).json({ message: "Avis ajouté avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de l'ajout de l'avis",
      error: error.message,
    });
  }
};

exports.obtenirCategories = async (req, res) => {
  try {
    const [categories] = await db.query(
      "SELECT * FROM categories ORDER BY category_name",
    );
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

exports.obtenirAuteurs = async (req, res) => {
  try {
    const [auteurs] = await db.query(
      "SELECT * FROM authors ORDER BY last_name, first_name",
    );
    res.json({ auteurs });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
