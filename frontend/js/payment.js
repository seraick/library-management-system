/**
 * JavaScript pour les paiements et abonnements
 */

const API_URL = "http://localhost:3000/api";

/**
 * Vérifier si l'utilisateur a un abonnement actif
 */
async function verifierAbonnement() {
  try {
    const response = await fetch(API_URL + "/paiements/subscription", {
      headers: { "user-id": localStorage.getItem("userId") },
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Erreur vérification abonnement:", error);
    return { hasSubscription: false };
  }
}

/**
 * Obtenir les plans d'abonnement disponibles
 */
async function obtenirPlans() {
  try {
    const response = await fetch(API_URL + "/paiements/plans");
    const data = await response.json();
    return data.plans || [];
  } catch (error) {
    console.error("Erreur obtention plans:", error);
    return [];
  }
}

/**
 * Obtenir l'historique des paiements
 */
async function obtenirHistoriquePaiements() {
  try {
    const response = await fetch(API_URL + "/paiements/history", {
      headers: { "user-id": localStorage.getItem("userId") },
    });
    const data = await response.json();
    return data.payments || [];
  } catch (error) {
    console.error("Erreur historique:", error);
    return [];
  }
}

/**
 * Formater le statut de paiement
 */
function formaterStatutPaiement(statut) {
  const statuts = {
    pending: { text: "En attente", class: "badge-warning" },
    processing: { text: "En cours", class: "badge-info" },
    completed: { text: "Payé", class: "badge-success" },
    failed: { text: "Échoué", class: "badge-danger" },
    cancelled: { text: "Annulé", class: "badge-secondary" },
    refunded: { text: "Remboursé", class: "badge-secondary" },
  };
  return statuts[statut] || { text: statut, class: "badge-secondary" };
}

/**
 * Formater la méthode de paiement
 */
function formaterMethodePaiement(methode) {
  const methodes = {
    mobile_money: "Mobile Money",
    card: "Carte Bancaire",
    bank_transfer: "Virement Bancaire",
    trial: "Essai Gratuit",
  };
  return methodes[methode] || methode;
}

/**
 * Afficher le statut d'abonnement dans la page
 */
async function afficherStatutAbonnement(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const abonnement = await verifierAbonnement();

  if (abonnement.hasSubscription) {
    const endDate = new Date(
      abonnement.subscription.end_date,
    ).toLocaleDateString("fr-FR");
    const statusClass = abonnement.isTrial ? "badge-info" : "badge-success";
    const statusText = abonnement.isTrial ? "Essai Gratuit" : "Actif";

    element.innerHTML = `
      <div class="subscription-status active">
        <div class="status-header">
          <span class="badge ${statusClass}">${statusText}</span>
          <span class="days-remaining">${abonnement.daysRemaining} jours restants</span>
        </div>
        <div class="plan-info">
          <h4>${abonnement.subscription.plan_name || abonnement.subscription.name}</h4>
          <p>Valide jusqu'au ${endDate}</p>
        </div>
        <div class="plan-actions">
          <a href="search.html" class="btn btn-primary">📚 Parcourir les livres</a>
        </div>
      </div>
    `;
  } else {
    element.innerHTML = `
      <div class="subscription-status inactive">
        <div class="status-header">
          <span class="badge badge-warning">Non abonné</span>
        </div>
        <div class="plan-info">
          <h4>Abonnement requis</h4>
          <p>Souscrivez à un abonnement pour emprunter des livres</p>
        </div>
        <div class="plan-actions">
          <a href="subscription.html" class="btn btn-primary">💎 Voir les abonnements</a>
        </div>
      </div>
    `;
  }
}

/**
 * Gestion du message d'erreur d'abonnement (pour les pages de recherche/emprunt)
 */
function gererErreurAbonnement(error) {
  if (error.code === "SUBSCRIPTION_REQUIRED" || error.besoinAbonnement) {
    if (
      confirm(
        "Vous devez avoir un abonnement actif pour emprunter des livres.\n\nVoulez-vous choisir un abonnement maintenant?",
      )
    ) {
      window.location.href = "subscription.html";
    }
    return true;
  }
  return false;
}

/**
 * Vérifier et afficher un message si l'utilisateur n'est pas abonné
 */
async function verifierEtAfficherMessageNonAbonne() {
  const abonnement = await verifierAbonnement();

  if (!abonnement.hasSubscription) {
    const infoDiv = document.createElement("div");
    infoDiv.className = "subscription-required-banner";
    infoDiv.innerHTML = `
      <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 12px; padding: 1rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 1rem;">
        <span style="font-size: 2rem;">🔒</span>
        <div>
          <strong style="color: #92400e;">Abonnement requis</strong>
          <p style="color: #92400e; margin: 0.25rem 0 0; font-size: 0.9rem;">
            Vous devez avoir un abonnement actif pour emprunter des livres.
          </p>
        </div>
        <a href="subscription.html" class="btn btn-primary" style="margin-left: auto; white-space: nowrap;">
          💎 S'abonner
        </a>
      </div>
    `;
    return infoDiv;
  }
  return null;
}

// CSS styles dynamiques pour les éléments d'abonnement
const subscriptionStyles = `
  .subscription-status {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  }
  .subscription-status .status-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  .subscription-status .days-remaining {
    color: #64748b;
    font-size: 0.9rem;
  }
  .subscription-status .plan-info h4 {
    color: #1e293b;
    margin: 0 0 0.5rem;
  }
  .subscription-status .plan-info p {
    color: #64748b;
    margin: 0;
    font-size: 0.9rem;
  }
  .subscription-status .plan-actions {
    margin-top: 1rem;
  }
  .badge {
    display: inline-block;
    padding: 0.35rem 0.75rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
  }
  .badge-success { background: #d1fae5; color: #059669; }
  .badge-warning { background: #fef3c7; color: #d97706; }
  .badge-danger { background: #fee2e2; color: #dc2626; }
  .badge-info { background: #dbeafe; color: #2563eb; }
  .badge-secondary { background: #f1f5f9; color: #64748b; }
`;

// Injecter les styles
const styleSheet = document.createElement("style");
styleSheet.textContent = subscriptionStyles;
document.head.appendChild(styleSheet);
