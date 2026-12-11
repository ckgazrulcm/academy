# Azrul AI Academy — Learn Without Limits

Production-oriented multilingual AI learning and competency certification platform (`academy.ckgazrul.my`), founded by **Cikgu Mohd Azrul bin Che Mustapha** (Malaysia).

## Key Capabilities

- **Open Registration**: Full name, email, and password (min 8 characters) via Supabase Auth — no school, university, or email domain restrictions. Includes email verification, forgot/reset password, show/hide password, and age/guardian consent safeguards for minors.
- **Multilingual (MS / EN / AR)**: Bahasa Melayu (default), English, and Arabic with full RTL layout and persistent language preference without affecting learning progress.
- **AI101 Flagship Course**: Complete 4-module foundation course (~3 hours) in MS, EN, and AR with objectives, structured lessons, practical examples, interactive activities, 20 module quiz questions, and a 10-question Final Competency Examination.
- **Server-Side Grading & Transactional Certificates**:
  - Module quizzes (`20%`), Final competency exam (`30%`), Practical project (`40%`), Learning activities (`10%`).
  - Correct answers are protected by RLS and never exposed prior to submission.
  - Eligible learners (`100%` activities, `>=75%` weighted total, `>=70%` final exam, `>=70%` admin-approved project) receive an automatic Certificate of Competency with an unpredictable QR verification token.
  - A4 Landscape PDF certificates downloadable in MS, EN, or AR, plus public QR verification (`/verify/:token`) displaying internal non-MQA accreditation notice.
- **Moderated Community Hub**: Upload project thumbnails, share links, like/bookmark approved projects, and view personal portfolio without exposing email addresses.
- **Super Admin Portal (`/admin/login`)**: Username-based login (`azrul`) backed by a Supabase Edge Function and server-side provisioning CLI (`npm run provision:admin`), with user management, course/module/question authoring, practical project grading, community moderation, certificate revocation, CSV exports, and security audit logs.

---

## Project Structure

```text
├── public/_redirects                 # Cloudflare Pages SPA routing
├── scripts/provision-admin.mjs       # Secure interactive Super Admin provisioning CLI
├── src/
│   ├── components/                   # Layout, Navbar, CertificateTemplate, ProtectedRoute
│   ├── contexts/                     # LanguageContext (MS/EN/AR + RTL), ThemeContext, AuthContext
│   ├── i18n/translations.ts          # Full MS, EN, AR translations
│   ├── lib/                          # Supabase client, competency evaluator, PDF exporter
│   └── pages/                        # All 22+ student, public, verification, legal & admin pages
└── supabase/
    ├── migrations/
    │   ├── 0001_initial_schema.sql   # 20 normalized PostgreSQL tables + indexes
    │   ├── 0002_rls_and_functions.sql# RLS policies, grading RPCs, certificate issuance & storage
    │   └── 0003_seed_ai101.sql       # Complete MS/EN/AR AI101 course & quiz seed
    └── functions/
        ├── admin-login/index.ts      # Server-side admin username authentication
        └── submit-assessment/index.ts# Server-side assessment submission wrapper
```

---

## Setup & Deployment Guide

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` in `VITE_*` variables):

```bash
cp .env.example .env
```

### 3. Apply Supabase Migrations

Using the Supabase CLI or Supabase SQL Editor, run the three migration files in order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_and_functions.sql`
3. `supabase/migrations/0003_seed_ai101.sql`

### 4. Deploy Supabase Edge Functions

```bash
supabase functions deploy admin-login --no-verify-jwt
supabase functions deploy submit-assessment
```

Ensure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are configured in your Supabase Edge Function secrets.

### 5. Provision the Super Admin (`azrul`) Securely

Run the interactive provisioning script locally (your password is read interactively and never stored in code or git):

```bash
SUPABASE_URL="https://your-project-ref.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key" \
npm run provision:admin
```

Then sign in at `/admin/login` using username `azrul`.

### 6. Run Tests & Production Build

```bash
npm test
npm run typecheck
npm run build
```

### 7. Deploy to Cloudflare Pages

1. Connect this repository in **Cloudflare Pages** (or deploy `dist/` via Wrangler).
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Set environment variables in Cloudflare Pages:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL=https://academy.ckgazrul.my`
5. Attach custom domain `academy.ckgazrul.my`. SPA fallback is handled automatically by `public/_redirects`.
