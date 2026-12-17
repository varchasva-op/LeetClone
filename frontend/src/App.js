import { AuthForm } from './components/AuthForm';
import { useAuth } from './context/AuthContext';
export default function App() {
    const { user, loading, logout } = useAuth();
    if (loading) {
        return <p style={{ padding: '2rem' }}>Restoring session...</p>;
    }
    if (!user) {
        return <AuthForm />;
    }
    return (<main style={{ maxWidth: 640, margin: '3rem auto', padding: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>LeetClone</h1>
        <button type="button" onClick={logout}>
          Log Out
        </button>
      </header>

      <section style={{ marginTop: '2rem' }}>
        <h2>Welcome, {user.username}</h2>
        <p>Email: {user.email}</p>
      </section>
    </main>);
}
