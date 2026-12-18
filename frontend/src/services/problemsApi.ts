export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface ProblemSummary {
  _id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  tags: string[];
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemDetail extends ProblemSummary {
  description: string;
  examples: ProblemExample[];
  constraints: string[];
  starterCode: {
    javascript: string;
    python: string;
    cpp: string;
  };
  testCases: { input: string; expectedOutput: string; isHidden?: boolean }[];
}

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchProblems(params?: {
  difficulty?: string;
  search?: string;
}): Promise<ProblemSummary[]> {
  const qs = new URLSearchParams();
  if (params?.difficulty) qs.set('difficulty', params.difficulty);
  if (params?.search) qs.set('search', params.search);

  const query = qs.toString();
  const res = await fetch(`${API_BASE}/api/problems${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error('Failed to load problems');

  const data = (await res.json()) as { problems: ProblemSummary[] };
  return data.problems;
}

export async function fetchProblemBySlug(slug: string): Promise<ProblemDetail> {
  const res = await fetch(`${API_BASE}/api/problems/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error('Problem not found');

  const data = (await res.json()) as { problem: ProblemDetail };
  return data.problem;
}
