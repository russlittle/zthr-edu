# ZTHR EDU (`zthr-edu`)

An **Apache-2.0**, open-source **Community & Technical College Operating System** designed so colleges can run their entire academic, student-success, operational, financial, and IT infrastructure on one cohesive, intent-locked architecture—**together as a unified suite or apart as standalone bounded modules**—with zero commercial enterprise SaaS lock-in.

## Core Design Principles

1. **Standards Locked, Pedagogy Free**: Program, General Education, State Board, and Accreditor outcomes (`ZTHR Canon`) are locked under faculty governance; instructors retain full **Academic Freedom** over pedagogy, content, and modality as long as student artifacts demonstrate the locked outcomes.
2. **Research-Grounded**: Built on Backward Design (*Wiggins & McTighe, 2005*), Constructive Alignment (*Biggs, 1996*), Revised Bloom's Taxonomy (*Anderson & Krathwohl, 2001*), AAC&U VALUE-style Rubrics (*Rhodes, 2010*), UDL (*CAST*), Krippendorff's $\alpha$ Inter-Rater Reliability (*Krippendorff, 2004*), and CCRC Guided Pathways & Corequisite Remediation (*Bailey, Jaggars, & Jenkins, 2015*).
3. **AI Does the Operational Bulk—Never Lowering Standards**:
   - **3 Prebuilt, Mobile-First Course Variants** (*Structured/Scaffolded*, *Applied/Lab*, *Accelerated/Competency*) give part-time/adjunct faculty and students day-one success-ready courses.
   - **Student Companion Agents** tutor, proofread drafts against rubrics, and advocate via syllabus rules—structurally blocked from doing graded work for the student.
   - **Blind Multi-Family AI + Human Peer IRR** grades the reliability of the assessment instrument itself.
   - **Autonomous Case Management (`ZTHR Beacon`)** handles ~85% of routine early-alert follow-up and barrier-to-resource matching, escalating crises and non-responders to human advisors.
4. **Deterministic First — Never Use AI Just to Use It**: Every rule that *can* be deterministic (RLS/HIPAA/FERPA gates, prerequisite & degree audits, room/lab capability scheduling, double-entry ledger, Title IV R2T4 math, early-alert threshold triggers, support eligibility filtering, objective exam grading, Krippendorff's $\alpha$ math, and statutory exports) runs in deterministic code with zero LLM calls. AI is reserved strictly for unstructured human language, drafting 3-variant UDL courseware up to locked standards, Socratic tutoring/proofreading, and blind multi-family peer artifact evaluation.
5. **Compliance as a Side Effect (`ZTHR Pulse`)**: IPEDS, state census/Perkins/WIOA, Title IV, 2 CFR 200 grants, Clery, and accreditation evidence packets are generated deterministically from live system records.
6. **Security, Privacy & Anti-Bias by Construction**: Kernel-enforced RLS/RBAC, isolated FERPA/HIPAA/GLBA compartments, blind de-identified grading, and support-only predictive alerts.

## Architecture & Roadmap

- [8-Ring Ecosystem Architecture (Deep Specification)](./docs/ARCHITECTURE_8_RINGS.md)
- [Ring-1 Nursing Vertical Slice Founding Intent](./intent/FOUNDING_INTENT.json)

## License

Licensed under the [Apache License, Version 2.0](./LICENSE).
