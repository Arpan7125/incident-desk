import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastPathname = useRef(pathname);

  // Start each new page at the top, with keyboard focus on its content.
  // The back button (POP) is left to the browser. The path is compared because a
  // filter change also counts as navigation, and must not take focus from the search box.
  useEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;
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
      {import.meta.env.VITE_DEMO === 'true' && (
        <p className="demo-note">
          This is a demo with made-up incidents. Try anything: only you can see your changes, and they are
          deleted after about two hours.
        </p>
      )}
      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
