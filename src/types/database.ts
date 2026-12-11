export type Language = 'ms' | 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'student' | 'admin' | 'super_admin';

export interface Profile {
  id: string;
  full_name: string;
  preferred_language: Language;
  theme_preference: ThemeMode;
  account_status: 'active' | 'suspended';
  is_minor: boolean;
  age_eligibility_confirmed: boolean;
  guardian_consent_confirmed: boolean;
  terms_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseTranslation {
  id: string;
  course_id: string;
  language: Language;
  title: string;
  subtitle: string;
  description: string;
  outcomes: string[];
}

export interface Course {
  id: string;
  code: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration_hours: number;
  is_published: boolean;
  thumbnail_url: string | null;
  created_at: string;
  course_translations?: CourseTranslation[];
}

export interface PracticalExample {
  title: string;
  description: string;
}

export interface InteractiveActivity {
  type: string;
  title: string;
  prompt: string;
  placeholder?: string;
  minWords?: number;
}

export interface LessonTranslation {
  id: string;
  module_id: string;
  language: Language;
  title: string;
  objectives: string[];
  content_markdown: string;
  practical_examples: PracticalExample[];
  interactive_activity: InteractiveActivity;
}

export interface CourseModule {
  id: string;
  course_id: string;
  module_number: number;
  estimated_minutes: number;
  is_published: boolean;
  lesson_translations?: LessonTranslation[];
}

export interface LearningProgress {
  id: string;
  user_id: string;
  module_id: string;
  lesson_completed: boolean;
  activity_completed: boolean;
  activity_response: { text?: string };
  completed_at: string | null;
  updated_at: string;
}

export interface Quiz {
  id: string;
  course_id: string;
  module_id: string | null;
  quiz_type: 'module' | 'final';
  title_translations: Record<Language, string>;
  passing_score: number;
  time_limit_minutes: number | null;
  is_published: boolean;
}

export interface SanitizedQuestion {
  id: string;
  quiz_id: string;
  order_index: number;
  translations: Record<Language, { prompt: string; options: string[] }>;
}

export interface AssessmentAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  submitted_at: string;
}

export interface AssessmentResult {
  id: string;
  user_id: string;
  course_id: string;
  module_quiz_avg: number;
  final_exam_score: number;
  project_score: number;
  activity_completion_pct: number;
  weighted_total_score: number;
  project_approved: boolean;
  is_eligible: boolean;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  course_id: string;
  title: string;
  description: string;
  project_url: string | null;
  attachment_path: string | null;
  status: 'draft' | 'submitted' | 'approved' | 'revision_required' | 'rejected';
  submitted_at: string;
  updated_at: string;
}

export interface ProjectReview {
  id: string;
  project_id: string;
  reviewer_id: string;
  score: number;
  feedback: string;
  decision: 'approved' | 'revision_required' | 'rejected';
  reviewed_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  certificate_number: string;
  verification_token: string;
  recipient_name: string;
  competency_level: string;
  final_score: number;
  learning_hours: number;
  issued_at: string;
  status: 'valid' | 'revoked';
  revoked_at: string | null;
  revoked_reason: string | null;
  issuer_name: string;
}

export interface CommunitySubmission {
  id: string;
  user_id: string;
  author_name?: string;
  project_id: string | null;
  title: string;
  summary: string;
  thumbnail_path: string | null;
  project_link: string | null;
  tags: string[];
  status: 'pending' | 'approved' | 'rejected';
  moderation_note?: string | null;
  created_at: string;
  like_count?: number;
  viewer_has_liked?: boolean;
  viewer_has_bookmarked?: boolean;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  preferred_language: Language;
  account_status: 'active' | 'suspended';
  role: UserRole;
  is_minor: boolean;
  age_eligibility_confirmed: boolean;
  guardian_consent_confirmed: boolean;
  created_at: string;
  enrolled_count: number;
  certificate_count: number;
}
