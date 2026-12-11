import React, { useCallback, useEffect, useState } from 'react';
import { BookPlus, CheckCircle2, Plus, Save } from 'lucide-react';
import { AdminNav } from '../../components/AdminNav';
import { useLanguage } from '../../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Course, CourseModule, Quiz } from '../../types/database';
import { StatusAlert } from '../../components/StatusAlert';

export function AdminCoursesPage() {
  const { t, language } = useLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Course form
  const [newCode, setNewCode] = useState('');
  const [newHours, setNewHours] = useState('3');
  const [newTitleMs, setNewTitleMs] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleAr, setNewTitleAr] = useState('');
  const [newDescMs, setNewDescMs] = useState('');
  const [newDescEn, setNewDescEn] = useState('');
  const [newDescAr, setNewDescAr] = useState('');

  // New Module form
  const [modNum, setModNum] = useState('5');
  const [modMinutes, setModMinutes] = useState('45');
  const [modTitleMs, setModTitleMs] = useState('');
  const [modTitleEn, setModTitleEn] = useState('');
  const [modTitleAr, setModTitleAr] = useState('');
  const [modContentMs, setModContentMs] = useState('');
  const [modContentEn, setModContentEn] = useState('');
  const [modContentAr, setModContentAr] = useState('');

  // New Question form
  const [targetQuizId, setTargetQuizId] = useState('');
  const [qPromptMs, setQPromptMs] = useState('');
  const [qPromptEn, setQPromptEn] = useState('');
  const [qPromptAr, setQPromptAr] = useState('');
  const [qOptionsMs, setQOptionsMs] = useState('');
  const [qOptionsEn, setQOptionsEn] = useState('');
  const [qOptionsAr, setQOptionsAr] = useState('');
  const [qCorrectIndex, setQCorrectIndex] = useState('0');

  const loadCourses = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('courses')
      .select('*, course_translations(*)')
      .order('code', { ascending: true });
    const list = (data as Course[]) || [];
    setCourses(list);
    if (list[0] && !selectedCourseId) {
      setSelectedCourseId(list[0].id);
    }
    setLoading(false);
  }, [selectedCourseId]);

  const loadCourseDetails = useCallback(async (courseId: string) => {
    if (!courseId || !isSupabaseConfigured) return;
    const [{ data: mData }, { data: qData }] = await Promise.all([
      supabase
        .from('modules')
        .select('*, lesson_translations(*)')
        .eq('course_id', courseId)
        .order('module_number', { ascending: true }),
      supabase.from('quizzes').select('*').eq('course_id', courseId).order('quiz_type', { ascending: true }),
    ]);
    setModules((mData as CourseModule[]) || []);
    const qList = (qData as Quiz[]) || [];
    setQuizzes(qList);
    if (qList[0]) setTargetQuizId(qList[0].id);
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    if (selectedCourseId) void loadCourseDetails(selectedCourseId);
  }, [selectedCourseId, loadCourseDetails]);

  const handleTogglePublish = async (course: Course) => {
    setErrorMsg(null);
    const { error } = await supabase
      .from('courses')
      .update({ is_published: !course.is_published })
      .eq('id', course.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await supabase.rpc('admin_log_action', {
      p_action: 'course_publish_toggled',
      p_target_type: 'course',
      p_target_id: course.id,
      p_metadata: { is_published: !course.is_published },
    });
    await loadCourses();
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const { data: created, error } = await supabase
      .from('courses')
      .insert({
        code: newCode.trim().toUpperCase(),
        duration_hours: Number(newHours) || 3,
        is_published: false,
      })
      .select()
      .single();

    if (error || !created) {
      setErrorMsg(error?.message || 'Failed to create course');
      return;
    }

    await supabase.from('course_translations').insert([
      { course_id: created.id, language: 'ms', title: newTitleMs, description: newDescMs, subtitle: newTitleMs },
      { course_id: created.id, language: 'en', title: newTitleEn, description: newDescEn, subtitle: newTitleEn },
      { course_id: created.id, language: 'ar', title: newTitleAr, description: newDescAr, subtitle: newTitleAr },
    ]);

    await supabase.rpc('admin_log_action', {
      p_action: 'course_created',
      p_target_type: 'course',
      p_target_id: created.id,
      p_metadata: { code: created.code },
    });

    setNewCode('');
    setNewTitleMs('');
    setNewTitleEn('');
    setNewTitleAr('');
    setNewDescMs('');
    setNewDescEn('');
    setNewDescAr('');
    setStatusMsg(`Course ${created.code} created.`);
    setSelectedCourseId(created.id);
    await loadCourses();
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const { data: mod, error } = await supabase
      .from('modules')
      .insert({
        course_id: selectedCourseId,
        module_number: Number(modNum),
        estimated_minutes: Number(modMinutes) || 45,
        is_published: true,
      })
      .select()
      .single();

    if (error || !mod) {
      setErrorMsg(error?.message || 'Failed to create module');
      return;
    }

    await supabase.from('lesson_translations').insert([
      { module_id: mod.id, language: 'ms', title: modTitleMs, content_markdown: modContentMs },
      { module_id: mod.id, language: 'en', title: modTitleEn, content_markdown: modContentEn },
      { module_id: mod.id, language: 'ar', title: modTitleAr, content_markdown: modContentAr },
    ]);

    // Auto-create module quiz container
    await supabase.from('quizzes').insert({
      course_id: selectedCourseId,
      module_id: mod.id,
      quiz_type: 'module',
      title_translations: {
        ms: `Kuiz Modul ${mod.module_number}`,
        en: `Module ${mod.module_number} Quiz`,
        ar: `اختبار الوحدة ${mod.module_number}`,
      },
      passing_score: 60,
    });

    setStatusMsg(`Module ${mod.module_number} created with multilingual lessons & quiz.`);
    await loadCourseDetails(selectedCourseId);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetQuizId) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const splitOpts = (s: string) => s.split('|').map((x) => x.trim()).filter(Boolean);
    const { data: existingQs } = await supabase
      .from('questions')
      .select('id')
      .eq('quiz_id', targetQuizId);

    const { error } = await supabase.from('questions').insert({
      quiz_id: targetQuizId,
      order_index: (existingQs?.length || 0) + 1,
      correct_option_index: Number(qCorrectIndex) || 0,
      translations: {
        ms: { prompt: qPromptMs, options: splitOpts(qOptionsMs), explanation: '' },
        en: { prompt: qPromptEn, options: splitOpts(qOptionsEn), explanation: '' },
        ar: { prompt: qPromptAr, options: splitOpts(qOptionsAr), explanation: '' },
      },
    });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setQPromptMs('');
    setQPromptEn('');
    setQPromptAr('');
    setQOptionsMs('');
    setQOptionsEn('');
    setQOptionsAr('');
    setStatusMsg('Question added to bank.');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.navCourses}</h1>
      <AdminNav />

      {errorMsg && <StatusAlert variant="error">{errorMsg}</StatusAlert>}
      {statusMsg && <StatusAlert variant="success">{statusMsg}</StatusAlert>}

      {/* Existing Courses List */}
      <section className="card-surface p-6">
        <h2 className="mb-4 text-lg font-bold text-navy-900 dark:text-white">Courses</h2>
        {loading ? (
          <p className="text-sm text-slate-500">{t.common.loading}</p>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => {
              const tr = c.course_translations?.find((x) => x.language === language) || c.course_translations?.[0];
              return (
                <div
                  key={c.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                    selectedCourseId === c.id
                      ? 'border-brand-600 bg-brand-50/40 dark:bg-brand-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(c.id)}
                    className="text-start"
                  >
                    <span className="text-xs font-extrabold text-brand-600">{c.code}</span>
                    <p className="font-bold text-navy-900 dark:text-white">{tr?.title || c.code}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(c)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      c.is_published
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-700 dark:bg-navy-800 dark:text-slate-300'
                    }`}
                  >
                    {c.is_published ? 'Published' : 'Draft — Click to Publish'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modules in Selected Course */}
      {selectedCourseId && (
        <section className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={(e) => void handleCreateModule(e)} className="card-surface space-y-3 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
              <Plus className="h-4 w-4 text-brand-600" />
              Add Multilingual Module ({modules.length} existing)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={1}
                value={modNum}
                onChange={(e) => setModNum(e.target.value)}
                placeholder="Module #"
                className="input-field"
              />
              <input
                type="number"
                required
                min={5}
                value={modMinutes}
                onChange={(e) => setModMinutes(e.target.value)}
                placeholder="Minutes"
                className="input-field"
              />
            </div>
            <input type="text" required value={modTitleMs} onChange={(e) => setModTitleMs(e.target.value)} placeholder="Title (MS)" className="input-field" />
            <input type="text" required value={modTitleEn} onChange={(e) => setModTitleEn(e.target.value)} placeholder="Title (EN)" className="input-field" />
            <input type="text" required value={modTitleAr} onChange={(e) => setModTitleAr(e.target.value)} placeholder="Title (AR)" className="input-field" />
            <textarea rows={2} required value={modContentMs} onChange={(e) => setModContentMs(e.target.value)} placeholder="Lesson Markdown (MS)" className="input-field" />
            <textarea rows={2} required value={modContentEn} onChange={(e) => setModContentEn(e.target.value)} placeholder="Lesson Markdown (EN)" className="input-field" />
            <textarea rows={2} required value={modContentAr} onChange={(e) => setModContentAr(e.target.value)} placeholder="Lesson Markdown (AR)" className="input-field" />
            <button type="submit" className="btn-primary text-xs">
              <Save className="h-4 w-4" />
              Save Module
            </button>
          </form>

          {/* Question Bank Builder */}
          <form onSubmit={(e) => void handleAddQuestion(e)} className="card-surface space-y-3 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
              <CheckCircle2 className="h-4 w-4 text-brand-600" />
              Add Question to Quiz Bank
            </h3>
            <select
              value={targetQuizId}
              onChange={(e) => setTargetQuizId(e.target.value)}
              className="input-field"
            >
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title_translations?.[language] || q.title_translations?.en || q.quiz_type}
                </option>
              ))}
            </select>
            <input type="text" required value={qPromptMs} onChange={(e) => setQPromptMs(e.target.value)} placeholder="Question Prompt (MS)" className="input-field" />
            <input type="text" required value={qPromptEn} onChange={(e) => setQPromptEn(e.target.value)} placeholder="Question Prompt (EN)" className="input-field" />
            <input type="text" required value={qPromptAr} onChange={(e) => setQPromptAr(e.target.value)} placeholder="Question Prompt (AR)" className="input-field" />
            <input type="text" required value={qOptionsMs} onChange={(e) => setQOptionsMs(e.target.value)} placeholder="Options MS (separate with | )" className="input-field" />
            <input type="text" required value={qOptionsEn} onChange={(e) => setQOptionsEn(e.target.value)} placeholder="Options EN (separate with | )" className="input-field" />
            <input type="text" required value={qOptionsAr} onChange={(e) => setQOptionsAr(e.target.value)} placeholder="Options AR (separate with | )" className="input-field" />
            <input type="number" min={0} max={5} value={qCorrectIndex} onChange={(e) => setQCorrectIndex(e.target.value)} placeholder="Correct Option Index (0-based)" className="input-field" />
            <button type="submit" className="btn-primary text-xs">
              <Plus className="h-4 w-4" />
              Add Question
            </button>
          </form>
        </section>
      )}

      {/* Create New Course */}
      <form onSubmit={(e) => void handleCreateCourse(e)} className="card-surface space-y-3 p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900 dark:text-white">
          <BookPlus className="h-5 w-5 text-brand-600" />
          Create New Course (MS / EN / AR)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="text" required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Course Code (e.g. AI102)" className="input-field" />
          <input type="number" required min={1} value={newHours} onChange={(e) => setNewHours(e.target.value)} placeholder="Duration Hours" className="input-field" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="text" required value={newTitleMs} onChange={(e) => setNewTitleMs(e.target.value)} placeholder="Title (MS)" className="input-field" />
          <input type="text" required value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} placeholder="Title (EN)" className="input-field" />
          <input type="text" required value={newTitleAr} onChange={(e) => setNewTitleAr(e.target.value)} placeholder="Title (AR)" className="input-field" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <textarea rows={2} required value={newDescMs} onChange={(e) => setNewDescMs(e.target.value)} placeholder="Description (MS)" className="input-field" />
          <textarea rows={2} required value={newDescEn} onChange={(e) => setNewDescEn(e.target.value)} placeholder="Description (EN)" className="input-field" />
          <textarea rows={2} required value={newDescAr} onChange={(e) => setNewDescAr(e.target.value)} placeholder="Description (AR)" className="input-field" />
        </div>
        <button type="submit" className="btn-primary text-xs">
          Create Course
        </button>
      </form>
    </div>
  );
}
