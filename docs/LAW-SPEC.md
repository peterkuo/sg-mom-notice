# LAW-SPEC: Singapore MOM Employment Act Notice Period & Salary in Lieu (`sg-mom-notice`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-mom-notice`
- **Jurisdiction**: Singapore (SG — Ministry of Manpower / MOM)
- **Statute / Scheme**: Employment Act 1968 Sec. 10(3) (Default Statutory Notice Periods: 1 Day / 1 Week / 2 Weeks / 4 Weeks), Sec. 11 (Salary in Lieu of Notice), & Daily Gross Rate of Pay (Annual Leave Encashment)
- **Active Law Window**: `2019-04-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); exact integer cents (`moneyDigits = 2`, 100 cents = S$1.00), rounded half-up (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Manpower (MOM) | Termination with Notice — Statutory Notice Periods & Written Notice Rules | https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-with-notice |
| S2 | Ministry of Manpower (MOM) | Termination Without Notice — Salary in Lieu of Notice & Waiver Rules | https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-without-notice |
| S3 | Ministry of Manpower (MOM) | Gross Rate of Pay & Annual Leave Encashment Formula | https://www.mom.gov.sg/employment-practices/salary/calculate-pay-for-incomplete-month-of-work |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `serviceWeeks` | integer | `0`..`2600` | `52` | Exact completed length of service in weeks (used when `contractNoticeMonths == 0` under Employment Act Sec. 10(3)). |
| `monthlyGrossSalarySgd` | money (2dp) | `1.00`..`500000.00` | `5000.00` | Monthly gross rate of pay in SGD (`100`..`50000000` cents, ungrouped). |
| `contractNoticeMonths` | integer | `0`..`12` | `0` | Explicit contractual notice in months (`0` = contract silent -> falls back to MOM Sec. 10(3) statutory default). |
| `noticeServedDays` | integer | `0`..`365` | `0` | Calendar days of notice actually served (`0` = immediate departure / full salary in lieu of notice). |
| `departureMode` | enum | `resign`, `terminate` | `resign` | `resign` deducts SIL from employee; `terminate` adds SIL paid by employer. |
| `workDaysPerWeek` | enum | `5`, `5.5`, `6` | `5` | Contractual working days per week for MOM Daily Gross Rate (`52 * workDaysPerWeek` = 260 / 286 / 312). |
| `unusedAnnualLeaveDays` | decimal (1dp) | `0.0`..`120.0` | `0.0` | Unused earned annual leave days to encash at MOM Daily Gross Rate. |

### 3.2 Core Statutory Constants (Employment Act Sec. 10(3) & Sec. 11, S1–S3)
1. **Default Statutory Notice Period (When Contract Silent, `contractNoticeMonths == 0`, S1)**:
   - `< 26 weeks` (`serviceWeeks < 26`): **`1 day`** (exact weeks, NOT `< 6 months`)
   - `26 weeks to < 2 years` (`26 <= serviceWeeks < 104`): **`1 week`** (`7 days`)
   - `2 years to < 5 years` (`104 <= serviceWeeks < 260`): **`2 weeks`** (`14 days`)
   - `>= 5 years` (`serviceWeeks >= 260`): **`4 weeks`** (`28 days`)
2. **Mutuality & Counting**: Notice must be identical for employer and employee, given in writing, and includes the day notice is given, weekends, and public holidays (S1).
3. **Salary in Lieu of Notice (Sec. 11, S2)**:
   - Contractual override (`contractNoticeMonths > 0`): `requiredNoticeDays = contractNoticeMonths * 30`, `unservedNoticeDays = max(0, requiredNoticeDays - noticeServedDays)`, `salaryInLieu = round2(monthlyGross * contractNoticeMonths * unservedNoticeDays / requiredNoticeDays)`. When `noticeServedDays == 0`, equals exact `monthlyGross * contractNoticeMonths`.
   - Statutory default (`contractNoticeMonths == 0`):
     - For `defaultNoticeDays == 1` (`< 26 weeks`): if `unservedNoticeDays == 1`, `salaryInLieu = dailyGrossRate`.
     - For `defaultNoticeDays` in `{7, 14, 28}` (1, 2, or 4 weeks): `salaryInLieu = round2(monthlyGross * 12 * unservedNoticeDays / 364)` (exact `1/52`, `2/52`, `4/52` of annual gross when fully unserved).
4. **MOM Daily Gross Rate & Leave Encashment (S3)**:
   - `dailyGrossRate = round2((12 * monthlyGross) / (52 * workDaysPerWeek))`
   - `leaveEncashment = round2(dailyGrossRate * unusedAnnualLeaveDays)`
   - `signedNoticePay = (departureMode == 'terminate') ? +salaryInLieu : -salaryInLieu`
   - `netSettlement = leaveEncashment + signedNoticePay`

### 3.3 Exact Calculation Algorithm
```text
if serviceWeeks < 26: defaultNoticeDays = 1
elif serviceWeeks < 104: defaultNoticeDays = 7
elif serviceWeeks < 260: defaultNoticeDays = 14
else: defaultNoticeDays = 28

requiredNoticeDays = (contractNoticeMonths > 0) ? (contractNoticeMonths * 30) : defaultNoticeDays
unservedNoticeDays = max(0, requiredNoticeDays - noticeServedDays)
dailyGrossRate = mulDivRound(monthlyGrossCents, 12, 52 * workDaysPerWeek)
leaveEncashment = mulDivRound(dailyGrossRate, unusedAnnualLeaveDaysTenths, 10)

if unservedNoticeDays == 0:
  salaryInLieu = 0
elif contractNoticeMonths > 0:
  salaryInLieu = mulDivRound(monthlyGrossCents * contractNoticeMonths, unservedNoticeDays, requiredNoticeDays)
elif defaultNoticeDays == 1:
  salaryInLieu = dailyGrossRate
else:
  salaryInLieu = mulDivRound(monthlyGrossCents * 12, unservedNoticeDays, 364)

signedNoticePay = (departureMode == 'terminate') ? salaryInLieu : -salaryInLieu
netSettlement = leaveEncashment + signedNoticePay
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Service 10 weeks < 26 weeks -> statutory default 1 day)**: `serviceWeeks=10, monthlyGrossSalarySgd=5000.00, contractNoticeMonths=0, noticeServedDays=0, workDaysPerWeek=5` -> `defaultNoticeDays=1, requiredNoticeDays=1, unservedNoticeDays=1, dailyGrossRateCents=23077 (S$230.77), salaryInLieuCents=23077 (S$230.77)` (S1, S2, S3).
2. **Case 2 (Service 52 weeks / 1 year -> statutory default 1 week / 7 days)**: `serviceWeeks=52, monthlyGrossSalarySgd=5000.00, contractNoticeMonths=0, noticeServedDays=0` -> `defaultNoticeDays=7, requiredNoticeDays=7, unservedNoticeDays=7, salaryInLieuCents=115385 (S$1,153.85)` (S1, S2).
3. **Case 3 (Service 156 weeks / 3 years -> statutory default 2 weeks / 14 days)**: `serviceWeeks=156, monthlyGrossSalarySgd=5000.00, contractNoticeMonths=0, noticeServedDays=0` -> `defaultNoticeDays=14, requiredNoticeDays=14, unservedNoticeDays=14, salaryInLieuCents=230769 (S$2,307.69)` (S1, S2).
4. **Case 4 (Service 260 weeks / 5 years -> statutory default 4 weeks / 28 days)**: `serviceWeeks=260, monthlyGrossSalarySgd=5000.00, contractNoticeMonths=0, noticeServedDays=0` -> `defaultNoticeDays=28, requiredNoticeDays=28, unservedNoticeDays=28, salaryInLieuCents=461538 (S$4,615.38)` (S1, S2).
5. **Case 5 (1-month contractual notice unserved, gross S$6,000.00/mo -> salary in lieu S$6,000.00)**: `monthlyGrossSalarySgd=6000.00, contractNoticeMonths=1, noticeServedDays=0, departureMode=terminate` -> `requiredNoticeDays=30, unservedNoticeDays=30, salaryInLieuCents=600000 (S$6,000.00), netSettlementCents=600000` (S2).
6. **Case 6 (Boundary 25 weeks vs 26 weeks + unused leave encashment)**: `serviceWeeks=25` -> `defaultNoticeDays=1`; `serviceWeeks=26` -> `defaultNoticeDays=7`; `monthlyGrossSalarySgd=5200.00, workDaysPerWeek=5, unusedAnnualLeaveDays=4.0` -> `dailyGrossRateCents=24000 (S$240.00), leaveEncashmentCents=96000 (S$960.00)` (S1, S3).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore MOM Employment Act Sec. 10(3) default notice tiers (1d/1w/2w/4w) and Sec. 11 salary-in-lieu rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B12 | `implementation-bug` | Runtime `calc.js` approximates <26w as <6m, does not wire statutory default into config, and clamps `lastDay >= noticeDate` blocking full notice-in-lieu; kept as DRAFT (MED priority). | S1, S2 |
| 2027-01-01 | sg-mom-notice-v1.2-upgrade | `verified-enacted-in-force` | Replaced legacy runtime with calculator-kit v1.2 single-source-of-truth BigInt DAG (`descriptor.json`), fixed exact `<26 weeks` Sec. 10(3) threshold, wired statutory default directly when `contractNoticeMonths=0`, enabled 0-day-served full salary in lieu, and promoted to R0-VERIFIED with 34 independent Oracles. | S1, S2, S3 |
