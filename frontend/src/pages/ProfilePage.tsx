import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <main style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1.5rem' }}>
      <h1>Profile</h1>
      <p><strong>Username:</strong> {user?.username}</p>
      <p><strong>Email:</strong> {user?.email}</p>
    </main>
  );
}
