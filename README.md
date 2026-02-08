# 📚 Système de Gestion de Bibliothèque

Un système de gestion de bibliothèque complet avec authentification, gestion des livres, emprunts, et tableau de bord administrateur.

## 🏗️ Architecture du Projet

```
library-management-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # Configuration de la base de données
│   ├── controllers/
│   │   ├── authController.js     # Contrôleur d'authentification
│   │   ├── bookController.js     # Contrôleur des livres
│   │   ├── borrowController.js   # Contrôleur des emprunts
│   │   ├── statsController.js    # Contrôleur des statistiques
│   │   └── userController.js     # Contrôleur des utilisateurs
│   ├── middleware/
│   │   └── auth.js               # Middleware d'authentification
│   ├── routes/
│   │   ├── authRoutes.js         # Routes d'authentification
│   │   ├── bookRoutes.js         # Routes des livres
│   │   ├── borrowRoutes.js       # Routes des emprunts
│   │   ├── statsRoutes.js        # Routes des statistiques
│   │   └── userRoutes.js         # Routes des utilisateurs
│   ├── utils/
│   │   └── email.js              # Utilitaires email
│   └── server.js                 # Point d'entrée du serveur
├── database/
│   ├── shema.sql                 # Schéma de la base de données
│   └── sample_data.sql           # Données de test
├── frontend/
│   ├── assets/
│   │   └── images/               # Images des livres
│   ├── css/
│   │   └── style.css             # Styles CSS
│   ├── js/
│   │   ├── admin.js              # Scripts admin
│   │   └── auth.js               # Scripts d'authentification
│   └── pages/
│       ├── index.html            # Page d'accueil
│       ├── login.html            # Connexion
│       ├── register.html        # Inscription
│       ├── search.html           # Recherche de livres
│       ├── contact.html          # Contact
│       ├── admin-dashboard.html  # Tableau de bord admin
│       └── user-dashboard.html   # Tableau de bord utilisateur
├── .env                          # Variables d'environnement
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Installation

### Prérequis

- **Node.js** (version 14 ou supérieure)
- **MySQL** (version 8.0 ou supérieure)
- **npm** ou **yarn**

### Étapes d'installation

1. **Cloner le projet**

   ```bash
   git clone <url-du-repo>
   cd library-management-system
   ```

2. **Installer les dépendances**

   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   ```bash
   cp .env.example .env
   ```

   Modifier le fichier `.env` avec vos paramètres :

   ```env
   # Configuration du serveur
   PORT=3000
   NODE_ENV=development

   # Configuration de la base de données MySQL
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=votre_mot_de_passe
   DB_NAME=library_management
   DB_PORT=3306

   # Configuration email (pour les notifications)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=votre_email@gmail.com
   EMAIL_PASSWORD=votre_mot_de_passe_app
   ```

## 📦 Configuration de la Base de Données

### Créer la base de données

1. Ouvrir MySQL (via MySQL Workbench, phpMyAdmin, ou ligne de commande)

2. Exécuter le script de création :

   ```bash
   mysql -u root -p < database/shema.sql
   ```

   Ou copier-coller le contenu de `database/shema.sql` dans votre outil MySQL.

### Vérifier l'installation

La base de données contient :

- ✅ 8 tables principales (users, categories, authors, books, book_copies, borrows, reservations, reviews, fines, notifications, settings)
- ✅ 4 utilisateurs de test (1 admin, 3 utilisateurs)
- ✅ 8 livres avec couvertures
- ✅ 24 exemplaires de livres
- ✅ 8 catégories et 8 auteurs
- ✅ 3 vues pour les statistiques
- ✅ 2 triggers pour la mise à jour automatique
- ✅ 2 procédures stockées pour les amendes et expirations
- ✅ 2 événements programmés quotidiennement

## ▶️ Lancer le Projet

### Mode développement

```bash
npm run dev
```

Ou avec nodemon :

```bash
npm install -g nodemon
nodemon server.js
```

### Mode production

```bash
npm start
```

### Accéder à l'application

- **URL de l'application** : http://localhost:3000
- **API Base URL** : http://localhost:3000/api

## 👥 Comptes de Test

| Rôle        | Email                   | Mot de passe | Description                  |
| ----------- | ----------------------- | ------------ | ---------------------------- |
| Admin       | admin@library.com       | admin123     | Accès complet administrateur |
| Utilisateur | jean.dupont@test.com    | user123      | Emprunteur régulier          |
| Utilisateur | marie.martin@test.com   | user123      | Emprunteur régulier          |
| Utilisateur | pierre.bernard@test.com | user123      | Emprunteur régulier          |

## 📚 Fonctionnalités

### Utilisateurs

- Inscription / Connexion
- Profil utilisateur
- Historique des emprunts
- Réservation de livres
- Notation et avis

### Administration

- Gestion des livres (CRUD)
- Gestion des utilisateurs
- Gestion des emprunts
- Tableau de bord statistiques
- Gestion des amendes
- Configuration du système

### Système d'emprunt

- Demande d'emprunt
- Prolongation (max 2 fois)
- Retour de livres
- Réservation de livres indisponibles
- Notifications de retard
- Calcul automatique des amendes (0.50€/jour)

## 🔧 Configuration du Système

Les paramètres configurables se trouvent dans la table `settings` :

| Paramètre                 | Valeur par défaut | Description                        |
| ------------------------- | ----------------- | ---------------------------------- |
| borrow_duration_days      | 14                | Durée d'emprunt en jours           |
| max_borrows_per_user      | 5                 | Maximum d'emprunts simultanés      |
| max_extensions            | 2                 | Nombre de prolongations autorisées |
| extension_duration_days   | 7                 | Durée de prolongation              |
| fine_per_day              | 0.50              | Amende par jour de retard          |
| reservation_expiry_days   | 3                 | Validité des réservations          |
| max_reservations_per_user | 3                 | Maximum de réservations            |

## 📡 Points d'API

### Authentification

| Méthode | Endpoint                  | Description                   |
| ------- | ------------------------- | ----------------------------- |
| POST    | /api/auth/register        | Inscription                   |
| POST    | /api/auth/login           | Connexion                     |
| POST    | /api/auth/logout          | Déconnexion                   |
| POST    | /api/auth/forgot-password | Mot de passe oublié           |
| POST    | /api/auth/reset-password  | Réinitialiser le mot de passe |
| GET     | /api/auth/me              | Profil utilisateur            |

### Livres

| Méthode | Endpoint                | Description                |
| ------- | ----------------------- | -------------------------- |
| GET     | /api/livres             | Liste des livres           |
| GET     | /api/livres/:id         | Détails d'un livre         |
| POST    | /api/livres             | Ajouter un livre (admin)   |
| PUT     | /api/livres/:id         | Modifier un livre (admin)  |
| DELETE  | /api/livres/:id         | Supprimer un livre (admin) |
| GET     | /api/livres/search      | Rechercher des livres      |
| GET     | /api/livres/categories  | Liste des catégories       |
| GET     | /api/livres/:id/reviews | Avis sur un livre          |

### Emprunts

| Méthode | Endpoint                  | Description                  |
| ------- | ------------------------- | ---------------------------- |
| GET     | /api/emprunts             | Liste des emprunts           |
| POST    | /api/emprunts             | Créer une demande d'emprunt  |
| PUT     | /api/emprunts/:id         | Modifier un emprunt (admin)  |
| PUT     | /api/emprunts/:id/approve | Approuver un emprunt (admin) |
| PUT     | /api/emprunts/:id/reject  | Rejeter un emprunt (admin)   |
| PUT     | /api/emprunts/:id/return  | Marquer comme rendu (admin)  |
| PUT     | /api/emprunts/:id/extend  | Prolonger un emprunt         |

### Utilisateurs

| Méthode | Endpoint                     | Description                    |
| ------- | ---------------------------- | ------------------------------ |
| GET     | /api/utilisateurs            | Liste des utilisateurs (admin) |
| GET     | /api/utilisateurs/:id        | Profil utilisateur             |
| PUT     | /api/utilisateurs/:id        | Modifier le profil             |
| PUT     | /api/utilisateurs/:id/status | Statut utilisateur (admin)     |

### Statistiques

| Méthode | Endpoint             | Description                   |
| ------- | -------------------- | ----------------------------- |
| GET     | /api/stats/dashboard | Tableau de bord               |
| GET     | /api/stats/books     | Statistiques des livres       |
| GET     | /api/stats/users     | Statistiques des utilisateurs |
| GET     | /api/stats/borrows   | Statistiques des emprunts     |

## 🎨 Structure des Données

### Table Users

```sql
users (
    user_id INT PRIMARY KEY,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    role ENUM('user', 'admin'),
    status ENUM('active', 'suspended', 'inactive'),
    created_at TIMESTAMP
)
```

### Table Books

```sql
books (
    book_id INT PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(255),
    category_id INT,
    author_id INT,
    publisher VARCHAR(255),
    publication_year INT,
    language VARCHAR(50),
    pages INT,
    description TEXT,
    cover_image VARCHAR(255),
    total_copies INT,
    available_copies INT
)
```

### Table Borrows

```sql
borrows (
    borrow_id INT PRIMARY KEY,
    user_id INT,
    copy_id INT,
    book_id INT,
    request_date TIMESTAMP,
    borrow_date DATE,
    due_date DATE,
    return_date DATE,
    status ENUM('pending', 'approved', 'rejected', 'borrowed', 'returned', 'overdue')
)
```

## 🔒 Sécurité

- **Authentification JWT** (via headers user-id)
- **Hachage des mots de passe** (bcrypt dans le contrôleur)
- **Validation des entrées** (sanitization)
- **Protection CORS** activée
- **Gestion des erreurs** centralisée

## 📝 Scripts NPM

| Commande      | Description                    |
| ------------- | ------------------------------ |
| `npm install` | Installer les dépendances      |
| `npm start`   | Lancer le serveur (production) |
| `npm run dev` | Lancer en mode développement   |
| `npm test`    | Exécuter les tests             |

## 🛠️ Technologies Utilisées

### Backend

- **Express.js** - Framework Node.js
- **MySQL2** - Driver MySQL avec Promises
- **Nodemailer** - Envoi d'emails
- **Dotenv** - Variables d'environnement
- **Body-parser** - Parsing des requêtes
- **Cors** - Gestion CORS

### Frontend

- **HTML5** - Structure
- **CSS3** - Styling
- **JavaScript (ES6+)** - Logique frontend
- **Fetch API** - Appels API

### Base de Données

- **MySQL 8.0** - Base de données relationnelle
- **Procédures stockées**
- **Triggers**
- **Vues**
- **Événements programmés**

## 📄 Licence

ISC

## 👤 Auteur

Développé avec ❤️ pour la gestion moderne des bibliothèques.
