import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBlogpostById } from '../api/blogpostsApi';

export default function BlogpostDetailPage() {
  const { id } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError('');
    setBlogpost(null);

    async function load() {
      try {
        const data = await getBlogpostById(id, controller.signal);
        if (controller.signal.aborted) return;
        setBlogpost(data);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        if (err.status === 404) {
          setStatus('notfound');
        } else {
          setError(err.message || 'Blogpost ophalen mislukt.');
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
        Blogpost laden...
      </p>
    );
  }

  if (status === 'notfound') {
    return (
      <section className="card" role="alert">
        <h1>Blogpost niet gevonden (404)</h1>
        <p>Er bestaat geen blogpost met id {id}.</p>
        <Link to="/blogposts" className="btn btn-primary">
          Terug naar blogposts
        </Link>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="card" role="alert">
        <h1>Fout bij ophalen</h1>
        <p>{error}</p>
        <Link to="/blogposts" className="btn btn-secondary">
          Terug naar blogposts
        </Link>
      </section>
    );
  }

  const formattedDate = blogpost.publicatiedatum
    ? new Date(blogpost.publicatiedatum).toLocaleDateString('nl-NL')
    : 'Onbekend';

  return (
    <article className="card">
      <h1>{blogpost.titel}</h1>
      <p className="muted">Gepubliceerd op: {formattedDate}</p>
      <p>{blogpost.inhoud}</p>

      <div className="button-row">
        <Link to="/blogposts" className="btn btn-secondary">
          ← Terug naar alle blogposts
        </Link>
      </div>
    </article>
  );
}
