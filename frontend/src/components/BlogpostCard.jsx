import { Link } from 'react-router-dom';

export default function BlogpostCard({ blogpost, canEdit, onEdit, onDelete, busy }) {
  const formattedDate = blogpost.publicatiedatum
    ? new Date(blogpost.publicatiedatum).toLocaleDateString('nl-NL')
    : 'Onbekend';

  return (
    <article className="card">
      <h2>{blogpost.titel}</h2>
      <p className="muted">Gepubliceerd op: {formattedDate}</p>
      <p>{blogpost.inhoud}</p>

      <div className="button-row">
        <Link to={`/blogposts/${blogpost.id}`} className="btn btn-secondary">
          Lees blogpost
        </Link>

        {canEdit && (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => onEdit(blogpost)}
            >
              Wijzigen
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busy}
              onClick={() => onDelete(blogpost)}
            >
              Verwijderen
            </button>
          </>
        )}
      </div>
    </article>
  );
}
