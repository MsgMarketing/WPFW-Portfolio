import { useEffect, useState } from 'react';
import {
  createBlogpost,
  deleteBlogpost,
  getBlogposts,
  updateBlogpost,
} from '../api/blogpostsApi';
import { useAuth } from '../auth/AuthContext';
import BlogpostCard from '../components/BlogpostCard';
import BlogpostForm from '../components/BlogpostForm';

export default function BlogpostsPage() {
  const { canEdit } = useAuth();

  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

  async function loadBlogposts(signal) {
    setStatus('loading');
    setError('');
    try {
      const data = await getBlogposts(signal);
      if (signal?.aborted) return;
      setBlogposts(data);
      setStatus(data.length > 0 ? 'success' : 'empty');
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) return;
      setError(err.message || 'Blogposts ophalen mislukt.');
      setStatus('error');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadBlogposts(controller.signal);
    return () => controller.abort();
  }, []);

  async function handleSave(dto) {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      if (editing) {
        await updateBlogpost(editing.id, dto);
        setFeedback(`Blogpost "${dto.titel}" is bijgewerkt.`);
      } else {
        await createBlogpost(dto);
        setFeedback(`Blogpost "${dto.titel}" is aangemaakt.`);
      }
      setEditing(undefined);
      await loadBlogposts();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(blogpost) {
    const confirmed = window.confirm(
      `Weet je zeker dat je blogpost "${blogpost.titel}" wilt verwijderen?`
    );
    if (!confirmed) return;

    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await deleteBlogpost(blogpost.id);
      setFeedback(`Blogpost "${blogpost.titel}" is verwijderd.`);
      await loadBlogposts();
    } catch (err) {
      setError(err.message || 'Verwijderen mislukt.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="blogposts-heading">
      <div className="card">
        <h1 id="blogposts-heading">Blogposts</h1>
        <p className="muted">
          Overzicht van gepubliceerde blogposts uit de ASP.NET Core API.
        </p>

        {canEdit && editing === undefined && (
          <div className="button-row">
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
              + Nieuwe blogpost
            </button>
          </div>
        )}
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
        <BlogpostForm
          key={editing ? editing.id : 'new'}
          initialBlogpost={editing}
          onSave={handleSave}
          onCancel={() => setEditing(undefined)}
          busy={busy}
        />
      )}

      {status === 'loading' && (
        <p className="card" role="status">
          Blogposts laden...
        </p>
      )}

      {status === 'empty' && (
        <p className="card" role="status">
          Er zijn nog geen blogposts gevonden in de database.
        </p>
      )}

      {status === 'success' && (
        <div className="grid-list">
          {blogposts.map((post) => (
            <BlogpostCard
              key={post.id}
              blogpost={post}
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
