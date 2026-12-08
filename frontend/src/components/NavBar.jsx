import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function NavBar() {
  const { customer, role, logout } = useAuth();
  const { pathname } = useLocation();

  if (pathname === '/') return null;

  return (
    <header className="topbar">
      <Link className="brand" to="/"><span className="brand-mark">SP</span><span>SwiftParcel</span></Link>
      {customer && (
        <nav className="navlinks" aria-label="Primary navigation">
          <NavLink to="/book">Book parcel</NavLink>
          <NavLink to="/my-parcels">My parcels</NavLink>
          {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
        </nav>
      )}
      {customer ? <button className="text-button" type="button" onClick={logout}>Sign out</button> : <Link className="text-button" to="/">Sign in</Link>}
    </header>
  );
}
