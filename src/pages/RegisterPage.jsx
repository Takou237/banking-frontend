// src/pages/RegisterPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Btn, Input, Spinner } from '../components/UI';

export default function RegisterPage() {
  const { inscrire } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function valider() {
    const e = {};
    if (!form.nom.trim()) e.nom = 'Le nom est requis';
    if (!form.email.includes('@')) e.email = 'Email invalide';
    if (form.motDePasse.length < 6) e.motDePasse = 'Minimum 6 caractères';
    if (form.motDePasse !== form.confirm) e.confirm = 'Les mots de passe ne correspondent pas';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGlobalError('');
    const e2 = valider();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({});
    setLoading(true);
    try {
      await inscrire(form.nom, form.email, form.motDePasse);
      navigate('/dashboard');
    } catch (err) {
      setGlobalError(traduireErreurFirebase(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>₿</span>
          <span style={styles.logoText}>BankNode</span>
        </div>

        <h1 style={styles.title}>Créer un compte</h1>
        <p style={styles.sub}>Rejoignez BankNode en quelques secondes</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <Input
            label="Nom complet"
            type="text"
            placeholder="Alice Dupont"
            value={form.nom}
            onChange={set('nom')}
            error={errors.nom}
            required
          />
          <Input
            label="Adresse email"
            type="email"
            placeholder="vous@exemple.com"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            placeholder="Minimum 6 caractères"
            value={form.motDePasse}
            onChange={set('motDePasse')}
            error={errors.motDePasse}
            required
          />
          <Input
            label="Confirmer le mot de passe"
            type="password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={set('confirm')}
            error={errors.confirm}
            required
          />

          {globalError && (
            <div style={styles.errorBox}>{globalError}</div>
          )}

          <Btn type="submit" disabled={loading} style={{ width: '100%', padding: '12px' }}>
            {loading ? <Spinner size={16} /> : 'Créer mon compte'}
          </Btn>
        </form>

        <p style={styles.foot}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: 'var(--c-gold)', fontWeight: 500 }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

function traduireErreurFirebase(code) {
  const map = {
    'auth/email-already-in-use': 'Cet email est déjà utilisé.',
    'auth/invalid-email':        'Adresse email invalide.',
    'auth/weak-password':        'Mot de passe trop faible.',
  };
  return map[code] || 'Une erreur est survenue. Réessayez.';
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    padding: 16,
    background: 'radial-gradient(ellipse at 40% 80%, #1C2540 0%, var(--c-bg) 60%)',
  },
  card: {
    background: 'var(--c-surface)', border: '1px solid var(--c-border)',
    borderRadius: 'var(--r-lg)', padding: '40px 36px',
    width: '100%', maxWidth: 420,
    boxShadow: 'var(--shadow)',
    animation: 'fadeIn 0.3s ease',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: {
    width: 38, height: 38, background: 'var(--c-gold)',
    borderRadius: 10, fontSize: 18, color: '#0B0F1A',
    fontWeight: 700, lineHeight: '38px', textAlign: 'center',
  },
  logoText: { fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 700 },
  title: { fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 700, marginBottom: 6 },
  sub: { color: 'var(--c-muted)', fontSize: 14, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  errorBox: {
    background: '#FF6B6B22', border: '1px solid #FF6B6B44',
    borderRadius: 'var(--r-sm)', padding: '10px 14px',
    color: 'var(--c-red)', fontSize: 13,
  },
  foot: { textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--c-muted)' },
};
