import { describe, expect, it } from 'vitest';
import { buildCsvContent, evaluateCompetency, validateRegistrationInput } from '../lib/competency';

describe('evaluateCompetency', () => {
  it('computes exact weighted score and approves eligible learner', () => {
    const res = evaluateCompetency({
      moduleQuizAvg: 80, // 16
      finalExamScore: 80, // 24
      projectScore: 90, // 36
      activityCompletionPct: 100, // 10 -> 86 total
      projectApproved: true,
    });

    expect(res.weightedScore).toBe(86);
    expect(res.isEligible).toBe(true);
    expect(res.competencyLevel).toBe('Merit');
    expect(res.unmetRequirements).toEqual([]);
  });

  it('rejects certification if project is not approved by admin even with high score', () => {
    const res = evaluateCompetency({
      moduleQuizAvg: 100,
      finalExamScore: 95,
      projectScore: 95,
      activityCompletionPct: 100,
      projectApproved: false,
    });

    expect(res.isEligible).toBe(false);
    expect(res.unmetRequirements).toContain('project_approval');
  });

  it('rejects certification if final exam < 70 or weighted < 75 or activities < 100', () => {
    const res = evaluateCompetency({
      moduleQuizAvg: 90,
      finalExamScore: 68,
      projectScore: 72,
      activityCompletionPct: 75,
      projectApproved: true,
    });

    expect(res.isEligible).toBe(false);
    expect(res.unmetRequirements).toContain('final_exam');
    expect(res.unmetRequirements).toContain('activities');
    expect(res.unmetRequirements).toContain('weighted');
  });

  it('assigns Distinction for >= 90%', () => {
    const res = evaluateCompetency({
      moduleQuizAvg: 95,
      finalExamScore: 92,
      projectScore: 90,
      activityCompletionPct: 100,
      projectApproved: true,
    });
    expect(res.weightedScore).toBe(92.6);
    expect(res.competencyLevel).toBe('Distinction');
  });
});

describe('validateRegistrationInput', () => {
  it('accepts any valid email domain without institutional restrictions', () => {
    const result = validateRegistrationInput({
      fullName: 'Nur Aisyah',
      email: 'aisyah@gmail.com',
      password: 'StrongPassword123',
      ageEligible: true,
      isMinor: false,
      guardianConsent: false,
      acceptedTerms: true,
    });
    expect(result.valid).toBe(true);
  });

  it('enforces minimum 8-character password and guardian consent for minors', () => {
    const shortPw = validateRegistrationInput({
      fullName: 'Ali',
      email: 'ali@yahoo.com',
      password: '1234567',
      ageEligible: true,
      isMinor: true,
      guardianConsent: false,
      acceptedTerms: true,
    });
    expect(shortPw.valid).toBe(false);
    expect(shortPw.errors).toContain('password_short');
    expect(shortPw.errors).toContain('guardian_required');
  });
});

describe('buildCsvContent', () => {
  it('neutralizes CSV formula injection characters', () => {
    const csv = buildCsvContent(['Name', 'Score'], [['=CMD()', 90]]);
    expect(csv).toContain('"\'=CMD()"');
  });
});
