const API_URL = "http://localhost:3000/api";

function verifierAuth() {
  const userId = localStorage.getItem("userId");
  if (!userId) {
    window.location.href = "login.html";
    return null;
  }
  return userId;
}

function verifierAdmin() {
  const userRole = localStorage.getItem("userRole");
  if (userRole !== "admin") {
    window.location.href = "user-dashboard.html";
  }
}

function deconnexion() {
  localStorage.removeItem("userId");
  localStorage.removeItem("userRole");
  localStorage.removeItem("userName");
  window.location.href = "login.html";
}

function obtenirHeaders() {
  return {
    "Content-Type": "application/json",
    "user-id": localStorage.getItem("userId"),
  };
}

async function requeteAPI(url, options = {}) {
  try {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...obtenirHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        deconnexion();
      }
      throw new Error(data.message || "Erreur serveur");
    }

    return data;
  } catch (error) {
    console.error("Erreur API:", error);
    throw error;
  }
}

function afficherChargement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '<div class="loading">Chargement...</div>';
  }
}

function afficherErreur(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<div class="alert alert-danger">${message}</div>`;
  }
}

function formaterDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function obtenirBadgeStatut(statut) {
  const badges = {
    pending: "badge-warning",
    approved: "badge-info",
    borrowed: "badge-primary",
    returned: "badge-success",
    overdue: "badge-danger",
    rejected: "badge-secondary",
    active: "badge-success",
    suspended: "badge-danger",
    inactive: "badge-secondary",
  };
  return badges[statut] || "badge-secondary";
}

function obtenirTexteStatut(statut) {
  const textes = {
    pending: "En attente",
    approved: "Approuvé",
    borrowed: "Emprunté",
    returned: "Retourné",
    overdue: "En retard",
    rejected: "Rejeté",
    active: "Actif",
    suspended: "Suspendu",
    inactive: "Inactif",
    paid: "Payé",
    waived: "Annulé",
  };
  return textes[statut] || statut;
}

function afficherEtoiles(note) {
  let etoiles = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= note) {
      etoiles += "⭐";
    } else {
      etoiles += "☆";
    }
  }
  return etoiles;
}
