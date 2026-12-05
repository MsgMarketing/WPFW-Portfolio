import { useEffect, useState } from 'react';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from '../api/projectsApi';
import { useAuth } from '../auth/AuthContext';
import ProjectCard from '../components/ProjectCard';
import ProjectForm from '../components/ProjectForm';

export default function ProjectsPage() {
  const { canEdit } = useAuth();

  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  // editing: undefined = gesloten, null = nieuw, object = wijzigen
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

  async function loadProjects(signal) {
    setStatus('loading');
    setError('');
    try {
      const data = await getProjects(signal);
      if (signal?.aborted) return;
      setProjects(data);
      setStatus(data.length > 0 ? 'success' : 'empty');
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) return;
      setError(err.message || 'Projecten ophalen mislukt.');
      setStatus('error');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal);
    return () => controller.abort();
  }, []);

  async function handleSave(dto) {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      if (editing) {
        await updateProject(editing.id, dto);
        setFeedback(`Project "${dto.titel}" is bijgewerkt.`);
      } else {
        await createProject(dto);
        setFeedback(`Project "${dto.titel}" is aangemaakt.`);
      }
      setEditing(undefined);
      await loadProjects();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Weet je zeker dat je project "${project.titel}" wilt verwijderen?`
    );
    if (!confirmed) return;

    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await deleteProject(project.id);
      setFeedback(`Project "${project.titel}" is verwijderd.`);
      await loadProjects();
    } catch (err) {
      setError(err.message || 'Verwijderen mislukt.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePermissionCheck() {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await createProject({
        titel: 'Rechtentest',
        beschrijving: 'Controle op 401/403 rechten',
        categorie: 'Test',
        gitHubUrl: 'https://github.com/MsgMarketing/WPFW-Portfolio',
        datum: new Date().toISOString(),
      });
      setFeedback('Schrijfactie toegestaan (201 Created): je hebt Editor- of Admin-rechten.');
      await loadProjects();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="projects-heading">
      <div className="card">
        <h1 id="projects-heading">Projecten</h1>
        <p className="muted">
          Overzicht van portfolio-projecten uit de ASP.NET Core API.
        </p>

        <div className="button-row">
          {canEdit && editing === undefined && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => {
                setFeedback('');
                setError('');
                setEditing(null);
              }}
            >
              + Nieuw project
            </button>
          )}

          {!canEdit && (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={handlePermissionCheck}
            >
              Test schrijfactie zonder rechten (401/403)
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <p className="alert alert-success" role="status">
          {feedback}
        </p>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {canEdit && editing !== undefined && (
        <ProjectForm
          key={editing ? editing.id : 'new'}
          initialProject={editing}
          onSave={handleSave}
          onCancel={() => setEditing(undefined)}
          busy={busy}
        />
      )}

      {status === 'loading' && (
        <p className="card" role="status">
          Projecten laden...
        </p>
      )}

      {status === 'empty' && (
        <p className="card" role="status">
          Er zijn nog geen projecten gevonden in de database.
        </p>
      )}

      {status === 'success' && (
        <div className="grid-list">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              canEdit={canEdit}
              onEdit={(item) => {
                setFeedback('');
                setError('');
                setEditing(item);
              }}
              onDelete={handleDelete}
              busy={busy}
            />
          ))}
        </div>
      )}
    </section>
  );
}
