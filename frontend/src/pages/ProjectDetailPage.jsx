import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProjectById } from '../api/projectsApi';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError('');
    setProject(null);

    async function load() {
      try {
        const data = await getProjectById(id, controller.signal);
        if (controller.signal.aborted) return;
        setProject(data);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        if (err.status === 404) {
          setStatus('notfound');
        } else {
          setError(err.message || 'Project ophalen mislukt.');
          setStatus('error');
        }
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  if (status === 'loading') {
    return (
      <p className="card" role="status">
        Projectdetails laden...
      </p>
    );
  }

  if (status === 'notfound') {
    return (
      <section className="card" role="alert">
        <h1>Project niet gevonden (404)</h1>
        <p>Er bestaat geen project met id {id}.</p>
        <Link to="/projects" className="btn btn-primary">
          Terug naar projecten
        </Link>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="card" role="alert">
        <h1>Fout bij ophalen</h1>
        <p>{error}</p>
        <Link to="/projects" className="btn btn-secondary">
          Terug naar projecten
        </Link>
      </section>
    );
  }

  const formattedDate = project.datum
    ? new Date(project.datum).toLocaleDateString('nl-NL')
    : 'Onbekend';

  return (
    <article className="card">
      <h1>{project.titel}</h1>
      <p className="muted">
        Categorie: <strong>{project.categorie}</strong> · Datum: {formattedDate}
      </p>
      <p>{project.beschrijving}</p>

      {project.gitHubUrl && (
        <p>
          <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
            Open GitHub-repository
          </a>
        </p>
      )}

      <div className="button-row">
        <Link to="/projects" className="btn btn-secondary">
          ← Terug naar alle projecten
        </Link>
      </div>
    </article>
  );
}
