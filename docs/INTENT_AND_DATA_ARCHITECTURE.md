# ZTHR EDU — Requirements Specification, Unified Data Structure & Factory Coupling

## 1. Why One Unified Data Spine Matters (Credit + Continuing Ed + CEUs + Workforce)

Most colleges run **4 separate databases** that never reconcile:
1. Credit SIS (`Banner/Colleague`)
2. Non-Credit / Continuing Ed / CEU registration (`Destiny One / Lumens`)
3. Workforce / Apprenticeship / WIOA tracking (spreadsheets)
4. Financial Aid & Bursar / AP (`PowerFAIDS / PeopleSoft`)

**ZTHR EDU collapses all four onto one normalized, ledger-backed data structure:**

```mermaid
erDiagram
  LEARNER ||--o{ UNIFIED_ENROLLMENT : "enrolls across modalities"
  CANON_COURSE ||--o{ UNIFIED_ENROLLMENT : "governs outcomes & fees"
  LEARNER ||--o{ BURSAR_TRANSACTION : "charges & payments"
  GL_JOURNAL ||--o{ BURSAR_TRANSACTION : "double-entry backing"
  UNIFIED_ENROLLMENT ||--o{ LEARNING_ARTIFACT : "produces evidence"
  LEARNING_ARTIFACT ||--o{ BLIND_RATER_VERDICT : "triangulates mastery"
  DEPT_BUDGET ||--o{ PURCHASE_ORDER : "encumbers"
  PURCHASE_ORDER ||--o{ GL_JOURNAL : "3-way match AP"
```

### Core Entities & Why Each Exists

1. **`student` (`LEARNER`)**: One person record across Credit, Continuing Ed, CEUs, Dual Enrollment, and Workforce Apprenticeships—preserving FERPA `directory_opt_out`, campus/regional center (`campus_id`), and placement levels.
2. **`unified_enrollment`**: Supports `credit`, `continuing_ed`, `ceu_clock_hour`, and `workforce_apprenticeship` on one table with explicit `credits`, `contact_hours`, `ceu_awarded`, and `tuition_cents`—so a paramedic taking a 20-hour CEU workshop today can stack it into Credit via CPL tomorrow without re-onboarding.
3. **`bursar_transaction` + `gl_journal`**: Every charge (credit tuition, CE fee, lab fee) and every funding source (**Tuition Card/ACH**, **Pell/Title IV**, **Workforce/Employer Sponsor Voucher**, **Micro-Grant**) writes balanced integer-cent debit/credit lines to `gl_journal`. Pell disbursements are deterministically gated by `evaluateTitleIvSap` + `600% LEU`.
4. **`dept_budget` + `purchase_order`**: Purchasing encumbers funds immediately upon PO approval and only releases cash (`AP`) after `PO === Receiving === Invoice` (`settleThreeWayMatchInvoice`).
5. **`learning_artifact` + `blind_rater_verdict`**: Non-compensatory criterion mastery + SHA-256 hash + multi-family blind IRR (`human_faculty` + AI) proves *how we know* the credentialed learning actually occurred.

## 2. How This Supports the Automated Factory (`zthr-factory`)

- **Machine-Checkable Oracles**: Because every financial rule (balanced debits/credits, SAP 67% pace, 150% max timeframe), clinical rule (MOU date, 1:8 ratio, HIPAA isolation), and learning rule (non-compensatory criteria, Bloom alignment) is expressed as deterministic SQL + TypeScript contracts, `zthr-factory` can generate new modules, UIs, and variants **without risking silent corruption of institutional money or academic standards**.
- **Zero-Drift Compliance**: Statutory exports (`Pulse`), Catalogs (`Canon`), and Taxpayer ROI (`BoardDocs`) are pure projections over this spine—meaning the Factory's `doc-hook-guard` and `ledger_entry` verify accuracy automatically on every change.
