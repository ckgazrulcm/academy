import { useLanguage } from '../contexts/LanguageContext';

export function TermsOfUsePage() {
  const { language, t } = useLanguage();

  const content = {
    ms: [
      {
        heading: '1. Skop Platform & Akses Terbuka',
        body: 'Azrul AI Academy terbuka kepada semua pelajar, pendidik, profesional dan orang awam tanpa sekatan domain atau institusi.',
      },
      {
        heading: '2. Penafian Akreditasi Sijil',
        body: 'Semua Sijil Kompetensi dikeluarkan secara dalaman oleh Azrul AI Academy (Cikgu Mohd Azrul bin Che Mustapha, academy.ckgazrul.my) dan BUKAN kelayakan yang diakreditasi oleh Agensi Kelayakan Malaysia (MQA).',
      },
      {
        heading: '3. Integriti Penilaian & Komuniti',
        body: 'Peserta dilarang memanipulasi penilaian, berkongsi projek plagiat atau memuat naik kandungan berbahaya. Pentadbir berhak menggantung akaun atau membatalkan sijil sekiranya berlaku pelanggaran integriti.',
      },
    ],
    en: [
      {
        heading: '1. Open Learning Access',
        body: 'Azrul AI Academy is open to learners from schools, universities, workplaces, and the general public without email domain or institutional barriers.',
      },
      {
        heading: '2. Internal Certification Disclaimer',
        body: 'All Certificates of Competency are issued internally by Azrul AI Academy (academy.ckgazrul.my) and are NOT MQA-accredited academic qualifications.',
      },
      {
        heading: '3. Assessment Integrity & Community Conduct',
        body: 'Learners must submit original practical projects, protect personal data, and refrain from abuse or plagiarism. Administrators may suspend accounts or revoke certificates if policy violations occur.',
      },
    ],
    ar: [
      {
        heading: '1. الوصول المفتوح للتعلم',
        body: 'أكاديمية أزرول للذكاء الاصطناعي مفتوحة لطلبة المدارس والجامعات والمعلمين وعامة الجمهور دون أي قيود مؤسسية.',
      },
      {
        heading: '2. إخلاء مسؤولية الاعتماد الأكاديمي',
        body: 'تصدر جميع شهادات الكفاءة داخلياً عن أكاديمية أزرول للذكاء الاصطناعي (academy.ckgazrul.my) وليست مؤهلات أكاديمية معتمدة من MQA.',
      },
      {
        heading: '3. نزاهة التقييم وقواعد المجتمع',
        body: 'يلتزم المتعلمون بتقديم مشاريع أصلية وحماية الخصوصية واحترام معايير النزاهة. يحق للإدارة تعليق الحسابات أو إلغاء الشهادات عند المخالفة.',
      },
    ],
  }[language];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card-surface p-6 sm:p-10">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
          {t.legal.termsTitle}
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          {t.brand.name} · {t.brand.domain}
        </p>
        <div className="mt-8 space-y-6">
          {content.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">{sec.heading}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
