import { useEffect, useRef, useState } from 'react';
import { Award, Check, Copy, Download, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getAppBaseUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import { Certificate, Course, Language } from '../types/database';
import { CertificateTemplate } from '../components/CertificateTemplate';
import { exportCertificateToPdf } from '../lib/certificatePdf';
import { StatusAlert } from '../components/StatusAlert';

interface CertWithCourse extends Certificate {
  courseCode: string;
  courseTitles: Partial<Record<Language, string>>;
}

export function MyCertificatesPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [certs, setCerts] = useState<CertWithCourse[]>([]);
  const [certLang, setCertLang] = useState<Language>(language);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const [activeCertForPrint, setActiveCertForPrint] = useState<CertWithCourse | null>(null);

  useEffect(() => {
    setCertLang(language);
  }, [language]);

  useEffect(() => {
    async function load() {
      if (!user || !isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const [{ data: certData }, { data: courseData }] = await Promise.all([
        supabase.from('certificates').select('*').eq('user_id', user.id).order('issued_at', { ascending: false }),
        supabase.from('courses').select('id, code, course_translations(language, title)'),
      ]);

      const courseMap = new Map<string, Course>();
      (courseData as Course[] | null)?.forEach((c) => courseMap.set(c.id, c));

      const enriched: CertWithCourse[] = ((certData as Certificate[]) || []).map((cert) => {
        const course = courseMap.get(cert.course_id);
        const titles: Partial<Record<Language, string>> = {};
        course?.course_translations?.forEach((tr) => {
          titles[tr.language] = tr.title;
        });
        return {
          ...cert,
          courseCode: course?.code || 'AI101',
          courseTitles: titles,
        };
      });

      setCerts(enriched);
      if (enriched[0]) setActiveCertForPrint(enriched[0]);
      setLoading(false);
    }

    void load();
  }, [user]);

  const handleDownload = async (cert: CertWithCourse) => {
    setActiveCertForPrint(cert);
    setDownloadingId(cert.id);
    // Wait one animation frame for template state/QR update
    await new Promise((r) => setTimeout(r, 250));
    if (printRef.current) {
      await exportCertificateToPdf(
        printRef.current,
        `${cert.certificate_number}-${certLang.toUpperCase()}.pdf`
      );
    }
    setDownloadingId(null);
  };

  const handleCopy = async (cert: CertWithCourse) => {
    const url = `${getAppBaseUrl()}/verify/${cert.verification_token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(cert.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
            {t.certificates.myTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.certificates.mySubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="cert-lang" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {t.certificates.certLanguagePreview}:
          </label>
          <select
            id="cert-lang"
            value={certLang}
            onChange={(e) => setCertLang(e.target.value as Language)}
            className="input-field w-auto py-1.5 text-xs"
          >
            <option value="ms">Bahasa Melayu (MS)</option>
            <option value="en">English (EN)</option>
            <option value="ar">العربية (AR)</option>
          </select>
        </div>
      </div>

      {certs.length === 0 ? (
        <StatusAlert variant="info">{t.certificates.noCerts}</StatusAlert>
      ) : (
        <div className="space-y-6">
          {certs.map((cert) => (
            <div key={cert.id} className="card-surface p-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Award className="h-5 w-5 text-brand-600" />
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {cert.certificate_number}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                        cert.status === 'valid'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {cert.status === 'valid' ? t.certificates.statusValid : t.certificates.statusRevoked}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
                    {cert.courseTitles[certLang] || cert.courseTitles.en || cert.courseCode}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {cert.competency_level} · {cert.final_score}% · {cert.learning_hours} {t.common.hours}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={downloadingId === cert.id || cert.status === 'revoked'}
                    onClick={() => void handleDownload(cert)}
                    className="btn-primary text-xs"
                  >
                    <Download className="h-4 w-4" />
                    {downloadingId === cert.id ? t.common.loading : t.common.downloadPdf}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopy(cert)}
                    className="btn-secondary text-xs"
                  >
                    {copiedId === cert.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    {copiedId === cert.id ? t.common.copied : t.common.copyLink}
                  </button>
                  <Link to={`/verify/${cert.verification_token}`} className="btn-secondary text-xs">
                    <ExternalLink className="h-4 w-4" />
                    {t.nav.verify}
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {/* Preview + Offscreen High-DPI Print Node */}
          {activeCertForPrint && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-navy-900">
              <div className="mx-auto w-fit origin-top">
                <CertificateTemplate
                  certificate={activeCertForPrint}
                  courseCode={activeCertForPrint.courseCode}
                  courseTitles={activeCertForPrint.courseTitles}
                  certLanguage={certLang}
                  templateRef={printRef}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
