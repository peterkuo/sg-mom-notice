# LAW-SPEC: Singapore MOM Employment Act Notice Period & Salary in Lieu (`sg-mom-notice`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-mom-notice`
- **Jurisdiction**: Singapore (SG — Ministry of Manpower / MOM)
- **Statute / Scheme**: Employment Act 1968 Sec. 10(3) (Default Statutory Notice Periods: 1 Day / 1 Week / 2 Weeks / 4 Weeks) & Sec. 11 (Salary in Lieu of Notice)
- **Active Law Window**: `2019-04-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Manpower (MOM) | Termination with Notice — Statutory Notice Periods & Written Notice Rules | https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-with-notice |
| S2 | Ministry of Manpower (MOM) | Termination Without Notice — Salary in Lieu of Notice & Waiver Rules | https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-without-notice |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `serviceWeeks` | number | `>= 0` | `52` | Length of service in weeks (used when contract is silent on notice period). |
| `monthlyGrossSalarySgd` | number | `> 0` | `5000` | Monthly gross rate of pay for salary-in-lieu calculation. |
| `contractNoticeMonths` | number | `>= 0` | `0` | Explicit contractual notice in months (`0` falls back to Employment Act Sec. 10(3) defaults). |

### 3.2 Core Statutory Constants (Employment Act Sec. 10(3) & Sec. 11, S1, S2)
1. **Default Statutory Notice Period (When Contract Silent, S1)**:
   - `< 26 weeks`: **`1 day`**
   - `26 weeks to < 2 years` (`< 104 weeks`): **`1 week`** (`7 days`)
   - `2 years to < 5 years` (`< 260 weeks`): **`2 weeks`** (`14 days`)
   - `>= 5 years` (`>= 260 weeks`): **`4 weeks`** (`28 days`)
2. **Mutuality & Counting**: Notice must be identical for employer and employee, given in writing, and includes the day notice is given, weekends, and public holidays (S1).
3. **Salary in Lieu of Notice (S2)**: Either party may pay gross salary equivalent to the unserved notice period (`monthlyGrossSalarySgd × unservedMonths`, or prorated for partial month/weeks).

### 3.3 Exact Calculation Algorithm
```text
if serviceWeeks < 26: defaultNoticeDays = 1
elif serviceWeeks < 104: defaultNoticeDays = 7
elif serviceWeeks < 260: defaultNoticeDays = 14
else: defaultNoticeDays = 28
salaryInLieuFullMonth = round2(monthlyGrossSalarySgd * contractNoticeMonths)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Service 10 weeks < 26 weeks -> statutory default 1 day)**: `serviceWeeks=10, defaultNoticeDays=1` (S1).
2. **Case 2 (Service 52 weeks / 1 year -> statutory default 1 week / 7 days)**: `serviceWeeks=52, defaultNoticeDays=7` (S1).
3. **Case 3 (Service 156 weeks / 3 years -> statutory default 2 weeks / 14 days)**: `serviceWeeks=156, defaultNoticeDays=14` (S1).
4. **Case 4 (Service 260 weeks / 5 years -> statutory default 4 weeks / 28 days)**: `serviceWeeks=260, defaultNoticeDays=28` (S1).
5. **Case 5 (1-month contractual notice unserved, gross S$6,000/mo -> salary in lieu S$6,000.00)**: `monthlyGrossSalarySgd=6000, contractNoticeMonths=1, salaryInLieuFullMonth=6000` (S2).

## 5. Uncertainties & Open Questions
- **Runtime MISMATCH (MED)**: `calc.js:75-81` (`statutoryNoticePreset`) approximates Sec. 10(3) `<26 weeks` as `tenureMonths < 6` and is unused by `normalizeConfig`/`app.js` (defaulting to 1 month), while `calc.js:179` clamps `lastDay >= noticeDate` preventing 0-day-served full notice-in-lieu calculation on a workday notice date.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore MOM Employment Act Sec. 10(3) default notice tiers (1d/1w/2w/4w) and Sec. 11 salary-in-lieu rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B12 | `implementation-bug` | Runtime `calc.js` approximates <26w as <6m, does not wire statutory default into config, and clamps `lastDay >= noticeDate` blocking full notice-in-lieu; kept as DRAFT (MED priority). | S1, S2 |
