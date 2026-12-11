-- 0002_rls_and_functions.sql
-- Row Level Security policies, server-side grading, transactional certificate issuance, and storage policies

-- ==========================================
-- 1. Helper & Security Functions
-- ==========================================

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('admin', 'super_admin')
      AND p.account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'super_admin'
      AND p.account_status = 'active'
  );
$$;

-- Trigger to auto-create profile and default student role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_lang TEXT;
  v_is_minor BOOLEAN;
  v_age_ok BOOLEAN;
  v_guardian_ok BOOLEAN;
BEGIN
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1));
  v_lang := COALESCE(NEW.raw_user_meta_data ->> 'preferred_language', 'ms');
  IF v_lang NOT IN ('ms', 'en', 'ar') THEN
    v_lang := 'ms';
  END IF;

  v_is_minor := COALESCE((NEW.raw_user_meta_data ->> 'is_minor')::BOOLEAN, FALSE);
  v_age_ok := COALESCE((NEW.raw_user_meta_data ->> 'age_eligibility_confirmed')::BOOLEAN, FALSE);
  v_guardian_ok := COALESCE((NEW.raw_user_meta_data ->> 'guardian_consent_confirmed')::BOOLEAN, FALSE);

  INSERT INTO public.profiles (
    id,
    full_name,
    preferred_language,
    is_minor,
    age_eligibility_confirmed,
    guardian_consent_confirmed,
    terms_accepted_at
  )
  VALUES (
    NEW.id,
    v_full_name,
    v_lang,
    v_is_minor,
    v_age_ok,
    v_guardian_ok,
    CASE WHEN v_age_ok THEN NOW() ELSE NULL END
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Prevent students from escalating account_status or bypassing consent flags
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    NEW.account_status := OLD.account_status;
    NEW.is_minor := OLD.is_minor;
    IF OLD.age_eligibility_confirmed = TRUE THEN
      NEW.age_eligibility_confirmed := TRUE;
    END IF;
    IF OLD.guardian_consent_confirmed = TRUE THEN
      NEW.guardian_consent_confirmed := TRUE;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile ON public.profiles;
CREATE TRIGGER trg_protect_profile
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- Prevent students from setting project status to approved/rejected directly
CREATE OR REPLACE FUNCTION public.protect_project_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.status NOT IN ('draft', 'submitted') THEN
      RAISE EXCEPTION 'Unauthorized project status modification';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_project_status ON public.projects;
CREATE TRIGGER trg_protect_project_status
  BEFORE INSERT OR UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.protect_project_status();

-- Prevent users from approving their own community submissions
CREATE OR REPLACE FUNCTION public.protect_community_moderation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'pending';
      NEW.moderated_by := NULL;
      NEW.moderated_at := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.status := OLD.status;
      NEW.moderated_by := OLD.moderated_by;
      NEW.moderated_at := OLD.moderated_at;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_community_moderation ON public.community_submissions;
CREATE TRIGGER trg_protect_community_moderation
  BEFORE INSERT OR UPDATE ON public.community_submissions
  FOR EACH ROW EXECUTE FUNCTION public.protect_community_moderation();

-- Updated_at triggers
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated_at ON public.courses;
CREATE TRIGGER trg_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_modules_updated_at ON public.modules;
CREATE TRIGGER trg_modules_updated_at BEFORE UPDATE ON public.modules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_progress_updated_at ON public.learning_progress;
CREATE TRIGGER trg_progress_updated_at BEFORE UPDATE ON public.learning_progress FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_results_updated_at ON public.assessment_results;
CREATE TRIGGER trg_results_updated_at BEFORE UPDATE ON public.assessment_results FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_community_updated_at ON public.community_submissions;
CREATE TRIGGER trg_community_updated_at BEFORE UPDATE ON public.community_submissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ==========================================
-- 2. Enable RLS & Policies
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- User Roles
CREATE POLICY "Users view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Super admins manage roles" ON public.user_roles FOR ALL USING (public.is_super_admin());

-- Courses & Translations
CREATE POLICY "Anyone views published courses" ON public.courses FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone views published course translations" ON public.course_translations FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND (c.is_published = TRUE OR public.is_admin())));
CREATE POLICY "Admins manage course translations" ON public.course_translations FOR ALL USING (public.is_admin());

-- Modules & Lesson Translations
CREATE POLICY "Anyone views published modules" ON public.modules FOR SELECT
  USING (
    (is_published = TRUE AND EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.is_published = TRUE))
    OR public.is_admin()
  );
CREATE POLICY "Admins manage modules" ON public.modules FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone views published lesson translations" ON public.lesson_translations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = module_id AND ((m.is_published = TRUE AND c.is_published = TRUE) OR public.is_admin())
    )
  );
CREATE POLICY "Admins manage lesson translations" ON public.lesson_translations FOR ALL USING (public.is_admin());

-- Enrollments
CREATE POLICY "Users manage own enrollments" ON public.enrollments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users create own enrollments" ON public.enrollments FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_active_user());
CREATE POLICY "Users update own enrollments" ON public.enrollments FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

-- Learning Progress
CREATE POLICY "Users view own progress" ON public.learning_progress FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users insert own progress" ON public.learning_progress FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_active_user());
CREATE POLICY "Users update own progress" ON public.learning_progress FOR UPDATE USING (auth.uid() = user_id AND public.is_active_user());

-- Quizzes
CREATE POLICY "Users view published quizzes" ON public.quizzes FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admins manage quizzes" ON public.quizzes FOR ALL USING (public.is_admin());

-- Questions: NEVER allow direct SELECT by students so correct_option_index stays server-side
CREATE POLICY "Only admins read or manage questions directly" ON public.questions FOR ALL USING (public.is_admin());

-- Assessment Attempts & Results (read-only for students, written by server functions)
CREATE POLICY "Users view own attempts" ON public.assessment_attempts FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins manage attempts" ON public.assessment_attempts FOR ALL USING (public.is_admin());

CREATE POLICY "Users view own results" ON public.assessment_results FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins manage results" ON public.assessment_results FOR ALL USING (public.is_admin());

-- Projects & Reviews
CREATE POLICY "Users view own projects" ON public.projects FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users insert own projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_active_user());
CREATE POLICY "Users update own projects" ON public.projects FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users view own project reviews" ON public.project_reviews FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.user_id = auth.uid())
  );
CREATE POLICY "Admins manage project reviews" ON public.project_reviews FOR ALL USING (public.is_admin());

-- Certificates
CREATE POLICY "Users view own certificates" ON public.certificates FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins manage certificates" ON public.certificates FOR ALL USING (public.is_admin());

-- Community Submissions (minors require guardian_consent_confirmed)
CREATE POLICY "Public views approved community submissions" ON public.community_submissions FOR SELECT
  USING (status = 'approved' OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Eligible users submit to community" ON public.community_submissions FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_active_user()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.age_eligibility_confirmed = TRUE
        AND (p.is_minor = FALSE OR p.guardian_consent_confirmed = TRUE)
    )
  );

CREATE POLICY "Users update or delete own pending submissions" ON public.community_submissions FOR UPDATE
  USING ((auth.uid() = user_id AND status = 'pending') OR public.is_admin());

CREATE POLICY "Users delete own submissions or admins" ON public.community_submissions FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- Likes & Bookmarks
CREATE POLICY "View likes on accessible submissions" ON public.likes FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.community_submissions cs WHERE cs.id = submission_id AND cs.status = 'approved')
  );
CREATE POLICY "Users manage own likes" ON public.likes FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_active_user());
CREATE POLICY "Users delete own likes" ON public.likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users view own bookmarks" ON public.bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own bookmarks" ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_active_user());
CREATE POLICY "Users delete own bookmarks" ON public.bookmarks FOR DELETE USING (auth.uid() = user_id);

-- Announcements
CREATE POLICY "View published announcements" ON public.announcements FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admins manage announcements" ON public.announcements FOR ALL USING (public.is_admin());

-- Audit Logs
CREATE POLICY "Admins view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());

-- ==========================================
-- 3. Server-Side Assessment, Certificate & Verification RPCs
-- ==========================================

-- Return quiz questions WITHOUT correct_option_index or explanation
CREATE OR REPLACE FUNCTION public.get_quiz_questions(p_quiz_id UUID)
RETURNS TABLE (
  id UUID,
  quiz_id UUID,
  order_index INTEGER,
  translations JSONB
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  RETURN QUERY
  SELECT
    q.id,
    q.quiz_id,
    q.order_index,
    jsonb_build_object(
      'ms', jsonb_build_object('prompt', q.translations->'ms'->>'prompt', 'options', q.translations->'ms'->'options'),
      'en', jsonb_build_object('prompt', q.translations->'en'->>'prompt', 'options', q.translations->'en'->'options'),
      'ar', jsonb_build_object('prompt', q.translations->'ar'->>'prompt', 'options', q.translations->'ar'->'options')
    ) AS translations
  FROM public.questions q
  JOIN public.quizzes qz ON qz.id = q.quiz_id
  WHERE q.quiz_id = p_quiz_id
    AND (qz.is_published = TRUE OR public.is_admin())
  ORDER BY q.order_index ASC;
END;
$$;

-- Transactional server-side competency recalculation & certificate issuance
CREATE OR REPLACE FUNCTION public.recalculate_and_issue_certificate(p_user_id UUID, p_course_id UUID)
RETURNS public.assessment_results
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_modules INTEGER := 0;
  v_completed_activities INTEGER := 0;
  v_activity_pct NUMERIC(5,2) := 0;
  v_module_quiz_avg NUMERIC(5,2) := 0;
  v_final_exam_score NUMERIC(5,2) := 0;
  v_project_score NUMERIC(5,2) := 0;
  v_project_approved BOOLEAN := FALSE;
  v_weighted_total NUMERIC(5,2) := 0;
  v_is_eligible BOOLEAN := FALSE;
  v_result public.assessment_results;
  v_course_code TEXT;
  v_course_hours NUMERIC(5,2);
  v_recipient_name TEXT;
  v_cert_num TEXT;
  v_token TEXT;
  v_level TEXT;
BEGIN
  -- Count published modules
  SELECT COUNT(*) INTO v_total_modules
  FROM public.modules
  WHERE course_id = p_course_id AND is_published = TRUE;

  IF v_total_modules > 0 THEN
    SELECT COUNT(*) INTO v_completed_activities
    FROM public.learning_progress lp
    JOIN public.modules m ON m.id = lp.module_id
    WHERE lp.user_id = p_user_id
      AND m.course_id = p_course_id
      AND m.is_published = TRUE
      AND lp.lesson_completed = TRUE
      AND lp.activity_completed = TRUE;

    v_activity_pct := ROUND((v_completed_activities::NUMERIC / v_total_modules::NUMERIC) * 100, 2);
  END IF;

  -- Average of best score per published module quiz
  SELECT COALESCE(ROUND(AVG(best_scores.max_score), 2), 0) INTO v_module_quiz_avg
  FROM (
    SELECT q.id AS quiz_id, COALESCE(MAX(aa.score_percent), 0) AS max_score
    FROM public.quizzes q
    LEFT JOIN public.assessment_attempts aa ON aa.quiz_id = q.id AND aa.user_id = p_user_id
    WHERE q.course_id = p_course_id AND q.quiz_type = 'module' AND q.is_published = TRUE
    GROUP BY q.id
  ) best_scores;

  -- Best final exam score
  SELECT COALESCE(MAX(aa.score_percent), 0) INTO v_final_exam_score
  FROM public.quizzes q
  JOIN public.assessment_attempts aa ON aa.quiz_id = q.id AND aa.user_id = p_user_id
  WHERE q.course_id = p_course_id AND q.quiz_type = 'final';

  -- Latest approved project review score
  SELECT
    COALESCE(pr.score, 0),
    (p.status = 'approved')
  INTO v_project_score, v_project_approved
  FROM public.projects p
  LEFT JOIN LATERAL (
    SELECT score FROM public.project_reviews
    WHERE project_id = p.id
    ORDER BY reviewed_at DESC
    LIMIT 1
  ) pr ON TRUE
  WHERE p.user_id = p_user_id AND p.course_id = p_course_id
  LIMIT 1;

  v_project_score := COALESCE(v_project_score, 0);
  v_project_approved := COALESCE(v_project_approved, FALSE);

  -- Weights: Module quizzes 20%, Final exam 30%, Practical project 40%, Learning activity completion 10%
  v_weighted_total := ROUND(
    (v_module_quiz_avg * 0.20) +
    (v_final_exam_score * 0.30) +
    (v_project_score * 0.40) +
    (v_activity_pct * 0.10),
    2
  );

  -- Eligibility requirements:
  -- 1. All learning activities completed (100%)
  -- 2. Overall weighted score >= 75%
  -- 3. Final exam score >= 70%
  -- 4. Practical project score >= 70% and approved
  v_is_eligible := (
    v_activity_pct >= 100
    AND v_weighted_total >= 75
    AND v_final_exam_score >= 70
    AND v_project_score >= 70
    AND v_project_approved = TRUE
  );

  INSERT INTO public.assessment_results (
    user_id, course_id, module_quiz_avg, final_exam_score, project_score,
    activity_completion_pct, weighted_total_score, project_approved, is_eligible, updated_at
  )
  VALUES (
    p_user_id, p_course_id, v_module_quiz_avg, v_final_exam_score, v_project_score,
    v_activity_pct, v_weighted_total, v_project_approved, v_is_eligible, NOW()
  )
  ON CONFLICT (user_id, course_id) DO UPDATE SET
    module_quiz_avg = EXCLUDED.module_quiz_avg,
    final_exam_score = EXCLUDED.final_exam_score,
    project_score = EXCLUDED.project_score,
    activity_completion_pct = EXCLUDED.activity_completion_pct,
    weighted_total_score = EXCLUDED.weighted_total_score,
    project_approved = EXCLUDED.project_approved,
    is_eligible = EXCLUDED.is_eligible,
    updated_at = NOW()
  RETURNING * INTO v_result;

  -- Transactional automatic certificate issuance (idempotent via ON CONFLICT DO NOTHING)
  IF v_is_eligible THEN
    SELECT code, duration_hours INTO v_course_code, v_course_hours FROM public.courses WHERE id = p_course_id;
    SELECT full_name INTO v_recipient_name FROM public.profiles WHERE id = p_user_id;

    v_level := CASE
      WHEN v_weighted_total >= 90 THEN 'Distinction'
      WHEN v_weighted_total >= 80 THEN 'Merit'
      ELSE 'Competent'
    END;

    v_cert_num := 'AAA-' || UPPER(v_course_code) || '-' || TO_CHAR(NOW(), 'YYYY') || '-' || UPPER(SUBSTRING(encode(gen_random_bytes(4), 'hex') FROM 1 FOR 8));
    v_token := encode(gen_random_bytes(24), 'hex');

    INSERT INTO public.certificates (
      user_id, course_id, certificate_number, verification_token,
      recipient_name, competency_level, final_score, learning_hours, issued_at, status
    )
    VALUES (
      p_user_id, p_course_id, v_cert_num, v_token,
      v_recipient_name, v_level, v_weighted_total, v_course_hours, NOW(), 'valid'
    )
    ON CONFLICT (user_id, course_id) DO NOTHING;

    UPDATE public.enrollments
    SET status = 'completed'
    WHERE user_id = p_user_id AND course_id = p_course_id AND status = 'active';
  END IF;

  RETURN v_result;
END;
$$;

-- Server-side quiz & final exam submission
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(p_quiz_id UUID, p_answers JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_quiz public.quizzes;
  v_q RECORD;
  v_total INTEGER := 0;
  v_correct INTEGER := 0;
  v_selected INTEGER;
  v_score NUMERIC(5,2);
  v_passed BOOLEAN;
  v_attempt_id UUID;
  v_feedback JSONB := '[]'::jsonb;
  v_result public.assessment_results;
BEGIN
  IF v_user_id IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'Unauthorized or suspended account';
  END IF;

  SELECT * INTO v_quiz FROM public.quizzes WHERE id = p_quiz_id AND is_published = TRUE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found';
  END IF;

  FOR v_q IN
    SELECT * FROM public.questions WHERE quiz_id = p_quiz_id ORDER BY order_index ASC
  LOOP
    v_total := v_total + 1;
    v_selected := NULL;
    IF p_answers ? v_q.id::TEXT THEN
      v_selected := (p_answers ->> v_q.id::TEXT)::INTEGER;
    END IF;

    IF v_selected IS NOT NULL AND v_selected = v_q.correct_option_index THEN
      v_correct := v_correct + 1;
    END IF;

    v_feedback := v_feedback || jsonb_build_object(
      'question_id', v_q.id,
      'selected_index', v_selected,
      'correct_option_index', v_q.correct_option_index,
      'is_correct', (v_selected IS NOT NULL AND v_selected = v_q.correct_option_index),
      'explanation', jsonb_build_object(
        'ms', v_q.translations->'ms'->>'explanation',
        'en', v_q.translations->'en'->>'explanation',
        'ar', v_q.translations->'ar'->>'explanation'
      )
    );
  END LOOP;

  IF v_total = 0 THEN
    RAISE EXCEPTION 'Quiz has no questions';
  END IF;

  v_score := ROUND((v_correct::NUMERIC / v_total::NUMERIC) * 100, 2);
  v_passed := v_score >= v_quiz.passing_score;

  INSERT INTO public.assessment_attempts (user_id, quiz_id, answers, score_percent, correct_count, total_questions, passed)
  VALUES (v_user_id, p_quiz_id, p_answers, v_score, v_correct, v_total, v_passed)
  RETURNING id INTO v_attempt_id;

  v_result := public.recalculate_and_issue_certificate(v_user_id, v_quiz.course_id);

  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score_percent', v_score,
    'correct_count', v_correct,
    'total_questions', v_total,
    'passed', v_passed,
    'feedback', v_feedback,
    'assessment_result', row_to_json(v_result)
  );
END;
$$;

-- Trigger recalculation whenever learning_progress is updated
CREATE OR REPLACE FUNCTION public.trg_progress_recalc()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course_id UUID;
BEGIN
  SELECT course_id INTO v_course_id FROM public.modules WHERE id = NEW.module_id;
  IF v_course_id IS NOT NULL THEN
    PERFORM public.recalculate_and_issue_certificate(NEW.user_id, v_course_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_learning_progress_recalc ON public.learning_progress;
CREATE TRIGGER trg_learning_progress_recalc
  AFTER INSERT OR UPDATE ON public.learning_progress
  FOR EACH ROW EXECUTE FUNCTION public.trg_progress_recalc();

-- Admin grades practical project & logs audit event
CREATE OR REPLACE FUNCTION public.admin_grade_project(
  p_project_id UUID,
  p_score NUMERIC,
  p_decision TEXT,
  p_feedback TEXT
)
RETURNS public.assessment_results
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project public.projects;
  v_result public.assessment_results;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  IF p_decision NOT IN ('approved', 'revision_required', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision';
  END IF;

  SELECT * INTO v_project FROM public.projects WHERE id = p_project_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Project not found';
  END IF;

  INSERT INTO public.project_reviews (project_id, reviewer_id, score, feedback, decision)
  VALUES (p_project_id, auth.uid(), p_score, COALESCE(p_feedback, ''), p_decision);

  UPDATE public.projects SET status = p_decision WHERE id = p_project_id;

  v_result := public.recalculate_and_issue_certificate(v_project.user_id, v_project.course_id);

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    auth.uid(),
    'project_graded',
    'project',
    p_project_id::TEXT,
    jsonb_build_object('score', p_score, 'decision', p_decision, 'student_id', v_project.user_id)
  );

  RETURN v_result;
END;
$$;

-- Admin revokes certificate
CREATE OR REPLACE FUNCTION public.admin_revoke_certificate(p_certificate_id UUID, p_reason TEXT)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cert public.certificates;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  UPDATE public.certificates
  SET
    status = 'revoked',
    revoked_at = NOW(),
    revoked_reason = NULLIF(trim(p_reason), ''),
    revoked_by = auth.uid()
  WHERE id = p_certificate_id
  RETURNING * INTO v_cert;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Certificate not found';
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    auth.uid(),
    'certificate_revoked',
    'certificate',
    p_certificate_id::TEXT,
    jsonb_build_object('certificate_number', v_cert.certificate_number, 'reason', p_reason)
  );

  RETURN v_cert;
END;
$$;

-- Admin restores certificate
CREATE OR REPLACE FUNCTION public.admin_restore_certificate(p_certificate_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cert public.certificates;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  UPDATE public.certificates
  SET status = 'valid', revoked_at = NULL, revoked_reason = NULL, revoked_by = NULL
  WHERE id = p_certificate_id
  RETURNING * INTO v_cert;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Certificate not found';
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'certificate_restored', 'certificate', p_certificate_id::TEXT, '{}'::jsonb);

  RETURN v_cert;
END;
$$;

-- Admin toggles user account status
CREATE OR REPLACE FUNCTION public.admin_set_user_status(p_user_id UUID, p_status TEXT)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot suspend your own administrator account';
  END IF;

  UPDATE public.profiles SET account_status = p_status WHERE id = p_user_id RETURNING * INTO v_profile;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'user_status_changed', 'profile', p_user_id::TEXT, jsonb_build_object('status', p_status));

  RETURN v_profile;
END;
$$;

-- Admin user directory (includes email from auth.users ONLY for admins)
CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  email TEXT,
  preferred_language TEXT,
  account_status TEXT,
  role TEXT,
  is_minor BOOLEAN,
  age_eligibility_confirmed BOOLEAN,
  guardian_consent_confirmed BOOLEAN,
  created_at TIMESTAMPTZ,
  enrolled_count BIGINT,
  certificate_count BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    u.email::TEXT,
    p.preferred_language,
    p.account_status,
    COALESCE(ur.role, 'student') AS role,
    p.is_minor,
    p.age_eligibility_confirmed,
    p.guardian_consent_confirmed,
    p.created_at,
    (SELECT COUNT(*) FROM public.enrollments e WHERE e.user_id = p.id) AS enrolled_count,
    (SELECT COUNT(*) FROM public.certificates c WHERE c.user_id = p.id AND c.status = 'valid') AS certificate_count
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  LEFT JOIN public.user_roles ur ON ur.user_id = p.id
  ORDER BY p.created_at DESC;
END;
$$;

-- Public certificate verification (returns minimum required info, zero email/private info)
CREATE OR REPLACE FUNCTION public.verify_certificate(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cert public.certificates;
  v_course_code TEXT;
  v_titles JSONB;
BEGIN
  SELECT c.* INTO v_cert
  FROM public.certificates c
  WHERE c.verification_token = trim(p_token) OR c.certificate_number = upper(trim(p_token))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', FALSE);
  END IF;

  SELECT code INTO v_course_code FROM public.courses WHERE id = v_cert.course_id;
  SELECT jsonb_object_agg(language, title) INTO v_titles
  FROM public.course_translations
  WHERE course_id = v_cert.course_id;

  RETURN jsonb_build_object(
    'found', TRUE,
    'status', v_cert.status,
    'certificate_number', v_cert.certificate_number,
    'recipient_name', v_cert.recipient_name,
    'course_code', v_course_code,
    'course_titles', COALESCE(v_titles, '{}'::jsonb),
    'competency_level', v_cert.competency_level,
    'final_score', v_cert.final_score,
    'learning_hours', v_cert.learning_hours,
    'issued_at', v_cert.issued_at,
    'revoked_at', v_cert.revoked_at,
    'issuer_name', v_cert.issuer_name,
    'accreditation_notice', 'Issued internally by Azrul AI Academy. This certificate is not an MQA-accredited qualification.'
  );
END;
$$;

-- Public/Authenticated community gallery feed (never exposes email)
CREATE OR REPLACE FUNCTION public.get_approved_community_feed()
RETURNS TABLE (
  id UUID,
  user_id UUID,
  author_name TEXT,
  title TEXT,
  summary TEXT,
  thumbnail_path TEXT,
  project_link TEXT,
  tags TEXT[],
  status TEXT,
  created_at TIMESTAMPTZ,
  like_count BIGINT,
  viewer_has_liked BOOLEAN,
  viewer_has_bookmarked BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    cs.id,
    cs.user_id,
    p.full_name AS author_name,
    cs.title,
    cs.summary,
    cs.thumbnail_path,
    cs.project_link,
    cs.tags,
    cs.status,
    cs.created_at,
    (SELECT COUNT(*) FROM public.likes l WHERE l.submission_id = cs.id) AS like_count,
    EXISTS (SELECT 1 FROM public.likes l WHERE l.submission_id = cs.id AND l.user_id = auth.uid()) AS viewer_has_liked,
    EXISTS (SELECT 1 FROM public.bookmarks b WHERE b.submission_id = cs.id AND b.user_id = auth.uid()) AS viewer_has_bookmarked
  FROM public.community_submissions cs
  JOIN public.profiles p ON p.id = cs.user_id
  WHERE cs.status = 'approved' AND p.account_status = 'active'
  ORDER BY cs.created_at DESC;
$$;

-- Grant RPC execution privileges cleanly
GRANT EXECUTE ON FUNCTION public.get_quiz_questions(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_certificate(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_approved_community_feed() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_grade_project(UUID, NUMERIC, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_certificate(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_restore_certificate(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_status(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;

-- ==========================================
-- 4. Storage Buckets & Policies
-- ==========================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('community-thumbnails', 'community-thumbnails', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('project-attachments', 'project-attachments', FALSE, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg', 'text/plain', 'application/zip'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public reads community thumbnails" ON storage.objects FOR SELECT
  USING (bucket_id = 'community-thumbnails');

CREATE POLICY "Users upload own community thumbnails" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'community-thumbnails'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users delete own community thumbnails" ON storage.objects FOR DELETE
  USING (
    bucket_id = 'community-thumbnails'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin())
  );

CREATE POLICY "Users and admins read project attachments" ON storage.objects FOR SELECT
  USING (
    bucket_id = 'project-attachments'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin())
  );

CREATE POLICY "Users upload own project attachments" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'project-attachments'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Admin moderates community submission & writes audit log
CREATE OR REPLACE FUNCTION public.admin_moderate_community(
  p_submission_id UUID,
  p_status TEXT,
  p_note TEXT DEFAULT ''
)
RETURNS public.community_submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub public.community_submissions;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  IF p_status NOT IN ('pending', 'approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid moderation status';
  END IF;

  UPDATE public.community_submissions
  SET
    status = p_status,
    moderation_note = NULLIF(trim(p_note), ''),
    moderated_by = auth.uid(),
    moderated_at = NOW()
  WHERE id = p_submission_id
  RETURNING * INTO v_sub;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Community submission not found';
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    auth.uid(),
    'community_moderated',
    'community_submission',
    p_submission_id::TEXT,
    jsonb_build_object('status', p_status, 'note', p_note)
  );

  RETURN v_sub;
END;
$$;

-- Admin writes audit log for course/quiz management actions
CREATE OR REPLACE FUNCTION public.admin_log_action(
  p_action TEXT,
  p_target_type TEXT,
  p_target_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), p_action, p_target_type, p_target_id, COALESCE(p_metadata, '{}'::jsonb));
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_moderate_community(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_log_action(TEXT, TEXT, TEXT, JSONB) TO authenticated;
