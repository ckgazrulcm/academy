-- 0003_seed_ai101.sql
-- Complete multilingual seed for AI101 (MS, EN, AR): 4 modules, 20 module quiz questions, and 10 final competency exam questions

DO $$
DECLARE
  v_course_id UUID := '11111111-1111-4111-8111-000000000101';
  v_mod1_id   UUID := '22222222-2222-4222-8222-000000000001';
  v_mod2_id   UUID := '22222222-2222-4222-8222-000000000002';
  v_mod3_id   UUID := '22222222-2222-4222-8222-000000000003';
  v_mod4_id   UUID := '22222222-2222-4222-8222-000000000004';
  v_quiz1_id  UUID := '33333333-3333-4333-8333-000000000001';
  v_quiz2_id  UUID := '33333333-3333-4333-8333-000000000002';
  v_quiz3_id  UUID := '33333333-3333-4333-8333-000000000003';
  v_quiz4_id  UUID := '33333333-3333-4333-8333-000000000004';
  v_final_id  UUID := '33333333-3333-4333-8333-000000000099';
BEGIN
  -- 1. Course AI101
  INSERT INTO public.courses (id, code, level, duration_hours, is_published)
  VALUES (v_course_id, 'AI101', 'beginner', 3.00, TRUE)
  ON CONFLICT (code) DO NOTHING;

  -- Course Translations
  INSERT INTO public.course_translations (course_id, language, title, subtitle, description, outcomes)
  VALUES
    (
      v_course_id,
      'ms',
      'Asas Kecerdasan Buatan',
      'Kuasai konsep teras AI, LLM, kejuruteraan prompt dan penggunaan AI secara beretika dalam tempoh 3 jam.',
      'Kursus asas komprehensif yang direka khas untuk pelajar sekolah, mahasiswa, pendidik, profesional dan masyarakat umum di Malaysia. Anda akan memahami bagaimana sistem AI berfungsi, membina arahan berkesan untuk model bahasa besar, serta mengaplikasikan AI secara selamat dan bertanggungjawab.',
      '["Memahami perbezaan AI, Pembelajaran Mesin dan Pembelajaran Mendalam","Menerangkan cara AI Generatif dan Model Bahasa Besar (LLM) menjana respons","Menulis prompt berstruktur menggunakan kerangka Peranan, Konteks, Tugasan dan Format","Mengenal pasti risiko bias, halusinasi, privasi data dan etika penggunaan AI"]'::jsonb
    ),
    (
      v_course_id,
      'en',
      'Artificial Intelligence Fundamentals',
      'Master core AI concepts, Large Language Models, prompt engineering, and responsible AI practices in ~3 hours.',
      'A comprehensive foundational course designed for school students, university learners, educators, professionals, and the general public. You will learn how AI systems learn from data, how Generative AI and LLMs operate, how to engineer clear prompts, and how to deploy AI safely and ethically.',
      '["Distinguish between Artificial Intelligence, Machine Learning, and Deep Learning","Explain how Generative AI and Large Language Models process tokens and predict outputs","Craft structured prompts using Role, Context, Task, Constraints, and Format","Evaluate AI outputs for bias, hallucinations, privacy risks, and ethical compliance"]'::jsonb
    ),
    (
      v_course_id,
      'ar',
      'أساسيات الذكاء الاصطناعي',
      'أتقن المفاهيم الأساسية للذكاء الاصطناعي والنماذج اللغوية الكبيرة وهندسة الأوامر والاستخدام الأخلاقي خلال 3 ساعات.',
      'دورة تأسيسية شاملة مصممة لطلبة المدارس والجامعات والمعلمين والمهنيين وعامة الجمهور. ستتعرف على كيفية عمل أنظمة الذكاء الاصطناعي، وآلية عمل الذكاء الاصطناعي التوليدي، وصياغة الأوامر الفعالة، وتطبيق مبادئ السلامة والأخلاقيات الرقمية.',
      '["التمييز بين الذكاء الاصطناعي وتعلم الآلة والتعلم العميق","فهم آلية عمل الذكاء الاصطناعي التوليدي ونماذج اللغة الكبيرة","تصميم أوامر واضحة وفعالة باستخدام الدور والسياق والمهمة والتنسيق","اكتشاف التحيز والهلوسة ومخاطر الخصوصية وتطبيق الاستخدام المسؤول"]'::jsonb
    )
  ON CONFLICT (course_id, language) DO NOTHING;

  -- 2. Four Modules
  INSERT INTO public.modules (id, course_id, module_number, estimated_minutes, is_published)
  VALUES
    (v_mod1_id, v_course_id, 1, 45, TRUE),
    (v_mod2_id, v_course_id, 2, 45, TRUE),
    (v_mod3_id, v_course_id, 3, 45, TRUE),
    (v_mod4_id, v_course_id, 4, 45, TRUE)
  ON CONFLICT (course_id, module_number) DO NOTHING;

  -- Module 1 Translations
  INSERT INTO public.lesson_translations (module_id, language, title, objectives, content_markdown, practical_examples, interactive_activity)
  VALUES
    (
      v_mod1_id,
      'ms',
      'Pengenalan kepada Kecerdasan Buatan',
      '["Mentakrifkan Kecerdasan Buatan (AI) dan menerangkan evolusinya dalam kehidupan seharian","Membezakan antara AI berasaskan peraturan, Pembelajaran Mesin (ML) dan Pembelajaran Mendalam (DL)","Mengenal pasti tiga jenis pembelajaran mesin: Diselia, Tidak Diselia dan Pengukuhan"]'::jsonb,
      E'### Apa itu Kecerdasan Buatan (AI)?\nKecerdasan Buatan merujuk kepada keupayaan sistem komputer melaksanakan tugasan yang biasanya memerlukan kecerdasan manusia, seperti memahami bahasa, mengecam imej, membuat ramalan dan membantu keputusan.\n\n### Hierarki AI: AI, ML dan Deep Learning\n1. **Kecerdasan Buatan (AI)**: Payung besar bagi sebarang teknik yang membolehkan mesin meniru tingkah laku pintar.\n2. **Pembelajaran Mesin (Machine Learning - ML)**: Subbidang AI di mana komputer belajar corak daripada data tanpa diprogramkan secara eksplisit untuk setiap peraturan.\n3. **Pembelajaran Mendalam (Deep Learning - DL)**: Cabang ML yang menggunakan rangkaian neural berlapis (Artificial Neural Networks) untuk memproses data kompleks seperti suara, video dan teks berskala besar.\n\n### Tiga Paradigma Pembelajaran Mesin\n- **Pembelajaran Diselia (Supervised Learning)**: Model dilatih menggunakan data berlabel (contoh: melatih sistem mengesan e-mel spam daripada ribuan e-mel yang telah ditanda).\n- **Pembelajaran Tidak Diselia (Unsupervised Learning)**: Model mencari corak tersembunyi tanpa label (contoh: mengelompokkan tabiat belajar pelajar).\n- **Pembelajaran Pengukuhan (Reinforcement Learning)**: Ejen belajar melalui cuba jaya dengan ganjaran dan penalti (contoh: robot navigasi atau sistem permainan catur).',
      '[{"title":"Penapisan E-mel Spam & Penipuan","description":"Sistem perbankan dan e-mel di Malaysia menggunakan ML diselia untuk menanda transaksi mencurigakan atau pautan pancingan data secara masa nyata."},{"title":"Navigasi Lalu Lintas Pintar","description":"Aplikasi peta meramal kesesakan jalan raya berdasarkan corak data sejarah dan lokasi pengguna secara agregat."},{"title":"Pembantu Pengajaran Adaptif","description":"Platform pembelajaran menyesuaikan latihan matematik mengikut tahap penguasaan setiap murid."}]'::jsonb,
      '{"type":"reflection_and_classify","title":"Aktiviti Interaktif: Klasifikasi Senario AI","prompt":"Nyatakan satu contoh sistem AI yang anda gunakan minggu ini, kenal pasti sama ada ia menggunakan ramalan, pengesanan corak atau automasi, dan terangkan data yang diperlukan oleh sistem tersebut.","placeholder":"Contoh: Aplikasi cuaca meramal hujan berdasarkan data suhu, kelembapan dan tekanan udara...","minWords":12}'::jsonb
    ),
    (
      v_mod1_id,
      'en',
      'Introduction to Artificial Intelligence',
      '["Define Artificial Intelligence and identify everyday AI applications","Distinguish between rule-based systems, Machine Learning (ML), and Deep Learning (DL)","Classify Supervised, Unsupervised, and Reinforcement Learning use cases"]'::jsonb,
      E'### What is Artificial Intelligence?\nArtificial Intelligence (AI) refers to computer systems designed to perform tasks that typically require human intelligence—such as visual perception, language comprehension, pattern recognition, and decision support.\n\n### The AI Hierarchy\n1. **Artificial Intelligence (AI)**: The broad discipline of building intelligent systems, from simple rule-based automation to modern neural models.\n2. **Machine Learning (ML)**: A subset of AI where algorithms learn patterns directly from historical data rather than relying solely on hand-written if/else rules.\n3. **Deep Learning (DL)**: A specialized branch of ML using multi-layered Artificial Neural Networks capable of learning rich representations from images, audio, and massive text corpora.\n\n### Core Machine Learning Paradigms\n- **Supervised Learning**: Learns from labeled input-output pairs (e.g., predicting house prices or classifying spam emails).\n- **Unsupervised Learning**: Discovers hidden groupings or anomalies in unlabeled data (e.g., customer or learner segmentation).\n- **Reinforcement Learning**: Learns optimal actions through trial, feedback, and reward signals (e.g., robotics control).',
      '[{"title":"Spam & Phishing Detection","description":"Email providers apply supervised ML models trained on millions of labeled messages to quarantine phishing attempts before they reach your inbox."},{"title":"Traffic & Route Optimization","description":"Navigation apps combine live telemetry with historical ML models to estimate arrival times and suggest faster routes."},{"title":"Diagnostic Imaging Assistance","description":"Deep learning vision models assist radiologists by highlighting potential anomalies in medical scans for human verification."}]'::jsonb,
      '{"type":"reflection_and_classify","title":"Interactive Activity: AI in Your Daily Workflow","prompt":"Describe one AI-powered tool you encountered this week, state what task it performs (classification, prediction, or recommendation), and explain what data enables it.","placeholder":"Example: My music app recommends study playlists using my listening history and skips...","minWords":12}'::jsonb
    ),
    (
      v_mod1_id,
      'ar',
      'مقدمة في الذكاء الاصطناعي',
      '["تعريف الذكاء الاصطناعي والتعرف على تطبيقاته اليومية","التمييز بين الأنظمة القائمة على القواعد وتعلم الآلة والتعلم العميق","تصنيف أنواع تعلم الآلة: الخاضع للإشراف، وغير الخاضع للإشراف، والتعلم المعزز"]'::jsonb,
      E'### ما هو الذكاء الاصطناعي؟\nيشير الذكاء الاصطناعي إلى قدرة الأنظمة الحاسوبية على أداء مهام تتطلب عادة ذكاءً بشرياً، مثل فهم اللغة، والتعرف على الصور، واكتشاف الأنماط، ودعم اتخاذ القرار.\n\n### التسلسل الهرمي للذكاء الاصطناعي\n1. **الذكاء الاصطناعي (AI)**: المظلة الواسعة التي تشمل كل تقنية تمكّن الآلات من محاكاة السلوك الذكي.\n2. **تعلم الآلة (Machine Learning)**: فرع من الذكاء الاصطناعي تتعلم فيه الخوارزميات الأنماط مباشرة من البيانات دون برمجة كل قاعدة يدوياً.\n3. **التعلم العميق (Deep Learning)**: فرع متقدم يستخدم الشبكات العصبية الاصطناعية متعددة الطبقات لمعالجة البيانات المعقدة كالصوت والصورة والنصوص الضخمة.\n\n### أنماط تعلم الآلة الأساسية\n- **التعلم الخاضع للإشراف (Supervised Learning)**: يعتمد على بيانات موسومة مسبقاً (مثل تصنيف البريد المزعج).\n- **التعلم غير الخاضع للإشراف (Unsupervised Learning)**: يكتشف الأنماط والمجموعات في بيانات غير موسومة.\n- **التعلم المعزز (Reinforcement Learning)**: يتعلم النظام عبر التجربة والمكافأة لتحقيق أفضل قرار.',
      '[{"title":"كشف الرسائل الاحتيالية","description":"تعتمد الأنظمة المصرفية وخدمات البريد على نماذج التعلم الخاضع للإشراف لاكتشاف الروابط المشبوهة فوراً."},{"title":"توجيه حركة المرور الذكية","description":"تستخدم تطبيقات الخرائط بيانات الحركة الفورية والتاريخية لتقدير أوقات الوصول واقتراح مسارات بديلة."},{"title":"دعم التعليم التكيفي","description":"تقوم المنصات التعليمية بتخصيص التمارين حسب مستوى إتقان كل متعلم."}]'::jsonb,
      '{"type":"reflection_and_classify","title":"نشاط تفاعلي: تحليل أداة ذكاء اصطناعي","prompt":"اذكر مثالاً واحداً على نظام ذكاء اصطناعي استخدمته هذا الأسبوع، وحدد نوع المهمة التي يؤديها والبيانات التي يعتمد عليها.","placeholder":"مثال: تطبيق الترجمة الفورية يعتمد على النصوص المدخلة والنماذج اللغوية...","minWords":10}'::jsonb
    )
  ON CONFLICT (module_id, language) DO NOTHING;

  -- Module 2 Translations
  INSERT INTO public.lesson_translations (module_id, language, title, objectives, content_markdown, practical_examples, interactive_activity)
  VALUES
    (
      v_mod2_id,
      'ms',
      'AI Generatif dan Model Bahasa Besar (LLM)',
      '["Memahami perbezaan antara AI analitikal tradisional dengan AI Generatif","Menerangkan konsep token, tetingkap konteks dan ramalan token seterusnya dalam LLM","Mengenal pasti kekuatan serta batasan LLM termasuk halusinasi dan batas pengetahuan"]'::jsonb,
      E'### Dari Menganalisis kepada Menjana\nAI tradisional banyak tertumpu pada pengelasan atau ramalan angka. **AI Generatif** melangkah lebih jauh dengan menghasilkan kandungan baharu—teks, kod, imej atau ringkasan—yang menyerupai karya manusia berdasarkan corak statistik yang dipelajari.\n\n### Bagaimana Model Bahasa Besar (LLM) Berfungsi?\nModel Bahasa Besar seperti keluarga Gemini, GPT atau Claude dilatih ke atas bilion perkataan menggunakan seni bina **Transformer**.\n- **Token**: Teks dipecahkan kepada unit kecil dipanggil token (perkataan, sub-perkataan atau tanda baca).\n- **Ramalan Kebarangkalian**: LLM tidak "berfikir" seperti manusia; ia mengira token seterusnya yang paling munasabah berdasarkan konteks sebelumnya.\n- **Tetingkap Konteks (Context Window)**: Had jumlah maklumat yang boleh diingati oleh model dalam satu sesi perbualan.\n\n### Batasan Penting LLM\n- **Halusinasi**: Model boleh menjana fakta, rujukan atau statistik yang kedengaran yakin tetapi palsu.\n- **Pengetahuan Terputus (Knowledge Cutoff)**: Tanpa carian web atau dokumen rujukan (RAG), model tidak mengetahui peristiwa terkini selepas tarikh latihannya.',
      '[{"title":"Ringkasan Dokumen Dasar","description":"Pegawai boleh meringkaskan laporan mesyuarat sepanjang 20 muka surat kepada lima tindakan utama dalam beberapa saat."},{"title":"Bantuan Penulisan & Terjemahan","description":"Guru menyediakan nota ringkas dwibahasa untuk membantu murid memahami istilah teknikal."},{"title":"Pembantu Penyahpepijatan Kod","description":"Pembangun perisian menggunakan LLM untuk menerangkan mesej ralat dan mencadangkan ujian unit."}]'::jsonb,
      '{"type":"token_and_hallucination_check","title":"Aktiviti Interaktif: Semakan Halusinasi LLM","prompt":"Bayangkan sebuah LLM menghasilkan petikan undang-undang atau statistik tanpa menyatakan sumber rasmi. Senaraikan tiga langkah pengesahan yang perlu anda lakukan sebelum berkongsi maklumat tersebut.","placeholder":"1. Semak portal rasmi... 2. Sahkan tarikh dokumen... 3. Bandingkan dengan sumber primer...","minWords":12}'::jsonb
    ),
    (
      v_mod2_id,
      'en',
      'Generative AI and Large Language Models',
      '["Contrast traditional predictive AI with Generative AI","Explain tokens, context windows, attention, and probabilistic next-token prediction","Identify LLM limitations such as hallucinations and knowledge cutoffs"]'::jsonb,
      E'### From Prediction to Creation\nWhile classical ML focuses on classifying or predicting numerical labels, **Generative AI** produces original outputs—text, source code, structured tables, audio, and images—learned from vast training distributions.\n\n### Inside Large Language Models (LLMs)\nBuilt primarily on the **Transformer architecture**, LLMs process language through three key mechanisms:\n- **Tokenization**: Input text is split into tokens (common words or sub-word fragments).\n- **Self-Attention**: Helps the model weigh how distant words in a paragraph relate to each other.\n- **Context Window**: The working memory limit (measured in tokens) that determines how much conversation and reference text the model can attend to at once.\n\n### Critical Limitations to Watch For\n- **Hallucinations**: Because LLMs optimize for fluent, probable continuations rather than verified truth, they can fabricate citations, statistics, or URLs.\n- **Stale Knowledge**: Unless connected to live search or Retrieval-Augmented Generation (RAG), base models lack awareness of events after training.',
      '[{"title":"Document Summarization","description":"Transforming lengthy policy briefs or lecture transcripts into structured action checklists."},{"title":"Multilingual Scaffolding","description":"Drafting bilingual study guides so students can connect complex concepts in English and Bahasa Melayu."},{"title":"Code Review Companion","description":"Explaining unfamiliar functions, spotting edge cases, and drafting unit tests while a human engineer verifies logic."}]'::jsonb,
      '{"type":"token_and_hallucination_check","title":"Interactive Activity: Verification Protocol","prompt":"Suppose an LLM provides an official statistic and a journal citation that looks convincing. Write a 3-step verification checklist you would apply before publishing it.","placeholder":"1. Verify the DOI or primary source... 2. Cross-check numbers against official reports...","minWords":12}'::jsonb
    ),
    (
      v_mod2_id,
      'ar',
      'الذكاء الاصطناعي التوليدي ونماذج اللغة الكبيرة',
      '["المقارنة بين الذكاء الاصطناعي التحليلي التقليدي والذكاء الاصطناعي التوليدي","شرح مفاهيم الرموز (Tokens) ونافذة السياق والتنبؤ الاحتمالي","التعرف على حدود النماذج اللغوية مثل الهلوسة وحداثة المعرفة"]'::jsonb,
      E'### من التحليل إلى التوليد\nبينما تركز النماذج التقليدية على التصنيف والتنبؤ الرقمي، يستطيع **الذكاء الاصطناعي التوليدي** إنشاء محتوى جديد كالنصوص والبرمجيات والملخصات والصور بناءً على الأنماط التي تعلمها.\n\n### كيف تعمل نماذج اللغة الكبيرة (LLMs)؟\nتعتمد النماذج الحديثة على معمارية **المحولات (Transformer)** وتعمل عبر:\n- **الرموز (Tokens)**: تقسيم النص إلى وحدات لغوية صغيرة لمعالجتها حسابياً.\n- **آلية الانتباه (Attention)**: ربط الكلمات المتباعدة لفهم المعنى الدقيق للسياق.\n- **نافذة السياق (Context Window)**: سعة الذاكرة الفورية التي يستوعبها النموذج في الجلسة الواحدة.\n\n### حدود النماذج اللغوية\n- **الهلوسة (Hallucination)**: قد يولّد النموذج معلومات أو مراجع تبدو مقنعة لغوياً لكنها غير صحيحة واقعياً.\n- **انقطاع المعرفة**: ما لم يُربط النموذج بالبحث المباشر أو مصادر موثقة (RAG)، تقتصر معرفته على تاريخ تدريبه.',
      '[{"title":"تلخيص التقارير الطويلة","description":"تحويل محاضر الاجتماعات أو الأوراق البحثية إلى نقاط عمل واضحة ومرتبة."},{"title":"دعم التعلم متعدد اللغات","description":"صياغة شروحات مبسطة للمفاهيم العلمية بلغات متعددة لتسهيل الفهم."},{"title":"مساعدة المبرمجين","description":"شرح الأكواد البرمجية واقتراح حالات اختبار مع مراجعة المطور البشرية."}]'::jsonb,
      '{"type":"token_and_hallucination_check","title":"نشاط تفاعلي: التحقق من مخرجات النموذج","prompt":"إذا قدم لك نموذج لغوي إحصائية أو مرجعاً علمياً دون رابط مباشر، اذكر ثلاث خطوات عملية للتحقق من صحته قبل اعتماده.","placeholder":"1. البحث عن المصدر الأصلي... 2. مطابقة الأرقام مع الجهات الرسمية...","minWords":10}'::jsonb
    )
  ON CONFLICT (module_id, language) DO NOTHING;

  -- Module 3 Translations
  INSERT INTO public.lesson_translations (module_id, language, title, objectives, content_markdown, practical_examples, interactive_activity)
  VALUES
    (
      v_mod3_id,
      'ms',
      'Asas Kejuruteraan Prompt',
      '["Mengaplikasikan kerangka prompt 5-elemen: Peranan, Konteks, Tugasan, Kekangan dan Format","Membezakan teknik Zero-Shot, Few-Shot dan Chain-of-Thought","Memperhalusi output AI melalui penambahbaikan berulang (iterative refinement)"]'::jsonb,
      E'### Mengapa Struktur Prompt Penting?\nKualiti jawapan AI bergantung secara langsung kepada kejelasan arahan anda. Arahan yang kabur menghasilkan jawapan yang terlalu umum.\n\n### Kerangka Prompt R-C-T-K-F\n1. **Peranan (Role)**: Tetapkan kepakaran (cth: "Bertindak sebagai guru sains Tingkatan 4").\n2. **Konteks (Context)**: Beri latar belakang audiens dan situasi.\n3. **Tugasan (Task)**: Nyatakan tindakan spesifik menggunakan kata kerja jelas.\n4. **Kekangan (Constraints)**: Tetapkan had panjang, nada, atau larangan mengarang fakta.\n5. **Format (Format)**: Minta jadual, senarai bertitik, JSON atau langkah bernombor.\n\n### Teknik Utama Kejuruteraan Prompt\n- **Zero-Shot Prompting**: Memberi arahan terus tanpa contoh.\n- **Few-Shot Prompting**: Menyertakan 2–3 contoh pasangan input/output supaya AI meniru gaya dan format yang dikehendaki.\n- **Chain-of-Thought (Langkah demi Langkah)**: Meminta model menerangkan penaakulan langkah demi langkah bagi tugasan logik atau matematik.',
      '[{"title":"Prompt Lemah vs Prompt Kuat","description":"Lemah: \"Buat rancangan mengajar AI.\" Kuat: \"Bertindak sebagai pensyarah teknologi pendidikan. Rangka pelan bengkel 60 minit untuk guru sekolah menengah mengenai etika AI menggunakan jadual masa, objektif dan 1 aktiviti berkumpulan.\""},{"title":"Few-Shot untuk Pengkelasan Maklum Balas","description":"Berikan 3 contoh komen pelanggan berlabel Positif/Negatif/Neutral sebelum meminta model mengelaskan 50 komen baharu."}]'::jsonb,
      '{"type":"prompt_builder","title":"Aktiviti Interaktif: Bina Prompt R-C-T-K-F Anda","prompt":"Tulis satu prompt lengkap menggunakan sekurang-kurangnya 4 elemen (Peranan, Konteks, Tugasan, Kekangan/Format) untuk menyelesaikan satu tugasan sebenar dalam bidang pengajian atau kerjaya anda.","placeholder":"Peranan: Bertindak sebagai... Konteks: Saya sedang menyediakan... Tugasan: ... Format: ...","minWords":18}'::jsonb
    ),
    (
      v_mod3_id,
      'en',
      'Prompt Engineering Fundamentals',
      '["Apply the 5-part R-C-T-C-F prompt framework (Role, Context, Task, Constraints, Format)","Choose appropriately between Zero-Shot, Few-Shot, and Chain-of-Thought prompting","Refine AI outputs through structured iterative prompting"]'::jsonb,
      E'### Garbage In, Garbage Out—Clarity Wins\nPrompt engineering is the skill of designing inputs that guide a Generative AI model toward accurate, structured, and useful outputs.\n\n### The R-C-T-C-F Framework\n1. **Role**: Assign an appropriate perspective (e.g., "Act as an instructional designer").\n2. **Context**: Share audience level, domain, and goals.\n3. **Task**: State the exact deliverable with strong action verbs.\n4. **Constraints**: Define word limits, tone, language, and accuracy boundaries ("Do not invent citations").\n5. **Format**: Specify Markdown tables, bullet lists, checklists, or JSON.\n\n### Proven Prompting Techniques\n- **Zero-Shot**: Direct instruction without examples—best for straightforward tasks.\n- **Few-Shot**: Providing 2–3 labeled input-output examples so the model mirrors your exact style and schema.\n- **Chain-of-Thought**: Instructing the model to reason step by step before giving a final answer on analytical or multi-step problems.',
      '[{"title":"Weak vs. Engineered Prompt","description":"Weak: \"Explain cybersecurity.\" Engineered: \"Act as a cybersecurity trainer for Malaysian university freshmen. Explain phishing in 3 short paragraphs using local SMS scam examples, followed by a 4-item safety checklist.\""},{"title":"Few-Shot Formatting","description":"Supply two sample Q&A flashcards before asking the AI to generate ten more from your study notes."}]'::jsonb,
      '{"type":"prompt_builder","title":"Interactive Activity: Engineer a Production Prompt","prompt":"Draft a complete prompt using Role, Context, Task, Constraints, and Format tailored to a real study, teaching, or workplace task.","placeholder":"Role: Act as... Context: ... Task: ... Constraints: ... Format: ...","minWords":18}'::jsonb
    ),
    (
      v_mod3_id,
      'ar',
      'أساسيات هندسة الأوامر (Prompt Engineering)',
      '["تطبيق إطار العمل الخماسي: الدور والسياق والمهمة والقيود والتنسيق","التمييز بين التوجيه الصفري (Zero-Shot) والتوجيه بالأمثلة (Few-Shot) وسلسلة التفكير","تحسين المخرجات عبر المراجعة التكرارية للأوامر"]'::jsonb,
      E'### أهمية صياغة الأمر بدقة\nتعتمد جودة مخرجات الذكاء الاصطناعي بشكل مباشر على وضوح الأمر الذي تقدمه. الأوامر الغامضة تعطي نتائج عامة وغير دقيقة.\n\n### الإطار الخماسي لبناء الأوامر\n1. **الدور (Role)**: حدد صفة المساعد (مثل: "تصرف بصفتك مصمم مناهج تعليمية").\n2. **السياق (Context)**: وضح الفئة المستهدفة والغرض.\n3. **المهمة (Task)**: حدد المطلوب بدقة بأفعال واضحة.\n4. **القيود (Constraints)**: ضع حدوداً للطول أو الأسلوب أو عدم اختلاق مصادر.\n5. **التنسيق (Format)**: اطلب جدولاً أو نقاطاً مرقمة أو بنية محددة.\n\n### تقنيات متقدمة ومجربة\n- **التوجيه الصفري (Zero-Shot)**: طلب مباشر دون أمثلة للمهام البسيطة.\n- **التوجيه بأمثلة قليلة (Few-Shot)**: إعطاء مثالين أو ثلاثة لتقليد الأسلوب والتنسيق.\n- **سلسلة التفكير (Chain-of-Thought)**: الطلب من النموذج التفكير خطوة بخطوة قبل النتيجة النهائية.',
      '[{"title":"أمر ضعيف مقابل أمر احترافي","description":"ضعيف: \"اشرح الذكاء الاصطناعي\". احترافي: \"تصرف كمعلم علوم حاسوب لطلبة المرحلة الثانوية. اشرح مفهوم تعلم الآلة في 150 كلمة مع مثالين من الحياة اليومية وجدول مقارنة مختصر.\""},{"title":"التصنيف بالأمثلة","description":"تزويد النموذج بثلاثة أمثلة مصنفة قبل تصنيف قائمة جديدة من التعليقات."}]'::jsonb,
      '{"type":"prompt_builder","title":"نشاط تفاعلي: صمم أمرك الاحترافي","prompt":"اكتب أمراً متكاملاً يتضمن الدور والسياق والمهمة والقيود والتنسيق لمهمة حقيقية في دراستك أو عملك.","placeholder":"الدور: تصرف بصفتك... السياق: ... المهمة: ... التنسيق: ...","minWords":15}'::jsonb
    )
  ON CONFLICT (module_id, language) DO NOTHING;

  -- Module 4 Translations
  INSERT INTO public.lesson_translations (module_id, language, title, objectives, content_markdown, practical_examples, interactive_activity)
  VALUES
    (
      v_mod4_id,
      'ms',
      'AI Bertanggungjawab, Keselamatan dan Etika',
      '["Mengenal pasti isu bias algoritma, keadilan dan ketelusan dalam sistem AI","Mematuhi prinsip perlindungan data peribadi (PDPA) apabila menggunakan alat AI","Mengamalkan integriti akademik, pengawasan manusia (Human-in-the-Loop) dan kesedaran keselamatan siber"]'::jsonb,
      E'### Prinsip Teras AI Bertanggungjawab\nKemajuan AI mesti seiring dengan nilai kemanusiaan dan undang-undang:\n1. **Keadilan & Pengurangan Bias**: Data latihan yang berat sebelah boleh menghasilkan keputusan tidak adil terhadap kumpulan tertentu.\n2. **Privasi & Keselamatan Data (PDPA Malaysia)**: Jangan sekali-kali memasukkan nombor kad pengenalan, maklumat kesihatan, kata laluan atau data sulit organisasi ke dalam alat AI awam.\n3. **Ketelusan & Kebolehjelasan**: Pengguna berhak mengetahui apabila kandungan dijana oleh AI atau keputusan penting dibantu oleh algoritma.\n4. **Pengawasan Manusia (Human-in-the-Loop)**: AI ialah pembantu, bukan pengganti pertimbangan moral dan profesional manusia.\n\n### Integriti Akademik & Keselamatan Siber\n- Gunakan AI untuk mencambah idea, menyemak struktur dan memahami konsep—bukan meniru karya tanpa pengiktirafan.\n- Berwaspada terhadap ancaman moden seperti *deepfake*, pengklonan suara, dan suntikan prompt (*prompt injection*).',
      '[{"title":"Melindungi Data Pelajar","description":"Guru menukar nama penuh murid kepada kod anonim sebelum menganalisis skor ujian menggunakan pembantu AI."},{"title":"Semakan Bias dalam Pengambilan Pekerja","description":"Syarikat melakukan audit berkala memastikan sistem penapisan resume tidak mendiskriminasi latar belakang atau jantina calon."}]'::jsonb,
      '{"type":"ethics_case_study","title":"Aktiviti Interaktif: Keputusan Etika AI","prompt":"Seorang rakan ingin memuat naik fail Excel yang mengandungi nama penuh, nombor MyKad dan alamat pelajar ke sebuah chatbot awam untuk menghasilkan laporan. Terangkan risiko yang wujud dan cadangkan alternatif yang selamat.","placeholder":"Risiko: Pelanggaran privasi/PDPA... Alternatif selamat: Anonimkan data dengan membuang MyKad dan nama...","minWords":15}'::jsonb
    ),
    (
      v_mod4_id,
      'en',
      'Responsible AI, Safety and Ethics',
      '["Diagnose algorithmic bias, fairness challenges, and transparency requirements","Apply data privacy principles (including Malaysia PDPA awareness) when using AI tools","Practice academic integrity, Human-in-the-Loop oversight, and AI security hygiene"]'::jsonb,
      E'### Pillars of Responsible AI\nPowerful AI systems require disciplined governance:\n1. **Fairness & Bias Mitigation**: Models inherit biases present in historical training data; teams must test across diverse groups.\n2. **Privacy & Data Protection**: Never paste personally identifiable information (NRIC/passport numbers, student records, passwords, API keys, or confidential files) into unapproved public AI interfaces.\n3. **Transparency & Disclosure**: Clearly disclose AI assistance in academic, creative, or organizational deliverables.\n4. **Human-in-the-Loop Accountability**: Humans remain responsible for high-stakes decisions in education, healthcare, finance, and hiring.\n\n### AI Security & Academic Integrity\n- Guard against **deepfakes**, voice-cloning scams, and **prompt injection** attacks in AI-enabled apps.\n- Use AI as a learning accelerator—to brainstorm, critique, and test your understanding—rather than submitting unverified AI output as your own work.',
      '[{"title":"Data Anonymization Before Analysis","description":"An educator removes student names and ID numbers, replacing them with anonymous codes before analyzing grade distributions with AI."},{"title":"Human Review in Recruitment","description":"HR teams treat automated screening scores as advisory only, ensuring human reviewers evaluate context fairly."}]'::jsonb,
      '{"type":"ethics_case_study","title":"Interactive Activity: Privacy & Governance Scenario","prompt":"A colleague is about to upload a spreadsheet containing full names, national ID numbers, and home addresses into a public AI chat tool to format a report. Identify the risks and explain the safe procedure.","placeholder":"Risks: Exposure of sensitive PII and PDPA violation... Safe approach: Strip identifiers first...","minWords":15}'::jsonb
    ),
    (
      v_mod4_id,
      'ar',
      'الذكاء الاصطناعي المسؤول والسلامة والأخلاق',
      '["تحديد مخاطر التحيز الخوارزمي والعدالة والشفافية في أنظمة الذكاء الاصطناعي","تطبيق مبادئ حماية البيانات والخصوصية عند استخدام أدوات الذكاء الاصطناعي","تعزيز النزاهة الأكاديمية والرقابة البشرية والوعي بالأمن السيبراني"]'::jsonb,
      E'### ركائز الذكاء الاصطناعي المسؤول\nيجب أن يقترن تطور الذكاء الاصطناعي بالمسؤولية الأخلاقية والقانونية:\n1. **العدالة وتقليل التحيز**: قد ترث النماذج تحيزات موجودة في بيانات التدريب، مما يستدعي الفحص والمراجعة المستمرة.\n2. **الخصوصية وحماية البيانات**: لا تُدخل أبداً بيانات شخصية حساسة (أرقام الهوية، كلمات المرور، السجلات الطبية أو ملفات سرية) في أدوات ذكاء اصطناعي عامة.\n3. **الشفافية والإفصاح**: ينبغي توضيح متى تم استخدام الذكاء الاصطناعي في إنتاج المحتوى أو دعم القرار.\n4. **الإشراف البشري (Human-in-the-Loop)**: يظل الإنسان هو المسؤول النهائي عن القرارات التعليمية والطبية والمالية.\n\n### النزاهة والأمن الرقمي\n- احذر من التزييف العميق (Deepfakes) وهجمات حقن الأوامر (Prompt Injection).\n- استخدم الذكاء الاصطناعي كأداة مساعدة للتعلم والتفكير لا لاستبدال الجهد الشخصي والأمانة العلمية.',
      '[{"title":"إخفاء الهوية قبل التحليل","description":"يقوم المعلم باستبدال أسماء الطلبة بأرقام رمزية قبل تحليل نتائج الاختبارات عبر أدوات الذكاء الاصطناعي."},{"title":"المراجعة البشرية في التوظيف","description":"تعتمد المؤسسات على التقييم البشري لضمان عدم تحيز أنظمة الفرز الآلي."}]'::jsonb,
      '{"type":"ethics_case_study","title":"نشاط تفاعلي: سيناريو الخصوصية والأخلاقيات","prompt":"يريد زميلك رفع ملف يحتوي على أسماء الطلبة وأرقام هوياتهم وعناوينهم إلى أداة محادثة ذكية عامة لتلخيص البيانات. ما المخاطر المحتملة وما البديل الآمن؟","placeholder":"المخاطر: تسريب بيانات شخصية حساسة... البديل الآمن: إزالة جميع المعرفات الشخصية قبل الرفع...","minWords":12}'::jsonb
    )
  ON CONFLICT (module_id, language) DO NOTHING;

  -- 3. Quizzes (4 Module Quizzes + 1 Final Competency Exam)
  INSERT INTO public.quizzes (id, course_id, module_id, quiz_type, title_translations, passing_score, time_limit_minutes, is_published)
  VALUES
    (v_quiz1_id, v_course_id, v_mod1_id, 'module', '{"ms":"Kuiz Modul 1: Pengenalan AI","en":"Module 1 Quiz: Intro to AI","ar":"اختبار الوحدة 1: مقدمة الذكاء الاصطناعي"}'::jsonb, 60.00, 15, TRUE),
    (v_quiz2_id, v_course_id, v_mod2_id, 'module', '{"ms":"Kuiz Modul 2: AI Generatif & LLM","en":"Module 2 Quiz: GenAI & LLMs","ar":"اختبار الوحدة 2: الذكاء التوليدي"}'::jsonb, 60.00, 15, TRUE),
    (v_quiz3_id, v_course_id, v_mod3_id, 'module', '{"ms":"Kuiz Modul 3: Kejuruteraan Prompt","en":"Module 3 Quiz: Prompt Engineering","ar":"اختبار الوحدة 3: هندسة الأوامر"}'::jsonb, 60.00, 15, TRUE),
    (v_quiz4_id, v_course_id, v_mod4_id, 'module', '{"ms":"Kuiz Modul 4: AI Bertanggungjawab","en":"Module 4 Quiz: Responsible AI","ar":"اختبار الوحدة 4: الذكاء المسؤول"}'::jsonb, 60.00, 15, TRUE),
    (v_final_id, v_course_id, NULL, 'final', '{"ms":"Peperiksaan Kompetensi Akhir AI101","en":"AI101 Final Competency Examination","ar":"الاختبار النهائي للكفاءة AI101"}'::jsonb, 70.00, 30, TRUE)
  ON CONFLICT (id) DO NOTHING;

  -- Remove existing seeded questions for idempotency only if empty
  IF NOT EXISTS (SELECT 1 FROM public.questions WHERE quiz_id = v_quiz1_id) THEN
    -- Module 1 Questions (5)
    INSERT INTO public.questions (quiz_id, order_index, translations, correct_option_index) VALUES
    (v_quiz1_id, 1, '{
      "ms":{"prompt":"Apakah hubungan yang tepat antara AI, Pembelajaran Mesin (ML) dan Pembelajaran Mendalam (DL)?","options":["DL ialah subset ML, dan ML ialah subset AI","AI ialah subset DL","ML dan DL tidak berkait dengan AI","AI hanya bermaksud robot fizikal"],"explanation":"AI ialah bidang induk; ML adalah cabang AI, dan DL adalah cabang khusus ML menggunakan rangkaian neural berlapis."},
      "en":{"prompt":"Which statement accurately describes the hierarchy of AI, Machine Learning (ML), and Deep Learning (DL)?","options":["DL is a subset of ML, and ML is a subset of AI","AI is a subset of DL","ML and DL are unrelated to AI","AI refers exclusively to physical robots"],"explanation":"Artificial Intelligence is the broadest umbrella, containing Machine Learning, which in turn contains Deep Learning."},
      "ar":{"prompt":"ما العلاقة الصحيحة بين الذكاء الاصطناعي وتعلم الآلة والتعلم العميق؟","options":["التعلم العميق جزء من تعلم الآلة، وتعلم الآلة جزء من الذكاء الاصطناعي","الذكاء الاصطناعي جزء من التعلم العميق","لا توجد علاقة بينهما","الذكاء الاصطناعي يقتصر على الروبوتات فقط"],"explanation":"الذكاء الاصطناعي هو المظلة الأوسع، يليه تعلم الآلة، ثم التعلم العميق كفرع متخصص."}
    }'::jsonb, 0),
    (v_quiz1_id, 2, '{
      "ms":{"prompt":"Manakah contoh terbaik Pembelajaran Diselia (Supervised Learning)?","options":["Melatih penapis spam menggunakan ribuan e-mel yang telah dilabel","Mengelompokkan data tanpa sebarang label","Mengatur folder fail secara manual","Menulis peraturan if-else tetap tanpa data"],"explanation":"Pembelajaran diselia menggunakan pasangan input-output berlabel seperti e-mel yang telah ditanda spam atau bukan spam."},
      "en":{"prompt":"Which is the best example of Supervised Learning?","options":["Training a spam filter using thousands of pre-labeled emails","Grouping customer data with no labels","Sorting files manually","Writing fixed if-else rules without data"],"explanation":"Supervised learning relies on labeled training examples to learn input-to-output mappings."},
      "ar":{"prompt":"أي مما يلي يمثل مثالاً على التعلم الخاضع للإشراف؟","options":["تدريب مرشح البريد المزعج باستخدام رسائل موسومة مسبقاً","تجميع بيانات غير موسومة","ترتيب الملفات يدوياً","كتابة شروط برمجية ثابتة دون بيانات"],"explanation":"يعتمد التعلم الخاضع للإشراف على بيانات موسومة مسبقاً لتدريب النموذج."}
    }'::jsonb, 0),
    (v_quiz1_id, 3, '{
      "ms":{"prompt":"Apakah ciri utama Pembelajaran Pengukuhan (Reinforcement Learning)?","options":["Belajar melalui cuba jaya berdasarkan isyarat ganjaran dan penalti","Menghafal kamus perkataan","Hanya memproses gambar hitam putih","Menyalin pangkalan data SQL"],"explanation":"Ejen pembelajaran pengukuhan berinteraksi dengan persekitaran dan belajar daripada ganjaran atau penalti."},
      "en":{"prompt":"What defines Reinforcement Learning?","options":["Learning through trial and error using rewards and penalties","Memorizing dictionary definitions","Processing only grayscale images","Copying SQL tables"],"explanation":"Reinforcement learning optimizes behavior by receiving reward signals from an environment."},
      "ar":{"prompt":"ما الميزة الأساسية للتعلم المعزز؟","options":["التعلم عبر التجربة والخطأ بناءً على المكافآت والعقوبات","حفظ القواميس اللغوية","معالجة الصور فقط","نسخ قواعد البيانات"],"explanation":"يتعلم الوكيل في التعلم المعزز من خلال التفاعل مع البيئة وتلقي إشارات المكافأة."}
    }'::jsonb, 0),
    (v_quiz1_id, 4, '{
      "ms":{"prompt":"Mengapakah sistem Pembelajaran Mesin berbeza daripada pengaturcaraan peraturan tradisional?","options":["ML mempelajari corak daripada data berbanding peraturan yang ditulis tangan sepenuhnya","ML tidak memerlukan komputer","ML tidak pernah membuat kesilapan","ML sentiasa berfungsi tanpa data"],"explanation":"Pengaturcaraan tradisional bergantung pada logik eksplisit, manakala ML mengekstrak corak daripada data."},
      "en":{"prompt":"How does Machine Learning differ from traditional rule-based programming?","options":["ML learns patterns from data instead of relying solely on hand-coded rules","ML does not run on computers","ML never makes mistakes","ML requires zero data"],"explanation":"ML infers statistical patterns from examples rather than following only explicit rules."},
      "ar":{"prompt":"كيف يختلف تعلم الآلة عن البرمجة التقليدية القائمة على القواعد؟","options":["يتعلم الأنماط من البيانات بدلاً من كتابة كل قاعدة يدوياً","لا يحتاج إلى حاسوب","لا يخطئ أبداً","يعمل دون أي بيانات"],"explanation":"تعتمد البرمجة التقليدية على قواعد صريحة، بينما يستخلص تعلم الآلة الأنماط من البيانات."}
    }'::jsonb, 0),
    (v_quiz1_id, 5, '{
      "ms":{"prompt":"Apakah teknik yang digunakan oleh Pembelajaran Mendalam (Deep Learning)?","options":["Rangkaian neural tiruan berlapis","Jadual hamparan ringkas","Mesin taip mekanikal","Enjin carian berasaskan kata kunci semata-mata"],"explanation":"Deep Learning menggunakan rangkaian neural berlapis untuk mempelajari perwakilan data yang kompleks."},
      "en":{"prompt":"What architecture powers Deep Learning?","options":["Multi-layered artificial neural networks","Simple spreadsheet formulas","Mechanical calculators","Exact keyword matching only"],"explanation":"Deep learning uses stacked layers of artificial neural networks."},
      "ar":{"prompt":"ما التقنية التي يعتمد عليها التعلم العميق؟","options":["الشبكات العصبية الاصطناعية متعددة الطبقات","جداول البيانات البسيطة","الآلات الحاسبة التقليدية","مطابقة الكلمات المفتاحية فقط"],"explanation":"يستخدم التعلم العميق شبكات عصبية اصطناعية متعددة الطبقات."}
    }'::jsonb, 0);

    -- Module 2 Questions (5)
    INSERT INTO public.questions (quiz_id, order_index, translations, correct_option_index) VALUES
    (v_quiz2_id, 1, '{
      "ms":{"prompt":"Apakah fungsi utama AI Generatif berbanding AI pengelasan tradisional?","options":["Menghasilkan kandungan baharu seperti teks, kod dan imej","Hanya memadamkan fail lama","Mengira cukai tanpa input","Menggantikan sambungan internet"],"explanation":"AI Generatif menjana output baharu berdasarkan corak yang dipelajari daripada data latihan."},
      "en":{"prompt":"What distinguishes Generative AI from traditional classification AI?","options":["It creates new content such as text, code, and images","It only deletes old files","It operates without any input","It replaces internet routers"],"explanation":"Generative AI synthesizes new artifacts rather than solely assigning categories."},
      "ar":{"prompt":"ما الذي يميز الذكاء الاصطناعي التوليدي عن أنظمة التصنيف التقليدية؟","options":["ينتج محتوى جديداً كالنصوص والبرمجيات والصور","يحذف الملفات القديمة فقط","يعمل دون مدخلات","يستبدل شبكة الإنترنت"],"explanation":"يقوم الذكاء الاصطناعي التوليدي بإنشاء محتوى أصيل بناءً على ما تعلمه."}
    }'::jsonb, 0),
    (v_quiz2_id, 2, '{
      "ms":{"prompt":"Apakah yang dimaksudkan dengan \"token\" dalam Model Bahasa Besar (LLM)?","options":["Unit kecil teks (perkataan atau sub-perkataan) yang diproses model","Kata laluan akaun bank","Perkakasan kad grafik","Alamat IP pelayan"],"explanation":"LLM memecahkan teks kepada unit token sebelum menukarnya kepada perwakilan berangka."},
      "en":{"prompt":"What is a \"token\" in a Large Language Model?","options":["A small chunk of text (word or sub-word) processed by the model","A hardware graphics card","A banking PIN","A server IP address"],"explanation":"LLMs split text into tokens—words, sub-words, or punctuation—for computation."},
      "ar":{"prompt":"ما المقصود بالرمز (Token) في نماذج اللغة الكبيرة؟","options":["وحدة نصية صغيرة (كلمة أو جزء من كلمة) يعالجها النموذج","بطاقة رسوميات","كلمة مرور مصرفية","عنوان خادم"],"explanation":"تقسّم النماذج اللغوية النص إلى رموز صغيرة لمعالجتها رقمياً."}
    }'::jsonb, 0),
    (v_quiz2_id, 3, '{
      "ms":{"prompt":"Apakah maksud \"halusinasi\" dalam konteks LLM?","options":["Model menjana maklumat palsu atau rekaan tetapi kedengaran meyakinkan","Komputer mengalami kerosakan skrin","Pengguna lupa kata laluan","Kelajuan Wi-Fi menurun"],"explanation":"Halusinasi berlaku apabila model meramal teks yang lancar secara statistik tetapi tidak tepat secara fakta."},
      "en":{"prompt":"What does \"hallucination\" mean in the context of LLMs?","options":["Generating plausible-sounding but fabricated or false information","A monitor hardware defect","Forgetting a login password","Slow network latency"],"explanation":"Because LLMs predict probable text, they can produce confident yet factually incorrect claims."},
      "ar":{"prompt":"ماذا تعني الهلوسة (Hallucination) في نماذج اللغة الكبيرة؟","options":["توليد معلومات غير صحيحة أو مختلقة تبدو مقنعة لغوياً","عطل في شاشة الحاسوب","نسيان كلمة المرور","بطء الإنترنت"],"explanation":"تحدث الهلوسة عندما ينتج النموذج نصاً متماسكاً لغوياً لكنه غير دقيق واقعياً."}
    }'::jsonb, 0),
    (v_quiz2_id, 4, '{
      "ms":{"prompt":"Apakah kegunaan \"Tetingkap Konteks\" (Context Window)?","options":["Menentukan jumlah teks yang boleh dipertimbangkan model dalam satu sesi","Menutup pelayar web secara automatik","Mengukur kecerahan skrin","Menyimpan kata laluan pengguna"],"explanation":"Tetingkap konteks ialah had token input dan output yang mampu diproses serentak oleh model."},
      "en":{"prompt":"What does a model''s \"Context Window\" control?","options":["How much text/tokens the model can attend to in a single interaction","Browser window brightness","Password storage","Screen resolution"],"explanation":"The context window defines the working token capacity available to the model at once."},
      "ar":{"prompt":"ما وظيفة نافذة السياق (Context Window)؟","options":["تحديد كمية النص والرموز التي يستوعبها النموذج في الجلسة الواحدة","ضبط سطوع الشاشة","حفظ كلمات المرور","تغيير دقة العرض"],"explanation":"تحدد نافذة السياق الحد الأقصى للرموز التي يعالجها النموذج في وقت واحد."}
    }'::jsonb, 0),
    (v_quiz2_id, 5, '{
      "ms":{"prompt":"Mengapakah pengesahan fakta manusia masih penting apabila menggunakan LLM?","options":["Kerana LLM meramal kebarangkalian bahasa dan boleh tersilap fakta terkini atau rujukan","Kerana LLM hanya memahami nombor ganjil","Kerana LLM sentiasa menyekat Bahasa Melayu","Kerana LLM tidak boleh meringkaskan teks"],"explanation":"Pengawasan manusia memastikan ketepatan fakta, kesesuaian konteks dan integriti rujukan."},
      "en":{"prompt":"Why is human fact-checking essential when using LLMs?","options":["LLMs predict likely language patterns and may misstate facts or citations","LLMs only understand odd numbers","LLMs cannot summarize documents","LLMs never accept English prompts"],"explanation":"Human verification catches hallucinations and outdated knowledge."},
      "ar":{"prompt":"لماذا يظل التحقق البشري ضرورياً عند استخدام نماذج اللغة الكبيرة؟","options":["لأن النماذج تتنبأ بالاحتمالات اللغوية وقد تخطئ في الحقائق أو المراجع","لأنها تفهم الأرقام الفردية فقط","لأنها لا تستطيع التلخيص","لأنها لا تعمل إلا دون اتصال"],"explanation":"التحقق البشري يضمن الدقة الواقعية ويكتشف الهلوسة."}
    }'::jsonb, 0);

    -- Module 3 Questions (5)
    INSERT INTO public.questions (quiz_id, order_index, translations, correct_option_index) VALUES
    (v_quiz3_id, 1, '{
      "ms":{"prompt":"Dalam kerangka R-C-T-K-F, apakah tujuan menetapkan \"Peranan\" (Role)?","options":["Memberi perspektif kepakaran dan nada jawapan yang bersesuaian","Memadamkan sejarah perbualan","Memanjangkan tempoh menunggu pelayan","Menukar kata laluan pengguna"],"explanation":"Menetapkan peranan membantu model menyesuaikan kedalaman penjelasan, laras bahasa dan sudut pandang."},
      "en":{"prompt":"In the R-C-T-C-F prompt framework, what is the purpose of assigning a \"Role\"?","options":["To guide the model''s expertise level, perspective, and tone","To erase chat history","To slow down response time","To reset user credentials"],"explanation":"Assigning a role frames the persona, domain vocabulary, and level of detail."},
      "ar":{"prompt":"في إطار هندسة الأوامر، ما الغرض من تحديد \"الدور\" (Role)؟","options":["توجيه مستوى الخبرة ومنظور الإجابة ونبرتها","مسح سجل المحادثة","إبطاء الخادم","تغيير كلمة المرور"],"explanation":"يساعد تحديد الدور النموذج على اختيار الأسلوب والمصطلحات المناسبة."}
    }'::jsonb, 0),
    (v_quiz3_id, 2, '{
      "ms":{"prompt":"Apakah yang membezakan teknik \"Few-Shot Prompting\" daripada \"Zero-Shot\"?","options":["Few-Shot menyertakan beberapa contoh input-output sebagai panduan corak","Few-Shot melarang penggunaan sebarang contoh","Zero-Shot memerlukan 100 gambar","Few-Shot hanya digunakan untuk menutup komputer"],"explanation":"Few-Shot menyediakan beberapa contoh konkrit supaya model mengikut format dan gaya yang dikehendaki."},
      "en":{"prompt":"What differentiates Few-Shot prompting from Zero-Shot prompting?","options":["Few-Shot includes example input-output pairs inside the prompt","Few-Shot forbids any examples","Zero-Shot requires 100 images","Few-Shot only works offline"],"explanation":"Few-Shot demonstrates the target pattern using a few curated examples."},
      "ar":{"prompt":"ما الذي يميز أسلوب Few-Shot عن Zero-Shot؟","options":["يتضمن Few-Shot أمثلة توضيحية للمدخلات والمخرجات داخل الأمر","يمنع Few-Shot استخدام أي أمثلة","يتطلب Zero-Shot مئة صورة","يعمل Few-Shot دون نصوص"],"explanation":"يقدم Few-Shot أمثلة عملية ليتبع النموذج نفس النمط والتنسيق."}
    }'::jsonb, 0),
    (v_quiz3_id, 3, '{
      "ms":{"prompt":"Bilakah teknik \"Chain-of-Thought\" (langkah demi langkah) paling berguna?","options":["Apabila menyelesaikan masalah penaakulan berbilang langkah atau logik","Apabila hanya ingin menukar saiz fon","Apabila menutup pelayar web","Apabila memuat naik imej kosong"],"explanation":"Meminta model berfikir langkah demi langkah mengurangkan kesilapan pada tugasan analitikal dan logik."},
      "en":{"prompt":"When is Chain-of-Thought prompting most beneficial?","options":["When solving multi-step reasoning, math, or analytical problems","When resizing a browser window","When logging out of an app","When saving a blank file"],"explanation":"Step-by-step reasoning improves accuracy on complex logic and structured analysis."},
      "ar":{"prompt":"متى يكون أسلوب سلسلة التفكير (Chain-of-Thought) أكثر فائدة؟","options":["عند حل المشكلات التحليلية أو المنطقية متعددة الخطوات","عند تغيير حجم الخط","عند إغلاق المتصفح","عند حفظ ملف فارغ"],"explanation":"التفكير المتسلسل خطوة بخطوة يحسن الدقة في المسائل المركبة."}
    }'::jsonb, 0),
    (v_quiz3_id, 4, '{
      "ms":{"prompt":"Mengapakah menyatakan \"Format\" seperti jadual atau JSON penting dalam prompt?","options":["Supaya output tersusun, konsisten dan mudah digunakan semula","Supaya jawapan menjadi lebih kabur","Supaya model berhenti di tengah ayat","Untuk menyembunyikan hasil jawapan"],"explanation":"Spesifikasi format memastikan hasil AI sedia digunakan dalam laporan, slaid atau aliran kerja digital."},
      "en":{"prompt":"Why is specifying an output \"Format\" (such as a table or JSON) helpful?","options":["It ensures structured, consistent, and immediately usable outputs","It makes responses vaguer","It stops the model mid-sentence","It hides the results"],"explanation":"Explicit formatting constraints reduce manual cleanup after generation."},
      "ar":{"prompt":"لماذا يفيد تحديد \"التنسيق\" المطلوب كجدول أو JSON في الأمر؟","options":["لضمان مخرجات منظمة ومتسقة وجاهزة للاستخدام مباشرة","لجعل الإجابة غامضة","لإيقاف النموذج قبل الإكمال","لإخفاء النتائج"],"explanation":"تحديد التنسيق يقلل الحاجة لإعادة تنسيق النص يدوياً."}
    }'::jsonb, 0),
    (v_quiz3_id, 5, '{
      "ms":{"prompt":"Apakah amalan terbaik apabila jawapan pertama AI masih kurang tepat?","options":["Menggunakan penambahbaikan berulang (iterative refinement) dengan memperjelas konteks dan kekangan","Mengulang prompt kabur yang sama tanpa perubahan","Mempercayai jawapan pertama tanpa semakan","Memadam keseluruhan projek"],"explanation":"Kejuruteraan prompt ialah proses berulang untuk menajamkan arahan sehingga mencapai kualiti sasaran."},
      "en":{"prompt":"What is the best practice if the AI''s first response misses key details?","options":["Iterate on the prompt by clarifying context, constraints, and examples","Repeat the exact same vague prompt","Publish the flawed output as-is","Abandon the task immediately"],"explanation":"Iterative refinement is central to effective prompt engineering."},
      "ar":{"prompt":"ما أفضل ممارسة إذا كانت الاستجابة الأولى للذكاء الاصطناعي ناقصة؟","options":["تعديل الأمر تكرارياً بتوضيح السياق والقيود وإضافة أمثلة","تكرار نفس الأمر الغامض دون تعديل","نشر النتيجة كما هي دون مراجعة","إلغاء المشروع فوراً"],"explanation":"التحسين التكراري جزء أساسي من هندسة الأوامر الفعالة."}
    }'::jsonb, 0);

    -- Module 4 Questions (5)
    INSERT INTO public.questions (quiz_id, order_index, translations, correct_option_index) VALUES
    (v_quiz4_id, 1, '{
      "ms":{"prompt":"Apakah tindakan paling selamat sebelum memuat naik data ke alat AI awam?","options":["Mengeluarkan atau menganonimkan maklumat pengenalan peribadi (PII) seperti MyKad dan alamat","Memuat naik kata laluan sekali gus","Berkongsi rekod kesihatan penuh orang lain","Mengabaikan polisi privasi"],"explanation":"Anonimasi data melindungi privasi individu dan mematuhi prinsip perlindungan data peribadi (PDPA)."},
      "en":{"prompt":"What is the safest step before pasting dataset rows into a public AI tool?","options":["Remove or anonymize personally identifiable information (PII) such as ID numbers and addresses","Include everyone''s passwords","Upload unredacted medical records","Ignore privacy policies"],"explanation":"Stripping PII prevents unauthorized exposure of sensitive personal records."},
      "ar":{"prompt":"ما الإجراء الأكثر أماناً قبل إدخال بيانات في أداة ذكاء اصطناعي عامة؟","options":["إزالة أو إخفاء المعلومات الشخصية الحساسة كأرقام الهوية والعناوين","إدخال كلمات المرور","رفع سجلات طبية كاملة للآخرين","تجاهل سياسة الخصوصية"],"explanation":"إخفاء المعرفات الشخصية يحمي الخصوصية ويمنع تسرب البيانات."}
    }'::jsonb, 0),
    (v_quiz4_id, 2, '{
      "ms":{"prompt":"Apakah punca utama berlakunya bias algoritma dalam sistem AI?","options":["Data latihan yang tidak seimbang atau mencerminkan berat sebelah sejarah","Warna skrin komputer yang terlalu cerah","Saiz papan kekunci yang kecil","Penggunaan mod gelap"],"explanation":"Model mempelajari corak daripada data latihan; data yang berat sebelah menghasilkan keputusan berat sebelah."},
      "en":{"prompt":"What is a primary cause of algorithmic bias in AI systems?","options":["Skewed or unrepresentative training data reflecting historical disparities","Monitor brightness settings","Keyboard layout choices","Using dark mode in the browser"],"explanation":"Biased or incomplete training datasets lead models to reproduce unfair patterns."},
      "ar":{"prompt":"ما السبب الرئيسي لحدوث التحيز الخوارزمي في أنظمة الذكاء الاصطناعي؟","options":["بيانات تدريب غير متوازنة أو تعكس تحيزات تاريخية","سطوع شاشة الحاسوب","حجم لوحة المفاتيح","استخدام الوضع الداكن"],"explanation":"تتعلم النماذج من بيانات التدريب، وإذا كانت غير متوازنة تنتج قرارات متحيزة."}
    }'::jsonb, 0),
    (v_quiz4_id, 3, '{
      "ms":{"prompt":"Apakah maksud prinsip \"Human-in-the-Loop\"?","options":["Manusia kekal menyemak, mengesahkan dan bertanggungjawab ke atas keputusan kritikal","AI mengunci pengguna daripada melihat keputusan","Tiada semakan manusia diperlukan langsung","Komputer berjalan tanpa elektrik"],"explanation":"Human-in-the-Loop memastikan pengawasan profesional dan moral manusia sentiasa wujud."},
      "en":{"prompt":"What does \"Human-in-the-Loop\" mean in Responsible AI?","options":["Qualified humans review, validate, and remain accountable for critical decisions","AI locks humans out of all reviews","Zero human oversight is needed","Systems run without electricity"],"explanation":"Human oversight preserves accountability and safety in high-impact domains."},
      "ar":{"prompt":"ماذا يعني مبدأ \"الإشراف البشري\" (Human-in-the-Loop)؟","options":["بقاء الإنسان مسؤولاً عن المراجعة والتحقق والقرار النهائي في الحالات المهمة","منع البشر من مراجعة النتائج","الاستغناء التام عن الرقابة البشرية","تشغيل الأنظمة دون كهرباء"],"explanation":"يضمن الإشراف البشري المساءلة والأمان في القرارات الحساسة."}
    }'::jsonb, 0),
    (v_quiz4_id, 4, '{
      "ms":{"prompt":"Manakah cara penggunaan AI yang mengekalkan integriti akademik?","options":["Menggunakan AI untuk menjana soalan latihan dan menyemak kejelasan draf sendiri dengan pengakuan telus","Menyerahkan esei AI bulat-bulat sebagai karya asli tanpa semakan","Memalsukan sumber kajian menggunakan halusinasi AI","Menggodam akaun rakan sekelas"],"explanation":"AI wajar menjadi rakan pembelajaran beretika, bukan alat plagiarisme."},
      "en":{"prompt":"Which practice upholds academic integrity when using AI?","options":["Using AI to quiz yourself and refine structure while authoring and verifying your own work","Submitting unedited AI essays as exclusively your own","Keeping fabricated AI citations","Bypassing assessment rules"],"explanation":"Ethical learners use AI as a study coach while maintaining originality and honesty."},
      "ar":{"prompt":"أي ممارسة تحافظ على النزاهة الأكاديمية عند استخدام الذكاء الاصطناعي؟","options":["استخدامه للتدرب وتحسين هيكلة أفكارك مع التحقق والتأليف الشخصي","تسليم نص مولد بالكامل دون مراجعة كعمل شخصي","إبقاء مراجع وهمية","تجاوز قواعد التقييم"],"explanation":"الاستخدام الأخلاقي يجعل الذكاء الاصطناعي معيناً على التعلم لا بديلاً عن الأمانة العلمية."}
    }'::jsonb, 0),
    (v_quiz4_id, 5, '{
      "ms":{"prompt":"Apakah risiko keselamatan yang dikenali sebagai \"Prompt Injection\"?","options":["Input berniat jahat yang cuba memanipulasi arahan sistem aplikasi AI","Kerosakan bateri komputer riba","Kemas kini sistem operasi biasa","Menukar bahasa paparan ke Bahasa Arab"],"explanation":"Prompt injection menyamar sebagai arahan sah untuk memintas peraturan keselamatan pembantu AI."},
      "en":{"prompt":"What is a \"Prompt Injection\" security risk?","options":["Malicious input crafted to override an AI application''s system instructions","Normal battery wear","Routine OS updates","Switching UI language to Arabic"],"explanation":"Prompt injection attempts to hijack an AI app''s behavior via untrusted text."},
      "ar":{"prompt":"ما المقصود بخطر \"حقن الأوامر\" (Prompt Injection)؟","options":["إدخال نص خبيث يحاول تجاوز تعليمات النظام الأصلية للتطبيق الذكي","استهلاك البطارية","تحديث نظام التشغيل","تغيير لغة الواجهة"],"explanation":"يحاول حقن الأوامر خداع التطبيق الذكي لتجاهل قيوده الأمنية."}
    }'::jsonb, 0);

    -- Final Competency Exam (10 comprehensive questions)
    INSERT INTO public.questions (quiz_id, order_index, translations, correct_option_index) VALUES
    (v_final_id, 1, '{
      "ms":{"prompt":"Sebuah hospital melatih model menggunakan imej X-ray yang sudah disahkan pakar radiologi. Apakah jenis pembelajaran mesin ini?","options":["Pembelajaran Diselia (Supervised Learning)","Pembelajaran Tidak Diselia","Pengiraan manual","Pengelompokan rawak"],"explanation":"Data imej mempunyai label diagnosis yang disahkan pakar, menjadikannya Pembelajaran Diselia."},
      "en":{"prompt":"A clinic trains a vision model on chest X-rays previously labeled by radiologists. Which ML paradigm is this?","options":["Supervised Learning","Unsupervised Learning","Manual sorting","Random clustering"],"explanation":"Labeled input-output pairs define supervised learning."},
      "ar":{"prompt":"درّب مركز طبي نموذجاً باستخدام صور أشعة موسومة مسبقاً من أطباء مختصين. ما نوع هذا التعلم؟","options":["التعلم الخاضع للإشراف","التعلم غير الخاضع للإشراف","الفرز اليدوي","التجميع العشوائي"],"explanation":"وجود بيانات موسومة مسبقاً يعني أنه تعلم خاضع للإشراف."}
    }'::jsonb, 0),
    (v_final_id, 2, '{
      "ms":{"prompt":"Mengapakah AI Generatif kadang-kadang memetik nama buku atau pautan web yang tidak wujud?","options":["Kerana halusinasi akibat ramalan token berdasarkan kebarangkalian bahasa","Kerana bateri pelayan lemah","Kerana pengguna memilih mod terang","Kerana papan kekunci rosak"],"explanation":"LLM meramal sambungan kata yang paling berkemungkinan, bukan merujuk pangkalan data fakta terjamin."},
      "en":{"prompt":"Why do Generative AI models occasionally invent book titles or URLs that do not exist?","options":["Hallucination resulting from probabilistic next-token prediction","Low server battery","Light theme selection","Keyboard hardware errors"],"explanation":"Probabilistic token generation prioritizes fluency and plausibility unless grounded by verified sources."},
      "ar":{"prompt":"لماذا تختلق نماذج الذكاء الاصطناعي التوليدي أحياناً عناوين كتب أو روابط غير موجودة؟","options":["بسبب الهلوسة الناتجة عن التنبؤ الاحتمالي بالرموز اللغوية","بسبب ضعف البطارية","بسبب اختيار المظهر الفاتح","بسبب عطل في لوحة المفاتيح"],"explanation":"النموذج يتوقع الكلمات الأكثر احتمالاً لغوياً ولا يتحقق تلقائياً من وجود الرابط."}
    }'::jsonb, 0),
    (v_final_id, 3, '{
      "ms":{"prompt":"Apakah susunan elemen yang menjadikan prompt lebih berkesan untuk menghasilkan jadual pembelajaran mingguan?","options":["Peranan + Konteks pelajar + Tugasan khusus + Kekangan masa + Format jadual","Satu perkataan sahaja tanpa konteks","Memasukkan kata laluan peribadi","Mengulang ayat yang sama lima kali"],"explanation":"Kerangka R-C-T-K-F memaksimumkan ketepatan dan struktur output."},
      "en":{"prompt":"Which prompt structure best produces an accurate weekly study timetable?","options":["Role + Learner Context + Specific Task + Constraints + Table Format","A single vague word","Including private passwords","Repeating the same ambiguous phrase"],"explanation":"Providing Role, Context, Task, Constraints, and Format gives the model clear guardrails."},
      "ar":{"prompt":"أي بنية أمر تعطي أفضل جدول دراسي أسبوعي؟","options":["الدور + سياق المتعلم + المهمة المحددة + القيود + تنسيق الجدول","كلمة واحدة غامضة","إدخال كلمات المرور","تكرار نفس العبارة المبهمة"],"explanation":"تحديد العناصر الخمسة يوجه النموذج لإنتاج جدول عملي ودقيق."}
    }'::jsonb, 0),
    (v_final_id, 4, '{
      "ms":{"prompt":"Dalam pembangunan AI yang selamat, mengapakah data peribadi seperti nombor kad pengenalan mesti ditapis?","options":["Untuk mematuhi privasi data (PDPA) dan mengelakkan kebocoran maklumat sensitif","Untuk mempercepatkan pengecasan telefon","Untuk menukar jenis fon kepada serif","Untuk menaikkan saiz fail"],"explanation":"Perlindungan data peribadi menghalang penyalahgunaan identiti dan pendedahan tanpa izin."},
      "en":{"prompt":"Why must personally identifiable data like national ID numbers be stripped before using public AI tools?","options":["To protect privacy, comply with data protection laws (PDPA), and prevent leaks","To charge devices faster","To switch font families","To enlarge file sizes"],"explanation":"Sensitive PII entered into external tools creates privacy and compliance risks."},
      "ar":{"prompt":"لماذا يجب إزالة البيانات الشخصية كأرقام الهوية قبل استخدام أدوات الذكاء الاصطناعي العامة؟","options":["لحماية الخصوصية والامتثال لقوانين حماية البيانات ومنع التسريب","لتسريع شحن الهاتف","لتغيير نوع الخط","لزيادة حجم الملف"],"explanation":"إدخال البيانات الحساسة في أدوات خارجية يعرضها لخطر التسريب."}
    }'::jsonb, 0),
    (v_final_id, 5, '{
      "ms":{"prompt":"Apakah kelebihan utama teknik \"Few-Shot Prompting\"?","options":["Menunjukkan contoh format yang dikehendaki supaya model mengikutinya dengan konsisten","Menghapuskan keperluan Internet","Menjamin model tidak pernah membuat kesilapan","Menggantikan keperluan membaca jawapan"],"explanation":"Contoh konkrit dalam prompt membantu model mengekalkan format dan gaya yang konsisten."},
      "en":{"prompt":"What is the main advantage of Few-Shot Prompting?","options":["Demonstrating desired patterns with examples so outputs stay consistent","Eliminating all internet usage","Guaranteeing 100% factual perfection","Removing the need for review"],"explanation":"Few-shot examples anchor formatting and classification style."},
      "ar":{"prompt":"ما الفائدة الرئيسية لأسلوب التوجيه بأمثلة قليلة (Few-Shot)؟","options":["عرض أمثلة للنمط المطلوب ليحافظ النموذج على الاتساق","الاستغناء عن الكهرباء","ضمان عدم الخطأ مطلقاً","إلغاء الحاجة للمراجعة"],"explanation":"تساعد الأمثلة على تثبيت الشكل والأسلوب المطلوبين."}
    }'::jsonb, 0),
    (v_final_id, 6, '{
      "ms":{"prompt":"Jika anda menggunakan aplikasi AI yang membaca dokumen PDF luar, apakah risiko jika dokumen itu mengandungi arahan tersembunyi untuk mencuri data?","options":["Serangan Suntikan Prompt Tidak Langsung (Indirect Prompt Injection)","Kerosakan skrin sentuh","Kehabisan dakwat pencetak","Ralat ejaan biasa"],"explanation":"Arahan berniat jahat dalam dokumen luar boleh memanipulasi ejen AI jika tiada pengasingan keselamatan."},
      "en":{"prompt":"If an AI assistant summarizes an untrusted external document containing hidden commands, what risk is involved?","options":["Indirect Prompt Injection","Touchscreen wear","Printer ink depletion","Normal typo"],"explanation":"Untrusted external text can contain hidden instructions designed to hijack AI tool behavior."},
      "ar":{"prompt":"إذا قرأ مساعد ذكي مستنداً خارجياً يحتوي أوامر خفية لتغيير سلوكه، فما هذا الخطر؟","options":["حقن الأوامر غير المباشر (Indirect Prompt Injection)","تلف الشاشة","نفاد حبر الطابعة","خطأ إملائي بسيط"],"explanation":"قد تتضمن المستندات غير الموثوقة تعليمات خفية لاختطاف سلوك المساعد."}
    }'::jsonb, 0),
    (v_final_id, 7, '{
      "ms":{"prompt":"Apakah komponen pemberat penilaian kompetensi di Azrul AI Academy?","options":["Kuiz modul 20%, Peperiksaan akhir 30%, Projek praktikal 40%, Aktiviti pembelajaran 10%","100% peperiksaan akhir sahaja","50% kehadiran dan 50% suka di media sosial","Semua dinilai berdasarkan kelajuan menaip"],"explanation":"Penilaian menggabungkan penguasaan teori, aktiviti interaktif, peperiksaan akhir dan projek praktikal."},
      "en":{"prompt":"How is competency weighted in Azrul AI Academy?","options":["Module quizzes 20%, Final exam 30%, Practical project 40%, Learning activities 10%","100% final exam only","50% likes and 50% bookmarks","Typing speed only"],"explanation":"Competency combines continuous module quizzes, interactive activities, final exam, and an approved practical project."},
      "ar":{"prompt":"كيف تُوزّع أوزان تقييم الكفاءة في أكاديمية أزرول للذكاء الاصطناعي؟","options":["اختبارات الوحدات 20%، الاختبار النهائي 30%، المشروع العملي 40%، الأنشطة 10%","الاختبار النهائي 100% فقط","الإعجابات فقط","سرعة الكتابة فقط"],"explanation":"يجمع التقييم بين الأنشطة والاختبارات والامتحان النهائي والمشروع العملي المعتمد."}
    }'::jsonb, 0),
    (v_final_id, 8, '{
      "ms":{"prompt":"Bilakah prinsip Human-in-the-Loop paling kritikal untuk dilaksanakan?","options":["Apabila AI membantu keputusan berimpak tinggi seperti penilaian pelajar, kesihatan atau kewangan","Apabila memilih warna latar belakang slaid","Apabila mengira 2 + 2","Apabila menetapkan penggera jam"],"explanation":"Keputusan yang memberi kesan besar kepada manusia mesti sentiasa disahkan oleh individu bertauliah."},
      "en":{"prompt":"When is Human-in-the-Loop oversight most critical?","options":["When AI informs high-stakes decisions in education, healthcare, or finance","When picking slide background colors","When computing 2 + 2","When setting a morning alarm"],"explanation":"High-impact domains require human judgment and accountability."},
      "ar":{"prompt":"متى تكون الرقابة البشرية (Human-in-the-Loop) أكثر أهمية؟","options":["عندما يدعم الذكاء الاصطناعي قرارات مؤثرة في التعليم أو الصحة أو المال","عند اختيار لون الخلفية","عند حساب 2 + 2","عند ضبط المنبه"],"explanation":"القرارات عالية التأثير تتطلب مراجعة ومساءلة بشرية."}
    }'::jsonb, 0),
    (v_final_id, 9, '{
      "ms":{"prompt":"Apakah kesan Tetingkap Konteks (Context Window) yang terlalu kecil apabila menganalisis laporan panjang?","options":["Model boleh terlepas atau \"melupakan\" maklumat awal dalam dokumen tersebut","Model akan menukar bahasa secara rawak kepada kod Morse","Fail PDF akan terpadam daripada pemacu keras","Monitor komputer akan terpadam"],"explanation":"Maklumat melebihi had tetingkap konteks tidak dapat diproses serentak oleh model."},
      "en":{"prompt":"What happens when a document exceeds an LLM''s Context Window?","options":["Earlier details may be truncated or overlooked during generation","The PDF file is deleted from disk","The monitor turns off","The text converts to Morse code"],"explanation":"Exceeding the context window causes earlier context to fall outside active attention."},
      "ar":{"prompt":"ماذا يحدث عندما يتجاوز المستند سعة نافذة السياق في النموذج؟","options":["قد تُفقد أو تُهمَل التفاصيل الأولى أثناء المعالجة","يُحذف الملف من القرص","تنطفئ الشاشة","يتحول النص إلى شفرة مورس"],"explanation":"تجاوز نافذة السياق يعني خروج الأجزاء الأولى عن ذاكرة المعالجة الفورية."}
    }'::jsonb, 0),
    (v_final_id, 10, '{
      "ms":{"prompt":"Apakah pendekatan terbaik untuk projek praktikal AI yang bertanggungjawab?","options":["Menyelesaikan masalah sebenar secara jelas, mendokumenkan prompt/aliran kerja, melindungi privasi dan mengesahkan hasil","Menyalin projek orang lain tanpa pengubahsuaian","Memuat naik data peribadi pengguna tanpa izin","Menyembunyikan sebarang ralat sistem"],"explanation":"Projek kompeten menggabungkan kebergunaan praktikal, dokumentasi telus dan kepatuhan etika."},
      "en":{"prompt":"What characterizes a strong, responsible practical AI project?","options":["Solving a real problem, documenting prompts/workflow, protecting privacy, and verifying outputs","Copying someone else''s work unmodified","Uploading private user data without consent","Hiding known limitations"],"explanation":"Responsible builders document methodology, safeguard data, and validate results."},
      "ar":{"prompt":"ما الذي يميز مشروع الذكاء الاصطناعي العملي المسؤول؟","options":["حل مشكلة حقيقية وتوثيق الأوامر وحماية الخصوصية والتحقق من النتائج","نسخ عمل الآخرين دون تعديل","نشر بيانات شخصية دون إذن","إخفاء الأخطاء المعروفة"],"explanation":"يجمع المشروع الناجح بين الفائدة العملية والتوثيق الواضح والالتزام الأخلاقي."}
    }'::jsonb, 0);
  END IF;

  -- 4. Initial Announcement
  IF NOT EXISTS (SELECT 1 FROM public.announcements WHERE course_id = v_course_id) THEN
    INSERT INTO public.announcements (course_id, translations, is_published)
    VALUES (
      v_course_id,
      '{
        "ms":{"title":"Selamat Datang ke Azrul AI Academy!","body":"Mulakan kursus AI101 secara kendiri, lengkapkan kesemua 4 modul, kuiz, peperiksaan akhir dan projek praktikal untuk memperoleh Sijil Kompetensi rasmi academy.ckgazrul.my."},
        "en":{"title":"Welcome to Azrul AI Academy!","body":"Start AI101 at your own pace. Complete all 4 modules, quizzes, the final competency exam, and your practical project to earn your verifiable Certificate of Competency."},
        "ar":{"title":"مرحباً بكم في أكاديمية أزرول للذكاء الاصطناعي!","body":"ابدأوا دورة AI101 بالوتيرة التي تناسبكم، وأكملوا الوحدات الأربع والاختبار النهائي والمشروع العملي للحصول على شهادة الكفاءة الموثقة."}
      }'::jsonb,
      TRUE
    );
  END IF;
END $$;
