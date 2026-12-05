import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setValidationErrors([]);
    setSuccessMessage('');
    setBusy(true);

    try {
      const result = await register(email.trim(), password);
      setSuccessMessage(
        result?.message || "Registratie geslaagd! Je hebt de rol 'Gast' gekregen."
      );
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Registratie mislukt.');
      if (err.errors?.length) {
        setValidationErrors(err.errors);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card form-card" aria-labelledby="register-heading">
      <h1 id="register-heading">Registreren</h1>
      <p className="muted">
        Nieuwe accounts krijgen automatisch de rol <strong>Gast</strong>.
      </p>

      {successMessage && (
        <div className="alert alert-success" role="status">
          <p>{successMessage}</p>
          <p>
            <Link to="/login">Ga direct naar inloggen</Link>
          </p>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <p>{error}</p>
          {validationErrors.length > 0 && (
            <ul>
              {validationErrors.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="register-email">E-mailadres</label>
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-password">Wachtwoord</label>
          <input
            id="register-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small className="muted">
            Minimaal 6 tekens, inclusief hoofdletter, kleine letter, cijfer en speciaal teken.
          </small>
        </div>

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Account aanmaken...' : 'Registreren'}
        </button>
      </form>

      <p className="form-footer">
        Heb je al een account? <Link to="/login">Inloggen</Link>
      </p>
    </section>
  );
}
