import { useState } from 'react';

function toDateInputValue(isoString) {
  if (!isoString) return new Date().toISOString().slice(0, 10);
  return new Date(isoString).toISOString().slice(0, 10);
}

export default function ProjectForm({ initialProject, onSave, onCancel, busy }) {
  const isEditing = Boolean(initialProject);

  const [titel, setTitel] = useState(initialProject?.titel || '');
  const [beschrijving, setBeschrijving] = useState(initialProject?.beschrijving || '');
  const [categorie, setCategorie] = useState(initialProject?.categorie || '');
  const [gitHubUrl, setGitHubUrl] = useState(initialProject?.gitHubUrl || '');
  const [datum, setDatum] = useState(toDateInputValue(initialProject?.datum));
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
    if (beschrijving.trim().length < 3) {
      setClientError('Beschrijving moet minimaal 3 tekens bevatten.');
      return;
    }
    if (!categorie.trim()) {
      setClientError('Categorie is verplicht.');
      return;
    }

    const dto = {
      titel: titel.trim(),
      beschrijving: beschrijving.trim(),
      categorie: categorie.trim(),
      gitHubUrl: gitHubUrl.trim(),
      datum: new Date(`${datum}T12:00:00Z`).toISOString(),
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
    <section className="card" aria-labelledby="project-form-heading">
      <h2 id="project-form-heading">
        {isEditing ? `Project wijzigen (#${initialProject.id})` : 'Nieuw project toevoegen'}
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
          <label htmlFor="proj-titel">Titel</label>
          <input
            id="proj-titel"
            type="text"
            required
            maxLength={100}
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-categorie">Categorie</label>
          <input
            id="proj-categorie"
            type="text"
            required
            maxLength={50}
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-github">GitHub URL</label>
          <input
            id="proj-github"
            type="url"
            placeholder="https://github.com/..."
            value={gitHubUrl}
            onChange={(e) => setGitHubUrl(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-datum">Datum</label>
          <input
            id="proj-datum"
            type="date"
            required
            value={datum}
            onChange={(e) => setDatum(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-beschrijving">Beschrijving</label>
          <textarea
            id="proj-beschrijving"
            rows={4}
            required
            value={beschrijving}
            onChange={(e) => setBeschrijving(e.target.value)}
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
