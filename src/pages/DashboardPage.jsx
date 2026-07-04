// src/pages/DashboardPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  listerComptes, creerCompte, supprimerCompte,
  depot, retrait, virement, historiqueTransactions,
  listerBanques, creerBanque, supprimerBanque,
} from '../api';
import {
  Btn, Card, Spinner, Badge, Toast, Modal, Input, Divider,
} from '../components/UI';

// ─── Icônes SVG inline ────────────────────────────────────────────────────────
const Icon = {
  Plus:    () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Trash:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  Send:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  Down:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>,
  Up:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
  Refresh: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  Logout:  () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  History: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Bank:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>,
};

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

export default function DashboardPage() {
  const { user, deconnecter } = useAuth();
  const [comptes, setComptes] = useState([]);
  const [banques, setBanques] = useState([]);
  const [banqueFiltre, setBanqueFiltre] = useState(''); // '' = toutes les banques
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null); // 'creer' | 'depot' | 'retrait' | 'virement' | 'historique' | 'banques'
  const [compteActif, setCompteActif] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [histLoading, setHistLoading] = useState(false);

  const notify = (message, type = 'success') => setToast({ message, type });

  const chargerComptes = useCallback(async (banqueId) => {
    try {
      const data = await listerComptes(banqueId || undefined);
      setComptes(data);
    } catch (e) {
      notify('Impossible de charger les comptes. L\'API est peut-être en veille (30s).', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const chargerBanques = useCallback(async () => {
    try {
      const data = await listerBanques();
      setBanques(data);
    } catch (e) {
      notify('Impossible de charger les banques.', 'error');
    }
  }, []);

  useEffect(() => { chargerComptes(); chargerBanques(); }, [chargerComptes, chargerBanques]);

  async function ouvrirHistorique(compte) {
    setCompteActif(compte);
    setModal('historique');
    setHistLoading(true);
    try {
      const data = await historiqueTransactions(compte.numeroCompte);
      setHistorique(data);
    } catch {
      notify('Erreur lors du chargement de l\'historique', 'error');
    } finally {
      setHistLoading(false);
    }
  }

  const fermer = () => { setModal(null); setCompteActif(null); };

  // Solde total
  const soldeTotal = comptes.reduce((s, c) => s + c.solde, 0);

  return (
    <div style={styles.page}>
      {/* ── SIDEBAR ── */}
      <aside style={styles.sidebar}>
        <div style={styles.sideLogoWrap}>
          <span style={styles.sideLogoIcon}>₿</span>
          <span style={styles.sideLogoText}>BankNode</span>
        </div>

        <div style={styles.userCard}>
          <div style={styles.avatar}>{user?.displayName?.[0]?.toUpperCase() || '?'}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.displayName}</div>
            <div style={{ color: 'var(--c-muted)', fontSize: 12 }}>{user?.email}</div>
          </div>
        </div>

        <Divider />

        <div style={styles.sideNav}>
          <div style={styles.sideNavItem}>📊 Vue d'ensemble</div>
          <div
            style={{ ...styles.sideNavItem, cursor: 'pointer' }}
            onClick={() => setModal('banques')}
          >
            <Icon.Bank /> &nbsp;Banques ({banques.length})
          </div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <button onClick={deconnecter} style={styles.logoutBtn}>
            <Icon.Logout /> Déconnexion
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={styles.main}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>Tableau de bord</h1>
            <p style={{ color: 'var(--c-muted)', fontSize: 14 }}>
              Bonjour, {user?.displayName?.split(' ')[0]} 👋
            </p>
          </div>
          <Btn onClick={() => setModal('creer')}>
            <Icon.Plus /> Nouveau compte
          </Btn>
        </div>

        {/* Stat total */}
        <Card style={styles.statCard}>
          <div style={{ color: 'var(--c-muted)', fontSize: 13, marginBottom: 6 }}>SOLDE TOTAL</div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 36, fontWeight: 700, color: 'var(--c-gold)' }}>
            {fmt(soldeTotal)}
          </div>
          <div style={{ color: 'var(--c-muted)', fontSize: 13, marginTop: 4 }}>
            {comptes.length} compte{comptes.length !== 1 ? 's' : ''}
          </div>
        </Card>

        {/* Liste des comptes */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Mes comptes</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select
                value={banqueFiltre}
                onChange={(e) => { setBanqueFiltre(e.target.value); chargerComptes(e.target.value); }}
                style={styles.filterSelect}
              >
                <option value="">Toutes les banques</option>
                {banques.map((b) => (
                  <option key={b.id} value={b.id}>{b.nom}</option>
                ))}
              </select>
              <button onClick={() => chargerComptes(banqueFiltre)} style={styles.iconBtn} title="Rafraîchir">
                <Icon.Refresh />
              </button>
            </div>
          </div>

          {loading ? (
            <div style={styles.center}><Spinner size={32} /></div>
          ) : comptes.length === 0 ? (
            <Card style={styles.emptyCard}>
              <p style={{ color: 'var(--c-muted)', textAlign: 'center' }}>
                Aucun compte pour l'instant.<br />
                <span style={{ color: 'var(--c-gold)', cursor: 'pointer' }} onClick={() => setModal('creer')}>
                  Créez votre premier compte →
                </span>
              </p>
            </Card>
          ) : (
            <div style={styles.compteGrid}>
              {comptes.map((c) => (
                <CompteCard
                  key={c.id}
                  compte={c}
                  onDepot={() => { setCompteActif(c); setModal('depot'); }}
                  onRetrait={() => { setCompteActif(c); setModal('retrait'); }}
                  onVirement={() => { setCompteActif(c); setModal('virement'); }}
                  onHistorique={() => ouvrirHistorique(c)}
                  onSupprimer={async () => {
                    if (!confirm(`Supprimer le compte ${c.numeroCompte} ?`)) return;
                    try {
                      await supprimerCompte(c.numeroCompte);
                      notify('Compte supprimé');
                      chargerComptes();
                    } catch (e) { notify(e.message, 'error'); }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ── MODALS ── */}
      {modal === 'creer' && (
        <CreerCompteModal
          banques={banques}
          onClose={fermer}
          onSuccess={() => { fermer(); notify('Compte créé avec succès !'); chargerComptes(banqueFiltre); }}
          onError={(m) => notify(m, 'error')}
        />
      )}
      {modal === 'banques' && (
        <BanquesModal
          banques={banques}
          onClose={fermer}
          onChanged={chargerBanques}
          notify={notify}
        />
      )}
      {modal === 'depot' && compteActif && (
        <TransactionModal
          title="Effectuer un dépôt"
          label="Montant à déposer"
          color="var(--c-green)"
          onClose={fermer}
          onSubmit={async (montant) => {
            await depot(compteActif.numeroCompte, montant);
            notify(`Dépôt de ${fmt(montant)} effectué`);
            chargerComptes();
            fermer();
          }}
          onError={(m) => notify(m, 'error')}
        />
      )}
      {modal === 'retrait' && compteActif && (
        <TransactionModal
          title="Effectuer un retrait"
          label="Montant à retirer"
          color="var(--c-red)"
          onClose={fermer}
          onSubmit={async (montant) => {
            await retrait(compteActif.numeroCompte, montant);
            notify(`Retrait de ${fmt(montant)} effectué`);
            chargerComptes();
            fermer();
          }}
          onError={(m) => notify(m, 'error')}
        />
      )}
      {modal === 'virement' && compteActif && (
        <VirementModal
          compte={compteActif}
          comptes={comptes}
          onClose={fermer}
          onSuccess={(m) => { notify(m); chargerComptes(); fermer(); }}
          onError={(m) => notify(m, 'error')}
        />
      )}
      {modal === 'historique' && compteActif && (
        <HistoriqueModal
          compte={compteActif}
          historique={historique}
          loading={histLoading}
          onClose={fermer}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── CompteCard ───────────────────────────────────────────────────────────────
function CompteCard({ compte, onDepot, onRetrait, onVirement, onHistorique, onSupprimer }) {
  const fmt = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);

  return (
    <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', letterSpacing: '0.08em' }}>
            {compte.numeroCompte}
          </div>
          <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 17, marginTop: 2 }}>
            {compte.nomTitulaire}
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>{compte.email}</div>
          {compte.banque && (
            <div style={{ fontSize: 12, color: 'var(--c-gold)', marginTop: 2 }}>
              🏦 {compte.banque.nom}
            </div>
          )}
        </div>
        <button onClick={onSupprimer} style={styles.dangerIconBtn} title="Supprimer">
          <Icon.Trash />
        </button>
      </div>

      <div style={{
        background: 'var(--c-surface2)', borderRadius: 'var(--r-sm)',
        padding: '12px 16px',
      }}>
        <div style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 2 }}>SOLDE</div>
        <div style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 700, color: 'var(--c-gold)' }}>
          {fmt(compte.solde)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Btn size="sm" onClick={onDepot} style={{ background: '#3DD68C22', color: 'var(--c-green)', border: '1px solid #3DD68C44' }}>
          <Icon.Down /> Dépôt
        </Btn>
        <Btn size="sm" onClick={onRetrait} style={{ background: '#FF6B6B22', color: 'var(--c-red)', border: '1px solid #FF6B6B44' }}>
          <Icon.Up /> Retrait
        </Btn>
        <Btn size="sm" onClick={onVirement} style={{ background: '#4A9EFF22', color: 'var(--c-blue)', border: '1px solid #4A9EFF44' }}>
          <Icon.Send /> Virement
        </Btn>
        <Btn size="sm" onClick={onHistorique} style={{ background: 'var(--c-surface2)', color: 'var(--c-muted)', border: '1px solid var(--c-border)' }}>
          <Icon.History /> Historique
        </Btn>
      </div>
    </Card>
  );
}

// ─── CreerCompteModal ─────────────────────────────────────────────────────────
function CreerCompteModal({ banques, onClose, onSuccess, onError }) {
  const [form, setForm] = useState({ nomTitulaire: '', email: '', banqueId: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!form.banqueId) { onError('Sélectionnez une banque'); return; }
    setLoading(true);
    try {
      await creerCompte(form);
      onSuccess();
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Nouveau compte bancaire" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-muted)', letterSpacing: '0.04em' }}>
            BANQUE
          </label>
          <select
            value={form.banqueId}
            onChange={set('banqueId')}
            required
            style={{
              background: 'var(--c-surface2)', border: '1px solid var(--c-border)',
              borderRadius: 'var(--r-sm)', color: 'var(--c-text)',
              padding: '10px 14px', fontSize: 14, outline: 'none',
            }}
          >
            <option value="">-- Sélectionner une banque --</option>
            {banques.map((b) => (
              <option key={b.id} value={b.id}>{b.nom} ({b.code})</option>
            ))}
          </select>
          {banques.length === 0 && (
            <p style={{ fontSize: 12, color: 'var(--c-red)' }}>
              Créez d'abord une banque (menu "Banques" dans la barre latérale).
            </p>
          )}
        </div>
        <Input label="Nom du titulaire" placeholder="Alice Dupont" value={form.nomTitulaire}
          onChange={set('nomTitulaire')} required />
        <Input label="Email du titulaire" type="email" placeholder="alice@exemple.com"
          value={form.email} onChange={set('email')} required />
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <Btn variant="ghost" onClick={onClose} style={{ flex: 1 }}>Annuler</Btn>
          <Btn type="submit" disabled={loading || banques.length === 0} style={{ flex: 1 }}>
            {loading ? <Spinner size={15} /> : 'Créer le compte'}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

// ─── BanquesModal ─────────────────────────────────────────────────────────────
function BanquesModal({ banques, onClose, onChanged, notify }) {
  const [form, setForm] = useState({ nom: '', adresse: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await creerBanque(form);
      setForm({ nom: '', adresse: '' });
      notify('Banque créée avec succès');
      onChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleSupprimer(b) {
    if (!confirm(`Supprimer la banque "${b.nom}" ?`)) return;
    try {
      await supprimerBanque(b.id);
      notify('Banque supprimée');
      onChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <Modal title="Gestion des banques" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 22 }}>
        <Input label="Nom de la banque" placeholder="Ex: Banque Centrale du Cameroun"
          value={form.nom} onChange={set('nom')} required />
        <Input label="Adresse (optionnel)" placeholder="Ex: Yaoundé, Cameroun"
          value={form.adresse} onChange={set('adresse')} />
        <Btn type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? <Spinner size={15} /> : 'Ajouter la banque'}
        </Btn>
      </form>

      <Divider label={`${banques.length} banque${banques.length !== 1 ? 's' : ''}`} />

      <div style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        {banques.length === 0 ? (
          <p style={{ color: 'var(--c-muted)', textAlign: 'center', padding: 16 }}>
            Aucune banque pour l'instant.
          </p>
        ) : (
          banques.map((b) => (
            <div key={b.id} style={{
              background: 'var(--c-surface2)', borderRadius: 'var(--r-sm)',
              padding: '10px 14px', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{b.nom}</div>
                <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>{b.code}{b.adresse ? ` · ${b.adresse}` : ''}</div>
              </div>
              <button
                onClick={() => handleSupprimer(b)}
                style={{ background: 'none', border: 'none', color: 'var(--c-red)', cursor: 'pointer', padding: 6 }}
                title="Supprimer"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: 20 }}>
        <Btn variant="ghost" onClick={onClose} style={{ width: '100%' }}>Fermer</Btn>
      </div>
    </Modal>
  );
}

// ─── TransactionModal (dépôt / retrait) ───────────────────────────────────────
function TransactionModal({ title, label, color, onClose, onSubmit, onError }) {
  const [montant, setMontant] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const m = parseFloat(montant);
    if (!m || m <= 0) { onError('Montant invalide'); return; }
    setLoading(true);
    try {
      await onSubmit(m);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Input label={label} type="number" min="1" placeholder="Ex: 5000"
          value={montant} onChange={e => setMontant(e.target.value)} required />
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <Btn variant="ghost" onClick={onClose} style={{ flex: 1 }}>Annuler</Btn>
          <Btn type="submit" disabled={loading} style={{ flex: 1, background: color, color: '#0B0F1A' }}>
            {loading ? <Spinner size={15} /> : 'Confirmer'}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

// ─── VirementModal ────────────────────────────────────────────────────────────
function VirementModal({ compte, comptes, onClose, onSuccess, onError }) {
  const [dest, setDest] = useState('');
  const [montant, setMontant] = useState('');
  const [loading, setLoading] = useState(false);
  const autres = comptes.filter(c => c.numeroCompte !== compte.numeroCompte);

  async function submit(e) {
    e.preventDefault();
    const m = parseFloat(montant);
    if (!m || m <= 0) { onError('Montant invalide'); return; }
    if (!dest) { onError('Sélectionnez un compte destination'); return; }
    setLoading(true);
    try {
      await virement(compte.numeroCompte, dest, m);
      onSuccess(`Virement de ${m} FCFA effectué`);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Effectuer un virement" onClose={onClose}>
      <div style={{ marginBottom: 18, padding: '10px 14px', background: 'var(--c-surface2)', borderRadius: 'var(--r-sm)' }}>
        <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>DEPUIS</div>
        <div style={{ fontWeight: 600 }}>{compte.nomTitulaire}</div>
        <div style={{ fontSize: 13, color: 'var(--c-muted)' }}>{compte.numeroCompte}</div>
      </div>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-muted)', letterSpacing: '0.04em' }}>
            VERS LE COMPTE
          </label>
          <select
            value={dest}
            onChange={e => setDest(e.target.value)}
            required
            style={{
              background: 'var(--c-surface2)', border: '1px solid var(--c-border)',
              borderRadius: 'var(--r-sm)', color: 'var(--c-text)',
              padding: '10px 14px', fontSize: 14, outline: 'none',
            }}
          >
            <option value="">-- Sélectionner un compte --</option>
            {autres.map(c => (
              <option key={c.id} value={c.numeroCompte}>
                {c.nomTitulaire} — {c.numeroCompte}
              </option>
            ))}
          </select>
          {autres.length === 0 && (
            <p style={{ fontSize: 12, color: 'var(--c-red)' }}>
              Créez d'abord un autre compte pour effectuer un virement.
            </p>
          )}
        </div>
        <Input label="Montant (FCFA)" type="number" min="1" placeholder="Ex: 10000"
          value={montant} onChange={e => setMontant(e.target.value)} required />
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <Btn variant="ghost" onClick={onClose} style={{ flex: 1 }}>Annuler</Btn>
          <Btn type="submit" disabled={loading || autres.length === 0}
            style={{ flex: 1, background: 'var(--c-blue)', color: '#fff' }}>
            {loading ? <Spinner size={15} /> : 'Virer'}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

// ─── HistoriqueModal ──────────────────────────────────────────────────────────
function HistoriqueModal({ compte, historique, loading, onClose }) {
  const fmt = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);
  const fmtDate = (iso) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <Modal title={`Historique — ${compte.numeroCompte}`} onClose={onClose}>
      <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}><Spinner /></div>
        ) : historique.length === 0 ? (
          <p style={{ color: 'var(--c-muted)', textAlign: 'center', padding: 24 }}>
            Aucune transaction pour ce compte.
          </p>
        ) : (
          historique.map((t) => (
            <div key={t.id} style={{
              background: 'var(--c-surface2)', borderRadius: 'var(--r-sm)',
              padding: '12px 14px', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Badge type={t.type} />
                <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>{fmtDate(t.date)}</span>
                {t.compteDestination && (
                  <span style={{ fontSize: 11, color: 'var(--c-muted)' }}>
                    → {t.compteDestination}
                  </span>
                )}
              </div>
              <span style={{
                fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 16,
                color: t.type === 'depot' ? 'var(--c-green)' :
                       t.type === 'retrait' ? 'var(--c-red)' : 'var(--c-blue)',
              }}>
                {t.type === 'depot' ? '+' : '-'}{fmt(t.montant)}
              </span>
            </div>
          ))
        )}
      </div>
      <div style={{ marginTop: 20 }}>
        <Btn onClick={onClose} style={{ width: '100%' }}>Fermer</Btn>
      </div>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  page: {
    display: 'flex', minHeight: '100vh',
  },
  sidebar: {
    width: 240, flexShrink: 0,
    background: 'var(--c-surface)',
    borderRight: '1px solid var(--c-border)',
    display: 'flex', flexDirection: 'column',
    padding: '24px 16px',
    gap: 16,
  },
  sideLogoWrap: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8,
  },
  sideLogoIcon: {
    width: 34, height: 34, background: 'var(--c-gold)',
    borderRadius: 8, fontSize: 16, color: '#0B0F1A',
    fontWeight: 700, lineHeight: '34px', textAlign: 'center',
  },
  sideLogoText: {
    fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 700,
  },
  userCard: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'var(--c-surface2)', borderRadius: 'var(--r-sm)',
    padding: '10px 12px',
  },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'var(--c-gold)', color: '#0B0F1A',
    fontWeight: 700, fontSize: 16,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  sideNav: { display: 'flex', flexDirection: 'column', gap: 4 },
  sideNavItem: {
    padding: '8px 12px', borderRadius: 'var(--r-sm)',
    fontSize: 14, fontWeight: 500,
    background: 'var(--c-surface2)', color: 'var(--c-text)',
    cursor: 'default',
  },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 8,
    width: '100%', padding: '10px 12px',
    background: 'none', border: '1px solid var(--c-border)',
    borderRadius: 'var(--r-sm)', color: 'var(--c-muted)',
    fontSize: 14, cursor: 'pointer',
    transition: 'all 0.15s',
  },
  main: {
    flex: 1, padding: '32px 40px',
    overflowY: 'auto',
    display: 'flex', flexDirection: 'column', gap: 28,
    maxWidth: 1000,
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  pageTitle: {
    fontFamily: 'var(--f-display)', fontSize: 28, fontWeight: 700, marginBottom: 4,
  },
  statCard: {
    background: 'linear-gradient(135deg, #1C2540 0%, #131929 100%)',
    border: '1px solid var(--c-gold-dim)',
  },
  section: { display: 'flex', flexDirection: 'column', gap: 16 },
  sectionHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 600,
  },
  compteGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 16,
  },
  emptyCard: { padding: '32px 24px' },
  filterSelect: {
    background: 'var(--c-surface2)', border: '1px solid var(--c-border)',
    borderRadius: 'var(--r-sm)', color: 'var(--c-text)',
    padding: '6px 10px', fontSize: 13, outline: 'none',
  },
  center: { display: 'flex', justifyContent: 'center', padding: 48 },
  iconBtn: {
    background: 'none', border: '1px solid var(--c-border)',
    borderRadius: 'var(--r-sm)', padding: '6px 8px',
    color: 'var(--c-muted)', cursor: 'pointer',
    display: 'flex', alignItems: 'center',
  },
  dangerIconBtn: {
    background: 'none', border: '1px solid transparent',
    borderRadius: 6, padding: 6,
    color: 'var(--c-muted)', cursor: 'pointer',
    transition: 'all 0.15s',
  },
};
