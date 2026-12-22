import { Link, NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <img src="/favicon.svg" alt="" width="28" height="28" />
            IncidentDesk
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/incidents" end>
              Incidents
            </NavLink>
          </nav>
          <Link to="/incidents/new" className="button button--primary">
            Report incident
          </Link>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
