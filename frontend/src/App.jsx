import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import BlogpostsPage from './pages/BlogpostsPage';
import BlogpostDetailPage from './pages/BlogpostDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  const { user, roles, canEdit, authLoading, logout } = useAuth();

  async function handleLogout() {
    await logout();
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="container nav-inner">
          <Link to="/projects" className="brand">
            WPFW Portfolio
          </Link>

          <nav aria-label="Hoofdnavigatie" className="nav-links">
            <NavLink to="/projects">Projecten</NavLink>
            <NavLink to="/blogposts">Blogposts</NavLink>
          </nav>

          <div className="auth-bar">
            {authLoading ? (
              <span className="muted">Sessie controleren...</span>
            ) : user ? (
              <>
                <span className="user-badge">
                  {user.email} ({roles.join(', ') || 'Geen rol'})
                </span>
                <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                  Uitloggen
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-secondary">
                  Inloggen
                </NavLink>
                <NavLink to="/register" className="btn btn-primary">
                  Registreren
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route path="/blogposts/:id" element={<BlogpostDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="*"
            element={
              <section className="card" role="alert">
                <h1>404 – Pagina niet gevonden</h1>
                <p>Deze route bestaat niet in de applicatie.</p>
                <Link to="/projects" className="btn btn-primary">
                  Terug naar projecten
                </Link>
              </section>
            }
          />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          WPFW Portfolio — Muhammed Gezer (v2)
        </div>
      </footer>
    </div>
  );
}
