'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-mom-notice.language';
const stateKey = 'sg-mom-notice.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

function localTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const iso = `${y}-${m}-${d}`;
  return parseIsoDate(iso) ? iso : '2026-12-27';
}

function buildDefaultState() {
  const today = localTodayIso();
  const reqEnd = computeRequiredNoticeEnd(today, '1m');
  return {
    schemaVersion: 1,
    mode: 'resign',
    monthlyGross: 4800,
    workWeek: 5,
    noticePeriod: '1m',
    noticeCalcMode: 'prorate',
    noticeDate: today,
    lastDay: reqEnd,
    unusedLeaveDays: 4,
    unpaidLeaveDays: 0,
    annualEntitlement: 14,
    completedMonths: 11
  };
}

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  const defaults = buildDefaultState();
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(defaults, defaults.noticeDate);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(defaults, defaults.noticeDate);
    return normalizeConfig(parsed, defaults.noticeDate);
  } catch {
    return normalizeConfig(defaults, defaults.noticeDate);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatSGD(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return (num < 0 ? '−S$' : 'S$') + abs;
}

function formatSignedSGD(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (num > 0) return '+S$' + abs;
  if (num < 0) return '−S$' + abs;
  return 'S$0.00';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-mom-notice', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function render() {
  const t = messages[currentLang()];
  const result = computeSettlement(state, state.noticeDate);
  state = result.config;

  // Hero card
  const pill = el('statusPill');
  const statusMap = {
    served: t.statusServed,
    buyout: t.statusBuyout,
    inlieu: t.statusInLieu
  };
  pill.dataset.status = result.status;
  pill.textContent = statusMap[result.status];

  el('netValue').textContent = formatSGD(result.netSettlement);
  el('requiredEndVal').textContent = result.requiredEnd;
  el('shortfallVal').textContent = result.shortfallCalendarDays > 0
    ? t.shortfallDays
        .replace('{cal}', String(result.shortfallCalendarDays))
        .replace('{work}', String(result.unservedWorkingDays))
    : t.shortfallNone;

  // Pressed states
  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
  }
  for (const btn of document.querySelectorAll('[data-week]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.week) === state.workWeek));
  }
  for (const btn of document.querySelectorAll('[data-notice]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.notice === state.noticePeriod));
  }
  for (const btn of document.querySelectorAll('[data-notice-basis]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.noticeBasis === state.noticeCalcMode));
  }

  // Inputs sync (without clobbering active typing)
  if (document.activeElement !== el('monthlyGross')) el('monthlyGross').value = String(state.monthlyGross);
  if (document.activeElement !== el('noticeDate')) el('noticeDate').value = state.noticeDate;
  if (document.activeElement !== el('lastDay')) el('lastDay').value = state.lastDay;
  if (document.activeElement !== el('unusedLeave')) el('unusedLeave').value = String(state.unusedLeaveDays);
  if (document.activeElement !== el('unpaidLeave')) el('unpaidLeave').value = String(state.unpaidLeaveDays);
  if (document.activeElement !== el('entitlement')) el('entitlement').value = String(state.annualEntitlement);
  if (document.activeElement !== el('completedMonths')) el('completedMonths').value = String(state.completedMonths);

  el('dailyRateVal').textContent = formatSGD(result.dailyGrossRate);

  // Leave pro-ration helper
  const pro = computeProRatedLeave(state.annualEntitlement, state.completedMonths);
  el('proratePreview').textContent = t.proratePreview
    .replace('{raw}', String(pro.raw))
    .replace('{rounded}', String(pro.rounded));
  el('applyProrated').textContent = t.applyProrated.replace('{rounded}', String(pro.rounded));

  // Breakdown lines
  const ym = `${result.finalMonth.year}-${String(result.finalMonth.month).padStart(2, '0')}`;
  el('lineProratedFormula').textContent = t.lineProratedFormula
    .replace('{worked}', String(result.finalMonth.effectiveWorkedDays))
    .replace('{total}', String(result.finalMonth.totalWorkingDays))
    .replace('{ym}', ym)
    .replace('{ph}', String(result.finalMonth.publicHolidaysWorked));
  el('lineProratedAmt').textContent = formatSignedSGD(result.proratedSalary);
  el('lineProratedAmt').className = 'bd-amt num ' + (result.proratedSalary > 0 ? 'is-credit' : '');

  el('lineLeaveFormula').textContent = t.lineLeaveFormula
    .replace('{rate}', result.dailyGrossRate.toFixed(2))
    .replace('{days}', String(state.unusedLeaveDays))
    .replace('{week}', String(state.workWeek));
  el('lineLeaveAmt').textContent = formatSignedSGD(result.leaveEncashment);
  el('lineLeaveAmt').className = 'bd-amt num ' + (result.leaveEncashment > 0 ? 'is-credit' : '');

  if (result.shortfallCalendarDays === 0) {
    el('lineNoticeFormula').textContent = t.lineNoticeNone;
  } else if (state.noticeCalcMode === 'dailyRate') {
    el('lineNoticeFormula').textContent = t.lineNoticeFormulaDaily
      .replace('{rate}', result.dailyGrossRate.toFixed(2))
      .replace('{work}', String(result.unservedWorkingDays));
  } else {
    el('lineNoticeFormula').textContent = t.lineNoticeFormulaProrate
      .replace('{work}', String(result.unservedWorkingDays));
  }
  el('lineNoticeAmt').textContent = formatSignedSGD(result.noticeSigned);
  el('lineNoticeAmt').className = 'bd-amt num ' +
    (result.noticeSigned < 0 ? 'is-deduct' : result.noticeSigned > 0 ? 'is-credit' : '');
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch }, state.noticeDate);
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => updateState({ mode: btn.dataset.mode });
}

for (const btn of document.querySelectorAll('[data-week]')) {
  btn.onclick = () => updateState({ workWeek: Number(btn.dataset.week) });
}

for (const btn of document.querySelectorAll('[data-notice]')) {
  btn.onclick = () => {
    const noticePeriod = btn.dataset.notice;
    const reqEnd = computeRequiredNoticeEnd(state.noticeDate, noticePeriod);
    updateState({ noticePeriod, lastDay: reqEnd });
  };
}

for (const btn of document.querySelectorAll('[data-notice-basis]')) {
  btn.onclick = () => updateState({ noticeCalcMode: btn.dataset.noticeBasis });
}

el('grossDown').onclick = () => updateState({ monthlyGross: Math.max(0, state.monthlyGross - 100) });
el('grossUp').onclick = () => updateState({ monthlyGross: state.monthlyGross + 100 });
el('monthlyGross').oninput = () => {
  const v = Number(el('monthlyGross').value);
  if (Number.isFinite(v) && v >= 0) updateState({ monthlyGross: v });
};
el('monthlyGross').onblur = () => { el('monthlyGross').value = String(state.monthlyGross); };

el('noticeDate').onchange = () => {
  const nd = el('noticeDate').value;
  if (!parseIsoDate(nd)) {
    el('noticeDate').value = state.noticeDate;
    return;
  }
  const reqEnd = computeRequiredNoticeEnd(nd, state.noticePeriod);
  updateState({ noticeDate: nd, lastDay: reqEnd });
};

el('lastDay').onchange = () => {
  const ld = el('lastDay').value;
  if (!parseIsoDate(ld)) {
    el('lastDay').value = state.lastDay;
    return;
  }
  updateState({ lastDay: ld });
};

el('quickImmediate').onclick = () => updateState({ lastDay: state.noticeDate });
el('quickHalf').onclick = () => {
  const reqEnd = computeRequiredNoticeEnd(state.noticeDate, state.noticePeriod);
  const totalDays = diffCalendarDays(state.noticeDate, reqEnd);
  const halfDay = addDaysIso(state.noticeDate, Math.floor(totalDays / 2));
  updateState({ lastDay: halfDay });
};
el('quickFull').onclick = () => {
  const reqEnd = computeRequiredNoticeEnd(state.noticeDate, state.noticePeriod);
  updateState({ lastDay: reqEnd });
};

el('leaveDown').onclick = () => updateState({ unusedLeaveDays: Math.max(0, state.unusedLeaveDays - 0.5) });
el('leaveUp').onclick = () => updateState({ unusedLeaveDays: state.unusedLeaveDays + 0.5 });
el('unusedLeave').oninput = () => {
  const v = Number(el('unusedLeave').value);
  if (Number.isFinite(v) && v >= 0) updateState({ unusedLeaveDays: v });
};
el('unusedLeave').onblur = () => { el('unusedLeave').value = String(state.unusedLeaveDays); };

el('unpaidDown').onclick = () => updateState({ unpaidLeaveDays: Math.max(0, state.unpaidLeaveDays - 0.5) });
el('unpaidUp').onclick = () => updateState({ unpaidLeaveDays: state.unpaidLeaveDays + 0.5 });
el('unpaidLeave').oninput = () => {
  const v = Number(el('unpaidLeave').value);
  if (Number.isFinite(v) && v >= 0) updateState({ unpaidLeaveDays: v });
};
el('unpaidLeave').onblur = () => { el('unpaidLeave').value = String(state.unpaidLeaveDays); };

el('entitlement').oninput = () => {
  const v = Number(el('entitlement').value);
  if (Number.isFinite(v) && v >= 0) updateState({ annualEntitlement: v });
};
el('completedMonths').oninput = () => {
  const v = Number(el('completedMonths').value);
  if (Number.isFinite(v) && v >= 0) updateState({ completedMonths: v });
};
el('applyProrated').onclick = () => {
  const pro = computeProRatedLeave(state.annualEntitlement, state.completedMonths);
  updateState({ unusedLeaveDays: pro.rounded });
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeSettlement(state, state.noticeDate);
  const text = t.summaryTemplate
    .replace('{mode}', state.mode === 'resign' ? t.modeResign : t.modeTerminate)
    .replace('{gross}', state.monthlyGross.toLocaleString('en-US'))
    .replace('{week}', String(state.workWeek))
    .replace('{noticeDate}', state.noticeDate)
    .replace('{lastDay}', state.lastDay)
    .replace('{reqEnd}', res.requiredEnd)
    .replace('{prorated}', res.proratedSalary.toFixed(2))
    .replace('{leaveDays}', String(state.unusedLeaveDays))
    .replace('{leavePay}', res.leaveEncashment.toFixed(2))
    .replace('{noticePay}', formatSignedSGD(res.noticeSigned))
    .replace('{net}', res.netSettlement.toFixed(2));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  const defaults = buildDefaultState();
  state = normalizeConfig(defaults, defaults.noticeDate);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot, lastUndoSnapshot.noticeDate);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
