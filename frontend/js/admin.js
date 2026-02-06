async function supprimerLivre(id) {
  if (!confirm("Voulez-vous vraiment supprimer ce livre ?")) return;

  try {
    await requeteAPI(`/livres/${id}`, { method: "DELETE" });
    alert("Livre supprimé avec succès");
    chargerLivres();
  } catch (error) {
    alert(error.message);
  }
}

async function approuverEmprunt(id) {
  try {
    await requeteAPI(`/emprunts/${id}/approuver`, { method: "PUT" });
    alert("Emprunt approuvé");
    chargerEmprunts();
  } catch (error) {
    alert(error.message);
  }
}

async function rejeterEmprunt(id) {
  const raison = prompt("Raison du rejet :");
  if (!raison) return;

  try {
    await requeteAPI(`/emprunts/${id}/rejeter`, {
      method: "PUT",
      body: JSON.stringify({ raison }),
    });
    alert("Emprunt rejeté");
    chargerEmprunts();
  } catch (error) {
    alert(error.message);
  }
}

async function marquerEmprunte(id) {
  if (!confirm("Confirmer que le livre a été remis à l'utilisateur ?")) return;

  try {
    await requeteAPI(`/emprunts/${id}/emprunter`, { method: "PUT" });
    alert("Livre marqué comme emprunté");
    chargerEmprunts();
  } catch (error) {
    alert(error.message);
  }
}

async function retournerLivre(id) {
  if (!confirm("Confirmer le retour du livre ?")) return;

  try {
    await requeteAPI(`/emprunts/${id}/retourner`, { method: "PUT" });
    alert("Retour enregistré");
    chargerEmprunts();
  } catch (error) {
    alert(error.message);
  }
}

async function suspendreUser(id) {
  if (!confirm("Voulez-vous suspendre cet utilisateur ?")) return;

  try {
    await requeteAPI(`/utilisateurs/${id}/suspendre`, { method: "PUT" });
    alert("Utilisateur suspendu");
    chargerUtilisateurs();
  } catch (error) {
    alert(error.message);
  }
}

async function activerUser(id) {
  if (!confirm("Voulez-vous activer cet utilisateur ?")) return;

  try {
    await requeteAPI(`/utilisateurs/${id}/activer`, { method: "PUT" });
    alert("Utilisateur activé");
    chargerUtilisateurs();
  } catch (error) {
    alert(error.message);
  }
}
