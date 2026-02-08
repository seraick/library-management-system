# TODO - Système de Paiement avec Flutterwave

## Phase 1: Base de Données ✅

- [x] 1.1 Créer table `subscription_plans` (plans d'abonnement)
- [x] 1.2 Créer table `subscriptions` (abonnements actifs)
- [x] 1.3 Créer table `payments` (historique des paiements)
- [x] 1.4 Ajouter table `user_cards` (cartes enregistrées pour essai gratuit)
- [x] 1.5 Ajouter table `payment_callbacks` (webhooks Flutterwave)
- [x] 1.6 Insérer les plans par défaut (mensuel/annuel)

## Phase 2: Backend - Contrôleurs ✅

- [x] 2.1 Créer `controllers/paymentController.js` (intégration Flutterwave)
- [x] 2.2 Créer `controllers/subscriptionController.js` (inclus dans paymentController)
- [x] 2.3 Créer `routes/paymentRoutes.js`
- [x] 2.4 Mettre à jour `middleware/auth.js` avec verifierAbonnement
- [x] 2.5 Mettre à jour `controllers/borrowController.js` pour vérifier subscription

## Phase 3: Backend - Configuration ✅

- [x] 3.1 Créer `backend/config/flutterwave.js` (configuration API)
- [x] 3.2 Mettre à jour `backend/server.js` avec nouvelles routes

## Phase 4: Frontend - Pages ✅

- [x] 4.1 Créer `frontend/pages/subscription.html` (page choix abonnement)
- [x] 4.2 Créer `frontend/pages/payment.html` (page paiement)
- [x] 4.3 Créer `frontend/pages/payment-success.html` (page confirmation)
- [x] 4.4 Créer `frontend/pages/payment-cancel.html` (page annulation)
- [x] 4.5 Créer `frontend/js/payment.js` (fonctions utilitaires)

## Phase 5: Frontend - Dashboard ✅

- [x] 5.1 Mettre à jour `user-dashboard.html` avec onglet "Abonnement"
- [x] 5.2 Ajouter fonctions pour charger et afficher l'abonnement

## Phase 6: Configuration ✅

- [x] 6.1 Ajouter `node-fetch` aux dépendances

---

## ⚙️ CONFIGURATION REQUISE

### 1. Variables d'environnement (.env)

```env
# Flutterwave (obligatoire pour les paiements)
FLUTTERWAVE_PUBLIC_KEY=votre_cle_publique
FLUTTERWAVE_SECRET_KEY=votre_cle_secrete
FLUTTERWAVE_ENCRYPTION_KEY=votre_cle_chiffrement
FLUTTERWAVE_ENVIRONMENT=test  # ou 'live' pour production

# Application
APP_URL=http://localhost:3000
```

### 2. Configuration Base de données

Exécuter le script SQL mis à jour pour créer les nouvelles tables.

### 3. Clés Flutterwave

- Créer un compte sur https://flutterwave.com
- Obtenir les clés API depuis le dashboard
- Activer les moyens de paiement pour le Bénin:
  - MTN Mobile Money
  - Moov Money
  - Wave
  - Orange Money
  - Visa/Mastercard

---

## 📋 FONCTIONNALITÉS IMPLEMENTÉES

### Paiements Supportés au Bénin:

- 💳 **Cartes Bancaires**: Visa, Mastercard
- 📱 **Mobile Money**: MTN, Moov, Wave, Orange Money

### Système d'abonnement:

- 📅 **Mensuel**: 1,500 XOF/mois
- 🎉 **Annuel**: 15,000 XOF/an (économie de 17%)

### Essai Gratuit:

- 🎁 7 jours d'essai gratuit
- 📝 Enregistrement de carte bancaire requis
- ⚠️ Un seul essai par utilisateur

### Protection des emprunts:

- 🚫 Emprunt réservé aux utilisateurs abonnés
- 📊 Vérification automatique de l'abonnement
- 🔄 Redirection vers page d'abonnement si nécessaire
