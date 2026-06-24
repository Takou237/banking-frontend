// src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Btn, Input, Spinner } from '../components/UI';

export default function LoginPage() {
  const { connecter } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', motDePasse: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await connecter(form.email, form.motDePasse);
      navigate('/dashboard');
    } catch (err) {
      setError(traduireErreurFirebase(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoIcon}>₿</span>
          <span style={styles.logoText}>BankNode</span>
        </div>

        <h1 style={styles.title}>Connexion</h1>
        <p style={styles.sub}>Bienvenue, connectez-vous à votre espace</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <Input
            label="Adresse email"
            type="email"
            placeholder="vous@exemple.com"
            value={form.email}
            onChange={set('email')}
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            placeholder="••••••••"
            value={form.motDePasse}
            onChange={set('motDePasse')}
            required
          />

          {error && (
            <div style={styles.errorBox}>{error}</div>
          )}

          <Btn type="submit" disabled={loading} style={{ width: '100%', padding: '12px' }}>
            {loading ? <Spinner size={16} /> : 'Se connecter'}
          </Btn>
        </form>

        <p style={styles.foot}>
          Pas encore de compte ?{' '}
          <Link to="/register" style={{ color: 'var(--c-gold)', fontWeight: 500 }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}

function traduireErreurFirebase(code) {
  const map = {
    'auth/user-not-found':    'Aucun compte trouvé avec cet email.',
    'auth/wrong-password':    'Mot de passe incorrect.',
    'auth/invalid-credential':'Email ou mot de passe incorrect.',
    'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
    'auth/invalid-email':     'Adresse email invalide.',
  };
  return map[code] || 'Une erreur est survenue. Réessayez.';
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    padding: 16,
    background: 'radial-gradient(ellipse at 60% 20%, #1C2540 0%, var(--c-bg) 60%)',
  },
  card: {
    background: 'var(--c-surface)', border: '1px solid var(--c-border)',
    borderRadius: 'var(--r-lg)', padding: '40px 36px',
    width: '100%', maxWidth: 420,
    boxShadow: 'var(--shadow)',
    animation: 'fadeIn 0.3s ease',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 10,
    marginBottom: 32,
  },
  logoIcon: {
    width: 38, height: 38, background: 'var(--c-gold)',
    borderRadius: 10, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: 18, color: '#0B0F1A',
    fontWeight: 700, lineHeight: '38px', textAlign: 'center',
  },
  logoText: {
    fontFamily: 'var(--f-display)', fontSize: 20,
    fontWeight: 700, color: 'var(--c-text)',
  },
  title: {
    fontFamily: 'var(--f-display)', fontSize: 26,
    fontWeight: 700, marginBottom: 6,
  },
  sub: { color: 'var(--c-muted)', fontSize: 14, marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  errorBox: {
    background: '#FF6B6B22', border: '1px solid #FF6B6B44',
    borderRadius: 'var(--r-sm)', padding: '10px 14px',
    color: 'var(--c-red)', fontSize: 13,
  },
  foot: { textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--c-muted)' },
};
