import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, isRiskAnswer, scoreAnswers, type Answer } from './questions';
import { loadAacUsage, loadReports, recordAacUsage, saveReport, StorageError, type ScreeningReport } from './storage';

const data = new Map<string, string>();
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: {
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
    },
  },
});

beforeEach(() => data.clear());

test('reports retain all saved answers after reload', () => {
  const answers: Answer[] = QUESTIONS.map((question) => question.riskAnswer === 'نعم' ? 'لا' : 'نعم');
  answers[1] = 'نعم';
  answers[4] = 'نعم';
  answers[11] = 'نعم';
  const report: ScreeningReport = {
    id: 'saved-1', age: 20, date: '2025-01-01T00:00:00Z', answers,
    score: scoreAnswers(answers), manual: false,
  };
  saveReport(report);
  assert.deepEqual(loadReports(), [report]);
  assert.equal(loadReports()[0].answers?.length, 20);
  assert.equal(loadReports()[0].score, 3);
});

test('only yes on questions 2, 5 and 12 and no on others flag risk', () => {
  for (const [index, question] of QUESTIONS.entries()) {
    assert.equal(question.riskAnswer, [2, 5, 12].includes(question.id) ? 'نعم' : 'لا');
    assert.equal(isRiskAnswer(index, question.riskAnswer), true);
    assert.equal(isRiskAnswer(index, question.riskAnswer === 'نعم' ? 'لا' : 'نعم'), false);
  }
  assert.equal(scoreAnswers(QUESTIONS.map((q) => q.riskAnswer)), 20);
  assert.equal(scoreAnswers(QUESTIONS.map((q) => q.riskAnswer === 'نعم' ? 'لا' : 'نعم')), 0);
});

test('AAC usage accumulates, reloads and ranks by counts without merging different IDs', () => {
  assert.deepEqual(loadAacUsage(), { totalClicks: 0, cards: [] });
  recordAacUsage({ id: 'water', label: 'ماء' });
  recordAacUsage({ id: 'food', label: 'طعام' });
  recordAacUsage({ id: 'water', label: 'ماء' });
  assert.deepEqual(loadAacUsage(), {
    totalClicks: 3,
    cards: [
      { id: 'water', label: 'ماء', count: 2 },
      { id: 'food', label: 'طعام', count: 1 },
    ],
  });
});

test('corrupt usage data raises an explicit storage error rather than showing zero', () => {
  data.set('rafiq.aacUsage.v1', '{"totalClicks":5,"cards":[]}');
  assert.throws(() => loadAacUsage(), StorageError);
  assert.throws(() => recordAacUsage({ id: 'water', label: 'ماء' }), StorageError);
});