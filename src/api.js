// src/api.js — pointe vers l'API Java Spring Boot sur Render
const BASE_URL = import.meta.env.VITE_API_URL || 'https://banking-api-java.onrender.com';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erreur || 'Erreur serveur');
  return data;
}

export const creerCompte = (body) =>
  request('/comptes', { method: 'POST', body: JSON.stringify(body) });
export const listerComptes = () => request('/comptes');
export const consulterCompte = (n) => request(`/comptes/${n}`);
export const supprimerCompte = (n) => request(`/comptes/${n}`, { method: 'DELETE' });
export const depot = (n, montant) =>
  request(`/comptes/${n}/depot`, { method: 'POST', body: JSON.stringify({ montant }) });
export const retrait = (n, montant) =>
  request(`/comptes/${n}/retrait`, { method: 'POST', body: JSON.stringify({ montant }) });
export const virement = (n, numeroCompteDestination, montant) =>
  request(`/comptes/${n}/virement`, { method: 'POST', body: JSON.stringify({ numeroCompteDestination, montant }) });
export const historiqueTransactions = (n) => request(`/comptes/${n}/transactions`);
