import type { CallerContext, ZthrEduCore } from './core.ts';

export type BloomCognitive = 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';
export type BloomKnowledge = 'Factual' | 'Conceptual' | 'Procedural' | 'Metacognitive';

const BLOOM_RANK: Record<BloomCognitive, number> = {
  Remember: 1,
  Understand: 2,
  Apply: 3,
  Analyze: 4,
  Evaluate: 5,
  Create: 6,
};

export interface OutcomeCriterion {
  readonly id: string;
  readonly description: string;
  readonly milestone_passing: number; // 1..4 AAC&U VALUE style
}

export interface CourseOutcome {
  readonly outcome_id: string;
  readonly course_id: string;
  readonly statement: string;
  readonly bloom_cognitive: BloomCognitive;
  readonly bloom_knowledge: BloomKnowledge;
  readonly accreditor_refs: readonly string[]; // State Board / NCLEX-RN / ACEN / GenEd
  readonly criteria: readonly OutcomeCriterion[];
}

export interface CanonCourse {
  readonly course_id: string;
  readonly title: string;
  readonly credits: number;
  readonly program_id: string;
  readonly prerequisites: readonly string[];
  readonly corequisites: readonly string[];
  readonly required_room_type: 'GENERAL_LECTURE' | 'SIM_LAB' | 'BSL2_WET_LAB' | 'TESTING_CENTER';
  readonly clinical_hours: number;
  readonly outcomes: readonly CourseOutcome[];
}

export interface AssessmentBlueprint {
  readonly assessment_id: string;
  readonly outcome_id: string;
  readonly title: string;
  readonly cognitive_level: BloomCognitive;
  readonly mode: 'objective_clinical_calc' | 'sim_lab_checkoff' | 'case_analysis_rubric' | 'recall_quiz';
  readonly high_stakes: boolean;
}

/**
 * Deterministic Constructive Alignment & Anti-Shortcut Gate (Biggs 1996 + Anderson & Krathwohl 2001):
 * Blocks any assessment whose cognitive complexity is lower than the locked Canon outcome.
 */
export function validateConstructiveAlignment(
  outcome: CourseOutcome,
  assessment: AssessmentBlueprint
): { aligned: boolean; reason: string } {
  const want = BLOOM_RANK[outcome.bloom_cognitive];
  const got = BLOOM_RANK[assessment.cognitive_level];
  if (got < want) {
    return {
      aligned: false,
      reason: `Alignment violation: Outcome ${outcome.outcome_id} requires ${outcome.bloom_cognitive} (rank ${want}), but assessment "${assessment.title}" only tests ${assessment.cognitive_level} (rank ${got}). Lowering standards is blocked.`,
    };
  }
  return {
    aligned: true,
    reason: `Aligned: ${assessment.cognitive_level} meets locked ${outcome.bloom_cognitive} standard.`,
  };
}

export function seedNursingCanon(core: ZthrEduCore, committeeCtx: CallerContext): { courses: CanonCourse[] } {
  if (committeeCtx.role !== 'canon_committee') {
    throw new Error('403 FORBIDDEN: Only canon_committee can lock Canon standards');
  }

  const courses: CanonCourse[] = [
    {
      course_id: 'ENG-101',
      title: 'College Composition & Clinical Documentation',
      credits: 3,
      program_id: 'ADN-NURSING',
      prerequisites: [],
      corequisites: ['ENG-101L'],
      required_room_type: 'GENERAL_LECTURE',
      clinical_hours: 0,
      outcomes: [
        {
          outcome_id: 'OUT-ENG101-1',
          course_id: 'ENG-101',
          statement: 'Construct evidence-based written arguments and clear SBAR clinical handoff documentation.',
          bloom_cognitive: 'Create',
          bloom_knowledge: 'Procedural',
          accreditor_refs: ['GENED-COMM', 'VALUE-WRITTEN'],
          criteria: [
            { id: 'C1', description: 'Synthesizes peer-reviewed evidence with accurate attribution', milestone_passing: 3 },
            { id: 'C2', description: 'Uses audience-appropriate clinical/academic register', milestone_passing: 3 },
          ],
        },
      ],
    },
    {
      course_id: 'BIO-151',
      title: 'Human Anatomy & Physiology I (with Corequisite Lab)',
      credits: 4,
      program_id: 'ADN-NURSING',
      prerequisites: [],
      corequisites: ['BIO-151L'],
      required_room_type: 'BSL2_WET_LAB',
      clinical_hours: 0,
      outcomes: [
        {
          outcome_id: 'OUT-BIO151-1',
          course_id: 'BIO-151',
          statement: 'Analyze homeostatic feedback loops and cellular transport across organ systems.',
          bloom_cognitive: 'Analyze',
          bloom_knowledge: 'Conceptual',
          accreditor_refs: ['GENED-SCI', 'ACEN-4.1'],
          criteria: [
            { id: 'C1', description: 'Identifies stimulus, receptor, and effector accurately', milestone_passing: 3 },
            { id: 'C2', description: 'Predicts physiological cascade from disruption', milestone_passing: 3 },
          ],
        },
      ],
    },
    {
      course_id: 'NUR-101',
      title: 'Foundations of Clinical Nursing Practice',
      credits: 6,
      program_id: 'ADN-NURSING',
      prerequisites: ['BIO-151'],
      corequisites: [],
      required_room_type: 'SIM_LAB',
      clinical_hours: 90,
      outcomes: [
        {
          outcome_id: 'OUT-NUR101-1',
          course_id: 'NUR-101',
          statement: 'Apply sterile technique and patient safety protocols in simulated clinical care.',
          bloom_cognitive: 'Apply',
          bloom_knowledge: 'Procedural',
          accreditor_refs: ['NCLEX-SAFE-CARE', 'STATE-BON-3.2', 'ACEN-4.2'],
          criteria: [
            { id: 'C1', description: 'Maintains sterile field with zero contamination breaks', milestone_passing: 4 },
            { id: 'C2', description: 'Completes two-identifier patient verification & SBAR handoff', milestone_passing: 3 },
          ],
        },
      ],
    },
    {
      course_id: 'NUR-201',
      title: 'Clinical Pharmacology & Dosage Safety',
      credits: 4,
      program_id: 'ADN-NURSING',
      prerequisites: ['NUR-101'],
      corequisites: [],
      required_room_type: 'SIM_LAB',
      clinical_hours: 45,
      outcomes: [
        {
          outcome_id: 'OUT-NUR201-1',
          course_id: 'NUR-201',
          statement: 'Evaluate medication orders, contraindications, and weight-based IV titrations for patient safety.',
          bloom_cognitive: 'Evaluate',
          bloom_knowledge: 'Procedural',
          accreditor_refs: ['NCLEX-PHARM', 'STATE-BON-4.1', 'ACEN-4.3'],
          criteria: [
            { id: 'C1', description: '100% accuracy on weight-based pediatric/adult dosage calculation', milestone_passing: 4 },
            { id: 'C2', description: 'Identifies drug-lab contraindications and nursing monitoring plan', milestone_passing: 3 },
          ],
        },
      ],
    },
  ];

  const now = new Date().toISOString();
  for (const c of courses) {
    core.gov
      .prepare(`INSERT OR IGNORE INTO governing_entry (entry_key, entry_kind, value_json, locked_by, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(`canon:course:${c.course_id}`, 'canon_course', JSON.stringify(c), committeeCtx.user_id, now);
  }
  core.recordLedger(committeeCtx, 'canon.nursing_seeded', 'CANON', { program_id: 'ADN-NURSING', course_count: courses.length });
  return { courses };
}

export function getCanonCourses(core: ZthrEduCore): CanonCourse[] {
  const rows = core.gov.prepare(`SELECT value_json FROM governing_entry WHERE entry_kind = 'canon_course' ORDER BY entry_key`).all() as {
    value_json: string;
  }[];
  return rows.map((r) => JSON.parse(r.value_json) as CanonCourse);
}

/**
 * Single-Source Catalog Generator: emits catalog directly from locked Canon records (zero re-keying).
 */
export function generateCatalogFromCanon(core: ZthrEduCore) {
  const courses = getCanonCourses(core);
  return {
    program: 'Associate Degree in Nursing (ADN)',
    accreditor_alignment: ['State Board of Nursing', 'NCLEX-RN Test Plan', 'ACEN', 'Regional Gen Ed'],
    total_credits: courses.reduce((s, c) => s + c.credits, 0),
    total_clinical_hours: courses.reduce((s, c) => s + c.clinical_hours, 0),
    courses: courses.map((c) => ({
      course_id: c.course_id,
      title: c.title,
      credits: c.credits,
      prerequisites: c.prerequisites,
      corequisites: c.corequisites,
      required_lab: c.required_room_type,
      clinical_hours: c.clinical_hours,
      outcomes: c.outcomes.map((o) => `${o.outcome_id} [${o.bloom_cognitive}/${o.bloom_knowledge}]: ${o.statement}`),
    })),
  };
}
