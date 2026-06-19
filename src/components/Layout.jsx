import { NavLink } from 'react-router-dom'

export function Layout({ children }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="Retour a la liste">
          <span className="brand-mark">A</span>
          <span>
            <strong>Articles Apollo</strong>
            <small>React + GraphQL</small>
          </span>
        </NavLink>

        <nav className="main-nav" aria-label="Navigation principale">
          <NavLink to="/">Articles</NavLink>
          <NavLink to="/articles/new">Creer</NavLink>
        </nav>
      </header>

      <main className="page">{children}</main>
    </div>
  )
}
