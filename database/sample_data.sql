-- ===================================
-- Données de test supplémentaires
-- Système de Gestion de Bibliothèque
-- ===================================

USE library_management;

-- ===================================
-- Utilisateurs supplémentaires
-- ===================================
INSERT INTO users (first_name, last_name, email, password, phone, address, role, status) VALUES
('Sophie', 'Kouassi', 'sophie.kouassi@test.com', 'user123', '+229 66778899', 'Ouidah, Bénin', 'user', 'active'),
('Ahmed', 'Diallo', 'ahmed.diallo@test.com', 'user123', '+229 77889900', 'Calavi, Bénin', 'user', 'active'),
('Fatou', 'Traoré', 'fatou.traore@test.com', 'user123', '+229 88990011', 'Cotonou, Bénin', 'user', 'active'),
('Kofi', 'Mensah', 'kofi.mensah@test.com', 'user123', '+229 99001122', 'Porto-Novo, Bénin', 'user', 'active'),
('Aïcha', 'Sanogo', 'aicha.sanogo@test.com', 'user123', '+229 11223399', 'Abomey, Bénin', 'user', 'active'),
('Bibliothécaire', 'Principal', 'biblio@library.com', 'biblio123', '+229 22334455', 'Abomey-Calavi, Bénin', 'admin', 'active');

-- ===================================
-- Catégories supplémentaires
-- ===================================
INSERT INTO categories (category_name, description) VALUES
('Informatique', 'Programmation et technologies de l\'information'),
('Économie', 'Économie et finance'),
('Droit', 'Droit et sciences juridiques'),
('Art', 'Arts et culture'),
('Religion', 'Religions et spiritualité'),
('Cuisine', 'Gastronomie et recettes'),
('Sport', 'Sports et activités physiques'),
('Voyage', 'Guides de voyage et récits');

-- ===================================
-- Auteurs supplémentaires
-- ===================================
INSERT INTO authors (first_name, last_name, biography, nationality) VALUES
('Ahmadou', 'Kourouma', 'Écrivain ivoirien majeur', 'Ivoirienne'),
('Calixthe', 'Beyala', 'Écrivaine camerounaise', 'Camerounaise'),
('Wole', 'Soyinka', 'Prix Nobel de littérature nigérian', 'Nigériane'),
('Tahar', 'Ben Jelloun', 'Écrivain marocain', 'Marocaine'),
('Ken', 'Bugul', 'Écrivaine sénégalaise', 'Sénégalaise'),
('Alain', 'Mabanckou', 'Écrivain franco-congolais', 'Congolaise'),
('Scholastique', 'Mukasonga', 'Écrivaine rwandaise', 'Rwandaise'),
('Ngugi', 'wa Thiong\'o', 'Écrivain kenyan', 'Kenyane');

-- ===================================
-- Livres supplémentaires
-- ===================================
INSERT INTO books (isbn, title, category_id, author_id, publisher, publication_year, language, pages, description, total_copies, available_copies) VALUES
('978-2-02-023-847-4', 'Les Soleils des indépendances', 1, 9, 'Seuil', 1970, 'Français', 176, 'Roman sur l\'Afrique postcoloniale', 2, 2),
('978-2-226-06-577-8', 'Le Petit Prince de Belleville', 1, 10, 'Albin Michel', 1992, 'Français', 300, 'Roman sur l\'immigration africaine en France', 2, 2),
('978-0-393-08-008-3', 'Death and the King\'s Horseman', 1, 11, 'Norton', 1975, 'Anglais', 123, 'Pièce de théâtre nigériane', 1, 1),
('978-2-02-008-860-6', 'L\'Enfant de sable', 1, 12, 'Seuil', 1985, 'Français', 208, 'Roman marocain sur l\'identité', 2, 2),
('978-2-708-70-566-9', 'Le Baobab fou', 1, 13, 'Présence Africaine', 1983, 'Français', 175, 'Autobiographie sénégalaise', 1, 1),
('978-2-02-096-490-8', 'Verre Cassé', 1, 14, 'Seuil', 2005, 'Français', 201, 'Roman congolais contemporain', 2, 2),
('978-2-07-046-127-8', 'Notre-Dame du Nil', 1, 15, 'Gallimard', 2012, 'Français', 224, 'Roman sur le Rwanda précolonial', 1, 1),
('978-0-435-90-803-3', 'Weep Not, Child', 1, 16, 'Heinemann', 1964, 'Anglais', 156, 'Roman kenyan sur la colonisation', 1, 1),
('978-2-253-93-101-5', 'Voyage au centre de la Terre', 2, 2, 'Le Livre de Poche', 1864, 'Français', 384, 'Aventure scientifique de Jules Verne', 2, 2),
('978-2-07-037-572-1', 'Candide', 5, 1, 'Gallimard', 1759, 'Français', 160, 'Conte philosophique de Voltaire', 2, 2);

-- Mise à jour des IDs d'auteurs (car Voltaire n'est pas dans la liste)
-- On va d'abord ajouter Voltaire
INSERT INTO authors (first_name, last_name, biography, nationality) VALUES
('Voltaire', '', 'Philosophe des Lumières', 'Française');

-- Mettre à jour le dernier livre
UPDATE books SET author_id = LAST_INSERT_ID() WHERE isbn = '978-2-07-037-572-1';

-- ===================================
-- Exemplaires pour les nouveaux livres
-- ===================================
INSERT INTO book_copies (book_id, copy_number, status, condition_status, acquisition_date) VALUES
-- Les Soleils des indépendances (livre 9)
(9, 'SI-001', 'available', 'excellent', '2024-02-10'),
(9, 'SI-002', 'available', 'good', '2024-02-10'),
-- Le Petit Prince de Belleville (livre 10)
(10, 'PPB-001', 'available', 'excellent', '2024-02-10'),
(10, 'PPB-002', 'available', 'good', '2024-02-10'),
-- Death and the King's Horseman (livre 11)
(11, 'DKH-001', 'available', 'excellent', '2024-02-12'),
-- L'Enfant de sable (livre 12)
(12, 'ES-001', 'available', 'excellent', '2024-02-12'),
(12, 'ES-002', 'available', 'good', '2024-02-12'),
-- Le Baobab fou (livre 13)
(13, 'BF-001', 'available', 'excellent', '2024-02-15'),
-- Verre Cassé (livre 14)
(14, 'VC-001', 'available', 'excellent', '2024-02-15'),
(14, 'VC-002', 'available', 'good', '2024-02-15'),
-- Notre-Dame du Nil (livre 15)
(15, 'NDN-001', 'available', 'excellent', '2024-02-15'),
-- Weep Not, Child (livre 16)
(16, 'WNC-001', 'available', 'good', '2024-02-18'),
-- Voyage au centre de la Terre (livre 17)
(17, 'VCT-001', 'available', 'excellent', '2024-02-18'),
(17, 'VCT-002', 'available', 'good', '2024-02-18'),
-- Candide (livre 18)
(18, 'CAN-001', 'available', 'excellent', '2024-02-18'),
(18, 'CAN-002', 'available', 'good', '2024-02-18');

-- ===================================
-- Demandes d'emprunt (quelques exemples)
-- ===================================
INSERT INTO borrows (user_id, copy_id, book_id, borrow_date, due_date, status, approved_by) VALUES
-- Emprunts approuvés et en cours
(2, 1, 1, '2024-02-01', '2024-02-15', 'borrowed', 1),
(3, 5, 3, '2024-02-03', '2024-02-17', 'borrowed', 1),
(4, 13, 6, '2024-02-05', '2024-02-19', 'borrowed', 1),
-- Demandes en attente
(5, 10, 5, NULL, NULL, 'pending', NULL),
(6, 15, 7, NULL, NULL, 'pending', NULL),
-- Emprunts terminés (historique)
(2, 9, 5, '2024-01-10', '2024-01-24', 'returned', 1),
(3, 7, 4, '2024-01-15', '2024-01-29', 'returned', 1);

-- Mettre à jour la date de retour pour les emprunts retournés
UPDATE borrows SET return_date = '2024-01-23' WHERE borrow_id = 6;
UPDATE borrows SET return_date = '2024-01-28' WHERE borrow_id = 7;

-- ===================================
-- Réservations
-- ===================================
INSERT INTO reservations (user_id, book_id, expiry_date, status) VALUES
(4, 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'active'),
(5, 6, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'active');

-- ===================================
-- Avis et notes
-- ===================================
INSERT INTO reviews (user_id, book_id, rating, comment) VALUES
(2, 5, 5, 'Un chef-d\'œuvre intemporel ! Magnifique histoire.'),
(3, 4, 4, 'Très touchant et bien écrit. Je recommande vivement.'),
(2, 1, 5, 'Une fresque historique époustouflante.'),
(4, 6, 5, 'Magique ! J\'ai adoré chaque page.');

-- ===================================
-- Notifications
-- ===================================
INSERT INTO notifications (user_id, type, title, message, related_id) VALUES
(2, 'due_date', 'Date de retour proche', 'Le livre "Les Misérables" doit être retourné dans 2 jours.', 1),
(3, 'due_date', 'Date de retour proche', 'Le livre "Things Fall Apart" doit être retourné dans 4 jours.', 2),
(5, 'general', 'Bienvenue', 'Bienvenue dans notre bibliothèque en ligne !', NULL),
(6, 'general', 'Bienvenue', 'Bienvenue dans notre bibliothèque en ligne !', NULL);

-- ===================================
-- Afficher les statistiques
-- ===================================
SELECT 'Données de test insérées avec succès!' as Message;
SELECT COUNT(*) as 'Nombre d\'utilisateurs' FROM users;
SELECT COUNT(*) as 'Nombre de livres' FROM books;
SELECT COUNT(*) as 'Nombre d\'exemplaires' FROM book_copies;
SELECT COUNT(*) as 'Nombre d\'emprunts' FROM borrows;
SELECT COUNT(*) as 'Nombre de réservations' FROM reservations;
SELECT COUNT(*) as 'Nombre d\'avis' FROM reviews;