import { useState } from 'react';

function toDateInputValue(isoString) {
  if (!isoString) return new Date().toISOString().slice(0, 10);
  return new Date(isoString).toISOString().slice(0, 10);
}

export default function BlogpostForm({ initialBlogpost, onSave, onCancel, busy }) {
  const isEditing = Boolean(initialBlogpost);

  const [titel, setTitel] = useState(initialBlogpost?.titel || '');
  const [inhoud, setInhoud] = useState(initialBlogpost?.inhoud || '');
  const [publicatiedatum, setPublicatiedatum] = useState(
    toDateInputValue(initialBlogpost?.publicatiedatum)
  );
  const [clientError, setClientError] = useState('');
  const [serverErrors, setServerErrors] = useState([]);

  async function handleSubmit(e) {
    e.preventDefault();
    setClientError('');
    setServerErrors([]);

    if (titel.trim().length < 2) {
      setClientError('Titel moet minimaal 2 tekens bevatten.');
      return;
    }
    if (inhoud.trim().length < 3) {
      setClientError('Inhoud moet minimaal 3 tekens bevatten.');
      return;
    }

    const dto = {
      titel: titel.trim(),
      inhoud: inhoud.trim(),
      publicatiedatum: new Date(`${publicatiedatum}T12:00:00Z`).toISOString(),
    };

    try {
      await onSave(dto);
    } catch (err) {
      setClientError(err.message || 'Opslaan mislukt.');
      if (err.errors?.length) {
        setServerErrors(err.errors);
      }
    }
  }

  return (
    <section className="card" aria-labelledby="blog-form-heading">
      <h2 id="blog-form-heading">
        {isEditing ? `Blogpost wijzigen (#${initialBlogpost.id})` : 'Nieuwe blogpost toevoegen'}
      </h2>

      {clientError && (
        <div className="alert alert-error" role="alert">
          <p>{clientError}</p>
          {serverErrors.length > 0 && (
            <ul>
              {serverErrors.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="blog-titel">Titel</label>
          <input
            id="blog-titel"
            type="text"
            required
            maxLength={150}
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="blog-datum">Publicatiedatum</label>
          <input
            id="blog-datum"
            type="date"
            required
            value={publicatiedatum}
            onChange={(e) => setPublicatiedatum(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="blog-inhoud">Inhoud</label>
          <textarea
            id="blog-inhoud"
            rows={5}
            required
            value={inhoud}
            onChange={(e) => setInhoud(e.target.value)}
          />
        </div>

        <div className="button-row">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Bezig met opslaan...' : 'Opslaan'}
          </button>
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>
            Annuleren
          </button>
        </div>
      </form>
    </section>
  );
}
