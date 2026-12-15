# Next 250 Features Plan: Competency-First Community College LMS (`#251`–`#500`)

**Benchmark Platforms (6):** Instructure Canvas, D2L Brightspace, Blackboard Ultra, Moodle, ExamSoft, and Watermark / eLumen.  
**Factory Mandate:** Every cluster below is locked in `zthr-factory` (`root:intent:zthr-edu:faculty-teaching-freedom`, `root:intent:zthr-edu:canon-curriculum-governance`, `root:intent:zthr-edu:learner-journey`) with `default = success` before implementation.

---

## 10 LMS Domains × 25 Features = 250 Features

### Domain 1: Canon-Locked Course Authoring & 3-Variant Starter Shells (`251–275`)
- **251–260**: Auto-provisioned shells per CRN; 3 pre-built mobile-first variants (`16-Week Standard`, `8-Week Accelerated`, `Evening/Clinical Hybrid`); Canon-locked outcomes & criteria; Bench pedagogical freedom; OER/ZTC textbook embedding; syllabus late-policy machine-readable rules; accessibility contrast/alt-text linter; link validator; course copy/roll-forward; sandbox-to-live publish gate.
- **261–275**: Reusable module templates; learning-object repository; versioned content diffs; copyright/fair-use tracker; AI-assisted syllabus-to-module scaffolding (human-approved); multi-language captioning & transcript sync; printable offline packet generator; lab safety waiver acknowledgment; clinical orientation checklist module; ZTC/cost-savings badge.

### Domain 2: Modules, Adaptive Release & Guided Pacing (`276–300`)
- **276–290**: Sequential module prerequisites; mastery-path branching (remedial micro-lesson if `<75%`); date/time/section-specific release rules; student progress bar; "What's Due Next" mobile timeline; time-on-task pacing estimator; completion-checkmarks; corequisite math/English embedded support modules; clinical-hour milestone gates; automatic extension rules for documented accommodations.
- **291–300**: Personalized study-plan nudges; missed-deadline recovery paths (aligned to syllabus); prerequisite review refresher cards; competency-based self-paced unlock; competency badge milestones; late-start cohort auto-recalibration; dual-enrollment HS calendar sync; snow-day/campus-closure auto-shift; module engagement heatmaps; zero-click mobile resume.

### Domain 3: Assignments, Labs & Clinical Checkoffs (`301–325`)
- **301–315**: Rich text, PDF, video/audio, code, and ePortfolio submissions; bedside/sim-lab observed checkoff forms; preceptor external sign-off links (zero login friction); group assignments with individual contribution grading; multi-draft scaffolding (outline -> draft -> final); peer-review assignment pairing; turn-in confirmation receipts with SHA-256 hash; resubmission windows; late-penalty rules; excused/exempt markers.
- **316–325**: Dosage-calculation interactive worksheets; SBAR clinical communication templates; authentic workplace OJT artifact uploads; mobile camera scan-to-PDF upload; offline queued submission sync; annotation/markup tools (highlight, voice/video feedback); assignment weighting groups; drop-lowest-N rules; extra-credit caps; Constructive Alignment Bloom-level lock.

### Domain 4: High-Stakes Testing, Item Banks & Psychometrics (`326–350`)
- **326–340**: Question banks tagged to Canon Outcomes & Bloom levels; randomized question/answer pools; algorithmic numeric dosage questions (unit-aware); NCLEX-NGN item types (bowtie, matrix, highlight, drop-down); timed exam engine; ADA `1.5×`/`2.0×`/distraction-reduced room timer sync; auto-save every 10s; resume-after-disconnect resilience; question-by-question or full-page modes; immediate vs. delayed answer-key release.
- **341–350**: Item difficulty ($p$-value) & discrimination (point-biserial); KR-20 / Cronbach's alpha exam reliability; distractor analysis; post-exam item nullification/regrade; browser lockdown / proctoring-light audit log; paper bubble-sheet/OMR import; clinical practical station timers (OSCE); remediation prescription per missed outcome; exam blueprint coverage validator; secure archive.

### Domain 5: SpeedGrader & Non-Compensatory Rubrics (`351–375`)
- **351–365**: Single-screen SpeedGrader queue; keyboard-navigable rubric scoring; **Non-Compensatory Critical Criterion Gate** (failing C1 safety blocks pass regardless of total points); reusable comment bank; inline audio/video feedback; anonymous/blind grading toggle; moderated multi-grader reconciliation; rubric-to-outcome auto-harvesting; gradebook weighted/points/mastery views; missing/late status pills.
- **366–375**: Automatic zero-with-recovery-nudge for unsubmitted work; curve/scaling audit trail; midterm grade snapshot push to SIS; final grade push (`A–F, W, I`) + automatic **Last Date of Attendance (LDA)** to SIS; gradebook CSV import/export with formula-injection protection; "What-If" student grade calculator; mastery-tracker heatgrid; competency transcript preview; grade-change petition link; immutable grading audit log.

### Domain 6: Multi-Rater Blind Calibration & Credential Defense (`376–400`)
- **376–390**: Multi-family blind rater assignment (`human_faculty`, `ai_deepseek`, `ai_gemini`, `ai_openai`); Krippendorff's alpha ($\alpha$) live calculation; rater drift detection; calibration anchor sets for new adjuncts; adjunct-to-FT norming workshops; tie-breaker escalation to Lead Faculty; SHA-256 artifact + rubric + rater dossier (`buildCredentialDefenseDossier`); employer/accreditor verification link; CPL portfolio blind assessment; capstone defense packets.
- **391–400**: Cross-section grade-distribution parity check (flagging grade inflation or outlier adjunct sections); automated inter-rater agreement reports for ACEN/HLC/SACSCOC; blind appeals re-scoring; longitudinal cohort rubric growth; competency badge issuance on mastery; external clinical preceptor calibration; micro-credential evidence bundling; immutable verdict ledger; rater bias/consistency audit; zero-effort annual assessment report.

### Domain 7: Anti-Ghostwriting Study Coach & UDL Accessibility (`401–425`)
- **401–415**: Syllabus-aware Study Coach (answers policy/deadline questions accurately); **Anti-Ghostwriting Structural Guard** (refuses to write graded prose; offers outline/rubric coaching); pre-submission rubric proofreader; Socratic concept tutor; dosage-math step-by-step error diagnosis; WCAG 2.2 AA compliance checker on all course pages; screen-reader semantic structure; dyslexia-friendly font/contrast toggles; keyboard-only navigation; auto-generated alt-text prompts.
- **416–425**: Immersive reader / text-to-speech; multi-language glossary & ESL vocabulary scaffolds; audio-note speed control; low-vision magnification safety; color-blind safe status badges (never color alone); accommodation letter sync from Disability Services (zero disclosure of diagnosis); extended-deadline auto-application; quiet-testing booking bridge; trauma-informed content warnings; student workload balance meter across enrolled courses.

### Domain 8: Discussions, Collaboration, Attendance & Native Tools (`426–450`)
- **426–440**: Threaded discussions with rubric grading; "post-first" before viewing peers; small-group breakout spaces; peer-review critique workflows; real-time announcements with SMS/email/push opt-in; course calendar unified across all enrolled sections + SIS deadlines; native office-hours booking synced to Advising/Faculty calendar; attendance roll-call & QR check-in feeding SIS LDA automatically; lab partner pairing; clinical debrief journals.
- **441–450**: Native video/screen feedback recorder (eliminating external tool fees); collaborative clinical care-plan workspace; polling/exit-ticket pulse checks; Q&A forum with instructor-endorsed answers; mentor/SI-leader cohort channels; automated welcome message week -1; mid-semester course-climate pulse; open educational resource (OER) annotation; native LTI-free tool security (eliminating third-party FERPA leaks); unified search across all enrolled courses.

### Domain 9: Mobile-First & Low-Bandwidth / Offline Delivery (`451–475`)
- **451–465**: Responsive thumb-friendly mobile shell (`<=360px` to desktop); PWA offline caching for syllabus, readings, and rubrics; background sync for queued drafts/quizzes on reconnect; <100KB initial page payload; dark-mode / low-glare clinical night-shift theme; push notifications for grade posts, holds, and due dates; 1-tap voice-to-text reflection notes; mobile QR attendance & lab checkoff; compressed video/audio transcripts for cellular data limits; instant biometric/passkey session resume.
- **466–475**: SMS fallback nudges for zero-smartphone/low-data learners; printable low-ink study guides; battery-efficient static rendering; offline flashcard/NCLEX drill mode; mobile preceptor 1-tap clinical sign-off; transit/commute audio lesson mode; emergency campus alert banner; zero-install browser delivery; cross-device draft continuity; accessible touch targets (`>=44px`).

### Domain 10: Outcomes Harvesting, Early-Alert Telemetry & Accreditation (`476–500`)
- **476–490**: Real-time LMS-to-Advising early-alert triggers (0 logins in 7 days, 2 missed assignments, quiz `<65%`); **Non-Punitive Outreach Guard** (triggers support, never auto-drops); zero-effort Institutional/Program/Course Outcome rollup; D/F/W equity-gap heatmap by modality & instructor type; 3-variant A/B efficacy comparison (Standard vs. Accelerated vs. Hybrid); adjunct support alerts; HLC/ACEN/Perkins evidence auto-assembly; automated doc/training hook sync; PII-free Observatory telemetry; Policy Twin LMS impact simulation.
- **491–500**: Employer Advisory skill-gap feed from capstone rubrics; graduate licensure pass-rate (NCLEX/certification) correlation; course-level OER cost-savings ledger; predictive mastery readiness index; longitudinal portfolio export (W3C CLR Passport); automated teach-out course-shell archiving; FERPA retention/purge enforcement; immutable LMS audit trail; single-pane Dean instructional quality dashboard; Factory-locked Spec compliance verification.

---

## Factory Execution Sequence (Next Build Waves)
1. **Wave LMS-1 (`#251`–`#300`, `#351`–`#375`)**: Lock Specs in `zthr-factory` -> Build Module Prerequisites/Adaptive Release, NCLEX/Dosage Item Bank + Auto-Save Quiz Engine, SpeedGrader + Non-Compensatory Rubric Scoring, and Attendance-to-LDA Sync.
2. **Wave LMS-2 (`#376`–`#450`)**: Blind Multi-Rater Calibration Workflows, Pre-Submission Rubric Proofreader, Group/Peer Review, and Native Office Hours + QR Attendance.
3. **Wave LMS-3 (`#451`–`#500`)**: PWA Offline Sync, LMS-to-Advising Real-Time Early-Alert Triggers, D/F/W Equity Heatmaps, and Zero-Effort Accreditation Evidence Assembler.
