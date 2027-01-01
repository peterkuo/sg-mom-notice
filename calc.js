/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.sgMomNoticeCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('sg-mom-notice: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "sg-mom-ea-notice-2026",
    region: "SG",
    taxYear: 2026,
    effectiveFrom: "2019-04-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Ministry of Manpower (MOM), Singapore — Employment Act 1968 Sec. 10(3) & Sec. 11",
    officialUrl: "https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-with-notice",
    currency: "SGD",
    timeZone: "Asia/Singapore"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'sg-mom-notice-state-v2',
    mirrorV2: 'sg-mom-notice-mirror-v2',
    optIn: 'sg-mom-notice-optin-v2',
    optInGen: 'sg-mom-notice-optingen-v2',
    lang: 'sg-mom-notice-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "serviceWeeks": "52",
  "monthlyGrossSalarySgd": "5000.00",
  "contractNoticeMonths": "0",
  "noticeServedDays": "0",
  "departureMode": "resign",
  "workDaysPerWeek": "5",
  "unusedAnnualLeaveDays": "0.0"
});

  const PRESETS = Object.freeze({
  "statutory1w": {
    "serviceWeeks": "52",
    "monthlyGrossSalarySgd": "5000.00",
    "contractNoticeMonths": "0",
    "noticeServedDays": "0",
    "departureMode": "resign",
    "workDaysPerWeek": "5",
    "unusedAnnualLeaveDays": "0.0"
  },
  "probation1d": {
    "serviceWeeks": "10",
    "monthlyGrossSalarySgd": "5000.00",
    "contractNoticeMonths": "0",
    "noticeServedDays": "0",
    "departureMode": "resign",
    "workDaysPerWeek": "5",
    "unusedAnnualLeaveDays": "2.0"
  },
  "contract1m": {
    "serviceWeeks": "156",
    "monthlyGrossSalarySgd": "6000.00",
    "contractNoticeMonths": "1",
    "noticeServedDays": "0",
    "departureMode": "terminate",
    "workDaysPerWeek": "5",
    "unusedAnnualLeaveDays": "5.0"
  },
  "senior5y": {
    "serviceWeeks": "260",
    "monthlyGrossSalarySgd": "8000.00",
    "contractNoticeMonths": "0",
    "noticeServedDays": "14",
    "departureMode": "terminate",
    "workDaysPerWeek": "5",
    "unusedAnnualLeaveDays": "7.5"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeSgMomNotice: evaluate,
    evaluateRuntimeWithDrafts
  });
});
