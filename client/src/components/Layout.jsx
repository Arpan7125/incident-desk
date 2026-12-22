import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Start each new page at the top, with keyboard focus on its content.
  // The first load and the back button are both POP, and are left to the browser.
  useEffect(() => {
    if (navigationType === 'POP') return;
    window.scrollTo(0, 0);
    document.getElementById('main').focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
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
            <Icon name="plus" />
            Report incident
          </Link>
        </div>
      </header>
      <main id="main" className="page" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
