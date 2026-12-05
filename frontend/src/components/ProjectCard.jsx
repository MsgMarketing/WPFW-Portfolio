import { Link } from 'react-router-dom';

export default function ProjectCard({ project, canEdit, onEdit, onDelete, busy }) {
  const formattedDate = project.datum
    ? new Date(project.datum).toLocaleDateString('nl-NL')
    : 'Onbekend';

  return (
    <article className="card">
      <h2>{project.titel}</h2>
      <p className="muted">
        Categorie: <strong>{project.categorie}</strong> · Datum: {formattedDate}
      </p>
      <p>{project.beschrijving}</p>

      {project.gitHubUrl && (
        <p>
          <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
            Bekijk GitHub-repository
          </a>
        </p>
      )}

      <div className="button-row">
        <Link to={`/projects/${project.id}`} className="btn btn-secondary">
          Details bekijken
        </Link>

        {canEdit && (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => onEdit(project)}
            >
              Wijzigen
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busy}
              onClick={() => onDelete(project)}
            >
              Verwijderen
            </button>
          </>
        )}
      </div>
    </article>
  );
}
