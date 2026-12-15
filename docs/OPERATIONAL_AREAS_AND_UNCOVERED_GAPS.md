# Operational-Area Grouping (`#1001`–`#1500`), Dropped Original Requests & Uncovered College Areas

## Part 1: The 500 Missing Features Grouped by College Operational Area

| Operational VP / Division | Covered Feature Range (`#1001`–`#1500`) | Core Offices & Operational Scope |
| --- | --- | --- |
| **1. VP of Finance, Treasury & Procurement** | `#1101`–`#1150`, `#1251`–`#1300` (100 features) | Controller, Treasury, Debt/Bonds, Tax (`990-T`/`1042-S`/`1099`), Purchasing/RFP, Central Receiving, Storeroom Inventory, Fixed Assets, GASB 34/35/68/75/87, SEFA Single Audit, Print/Duplicating Chargebacks (`#1133`) |
| **2. VP of Facilities, Auxiliary & Campus Operations** | `#1151`–`#1200`, `#1301`–`#1350` (100 features) | Facilities CMMS & Preventive Maintenance, Room & Space Inventory (FICM), HVAC/Schedule Energy Sync, Bookstore & HEOA ISBNs (`#1301`–`#1307`), Library ILS (`#1308`–`#1309`), Campus Card/Dining (`#1310`–`#1314`), Parking/Fleet, EHS/Clery Safety |
| **3. VP of Student Affairs, Health & Career Services** | `#1351`–`#1400` (50 features) | Disability Services (`#1351`–`#1355`), Conduct & Title IX (`#1356`–`#1360`), Counseling EHR & Health Clinic (`#1361`–`#1364`), Career Services & Co-Ops (`#1365`–`#1369`), TRIO, Tutoring/SI, Ombudsman (`#1373`), Athletics Eligibility |
| **4. VP of Enrollment Management & Marketing** | `#1051`–`#1100` (50 features) | Recruitment CRM, High School Territory & Counselor Portals, Campus Tours, Drip SMS/Email, Summer-Melt Prediction, Selective Cohort Interviews, Adult/Veteran/Non-Credit-to-Credit Funnels |
| **5. VP of Human Resources & Labor Relations** | `#1201`–`#1250` (50 features) | Applicant Tracking (ATS), I-9/E-Verify, Benefits & EDI 834, ACA `1095-C`, Public Pensions (`STRS`/`OPERS`), Salary Step/Lane Matrices, Promotion & Tenure, Workers' Comp/OSHA 300, CBA Negotiation Costing Twin |
| **6. CIO, Information Security & Regulatory Reporting** | `#1401`–`#1500` (100 features) | IT Service Desk (ITSM), CMDB, Endpoint/Software License Renewals, SCIM/SAML/OIDC, PESC XML/API Gateway, GLBA/HECVAT, Multi-Campus/OPEID Consortium Clearinghouse, FISAP/IPEDS/Perkins/WIOA/VA Once, Emergency Mass Alert & WORM Archive |
| **7. Foundation, Alumni & Advancement** | `#1001`–`#1050` (50 features) | Donor CRM, Gift/Pledge Batching, Endowments & Underwater Guard, Planned Giving, IRS Receipts/Form 990, Alumni Chapters, Giving Day, Foundation Subgranting & Donor Scholarships |

---

## Part 2: Audit of Your Originally Requested Items That Were Dropped or Barely Stubbed

Beating commercial SaaS means owning up to what got dropped between your original vision and our thin slices:

| Original Item You Asked For | Honest Current State in `zthr-edu` | Where It Needs to Live Next |
| --- | --- | --- |
| **Bookstore** (ISBNs, textbook adoptions, vouchers, inventory, digital opt-out) | **Missing** (only mentioned in docs) | `#1301`–`#1307`, `#1327`, `#1336`–`#1337` (Operations / Auxiliary) |
| **Duplicating / Print Shop** (web-to-print queue, meter costing, dept chargeback) | **Missing** (only generic chargeback added) | `#1133`, `#1423` (Finance & Auxiliary Ops) |
| **Library** (patron sync, course reserves, overdue holds, ILL billing, study rooms) | **Missing** | `#1308`–`#1309`, `#1331`, `#1343` (Academic & Aux Ops) |
| **Facilities & Room Scheduling** (building/room inventory, lab capabilities, turnover, maintenance) | **Stubbed** (4 static rooms in `seed.ts`; no CMMS work orders, FICM space, or room editor) | `#49`–`#65`, `#1151`–`#1200` (Facilities & Scheduling) |
| **Software Inventory & License Management** (seat caps, renewals, campus lab imaging, shadow-IT) | **Stubbed** (`allocateSoftwareSeat` in `ledger_infra.ts`, zero UI) | `#1404`–`#1405`, `#1425`, `#1430` (IT & Asset Ops) |
| **Grants & Fundraising / Alumni** (pre-award, post-award 2 CFR 200, donor CRM, foundation) | **Stubbed** (2 CFR 200 check in `rings_2_to_5.ts` only; zero Foundation/Alumni/Pre-Award UI) | `#1001`–`#1050`, `#1141`, `#1245`, `#1281`–`#1283` |
| **Arbitration, Ombudsman, Discipline & Tenure** (grievance timers, ombuds intake, P&T portfolios) | **Stubbed** (`fileGovernanceAction` backend only; zero UI) | `#1218`, `#1356`–`#1360`, `#1373`, `#233` |
| **College Intranet & Org Directory** | **Stubbed** (`getOrgChartAndDirectory` JSON only; no searchable directory or intranet) | `#121`, `#1432`, `#1440` (Campus Portal) |
| **Satellite Campuses, Regional Centers & State System** | **Minimal** (`campus_id` string + 1 satellite room; no multi-campus schedule/shuttle/consortium UI) | `#1451`–`#1452`, `#1474`–`#1475`, `#1168` |

---

## Part 3: Major Operational Areas Still Uncovered (Beyond `#1`–`#1500`)

Even at 1,500 features, real community colleges run **10 additional specialized operational areas** that are still completely uncovered:

1. **Public-Facing Instructional Clinics & Revenue Labs**
   - Community Dental Hygiene Clinics, Cosmetology Salons, Veterinary Tech Clinics, Culinary Arts Student Restaurants, and Automotive Service Bays taking public appointments, patient/customer waivers, HIPAA/OSHA intake, and POS revenue.
2. **CDL Truck Driving, Aviation, Fire Academy & Police Academy Operations**
   - Dot-regulated CDL fleet/ELD hours, FAA Part 147 aviation maintenance logbooks, state fire/police academy range/ammunition/gear custody, and physical-agility qualification tracking.
3. **Campus Childcare / Early Learning Lab School (CCAMPIS)**
   - State-licensed teacher:child ratios, immunization compliance, CACFP meal-reimbursement tracking, parent sign-in/out kiosks, and sliding-scale student-parent billing.
4. **Adult Basic Education (ABE), ESL, GED / HiSET & Workforce Literacy**
   - Non-diploma intake, CASAS/TABE pre/post-testing, federal NRS Title II Educational Functioning Level (EFL) gains, and bridge transitions into credit CTE.
5. **Small Business Development Center (SBDC) & Regional Economic Incubator**
   - Confidential client counseling logs (SBA reporting), maker-space/incubator tenant leases, and regional employer customized training pipelines.
6. **Performing Arts Center, Planetarium & Community Conferences**
   - Box office ticketing, season subscriptions, stage/AV rigging schedules, external promoter settlements, and K-12 field-trip bus routing.
7. **Campus Police / Sworn Law Enforcement Dispatch (CAD / RMS)**
   - 911/CAD dispatch integration, state NIBRS crime reporting, body-worn camera evidence retention, and mutual-aid MOUs with city/county police.
8. **Institutional Legal Counsel, Contracts, Public Records & Board Risk**
   - Subpoena/FOIA/public-records workflow, redaction audit, outside-counsel spend tracking, clinical affiliation MOU negotiation redlines, and enterprise risk register.
9. **Broadcast / Campus Media, Athletics Streaming & Accessibility Captioning**
   - FCC public-radio/TV compliance logs (where colleges hold licenses), closed-captioning SLA tracking, and athletics compliance/sports-medicine EHR.
10. **Consortium Shared-Services & State-System Multi-Tenant Control**
    - State-level chancellor dashboard rolling up 15–50 independent colleges, shared purchasing consortium contracts, statewide course-exchange clearing, and cross-college reverse-transfer matching.
