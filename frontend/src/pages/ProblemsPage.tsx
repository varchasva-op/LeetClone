import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchProblems,
  type Difficulty,
  type ProblemSummary,
} from '../services/problemsApi';

const DIFFICULTIES: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard'];

export function ProblemsPage() {
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchProblems({
          difficulty: difficulty === 'All' ? undefined : difficulty,
          search: debouncedSearch || undefined,
        });
        if (!cancelled) {
          setProblems(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load problems');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [difficulty, debouncedSearch]);

  return (
    <main style={{ maxWidth: 860, margin: '2rem auto', padding: '0 1.5rem' }}>
      <h1>Problems</h1>

      <div
        style={{
          display: 'flex',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
        }}
      >
        <input
          type="text"
          placeholder="Search title or tag (e.g. Array, Stack)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: '1 1 240px', padding: '0.5rem 0.75rem' }}
        />

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              style={{
                padding: '0.5rem 0.85rem',
                fontWeight: difficulty === level ? 700 : 400,
              }}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {loading && <p>Loading problems...</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {!loading && !error && problems.length === 0 && (
        <p>No problems match your current filter.</p>
      )}

      {!loading && !error && problems.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #444', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem' }}>Title</th>
              <th style={{ padding: '0.6rem' }}>Difficulty</th>
              <th style={{ padding: '0.6rem' }}>Tags</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((p) => (
              <tr key={p._id} style={{ borderBottom: '1px solid #2b2b2b' }}>
                <td style={{ padding: '0.65rem' }}>
                  <Link to={`/problems/${p.slug}`}>{p.title}</Link>
                </td>
                <td style={{ padding: '0.65rem' }}>{p.difficulty}</td>
                <td style={{ padding: '0.65rem' }}>{p.tags.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
