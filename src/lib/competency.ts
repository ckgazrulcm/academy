export interface CompetencyBreakdownInput {
  moduleQuizAvg: number;
  finalExamScore: number;
  projectScore: number;
  activityCompletionPct: number;
  projectApproved: boolean;
}

export interface CompetencyBreakdownResult {
  weightedScore: number;
  isEligible: boolean;
  competencyLevel: 'Distinction' | 'Merit' | 'Competent' | 'In Progress';
  unmetRequirements: Array<'activities' | 'weighted' | 'final_exam' | 'project_score' | 'project_approval'>;
}

export const ASSESSMENT_WEIGHTS = {
  moduleQuizzes: 0.2,
  finalExam: 0.3,
  practicalProject: 0.4,
  learningActivities: 0.1,
} as const;

export const CERTIFICATION_THRESHOLDS = {
  minActivityCompletion: 100,
  minWeightedScore: 75,
  minFinalExamScore: 70,
  minProjectScore: 70,
} as const;

export function evaluateCompetency(input: CompetencyBreakdownInput): CompetencyBreakdownResult {
  const weightedScore = Number(
    (
      input.moduleQuizAvg * ASSESSMENT_WEIGHTS.moduleQuizzes +
      input.finalExamScore * ASSESSMENT_WEIGHTS.finalExam +
      input.projectScore * ASSESSMENT_WEIGHTS.practicalProject +
      input.activityCompletionPct * ASSESSMENT_WEIGHTS.learningActivities
    ).toFixed(2)
  );

  const unmetRequirements: CompetencyBreakdownResult['unmetRequirements'] = [];
  if (input.activityCompletionPct < CERTIFICATION_THRESHOLDS.minActivityCompletion) {
    unmetRequirements.push('activities');
  }
  if (weightedScore < CERTIFICATION_THRESHOLDS.minWeightedScore) {
    unmetRequirements.push('weighted');
  }
  if (input.finalExamScore < CERTIFICATION_THRESHOLDS.minFinalExamScore) {
    unmetRequirements.push('final_exam');
  }
  if (input.projectScore < CERTIFICATION_THRESHOLDS.minProjectScore) {
    unmetRequirements.push('project_score');
  }
  if (!input.projectApproved) {
    unmetRequirements.push('project_approval');
  }

  const isEligible = unmetRequirements.length === 0;

  let competencyLevel: CompetencyBreakdownResult['competencyLevel'] = 'In Progress';
  if (isEligible) {
    if (weightedScore >= 90) competencyLevel = 'Distinction';
    else if (weightedScore >= 80) competencyLevel = 'Merit';
    else competencyLevel = 'Competent';
  }

  return {
    weightedScore,
    isEligible,
    competencyLevel,
    unmetRequirements,
  };
}

export function validateRegistrationInput(params: {
  fullName: string;
  email: string;
  password: string;
  ageEligible: boolean;
  isMinor: boolean;
  guardianConsent: boolean;
  acceptedTerms: boolean;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (params.fullName.trim().length < 2) errors.push('name_short');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.email.trim())) errors.push('email_invalid');
  if (params.password.length < 8) errors.push('password_short');
  if (!params.ageEligible) errors.push('age_required');
  if (params.isMinor && !params.guardianConsent) errors.push('guardian_required');
  if (!params.acceptedTerms) errors.push('terms_required');

  return { valid: errors.length === 0, errors };
}

export function buildCsvContent(headers: string[], rows: Array<Array<string | number | boolean | null | undefined>>): string {
  const escapeCell = (value: string | number | boolean | null | undefined) => {
    const raw = value === null || value === undefined ? '' : String(value);
    const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw; // Prevent CSV formula injection
    return `"${safe.replace(/"/g, '""')}"`;
  };

  return [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
}
