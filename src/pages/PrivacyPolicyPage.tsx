import { useLanguage } from '../contexts/LanguageContext';

export function PrivacyPolicyPage() {
  const { language, t } = useLanguage();

  const content = {
    ms: [
      {
        heading: '1. Pengumpulan Data Minimum',
        body: 'Azrul AI Academy hanya mengumpul maklumat penting untuk pembelajaran dan pensijilan: nama penuh, alamat e-mel, kemajuan pembelajaran, keputusan penilaian, projek praktikal dan bahasa pilihan anda. Kami tidak memerlukan nombor telefon, akaun media sosial atau maklumat institusi.',
      },
      {
        heading: '2. Perlindungan Peserta Bawah Umur & Persetujuan Penjaga',
        body: 'Peserta berumur di bawah 18 tahun perlu mendapatkan persetujuan ibu bapa atau penjaga yang sah sebelum menyertai Galeri Komuniti. Alamat e-mel tidak pernah dipaparkan kepada pengguna lain atau orang awam.',
      },
      {
        heading: '3. Keselamatan & Pengesahan Sijil Awam',
        body: 'Semua kata laluan diuruskan oleh Supabase Auth dengan penyulitan yang selamat dan tidak pernah disimpan dalam bentuk teks biasa. Halaman pengesahan sijil awam hanya memaparkan maklumat minimum yang diperlukan: nama penerima, tajuk kursus, kod kursus, tahap kompetensi, skor, jam pembelajaran, tarikh dikeluarkan dan status sah atau dibatalkan.',
      },
      {
        heading: '4. Hak Pengguna (Selaras PDPA Malaysia)',
        body: 'Anda boleh mengemas kini nama, bahasa pilihan atau memohon penghapusan akaun dengan menghubungi pentadbir akademi di academy.ckgazrul.my.',
      },
    ],
    en: [
      {
        heading: '1. Minimal Data Collection',
        body: 'Azrul AI Academy collects only essential information required for learning and certification: your full name, email address, learning progress, assessment attempts, practical projects, and preferred interface language. We never require telephone numbers or institutional affiliations.',
      },
      {
        heading: '2. Minor Eligibility & Guardian Consent',
        body: 'Learners under 18 years old require confirmed parent or legal guardian consent before participating in the Community Hub. Email addresses and private account details are strictly hidden from other learners and public pages.',
      },
      {
        heading: '3. Security & Public Certificate Verification',
        body: 'Authentication credentials are managed securely by Supabase Auth; plaintext passwords are never stored. Public QR certificate verification uses unpredictable tokens and displays only the minimum verification fields required.',
      },
      {
        heading: '4. Learner Privacy Rights',
        body: 'You may update your profile details or request account deletion at any time through Azrul AI Academy administration at academy.ckgazrul.my.',
      },
    ],
    ar: [
      {
        heading: '1. جمع الحد الأدنى من البيانات',
        body: 'تجمع أكاديمية أزرول للذكاء الاصطناعي البيانات الضرورية فقط للتعلم وإصدار الشهادات: الاسم الكامل، البريد الإلكتروني، تقدم التعلم، نتائج الاختبارات، المشاريع العملية، واللغة المفضلة. لا نطلب أرقام هواتف أو بيانات مؤسسات.',
      },
      {
        heading: '2. حماية القاصرين وموافقة ولي الأمر',
        body: 'يتعين على المشاركين دون سن 18 عاماً تأكيد موافقة ولي الأمر قبل النشر في معرض المجتمع. لا يتم عرض البريد الإلكتروني لأي مستخدم آخر أو للجمهور مطلقاً.',
      },
      {
        heading: '3. الأمان والتحقق العام من الشهادات',
        body: 'تُدار كلمات المرور عبر Supabase Auth ولا تُخزن بصيغة نصية أبداً. تعرض صفحة التحقق من الشهادات الحد الأدنى من المعلومات اللازمة فقط باستخدام رموز تحقق غير قابلة للتخمين.',
      },
      {
        heading: '4. حقوق الخصوصية',
        body: 'يمكنك تحديث بياناتك أو طلب حذف حسابك عبر إدارة أكاديمية أزرول على academy.ckgazrul.my.',
      },
    ],
  }[language];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card-surface p-6 sm:p-10">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
          {t.legal.privacyTitle}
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
