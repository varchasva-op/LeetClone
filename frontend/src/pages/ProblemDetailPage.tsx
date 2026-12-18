import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchProblemBySlug,
  type ProblemDetail,
} from '../services/problemsApi';

type Lang = 'javascript' | 'python' | 'cpp';

export function ProblemDetailPage() {
  const { slug } = useParams();

  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [lang, setLang] = useState<Lang>('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

    useEffect(() => {
    if (!slug) return;
    const currentSlug = slug;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchProblemBySlug(currentSlug);
        if (!cancelled) {
          setProblem(data);
          setCode(data.starterCode[lang] ?? '');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Problem not found');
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
  }, [slug]);

  function handleLangChange(nextLang: Lang) {
    setLang(nextLang);
    if (problem) {
      setCode(problem.starterCode[nextLang] ?? '');
    }
  }

  function handleReset() {
    if (problem) {
      setCode(problem.starterCode[lang] ?? '');
    }
  }

  if (loading) {
    return <main style={{ padding: '2rem' }}>Loading problem...</main>;
  }

  if (error || !problem) {
    return (
      <main style={{ padding: '2rem' }}>
        <Link to="/problems">← Back to Problems</Link>
        <p style={{ color: 'crimson', marginTop: '1rem' }}>
          {error || 'Problem not found'}
        </p>
      </main>
    );
  }

  return (
    <main
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1.5rem',
        maxWidth: 1240,
        margin: '1.5rem auto',
        padding: '0 1.5rem',
      }}
    >
      <section>
        <Link to="/problems">← Back to Problems</Link>
        <h1 style={{ marginTop: '0.75rem' }}>{problem.title}</h1>
        <p>
          <strong>{problem.difficulty}</strong> · {problem.tags.join(', ')}
        </p>
        <p style={{ lineHeight: 1.6 }}>{problem.description}</p>

        <h3>Examples</h3>
        {problem.examples.map((ex, idx) => (
          <pre
            key={idx}
            style={{
              padding: '0.75rem',
              background: '#171717',
              borderRadius: 6,
              whiteSpace: 'pre-wrap',
            }}
          >
            {`Input: ${ex.input}\nOutput: ${ex.output}${
              ex.explanation ? `\nExplanation: ${ex.explanation}` : ''
            }`}
          </pre>
        ))}

        <h3>Constraints</h3>
        <ul>
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
          <select value={lang} onChange={(e) => handleLangChange(e.target.value as Lang)}>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
          </select>

          <button type="button" onClick={handleReset}>
            Reset Code
          </button>
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          style={{
            minHeight: 420,
            padding: '0.9rem',
            fontFamily: 'monospace',
            fontSize: '0.95rem',
            lineHeight: 1.5,
          }}
        />
      </section>
    </main>
  );
}
