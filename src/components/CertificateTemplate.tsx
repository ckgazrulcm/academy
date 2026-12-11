import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Certificate, Language } from '../types/database';
import { getTranslations } from '../i18n/translations';
import { getAppBaseUrl } from '../lib/supabase';

interface CertificateTemplateProps {
  certificate: Certificate;
  courseTitles: Partial<Record<Language, string>>;
  courseCode: string;
  certLanguage: Language;
  templateRef?: React.RefObject<HTMLDivElement>;
}

export function CertificateTemplate({
  certificate,
  courseTitles,
  courseCode,
  certLanguage,
  templateRef,
}: CertificateTemplateProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const dict = getTranslations(certLanguage);
  const isRtl = certLanguage === 'ar';

  useEffect(() => {
    const verifyUrl = `${getAppBaseUrl()}/verify/${certificate.verification_token}`;
    QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [certificate.verification_token]);

  const courseTitle =
    courseTitles[certLanguage] || courseTitles.en || courseTitles.ms || courseCode;

  return (
    <div
      ref={templateRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{
        width: '1123px',
        height: '794px',
        fontFamily: isRtl
          ? "'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif"
          : "'Plus Jakarta Sans', 'Inter', sans-serif",
      }}
      className="relative flex flex-col justify-between overflow-hidden bg-white p-12 text-navy-900 shadow-xl"
    >
      {/* Decorative Border Frame */}
      <div className="pointer-events-none absolute inset-4 border-2 border-navy-900/85" />
      <div className="pointer-events-none absolute inset-6 border border-brand-600/40" />
      <div className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-brand-600/10" />
      <div className="pointer-events-none absolute -bottom-24 -start-24 h-64 w-64 rounded-full bg-navy-900/5" />

      {/* Top Header */}
      <div className="relative z-10 flex items-start justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-600">
            AZRUL AI ACADEMY · ACADEMY.CKGAZRUL.MY
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900">
            {dict.certificates.certHeading}
          </h2>
          <p className="text-xs font-semibold tracking-widest text-slate-500">
            {dict.certificates.certSubheading}
          </p>
        </div>
        <div className="rounded-xl bg-navy-900 px-4 py-2 text-end text-white">
          <p className="text-[10px] uppercase tracking-widest text-brand-300">
            {dict.certificates.courseCodeLabel}
          </p>
          <p className="text-lg font-extrabold">{courseCode}</p>
        </div>
      </div>

      {/* Center Body */}
      <div className="relative z-10 my-auto space-y-5 py-4 text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-slate-500">
          {dict.certificates.awardedTo}
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-navy-900">
          {certificate.recipient_name}
        </h1>
        <p className="mx-auto max-w-2xl text-base text-slate-600">
          {dict.certificates.forCompleting}
        </p>
        <p className="text-2xl font-extrabold text-brand-700">{courseTitle}</p>

        {/* Metrics Grid */}
        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-4 gap-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 text-center">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">{dict.certificates.levelLabel}</p>
            <p className="mt-1 text-base font-extrabold text-navy-900">{certificate.competency_level}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">{dict.certificates.scoreLabel}</p>
            <p className="mt-1 text-base font-extrabold text-brand-700">{certificate.final_score}%</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">{dict.certificates.hoursLabel}</p>
            <p className="mt-1 text-base font-extrabold text-navy-900">
              {certificate.learning_hours} {dict.common.hours}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">{dict.certificates.issuedDateLabel}</p>
            <p className="mt-1 text-base font-extrabold text-navy-900">
              {new Date(certificate.issued_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Issuer + QR + Disclaimer */}
      <div className="relative z-10 flex items-end justify-between border-t border-slate-200 pt-5">
        <div className="max-w-xl space-y-2">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">{dict.certificates.issuerLabel}</p>
            <p className="text-base font-extrabold text-navy-900">{certificate.issuer_name}</p>
            <p className="text-xs text-slate-500">{dict.brand.name} · Malaysia</p>
          </div>
          <p className="text-[11px] font-mono text-slate-500">
            {dict.certificates.certIdLabel}: {certificate.certificate_number}
          </p>
          <p className="text-[10px] leading-snug text-slate-500">{dict.certificates.disclaimer}</p>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="QR Verification"
              className="h-24 w-24 rounded-lg border border-slate-200 bg-white p-1"
            />
          )}
          <span className="text-[10px] font-medium text-slate-500">{dict.certificates.scanToVerify}</span>
        </div>
      </div>
    </div>
  );
}
