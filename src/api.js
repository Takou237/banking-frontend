// src/api.js
// Toutes les fonctions qui appellent ton API bancaire sur Render

const BASE_URL = 'https://banking-api-node.onrender.com';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur || 'Erreur serveur');
  return data;
}

// ─── Comptes ──────────────────────────────────────────────────────────────────
export const creerCompte = (body) =>
  request('/comptes', { method: 'POST', body: JSON.stringify(body) });

export const listerComptes = () => request('/comptes');

export const consulterCompte = (numeroCompte) =>
  request(`/comptes/${numeroCompte}`);

export const supprimerCompte = (numeroCompte) =>
  request(`/comptes/${numeroCompte}`, { method: 'DELETE' });

// ─── Transactions ─────────────────────────────────────────────────────────────
export const depot = (numeroCompte, montant) =>
  request(`/comptes/${numeroCompte}/depot`, {
    method: 'POST',
    body: JSON.stringify({ montant }),
  });

export const retrait = (numeroCompte, montant) =>
  request(`/comptes/${numeroCompte}/retrait`, {
    method: 'POST',
    body: JSON.stringify({ montant }),
  });

export const virement = (numeroCompte, numeroCompteDestination, montant) =>
  request(`/comptes/${numeroCompte}/virement`, {
    method: 'POST',
    body: JSON.stringify({ numeroCompteDestination, montant }),
  });

export const historiqueTransactions = (numeroCompte) =>
  request(`/comptes/${numeroCompte}/transactions`);
