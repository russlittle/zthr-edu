import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initCurriculumCmtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS program_review_5yr (
      review_id TEXT PRIMARY KEY,
      program_code TEXT NOT NULL,
      five_yr_completers INTEGER NOT NULL,
      net_margin_cents INTEGER NOT NULL,
      job_placement_pct REAL NOT NULL,
      viability_tier TEXT NOT NULL,
      reviewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS articulation_pathway (
      pathway_id TEXT PRIMARY KEY,
      cert_code TEXT NOT NULL,
      associate_code TEXT NOT NULL,
      university_partner TEXT NOT NULL,
      bachelor_code TEXT NOT NULL,
      credits_transferred INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS course_curriculum_tags (
      course_code TEXT PRIMARY KEY,
      ztc_oer INTEGER NOT NULL DEFAULT 0,
      state_transfer_tag TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export function analyzeCurriculumChangeImpact(core: ZthrEduCore, courseCode: string) {
  initCurriculumCmtTables(core);
  const activeSections = core.gov
    .prepare(`SELECT crn, term, title, enrolled_count FROM sis_section WHERE course_code = ?`)
    .all(courseCode) as Array<{ crn: string; term: string; title: string; enrolled_count: number }>;
  const dependentSections = core.gov
    .prepare(`SELECT crn, course_code, title FROM sis_section WHERE prereq_code = ?`)
    .all(courseCode) as Array<{ crn: string; course_code: string; title: string }>;
  const totalEnrolled = activeSections.reduce((acc, s) => acc + s.enrolled_count, 0);

  return {
    course_code: courseCode,
    active_section_count: activeSections.length,
    affected_enrolled_students: totalEnrolled,
    dependent_prereq_courses: dependentSections.map((d) => d.course_code),
    cpos_aid_impact_warning: activeSections.length > 0 || dependentSections.length > 0,
  };
}

/**
 * 34 CFR 600.2 Federal Credit Hour Validator:
 * 1 semester credit requires >= 15 lecture hrs OR >= 30 lab hrs OR >= 45 clinical/practicum hrs over the term.
 */
export function validateFederalCreditHourRatio(args: {
  credits: number;
  lecture_hours_per_week: number;
  lab_hours_per_week: number;
  clinical_hours_per_week: number;
  weeks?: number;
}) {
  const weeks = args.weeks ?? 15;
  const creditEquiv =
    (args.lecture_hours_per_week * weeks) / 15 +
    (args.lab_hours_per_week * weeks) / 30 +
    (args.clinical_hours_per_week * weeks) / 45;
  const compliant = creditEquiv >= args.credits - 0.01;
  return {
    compliant,
    required_credits: args.credits,
    computed_federal_credit_equiv: Number(creditEquiv.toFixed(2)),
    reason: compliant
      ? 'Meets 34 CFR 600.2 federal credit-hour contact minimums.'
      : `Fails 34 CFR 600.2: ${creditEquiv.toFixed(2)} contact-hour equiv < ${args.credits} credits.`,
  };
}

export function runProgramReviewViability(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { program_code: string; five_yr_completers: number; instructional_cost_cents: number; tuition_rev_cents: number; regional_job_placement_pct: number }
) {
  initCurriculumCmtTables(core);
  const netMargin = args.tuition_rev_cents - args.instructional_cost_cents;
  const tier =
    args.five_yr_completers >= 40 && args.regional_job_placement_pct >= 75 && netMargin >= 0
      ? 'STRONG_GROWTH'
      : args.five_yr_completers >= 20 || args.regional_job_placement_pct >= 65
        ? 'MONITOR_AND_INVEST'
        : 'TEACH_OUT_REVIEW';

  const reviewId = `pr5:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO program_review_5yr (review_id, program_code, five_yr_completers, net_margin_cents, job_placement_pct, viability_tier, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(reviewId, args.program_code, args.five_yr_completers, netMargin, args.regional_job_placement_pct, tier, new Date().toISOString());
  core.recordLedger(ctx, 'curriculum.program_review_5yr', 'CANON', { review_id: reviewId, program_code: args.program_code, tier });
  return { review_id: reviewId, net_margin_cents: netMargin, viability_tier: tier };
}

export function mapArticulationAndStackablePath(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { cert_code: string; associate_code: string; university_partner: string; bachelor_code: string; credits_transferred: number }
) {
  initCurriculumCmtTables(core);
  const pathwayId = `art:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO articulation_pathway (pathway_id, cert_code, associate_code, university_partner, bachelor_code, credits_transferred, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(pathwayId, args.cert_code, args.associate_code, args.university_partner, args.bachelor_code, args.credits_transferred, new Date().toISOString());
  core.recordLedger(ctx, 'curriculum.articulation_mapped', 'CANON', { pathway_id: pathwayId, ...args });
  return { pathway_id: pathwayId, ...args };
}

export function tagCourseOerAndTransferModule(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_code: string; ztc_oer: boolean; state_transfer_tag: string }
) {
  initCurriculumCmtTables(core);
  core.gov
    .prepare(`INSERT OR REPLACE INTO course_curriculum_tags (course_code, ztc_oer, state_transfer_tag, updated_at) VALUES (?, ?, ?, ?)`)
    .run(args.course_code, args.ztc_oer ? 1 : 0, args.state_transfer_tag, new Date().toISOString());
  core.recordLedger(ctx, 'curriculum.oer_transfer_tagged', 'CANON', args);
  return { course_code: args.course_code, ztc_oer: args.ztc_oer, state_transfer_tag: args.state_transfer_tag };
}
