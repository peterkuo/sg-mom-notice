'use strict';

// Singapore MOM Employment Act calculation engine (2025-2026 constants).
// Pure UTC calendar math to avoid timezone/DST drift across devices.

const SG_PUBLIC_HOLIDAYS = new Set([
  // 2025 Gazetted Public Holidays (MOM Singapore)
  '2025-01-01', '2025-01-29', '2025-01-30', '2025-03-31', '2025-04-18',
  '2025-05-01', '2025-05-12', '2025-06-07', '2025-08-09', '2025-10-20',
  '2025-12-25',
  // 2026 Gazetted Public Holidays (MOM Singapore, incl. Mon observed when Sun PH)
  '2026-01-01', '2026-02-17', '2026-02-18', '2026-03-21', '2026-04-03',
  '2026-05-01', '2026-05-27', '2026-05-31', '2026-06-01', '2026-08-09',
  '2026-08-10', '2026-11-08', '2026-11-09', '2026-12-25'
]);

const NOTICE_PRESETS = Object.freeze({
  '1d': { unit: 'days', value: 1 },
  '1w': { unit: 'weeks', value: 1 },
  '2w': { unit: 'weeks', value: 2 },
  '4w': { unit: 'weeks', value: 4 },
  '1m': { unit: 'months', value: 1 },
  '2m': { unit: 'months', value: 2 },
  '3m': { unit: 'months', value: 3 }
});

const WORK_WEEKS = [5, 5.5, 6];

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function parseIsoDate(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function formatIsoDate(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysInMonthUTC(year, monthIndex0) {
  return new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
}

function addDaysIso(dateStr, deltaDays) {
  const dt = parseIsoDate(dateStr);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatIsoDate(dt);
}

function diffCalendarDays(startStr, endStr) {
  const a = parseIsoDate(startStr);
  const b = parseIsoDate(endStr);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

// Compute MOM statutory minimum notice preset based on tenure months when contract is silent.
function statutoryNoticePreset(tenureMonths) {
  const m = Number(tenureMonths) || 0;
  if (m < 6) return '1d';
  if (m < 24) return '1w';
  if (m < 60) return '2w';
  return '4w';
}

// Under MOM Employment Act, notice period includes the day notice is given.
// Calendar-month notice: e.g. 1 month given 1 Mar -> 31 Mar; 10 Mar -> 9 Apr; 31 Jan -> 28/29 Feb.
function computeRequiredNoticeEnd(noticeDateStr, noticeKey) {
  const dt = parseIsoDate(noticeDateStr);
  if (!dt) return null;
  const spec = NOTICE_PRESETS[noticeKey] || NOTICE_PRESETS['1m'];
  if (spec.unit === 'days') {
    return addDaysIso(noticeDateStr, Math.max(0, spec.value - 1));
  }
  if (spec.unit === 'weeks') {
    return addDaysIso(noticeDateStr, spec.value * 7 - 1);
  }
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth();
  const d = dt.getUTCDate();
  if (d === 1) {
    const endMonthTotal = m + spec.value - 1;
    const ty = y + Math.floor(endMonthTotal / 12);
    const tm = ((endMonthTotal % 12) + 12) % 12;
    return formatIsoDate(new Date(Date.UTC(ty, tm, daysInMonthUTC(ty, tm))));
  }
  const targetMonthTotal = m + spec.value;
  const ty = y + Math.floor(targetMonthTotal / 12);
  const tm = ((targetMonthTotal % 12) + 12) % 12;
  const td = Math.min(d - 1, daysInMonthUTC(ty, tm));
  return formatIsoDate(new Date(Date.UTC(ty, tm, td)));
}

// Working day weight for a UTC date under 5 / 5.5 / 6-day work week.
// MOM counts paid Public Holidays falling on working days as working days.
function workingDayWeight(dateObj, workWeek) {
  const dow = dateObj.getUTCDay(); // 0=Sun, 6=Sat
  if (dow === 0) return 0;
  if (dow === 6) {
    if (workWeek === 6) return 1;
    if (workWeek === 5.5) return 0.5;
    return 0;
  }
  return 1;
}

// Count working days and public holidays in [startStr, endStr] inclusive.
function countWorkingSpan(startStr, endStr, workWeek) {
  const start = parseIsoDate(startStr);
  const end = parseIsoDate(endStr);
  if (!start || !end || start.getTime() > end.getTime()) {
    return { workingDays: 0, calendarDays: 0, publicHolidays: 0 };
  }
  let workingDays = 0;
  let calendarDays = 0;
  let publicHolidays = 0;
  const cur = new Date(start.getTime());
  while (cur.getTime() <= end.getTime()) {
    const w = workingDayWeight(cur, workWeek);
    workingDays += w;
    calendarDays += 1;
    if (w > 0 && SG_PUBLIC_HOLIDAYS.has(formatIsoDate(cur))) {
      publicHolidays += 1;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return { workingDays, calendarDays, publicHolidays };
}

function getMonthRange(year, monthIndex0) {
  const start = formatIsoDate(new Date(Date.UTC(year, monthIndex0, 1)));
  const end = formatIsoDate(new Date(Date.UTC(year, monthIndex0, daysInMonthUTC(year, monthIndex0))));
  return { start, end };
}

// MOM Pro-rated Annual Leave: (completedMonths / 12) * annualEntitlement
// Rounding rule: < 0.5 rounds down, >= 0.5 rounds up to nearest full day.
function computeProRatedLeave(annualEntitlement, completedMonths) {
  const ent = clampNumber(annualEntitlement, 0, 60, 14);
  const months = clampNumber(completedMonths, 0, 12, 6);
  const raw = (months / 12) * ent;
  const whole = Math.floor(raw);
  const frac = raw - whole;
  const rounded = frac >= 0.5 - 1e-9 ? whole + 1 : whole;
  return { raw: round2(raw), rounded };
}

// MOM Daily Gross Rate of Pay = (12 * Monthly Gross) / (52 * WorkDaysPerWeek)
function computeDailyGrossRate(monthlyGross, workWeek) {
  const gross = Math.max(0, Number(monthlyGross) || 0);
  const days = WORK_WEEKS.includes(Number(workWeek)) ? Number(workWeek) : 5;
  return (12 * gross) / (52 * days);
}

function normalizeConfig(input = {}, todayStr = '2026-12-27') {
  const mode = input.mode === 'terminate' ? 'terminate' : 'resign';
  const monthlyGross = clampNumber(input.monthlyGross, 0, 500000, 4800);
  const workWeek = WORK_WEEKS.includes(Number(input.workWeek)) ? Number(input.workWeek) : 5;
  const noticePeriod = Object.hasOwn(NOTICE_PRESETS, input.noticePeriod) ? input.noticePeriod : '1m';
  const noticeCalcMode = input.noticeCalcMode === 'dailyRate' ? 'dailyRate' : 'prorate';
  const fallbackNotice = parseIsoDate(todayStr) ? todayStr : '2026-12-27';
  const noticeDate = parseIsoDate(input.noticeDate) ? input.noticeDate : fallbackNotice;
  const requiredEnd = computeRequiredNoticeEnd(noticeDate, noticePeriod);
  let lastDay = parseIsoDate(input.lastDay) ? input.lastDay : requiredEnd;
  if (diffCalendarDays(noticeDate, lastDay) < 0) lastDay = noticeDate;

  const unusedLeaveDays = clampNumber(input.unusedLeaveDays, 0, 120, 4);
  const unpaidLeaveDays = clampNumber(input.unpaidLeaveDays, 0, 31, 0);
  const annualEntitlement = clampNumber(input.annualEntitlement, 0, 60, 14);
  const completedMonths = clampNumber(input.completedMonths, 0, 12, 11);

  return {
    mode,
    monthlyGross,
    workWeek,
    noticePeriod,
    noticeCalcMode,
    noticeDate,
    lastDay,
    unusedLeaveDays,
    unpaidLeaveDays,
    annualEntitlement,
    completedMonths
  };
}

// Compute MOM Incomplete-Month Salary, Salary in Lieu of Notice, and Leave Encashment.
function computeSettlement(input = {}, todayStr = '2026-12-27') {
  const cfg = normalizeConfig(input, todayStr);
  const requiredEnd = computeRequiredNoticeEnd(cfg.noticeDate, cfg.noticePeriod);

  // 1. Final Month Incomplete-Month Salary (MOM working-day formula)
  const lastDt = parseIsoDate(cfg.lastDay);
  const finalYear = lastDt.getUTCFullYear();
  const finalMonth0 = lastDt.getUTCMonth();
  const monthRange = getMonthRange(finalYear, finalMonth0);
  const monthTotals = countWorkingSpan(monthRange.start, monthRange.end, cfg.workWeek);
  const monthWorked = countWorkingSpan(monthRange.start, cfg.lastDay, cfg.workWeek);
  const effectiveWorkedDays = Math.max(
    0,
    Math.min(monthTotals.workingDays, monthWorked.workingDays - cfg.unpaidLeaveDays)
  );
  const isFullMonthWorked =
    monthTotals.workingDays > 0 && effectiveWorkedDays >= monthTotals.workingDays;
  const proratedSalary = monthTotals.workingDays > 0
    ? round2(isFullMonthWorked
      ? cfg.monthlyGross
      : cfg.monthlyGross * (effectiveWorkedDays / monthTotals.workingDays))
    : 0;

  // 2. Salary in Lieu of Notice
  const shortfallCalendarDays = Math.max(0, diffCalendarDays(cfg.lastDay, requiredEnd));
  const dailyGrossRate = computeDailyGrossRate(cfg.monthlyGross, cfg.workWeek);
  let unservedWorkingDays = 0;
  let noticePayRaw = 0;
  const noticeSegments = [];

  if (shortfallCalendarDays > 0) {
    const unservedStart = addDaysIso(cfg.lastDay, 1);
    const totalUnserved = countWorkingSpan(unservedStart, requiredEnd, cfg.workWeek);
    unservedWorkingDays = totalUnserved.workingDays;

    if (cfg.noticeCalcMode === 'dailyRate') {
      noticePayRaw = dailyGrossRate * unservedWorkingDays;
    } else {
      // Group unserved span by calendar month using MOM incomplete-month proration.
      let cursor = parseIsoDate(unservedStart);
      const endDt = parseIsoDate(requiredEnd);
      while (cursor.getTime() <= endDt.getTime()) {
        const y = cursor.getUTCFullYear();
        const m0 = cursor.getUTCMonth();
        const mr = getMonthRange(y, m0);
        const segStart = formatIsoDate(cursor);
        const segEnd = diffCalendarDays(requiredEnd, mr.end) >= 0 ? requiredEnd : mr.end;
        const mTotal = countWorkingSpan(mr.start, mr.end, cfg.workWeek);
        const mUnserved = countWorkingSpan(segStart, segEnd, cfg.workWeek);
        if (mTotal.workingDays > 0 && mUnserved.workingDays > 0) {
          const fullUnservedMonth = mUnserved.workingDays >= mTotal.workingDays;
          const amount = fullUnservedMonth
            ? cfg.monthlyGross
            : cfg.monthlyGross * (mUnserved.workingDays / mTotal.workingDays);
          noticePayRaw += amount;
          noticeSegments.push({
            year: y,
            month: m0 + 1,
            unservedDays: mUnserved.workingDays,
            monthWorkingDays: mTotal.workingDays,
            amount: round2(amount)
          });
        }
        cursor = new Date(Date.UTC(y, m0 + 1, 1));
      }
    }
  }

  const noticePay = round2(noticePayRaw);
  const noticeSigned = cfg.mode === 'resign' ? -noticePay : noticePay;

  // 3. Unused Annual Leave Encashment (MOM Daily Gross Rate)
  const leaveEncashment = round2(dailyGrossRate * cfg.unusedLeaveDays);

  // 4. Net Final Settlement
  const netSettlement = round2(proratedSalary + leaveEncashment + noticeSigned);

  let status = 'served';
  if (shortfallCalendarDays > 0) {
    status = cfg.mode === 'resign' ? 'buyout' : 'inlieu';
  }

  const servedCalendarDays = Math.max(1, diffCalendarDays(cfg.noticeDate, cfg.lastDay) + 1);
  const requiredCalendarDays = Math.max(1, diffCalendarDays(cfg.noticeDate, requiredEnd) + 1);

  return {
    config: cfg,
    requiredEnd,
    servedCalendarDays,
    requiredCalendarDays,
    shortfallCalendarDays,
    unservedWorkingDays,
    status,
    finalMonth: {
      year: finalYear,
      month: finalMonth0 + 1,
      totalWorkingDays: monthTotals.workingDays,
      workedWorkingDays: monthWorked.workingDays,
      effectiveWorkedDays,
      publicHolidaysTotal: monthTotals.publicHolidays,
      publicHolidaysWorked: monthWorked.publicHolidays,
      isFullMonthWorked
    },
    dailyGrossRate: round2(dailyGrossRate),
    proratedSalary,
    noticePay,
    noticeSigned,
    noticeSegments,
    leaveEncashment,
    netSettlement
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    SG_PUBLIC_HOLIDAYS,
    NOTICE_PRESETS,
    WORK_WEEKS,
    round2,
    parseIsoDate,
    formatIsoDate,
    addDaysIso,
    diffCalendarDays,
    statutoryNoticePreset,
    computeRequiredNoticeEnd,
    countWorkingSpan,
    computeProRatedLeave,
    computeDailyGrossRate,
    normalizeConfig,
    computeSettlement
  };
}
