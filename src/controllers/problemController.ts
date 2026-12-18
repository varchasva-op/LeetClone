import type { Request, Response } from 'express';
import { Problem } from '../models/Problem.js';

export async function getProblems(req: Request, res: Response) {
  try {
    const { difficulty, search } = req.query;
    const filter: Record<string, unknown> = {};

    if (
      typeof difficulty === 'string' &&
      ['Easy', 'Medium', 'Hard'].includes(difficulty)
    ) {
      filter.difficulty = difficulty;
    }

    if (typeof search === 'string' && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ];
    }

    const problems = await Problem.find(filter)
      .select('title slug difficulty tags')
      .sort({ createdAt: 1 });

    res.json({ problems });
  } catch (err) {
    console.error('getProblems error:', err);
    res.status(500).json({ message: 'Failed to fetch problems' });
  }
}

export async function getProblemBySlug(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug || '').toLowerCase();
    const problem = await Problem.findOne({ slug }).lean();

    if (!problem) {
      res.status(404).json({ message: 'Problem not found' });
      return;
    }

    const sampleTestCases = (problem.testCases || []).filter(
      (tc) => !tc.isHidden
    );

    res.json({
      problem: {
        ...problem,
        testCases: sampleTestCases,
      },
    });
  } catch (err) {
    console.error('getProblemBySlug error:', err);
    res.status(500).json({ message: 'Failed to fetch problem' });
  }
}
