
DROP DATABASE IF EXISTS library_management;

CREATE DATABASE library_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE library_management;

-- Table: users (Utilisateurs)
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role ENUM('user', 'admin') DEFAULT 'user',
    status ENUM('active', 'suspended', 'inactive') DEFAULT 'active',
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: categories (Catégories de livres)
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: authors (Auteurs)
CREATE TABLE authors (
    author_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    biography TEXT,
    birth_date DATE,
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_author_name (last_name, first_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: books (Livres)
CREATE TABLE books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(255) NOT NULL,
    category_id INT,
    author_id INT,
    publisher VARCHAR(255),
    publication_year INT,
    language VARCHAR(50) DEFAULT 'Français',
    pages INT,
    description TEXT,
    cover_image VARCHAR(255),
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    FOREIGN KEY (author_id) REFERENCES authors(author_id) ON DELETE SET NULL,
    INDEX idx_title (title),
    INDEX idx_isbn (isbn),
    INDEX idx_category (category_id),
    INDEX idx_author (author_id),
    INDEX idx_available (available_copies)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: book_copies (Exemplaires de livres)
CREATE TABLE book_copies (
    copy_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    copy_number VARCHAR(50) UNIQUE NOT NULL,
    status ENUM('available', 'borrowed', 'reserved', 'maintenance', 'lost') DEFAULT 'available',
    condition_status ENUM('excellent', 'good', 'fair', 'poor') DEFAULT 'good',
    acquisition_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    INDEX idx_book (book_id),
    INDEX idx_status (status),
    INDEX idx_copy_number (copy_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: borrows (Emprunts)
CREATE TABLE borrows (
    borrow_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    copy_id INT NOT NULL,
    book_id INT NOT NULL,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    borrow_date DATE,
    due_date DATE,
    return_date DATE,
    extended_count INT DEFAULT 0,
    status ENUM('pending', 'approved', 'rejected', 'borrowed', 'returned', 'overdue') DEFAULT 'pending',
    notes TEXT,
    approved_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (copy_id) REFERENCES book_copies(copy_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_copy (copy_id),
    INDEX idx_book (book_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    INDEX idx_return_date (return_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: reservations (Réservations)
CREATE TABLE reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    reservation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_date DATE,
    status ENUM('active', 'fulfilled', 'expired', 'cancelled') DEFAULT 'active',
    notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_book (book_id),
    INDEX idx_status (status),
    INDEX idx_expiry_date (expiry_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: reviews (Avis et notes)
CREATE TABLE reviews (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_book_review (user_id, book_id),
    INDEX idx_book (book_id),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fines (Amendes)
CREATE TABLE fines (
    fine_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    borrow_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    reason TEXT,
    status ENUM('pending', 'paid', 'waived') DEFAULT 'pending',
    issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (borrow_id) REFERENCES borrows(borrow_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_borrow (borrow_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: password_reset_codes (Codes de réinitialisation de mot de passe)
CREATE TABLE password_reset_codes (
    reset_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_code (code),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: notifications (Notifications)
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('due_date', 'overdue', 'reservation', 'approval', 'rejection', 'fine', 'general') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    related_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_type (type),
    INDEX idx_read (is_read),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: subscription_plans (Plans d'abonnement)
-- ============================================================
CREATE TABLE subscription_plans (
    plan_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    duration_days INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'XOF',
    features TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    flutterwave_plan_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_duration (duration_days)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: subscriptions (Abonnements actifs)
-- ============================================================
CREATE TABLE subscriptions (
    subscription_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    status ENUM('active', 'cancelled', 'expired', 'trial', 'pending') DEFAULT 'pending',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    free_trial_used BOOLEAN DEFAULT FALSE,
    auto_renew BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(plan_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date),
    INDEX idx_active_user (user_id, status, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: payments (Historique des paiements)
-- ============================================================
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subscription_id INT,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'XOF',
    payment_method ENUM('mobile_money', 'card', 'bank_transfer', 'trial') NOT NULL,
    provider ENUM('flutterwave', 'trial') DEFAULT 'flutterwave',
    provider_transaction_id VARCHAR(255),
    flutterwave_payment_id VARCHAR(255),
    status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded') DEFAULT 'pending',
    phone_number VARCHAR(20),
    provider_reference VARCHAR(255),
    metadata TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(subscription_id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_provider (provider),
    INDEX idx_flutterwave (flutterwave_payment_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: user_cards (Cartes bancaires enregistrées pour essai gratuit)
-- ============================================================
CREATE TABLE user_cards (
    card_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    card_type ENUM('visa', 'mastercard', 'mtn', 'moov', 'wave', 'orange') NOT NULL,
    last_four VARCHAR(4),
    provider_reference VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    trial_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_trial_used (trial_used)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: payment_callbacks (Callbacks Flutterwave)
-- ============================================================
CREATE TABLE payment_callbacks (
    callback_id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT,
    flutterwave_event_type VARCHAR(100),
    flutterwave_event_id VARCHAR(255),
    raw_data TEXT,
    processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(payment_id) ON DELETE CASCADE,
    INDEX idx_event (flutterwave_event_id),
    INDEX idx_processed (processed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: settings (Mise à jour avec paramètres de paiement)
-- ============================================================
-- Vider la table settings avant d'insérer les valeurs par défaut
DELETE FROM settings;

INSERT INTO settings (setting_key, setting_value, description) VALUES
('borrow_duration_days', '14', 'Durée d\'emprunt en jours'),
('max_borrows_per_user', '5', 'Nombre maximum d\'emprunts par utilisateur'),
('max_extensions', '2', 'Nombre maximum de prolongations'),
('extension_duration_days', '7', 'Durée de prolongation en jours'),
('fine_per_day', '0.50', 'Amende par jour de retard (en unité monétaire)'),
('reservation_expiry_days', '3', 'Durée de validité d\'une réservation en jours'),
('max_reservations_per_user', '3', 'Nombre maximum de réservations par utilisateur'),
('subscription_required', 'true', 'L\'abonnement est requis pour emprunter'),
('free_trial_days', '7', 'Durée de l\'essai gratuit en jours'),
('flutterwave_public_key', '', 'Clé publique Flutterwave'),
('flutterwave_secret_key', '', 'Clé secrète Flutterwave'),
('flutterwave_encryption_key', '', 'Clé de chiffrement Flutterwave'),
('flutterwave_environment', 'test', 'Environnement Flutterwave (test/live)');

-- ============================================================
-- PLANS D'ABONNEMENT PAR DÉFAUT
-- ============================================================
INSERT INTO subscription_plans (name, description, duration_days, price, currency, features) VALUES
('Mensuel', 'Abonnement mensuel - Accès illimité aux emprunts', 30, 1500, 'XOF', 'Accès illimité aux livres|5 emprunts simultanés|Prolongations gratuites|Notifications instantanées'),
('Annuel', 'Abonnement annuel - Économisez 17%!', 365, 15000, 'XOF', 'Accès illimité aux livres|5 emprunts simultanés|Prolongations gratuites|Notifications instantáneas|Réservation prioritaire|Support prioritaire');

-- ============================================================
-- DONNÉES DE TEST
-- ============================================================

-- Utilisateurs de test
INSERT INTO users (first_name, last_name, email, password, phone, address, role, status) VALUES
('Admin', 'Système', 'admin@library.com', 'admin123', '+229 12345678', 'Abomey-Calavi, Bénin', 'admin', 'active'),
('Jean', 'Dupont', 'jean.dupont@test.com', 'user123', '+229 98765432', 'Cotonou, Bénin', 'user', 'active'),
('Marie', 'Martin', 'marie.martin@test.com', 'user123', '+229 11223344', 'Porto-Novo, Bénin', 'user', 'active'),
('Pierre', 'Bernard', 'pierre.bernard@test.com', 'user123', '+229 55667788', 'Parakou, Bénin', 'user', 'active');

-- Catégories
INSERT INTO categories (category_name, description) VALUES
('Roman', 'Romans et littérature générale'),
('Science-Fiction', 'Science-fiction et fantastique'),
('Histoire', 'Livres historiques'),
('Sciences', 'Sciences et technologies'),
('Philosophie', 'Philosophie et pensée'),
('Jeunesse', 'Livres pour enfants et adolescents'),
('Biographie', 'Biographies et autobiographies'),
('Développement personnel', 'Développement personnel et coaching');

-- Auteurs
INSERT INTO authors (first_name, last_name, biography, nationality) VALUES
('Victor', 'Hugo', 'Écrivain français majeur du XIXe siècle', 'Française'),
('Jules', 'Verne', 'Pionnier de la science-fiction', 'Française'),
('Chinua', 'Achebe', 'Écrivain nigérian célèbre', 'Nigériane'),
('Mariama', 'Bâ', 'Écrivaine sénégalaise', 'Sénégalaise'),
('Antoine', 'de Saint-Exupéry', 'Écrivain et aviateur français', 'Française'),
('J.K.', 'Rowling', 'Auteure de Harry Potter', 'Britannique'),
('Paulo', 'Coelho', 'Écrivain brésilien', 'Brésilienne'),
('Amin', 'Maalouf', 'Écrivain franco-libanais', 'Libanaise');

-- Livres
INSERT INTO books (isbn, title, category_id, author_id, publisher, publication_year, language, pages, description, total_copies, available_copies) VALUES
('978-2-07-036-822-8', 'Les Misérables', 1, 1, 'Gallimard', 1862, 'Français', 1488, 'Chef-d\'œuvre de Victor Hugo sur la France du XIXe siècle', 3, 3),
('978-2-253-00-611-9', 'Vingt mille lieues sous les mers', 2, 2, 'Le Livre de Poche', 1870, 'Français', 592, 'Voyage extraordinaire sous les océans', 2, 2),
('978-0-385-47-454-2', 'Things Fall Apart', 1, 3, 'Heinemann', 1958, 'Anglais', 209, 'Roman sur le Nigeria précolonial', 2, 2),
('978-2-209-05-968-1', 'Une si longue lettre', 1, 4, 'Le Serpent à Plumes', 1980, 'Français', 131, 'Roman épistolaire sénégalais', 2, 2),
('978-2-07-061-275-8', 'Le Petit Prince', 6, 5, 'Gallimard', 1943, 'Français', 96, 'Conte philosophique et poétique', 4, 4),
('978-0-439-13-959-0', 'Harry Potter à l\'école des sorciers', 2, 6, 'Gallimard', 1997, 'Français', 320, 'Premier tome de la saga Harry Potter', 3, 3),
('978-0-06-112-241-5', 'L\'Alchimiste', 8, 7, 'Flammarion', 1988, 'Français', 213, 'Quête spirituelle et développement personnel', 2, 2),
('978-2-253-04-931-4', 'Léon l\'Africain', 3, 8, 'Le Livre de Poche', 1986, 'Français', 500, 'Roman historique sur le XVIe siècle', 2, 2);

-- Exemplaires de livres
INSERT INTO book_copies (book_id, copy_number, status, condition_status, acquisition_date) VALUES
-- Les Misérables (3 exemplaires)
(1, 'LM-001', 'available', 'excellent', '2024-01-15'),
(1, 'LM-002', 'available', 'good', '2024-01-15'),
(1, 'LM-003', 'available', 'good', '2024-01-15'),
-- Vingt mille lieues sous les mers (2 exemplaires)
(2, 'VM-001', 'available', 'excellent', '2024-01-20'),
(2, 'VM-002', 'available', 'good', '2024-01-20'),
-- Things Fall Apart (2 exemplaires)
(3, 'TFA-001', 'available', 'excellent', '2024-02-01'),
(3, 'TFA-002', 'available', 'good', '2024-02-01'),
-- Une si longue lettre (2 exemplaires)
(4, 'USL-001', 'available', 'excellent', '2024-02-01'),
(4, 'USL-002', 'available', 'good', '2024-02-01'),
-- Le Petit Prince (4 exemplaires)
(5, 'PP-001', 'available', 'excellent', '2024-01-10'),
(5, 'PP-002', 'available', 'good', '2024-01-10'),
(5, 'PP-003', 'available', 'good', '2024-01-10'),
(5, 'PP-004', 'available', 'fair', '2024-01-10'),
-- Harry Potter (3 exemplaires)
(6, 'HP-001', 'available', 'excellent', '2024-01-25'),
(6, 'HP-002', 'available', 'good', '2024-01-25'),
(6, 'HP-003', 'available', 'good', '2024-01-25'),
-- L'Alchimiste (2 exemplaires)
(7, 'ALC-001', 'available', 'excellent', '2024-02-05'),
(7, 'ALC-002', 'available', 'good', '2024-02-05'),
-- Léon l'Africain (2 exemplaires)
(8, 'LA-001', 'available', 'excellent', '2024-02-05'),
(8, 'LA-002', 'available', 'good', '2024-02-05');


-- Vue: Statistiques des livres
CREATE VIEW book_statistics AS
SELECT 
    b.book_id,
    b.title,
    b.total_copies,
    b.available_copies,
    COUNT(DISTINCT br.borrow_id) as total_borrows,
    COUNT(DISTINCT CASE WHEN br.status = 'borrowed' THEN br.borrow_id END) as current_borrows,
    COALESCE(AVG(r.rating), 0) as average_rating,
    COUNT(DISTINCT r.review_id) as total_reviews
FROM books b
LEFT JOIN borrows br ON b.book_id = br.book_id
LEFT JOIN reviews r ON b.book_id = r.book_id
GROUP BY b.book_id, b.title, b.total_copies, b.available_copies;

-- Vue: Statistiques des utilisateurs
CREATE VIEW user_statistics AS
SELECT 
    u.user_id,
    u.first_name,
    u.last_name,
    u.email,
    COUNT(DISTINCT CASE WHEN br.status = 'borrowed' THEN br.borrow_id END) as current_borrows,
    COUNT(DISTINCT CASE WHEN br.status = 'returned' THEN br.borrow_id END) as completed_borrows,
    COUNT(DISTINCT CASE WHEN br.status = 'overdue' THEN br.borrow_id END) as overdue_borrows,
    COALESCE(SUM(CASE WHEN f.status = 'pending' THEN f.amount ELSE 0 END), 0) as pending_fines,
    COUNT(DISTINCT res.reservation_id) as active_reservations
FROM users u
LEFT JOIN borrows br ON u.user_id = br.user_id
LEFT JOIN fines f ON u.user_id = f.user_id
LEFT JOIN reservations res ON u.user_id = res.user_id AND res.status = 'active'
WHERE u.role = 'user'
GROUP BY u.user_id, u.first_name, u.last_name, u.email;

-- Vue: Emprunts en retard
CREATE VIEW overdue_borrows AS
SELECT 
    br.borrow_id,
    br.user_id,
    CONCAT(u.first_name, ' ', u.last_name) as user_name,
    u.email,
    u.phone,
    b.book_id,
    b.title,
    br.due_date,
    DATEDIFF(CURDATE(), br.due_date) as days_overdue,
    (SELECT setting_value FROM settings WHERE setting_key = 'fine_per_day') * DATEDIFF(CURDATE(), br.due_date) as calculated_fine
FROM borrows br
INNER JOIN users u ON br.user_id = u.user_id
INNER JOIN books b ON br.book_id = b.book_id
WHERE br.status = 'borrowed' AND br.due_date < CURDATE();


-- Trigger: Mettre à jour available_copies lors d'un emprunt
DELIMITER //
CREATE TRIGGER after_borrow_status_change
AFTER UPDATE ON borrows
FOR EACH ROW
BEGIN
    IF NEW.status = 'borrowed' AND OLD.status = 'approved' THEN
        UPDATE books SET available_copies = available_copies - 1 WHERE book_id = NEW.book_id;
        UPDATE book_copies SET status = 'borrowed' WHERE copy_id = NEW.copy_id;
    END IF;
    
    IF NEW.status = 'returned' AND OLD.status = 'borrowed' THEN
        UPDATE books SET available_copies = available_copies + 1 WHERE book_id = NEW.book_id;
        UPDATE book_copies SET status = 'available' WHERE copy_id = NEW.copy_id;
    END IF;
END//
DELIMITER ;

-- Trigger: Créer une notification lors d'un changement de statut d'emprunt
DELIMITER //
CREATE TRIGGER after_borrow_status_notification
AFTER UPDATE ON borrows
FOR EACH ROW
BEGIN
    IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
        INSERT INTO notifications (user_id, type, title, message, related_id)
        VALUES (NEW.user_id, 'approval', 'Demande approuvée', 
                'Votre demande d\'emprunt a été approuvée. Vous pouvez venir récupérer le livre.', 
                NEW.borrow_id);
    END IF;
    
    IF NEW.status = 'rejected' AND OLD.status = 'pending' THEN
        INSERT INTO notifications (user_id, type, title, message, related_id)
        VALUES (NEW.user_id, 'rejection', 'Demande rejetée', 
                'Votre demande d\'emprunt a été rejetée.', 
                NEW.borrow_id);
    END IF;
END//
DELIMITER ;


-- Procédure: Calculer et créer automatiquement les amendes pour les retards
DELIMITER //
CREATE PROCEDURE calculate_overdue_fines()
BEGIN
    DECLARE fine_per_day DECIMAL(10,2);
    
    SELECT setting_value INTO fine_per_day 
    FROM settings WHERE setting_key = 'fine_per_day';
    
    INSERT INTO fines (user_id, borrow_id, amount, reason, status)
    SELECT 
        br.user_id,
        br.borrow_id,
        fine_per_day * DATEDIFF(CURDATE(), br.due_date) as amount,
        CONCAT('Retard de ', DATEDIFF(CURDATE(), br.due_date), ' jour(s)') as reason,
        'pending' as status
    FROM borrows br
    WHERE br.status = 'borrowed' 
    AND br.due_date < CURDATE()
    AND NOT EXISTS (
        SELECT 1 FROM fines f 
        WHERE f.borrow_id = br.borrow_id 
        AND f.status = 'pending'
    );
    
    UPDATE borrows SET status = 'overdue' 
    WHERE status = 'borrowed' AND due_date < CURDATE();
END//
DELIMITER ;

-- Procédure: Vérifier et expirer les réservations
DELIMITER //
CREATE PROCEDURE expire_old_reservations()
BEGIN
    UPDATE reservations 
    SET status = 'expired'
    WHERE status = 'active' 
    AND expiry_date < CURDATE();
END//
DELIMITER ;



-- Activer le scheduler d'événements
SET GLOBAL event_scheduler = ON;

-- Événement: Calculer les amendes quotidiennement
CREATE EVENT IF NOT EXISTS daily_fine_calculation
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY
DO
    CALL calculate_overdue_fines();

-- Événement: Expirer les réservations quotidiennement
CREATE EVENT IF NOT EXISTS daily_reservation_expiry
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY
DO
    CALL expire_old_reservations();


-- Afficher un message de succès
SELECT 'Base de données créée avec succès!' as Message;
SELECT COUNT(*) as 'Nombre de tables' FROM information_schema.tables WHERE table_schema = 'library_management';