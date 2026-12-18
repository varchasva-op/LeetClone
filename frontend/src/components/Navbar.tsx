import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.9rem 1.5rem',
        borderBottom: '1px solid #333',
      }}
    >
      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
        <Link to="/problems" style={{ fontWeight: 700, textDecoration: 'none' }}>
          LeetClone
        </Link>
        <Link to="/problems" style={{ textDecoration: 'none' }}>
          Problems
        </Link>
        {user && (
          <Link to="/profile" style={{ textDecoration: 'none' }}>
            Profile
          </Link>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {user ? (
          <>
            <span>@{user.username}</span>
            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log In</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
