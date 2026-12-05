import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await login(email.trim(), password);
      navigate('/projects');
    } catch (err) {
      setError(err.message || 'Inloggen mislukt.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card form-card" aria-labelledby="login-heading">
      <h1 id="login-heading">Inloggen</h1>
      <p className="muted">Log in met je account om je rol en beheerrechten te laden.</p>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-email">E-mailadres</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Wachtwoord</label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Bezig met inloggen...' : 'Inloggen'}
        </button>
      </form>

      <p className="form-footer">
        Nog geen account? <Link to="/register">Registreer als Gast</Link>
      </p>
    </section>
  );
}
