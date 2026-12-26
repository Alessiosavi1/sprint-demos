/* bet2-career-sprint/app.js — EN / IT Bilingual Toggle + Interactive Before/After ATS Comparison */
(function () {
  'use strict';

  const I18N = {
    en: {
      nav_compare: 'Before → After',
      nav_portfolios: 'Live Portfolios',
      nav_pricing: 'Pricing',
      nav_cta: 'Free 3-Bullet Teardown',
      hero_eyebrow: 'January 2027 Job-Hunt Sprint · Solo Built · EN & IT · 24h Delivery',
      hero_title: '24h ATS-Friendly Resume + Custom Live Web Portfolio',
      hero_sub: 'Hiring budgets unlock in January. I work solo to transform cluttered resumes into clean single-column ATS-friendly PDFs and pair them with a lightweight, mobile-responsive web portfolio you own 100% — in English or Italian, delivered in 24 hours.',
      hero_cta_primary: 'Get a Free 3-Bullet Resume Teardown',
      hero_cta_secondary: 'Inspect Before → After Demos →',
      val1_title: 'Free 3-Bullet Preview First',
      val1_desc: 'Send your current resume and 1 target job post. I rewrite 3 bullets for free before you decide.',
      val2_title: '100% Source Ownership, Zero Passwords',
      val2_desc: 'You receive a self-contained ZIP + 3-step zero-code GitHub Pages / Netlify Drop guide. I never ask for account passwords.',
      val3_title: 'Factual & Recruiter-Scannable',
      val3_desc: 'Strictly client-supplied facts and metrics (or [INSERT METRIC] placeholders). Clean single-column ATS layout — zero gimmicks.',
      ba_kicker: 'Sample Transformation · Side-by-Side Diff',
      ba_title: 'See How Vague Bullets Become ATS-Aligned Impact',
      ba_sub: 'Switch between two anonymized sample profiles below to see exact keyword alignment, single-column ATS hierarchy, and quantified phrasing — then open the print-ready 1-page PDF demos.',
      track_tech: 'Track A: Software / Data Engineer',
      track_ops: 'Track B: Product / Operations Lead',
      sample_pill: 'Sample Transformation · Anonymized Demo Data',
      label_before: 'BEFORE · UNSTRUCTURED & VAGUE',
      label_after: 'AFTER · ATS-FRIENDLY & QUANTIFIED',
      kw_label: 'Target ATS Keywords Surfaced:',
      btn_open_resume: 'Open Full 1-Page Print/PDF Demo →',
      pf_kicker: 'Live Responsive Portfolio Templates',
      pf_title: '2 Ready-to-Customize Web Portfolios (Zero Bloat)',
      pf_sub: 'Included in Tier 2: I tailor one of these ultra-clean, zero-dependency responsive templates to your exact background, projects, and downloadable ATS resume — delivered as a self-contained static ZIP you can deploy free in 2 minutes.',
      pf1_tag: 'Sample Template · Tech / Data / AI Track',
      pf1_title: 'Software, Data & AI Engineer Portfolio',
      pf1_desc: 'Dark obsidian & sky-cyan developer layout with interactive project filter pills, measured architecture highlights, experience timeline, and printable ATS resume link.',
      pf1_li1: 'Mobile-responsive single HTML file — zero external CDNs or slow frameworks',
      pf1_li2: 'Interactive project domain filter (Data / Backend / AI) built in vanilla JS',
      pf1_li3: 'Paired directly with your matching 1-page @media print ATS resume',
      btn_view_pf_tech: 'Preview Tech Portfolio',
      btn_view_cv_tech: 'Preview Tech ATS Resume',
      pf2_tag: 'Sample Template · Product / Ops / Marketing Track',
      pf2_title: 'Product, Ops & Consultant Portfolio',
      pf2_desc: 'Warm editorial layout built for hiring managers: headline KPI strip, Problem → Action → Measured Result case cards, core playbooks, and instant contact CTA.',
      pf2_li1: 'Scannable executive typography optimized for mobile & desktop recruiters',
      pf2_li2: 'Structured Problem → Action → Result cards showcasing business impact',
      pf2_li3: 'Includes 3-step zero-code GitHub Pages / Netlify Drop deployment guide',
      btn_view_pf_ops: 'Preview Ops Portfolio',
      btn_view_cv_ops: 'Preview Ops ATS Resume',
      pr_kicker: 'Simple Fixed Pricing · EN & IT',
      pr_title: '24-Hour Turnaround — Transparent Tiers',
      pr_sub: 'Start with a free 3-bullet resume teardown so you see my writing quality firsthand before spending anything.',
      t1_title: 'Tier 1 · ATS Resume + Cover Letter',
      t1_note: 'Direct PayPal Invoice ($29) or SEPA Instant (€29, 0% fee) · $35 via optional US Payhip self-serve',
      t1_lead: 'Fast 24h rewrite for immediate applications:',
      t1_f1: 'Clean single-column ATS-friendly resume tailored to your target role (EN or IT)',
      t1_f2: 'Print-perfect 1-page PDF export + fully editable Microsoft Word (.docx) & HTML source',
      t1_f3: 'Matching concise cover letter aligned to your target job post + 1 revision round',
      t1_cta: 'Send Resume for Free 3-Bullet Edit',
      t2_title: 'Tier 2 · Complete Resume + Web Portfolio',
      t2_rec: 'Recommended',
      t2_note: 'Direct PayPal Invoice ($59) or SEPA Instant (€59, 0% fee)',
      t2_lead: 'Everything in Tier 1, plus:',
      t2_f2: 'Custom mobile-responsive live web portfolio delivered as a self-contained static ZIP you own 100%',
      t2_f3: '3-step zero-code GitHub Pages / Netlify Drop deploy guide (2-min setup, zero passwords needed) + optional 14-day expiring preview link',
      t2_f4: 'LinkedIn Headline, About section & Experience bullet refresh aligned with your new resume',
      t2_cta: 'Book Full Resume + Portfolio Kit',
      pol1_title: 'Payment Terms & Billing',
      pol1_body: 'PayPal Invoice (Goods & Services) or SEPA Instant (EUR) — 50% upfront on custom sprints, 100% upfront on $29–$59 express tiers after free mini-preview.',
      pol2_title: 'Truthfulness, Privacy & Scope Policy',
      pol2_body: 'ATS-friendly clean single-column layout & keyword alignment (no hype promises of interview guarantees). Metrics are strictly client-supplied — unconfirmed figures remain marked [INSERT METRIC] with zero fabricated experience. I never request GitHub or LinkedIn passwords, and I do not accept academic or university admission essays.',
      cta_kicker: 'Zero-Risk Preview First',
      cta_title: 'Claim Your Free 3-Bullet Resume Teardown',
      cta_sub: 'Send your current resume (redact contact info if preferred) plus 1 target job link. I will send back 3 tightened, ATS-aligned bullet rewrites for free so you can judge the quality before booking.',
      st1_t: 'Send Resume + Target Role',
      st1_d: 'Email or DM your CV (EN or IT) and the role title you are targeting for January 2027.',
      st2_t: 'Get 3 Free Rewritten Bullets',
      st2_d: 'Review concrete before/after edits and confirm Tier 1 ($29/€29) or Tier 2 ($59/€59).',
      st3_t: '24h Full Delivery',
      st3_d: 'Receive your print-ready ATS PDF, editable source, portfolio ZIP + 3-step deploy guide.',
      btn_email_prefix: 'Email:',
      btn_copy: 'Copy Email',
      copied_prefix: 'Copied to clipboard: ',
      foot_solo: 'Solo built & maintained by',
      foot_sample: 'All resumes and portfolios linked above are anonymized sample transformations.',
    },
    it: {
      nav_compare: 'Prima → Dopo',
      nav_portfolios: 'Portfolio Live',
      nav_pricing: 'Prezzi',
      nav_cta: 'Anteprima Gratuita (3 Bullet)',
      hero_eyebrow: 'Sprint Ricerca Lavoro Gennaio 2027 · Sviluppatore Indipendente · EN & IT · 24h',
      hero_title: 'CV ATS-Friendly + Portfolio Web Live in 24 Ore',
      hero_sub: 'A gennaio si riaprono i budget di assunzione. Lavoro in autonomia per trasformare CV confusi in PDF ATS a colonna singola e affiancarli a un portfolio web responsive di tua proprietà al 100% — in italiano o inglese, consegnato in 24 ore.',
      hero_cta_primary: 'Richiedi Anteprima Gratuita (3 Bullet)',
      hero_cta_secondary: 'Guarda gli Esempi Prima → Dopo →',
      val1_title: 'Prima l’Anteprima Gratuita su 3 Punti',
      val1_desc: 'Inviami il tuo CV attuale e 1 annuncio obiettivo: riscrivo gratuitamente 3 bullet prima che tu decida.',
      val2_title: 'Codice Tuo al 100%, Zero Password',
      val2_desc: 'Ricevi uno ZIP autonomo + guida in 3 passi senza codice per GitHub Pages / Netlify Drop. Non chiedo mai credenziali o password.',
      val3_title: 'Fattuale e Leggibile dai Recruiter',
      val3_desc: 'Solo fatti e metriche fornite da te (oppure segnaposto [INSERT METRIC]). Layout ATS pulito a colonna singola, zero fuffa.',
      ba_kicker: 'Trasformazione di Esempio · Confronto Diretto',
      ba_title: 'Come Bullet Generici Diventano Impatto Misurabile',
      ba_sub: 'Alterna i due profili dimostrativi anonimizzati per osservare allineamento keyword, gerarchia ATS a colonna singola e chiarezza numerica, poi apri le demo PDF da 1 pagina.',
      track_tech: 'Profilo A: Software / Data Engineer',
      track_ops: 'Profilo B: Product / Operations Lead',
      sample_pill: 'Trasformazione di Esempio · Dati Dimostrativi Anonimizzati',
      label_before: 'PRIMA · GENERICO E DISORDINATO',
      label_after: 'DOPO · PULITO, ATS-FRIENDLY E QUANTIFICATO',
      kw_label: 'Keyword ATS emerse nel testo:',
      btn_open_resume: 'Apri Demo CV Stampabile (1 Pagina PDF) →',
      pf_kicker: 'Template Portfolio Web Responsive',
      pf_title: '2 Portfolio Pronti da Personalizzare (Zero Dipendenze)',
      pf_sub: 'Incluso nel Pacchetto 2: personalizzo uno di questi template responsive ultra-leggeri sul tuo percorso, i tuoi progetti e il tuo CV ATS — consegnato in uno ZIP statico pubblicabile gratis in 2 minuti.',
      pf1_tag: 'Template Dimostrativo · Profilo Tech / Data / AI',
      pf1_title: 'Portfolio Software, Data & AI Engineer',
      pf1_desc: 'Layout scuro ad alto contrasto con filtri interattivi sui progetti, risultati architetturali, cronologia esperienze e link al CV ATS stampabile.',
      pf1_li1: 'Singolo file HTML mobile-responsive — zero CDN esterni o framework pesanti',
      pf1_li2: 'Filtro progetti interattivo (Data / Backend / AI) in JavaScript puro',
      pf1_li3: 'Abbinato al tuo CV ATS da 1 pagina pronto per stampa/esportazione PDF',
      btn_view_pf_tech: 'Anteprima Portfolio Tech',
      btn_view_cv_tech: 'Anteprima CV ATS Tech',
      pf2_tag: 'Template Dimostrativo · Profilo Product / Ops / Marketing',
      pf2_title: 'Portfolio Product, Operations & Consulenza',
      pf2_desc: 'Impaginazione editoriale chiara per hiring manager: fascia KPI principali, schede Problema → Azione → Risultato, playbook operativi e CTA contatti.',
      pf2_li1: 'Tipografia pulita ottimizzata per la lettura veloce da mobile e desktop',
      pf2_li2: 'Schede strutturate Problema → Azione → Risultato orientate al valore',
      pf2_li3: 'Include guida in 3 passi senza codice per GitHub Pages / Netlify Drop',
      btn_view_pf_ops: 'Anteprima Portfolio Ops',
      btn_view_cv_ops: 'Anteprima CV ATS Ops',
      pr_kicker: 'Prezzi Chiari e Fissi · EN & IT',
      pr_title: 'Consegna in 24 Ore — Pacchetti Trasparenti',
      pr_sub: 'Parti sempre dalla revisione gratuita di 3 bullet del tuo CV per valutare concretamente la qualità del lavoro prima di spendere.',
      t1_title: 'Pacchetto 1 · CV ATS + Cover Letter',
      t1_note: 'Bonifico SEPA Istantaneo (€29, 0% commissioni) o Fattura PayPal ($29) · $35 tramite eventuale Payhip US',
      t1_lead: 'Riscrittura rapida in 24h per candidarti subito:',
      t1_f1: 'CV ATS a colonna singola pulito e mirato al tuo ruolo target (IT o EN)',
      t1_f2: 'PDF 1 pagina + Microsoft Word (.docx) modificabile e sorgente HTML pulito',
      t1_f3: 'Lettera di presentazione concisa allineata all’annuncio obiettivo + 1 giro di revisioni',
      t1_cta: 'Invia CV per 3 Bullet Gratuiti',
      t2_title: 'Pacchetto 2 · Kit CV + Portfolio Web Live',
      t2_rec: 'Consigliato',
      t2_note: 'Bonifico SEPA Istantaneo (€59, 0% commissioni) o Fattura PayPal ($59)',
      t2_lead: 'Tutto ciò che è nel Pacchetto 1, in più:',
      t2_f2: 'Portfolio web responsive su misura consegnato come ZIP statico di tua proprietà al 100%',
      t2_f3: 'Guida in 3 passi senza codice per GitHub Pages / Netlify Drop (2 minuti, zero password richieste) + link di anteprima temporaneo opzionale (scadenza 14 giorni)',
      t2_f4: 'Revisione Headline, sezione Informazioni ed Esperienze LinkedIn coerenti col CV',
      t2_cta: 'Prenota Kit CV + Portfolio',
      pol1_title: 'Termini di Pagamento',
      pol1_body: 'Fattura PayPal (Beni e Servizi) o SEPA Istantaneo (EUR) — 50% anticipo sugli sprint custom, 100% anticipo sui pacchetti express $29–$59 solo dopo la mini-anteprima gratuita.',
      pol2_title: 'Trasparenza, Privacy e Limiti del Servizio',
      pol2_body: 'Layout ATS pulito a colonna singola e allineamento keyword (nessuna promessa irreale di colloqui garantiti). Inserisco solo esperienze e metriche reali fornite da te — i dati non confermati restano segnati come [INSERT METRIC]. Non chiedo mai password GitHub o LinkedIn e non accetto tesine o saggi di ammissione universitaria.',
      cta_kicker: 'Primo Passo Senza Rischi',
      cta_title: 'Richiedi la Revisione Gratuita di 3 Bullet del Tuo CV',
      cta_sub: 'Inviami il tuo CV attuale (puoi oscurare i dati personali se preferisci) e 1 annuncio target. Ti rispondo con 3 bullet riscritti e allineati ATS gratis, senza impegno.',
      st1_t: 'Invia CV + Ruolo Target',
      st1_d: 'Mandami via email o DM il CV (IT o EN) e la posizione a cui punti a gennaio 2027.',
      st2_t: 'Ricevi 3 Bullet Riscritti Gratis',
      st2_d: 'Valuta il miglioramento concreto prima/dopo e scegli Pacchetto 1 (€29/$29) o Pacchetto 2 (€59/$59).',
      st3_t: 'Consegna Completa in 24h',
      st3_d: 'Ricevi PDF ATS pronto alla stampa, sorgente modificabile e ZIP portfolio con guida in 3 passi.',
      btn_email_prefix: 'Email:',
      btn_copy: 'Copia Email',
      copied_prefix: 'Copiato negli appunti: ',
      foot_solo: 'Realizzato e gestito in autonomia da',
      foot_sample: 'Tutti i CV e i portfolio collegati sono trasformazioni dimostrative anonimizzate.',
    },
  };

  const COMPARISONS = {
    tech: {
      resumeHref: 'demos/resume-tech-after.html',
      en: {
        beforeTitle: 'Original Unstructured Draft (Two-Column Canva Style)',
        beforeBullets: [
          'Responsible for writing Python scripts and managing databases for the shipping system.',
          'Helped finance check invoices when there were spreadsheet errors.',
          'Worked with GitHub and Docker to deploy code updates.',
        ],
        afterTitle: 'Rewritten Single-Column ATS Format (Client-Supplied Metrics)',
        afterBullets: [
          'Re-architected multi-carrier billing ETL pipeline in Python and PostgreSQL, cutting nightly batch runtime from 42 minutes to 6 minutes (-86%) across 180k daily rows.',
          'Implemented deterministic invoice reconciliation checks (subtotal + tax validation), flagging discrepancies before close and reducing manual spreadsheet reviews by 9 hours/week.',
          'Standardized GitHub Actions CI checks with automated pytest regression fixtures, lowering parser regressions to zero across 3 quarterly releases.',
        ],
        keywords: ['Python 3', 'PostgreSQL', 'ETL Pipelines', 'REST & Webhooks', 'Docker', 'GitHub Actions CI/CD', 'Pytest'],
      },
      it: {
        beforeTitle: 'Bozza Originale Non Strutturata (Layout Grafico a 2 Colonne)',
        beforeBullets: [
          'Mi occupavo di scrivere script Python e gestire database per le spedizioni.',
          'Aiutavo l’amministrazione a controllare fatture quando c’erano errori nei fogli Excel.',
          'Utilizzavo GitHub e Docker per rilasciare gli aggiornamenti.',
        ],
        afterTitle: 'Versione Riscritta ATS a Colonna Singola (Metriche Fornite dal Candidato)',
        afterBullets: [
          'Riprogettata la pipeline ETL multi-corriere in Python e PostgreSQL, riducendo il batch notturno da 42 a 6 minuti (-86%) su 180.000 righe giornaliere.',
          'Implementati controlli automatici di riconciliazione fatture (subtotale + IVA), segnalando scostamenti prima della chiusura e risparmiando 9 ore/settimana di controlli manuali.',
          'Standardizzate le pipeline CI su GitHub Actions con test automatici pytest, azzerando le regressioni di parsing su 3 rilasci trimestrali.',
        ],
        keywords: ['Python 3', 'PostgreSQL', 'Pipeline ETL', 'REST & Webhook', 'Docker', 'GitHub Actions CI/CD', 'Pytest'],
      },
    },
    ops: {
      resumeHref: 'demos/resume-ops-after.html',
      en: {
        beforeTitle: 'Original Unstructured Draft (Duties Without Context)',
        beforeBullets: [
          'Managed customer onboarding and answered setup questions from new clients.',
          'Cleaned up CRM contacts in HubSpot and helped sales reply faster.',
          'Created weekly reports for management using spreadsheets.',
        ],
        afterTitle: 'Rewritten Single-Column ATS Format (Client-Supplied Metrics)',
        afterBullets: [
          'Redesigned self-serve and mid-market onboarding checklists across 4 tiers, lifting 30-day workspace activation from 51% to 67% (+16 pp) within two quarters.',
          'Deduplicated 48,000 HubSpot CRM records and standardized lead-routing rules, cutting average sales first-response time from 9 hours to 45 minutes.',
          'Built a unified weekly RevOps KPI scorecard linking pipeline stages, support SLAs, and renewal risk flags, saving 6 hours/week of executive prep.',
        ],
        keywords: ['Product Operations', 'B2B Onboarding', 'HubSpot CRM', 'RevOps Scorecards', 'SLA Governance', 'Lifecycle Growth', 'SQL / Looker'],
      },
      it: {
        beforeTitle: 'Bozza Originale Non Strutturata (Mansioni Senza Contesto)',
        beforeBullets: [
          'Gestivo l’onboarding dei clienti e rispondevo alle domande iniziali di configurazione.',
          'Pulivo i contatti CRM su HubSpot e aiutavo il commerciale a rispondere prima.',
          'Preparavo report settimanali su fogli di calcolo per la direzione.',
        ],
        afterTitle: 'Versione Riscritta ATS a Colonna Singola (Metriche Fornite dal Candidato)',
        afterBullets: [
          'Ridisegnate le checklist di onboarding su 4 fasce clienti, aumentando l’attivazione a 30 giorni dal 51% al 67% (+16 pp) in due trimestri.',
          'Deduplicati 48.000 contatti CRM su HubSpot e standardizzate le regole di instradamento lead, riducendo il tempo medio di prima risposta da 9 ore a 45 minuti.',
          'Creato un cruscotto settimanale RevOps unificato (pipeline, SLA supporto, rischi rinnovo), risparmiando 6 ore/settimana di preparazione report.',
        ],
        keywords: ['Product Operations', 'Onboarding B2B', 'HubSpot CRM', 'RevOps KPI', 'Gestione SLA', 'Lifecycle Growth', 'SQL / Looker'],
      },
    },
  };

  let currentLang = 'en';
  let currentTrack = 'tech';

  function renderComparison() {
    const spec = COMPARISONS[currentTrack];
    const data = spec[currentLang];

    document.getElementById('beforeTitle').textContent = data.beforeTitle;
    document.getElementById('afterTitle').textContent = data.afterTitle;

    const beforeUl = document.getElementById('beforeList');
    const afterUl = document.getElementById('afterList');
    beforeUl.innerHTML = '';
    afterUl.innerHTML = '';

    data.beforeBullets.forEach(function (txt) {
      const li = document.createElement('li');
      li.textContent = txt;
      beforeUl.appendChild(li);
    });
    data.afterBullets.forEach(function (txt) {
      const li = document.createElement('li');
      li.textContent = txt;
      afterUl.appendChild(li);
    });

    const kwWrap = document.getElementById('kwList');
    kwWrap.innerHTML = '';
    data.keywords.forEach(function (kw) {
      const span = document.createElement('span');
      span.className = 'kw-chip';
      span.textContent = kw;
      kwWrap.appendChild(span);
    });

    const openBtn = document.getElementById('btnOpenResumeDemo');
    openBtn.setAttribute('href', spec.resumeHref);
  }

  function applyLanguage(lang) {
    currentLang = I18N[lang] ? lang : 'en';
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (I18N[currentLang][key] !== undefined) {
        el.textContent = I18N[currentLang][key];
      }
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      const active = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    renderComparison();
  }

  function init() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });

    document.querySelectorAll('.track-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentTrack = btn.getAttribute('data-track');
        document.querySelectorAll('.track-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderComparison();
      });
    });

    const COPY_SVG_INNER = '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
    const CHECK_SVG_INNER = '<polyline points="20 6 9 17 4 12"></polyline>';

    const copyBtn = document.getElementById('btnCopyEmail');
    const copyMsg = document.getElementById('copyMsg');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const val = copyBtn.getAttribute('data-copy-value') || '';
        const svg = copyBtn.querySelector ? copyBtn.querySelector('.copy-ico') : null;
        if (svg) {
          svg.innerHTML = CHECK_SVG_INNER;
          setTimeout(function () { svg.innerHTML = COPY_SVG_INNER; }, 1600);
        }
        if (navigator.clipboard && val) {
          navigator.clipboard.writeText(val).then(function () {
            copyMsg.textContent = I18N[currentLang].copied_prefix + val;
          }).catch(function () {
            copyMsg.textContent = val;
          });
        } else {
          copyMsg.textContent = val;
        }
      });
    }

    applyLanguage('en');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
