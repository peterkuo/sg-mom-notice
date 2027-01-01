'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-mom-notice",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "Singapore",
    "taxYear": 2026,
    "effectiveFrom": "2019-04-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministry of Manpower (MOM), Singapore — Employment Act 1968 Sec. 10(3) & Sec. 11",
    "officialUrl": "https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-with-notice",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Singapore",
    "sources": [
      "MOM Singapore — Termination with Notice (Employment Act Sec. 10(3) statutory default notice tiers: <26w = 1d, 26w–<2y = 1w, 2y–<5y = 2w, >=5y = 4w).",
      "MOM Singapore — Termination Without Notice (Employment Act Sec. 11 salary in lieu of notice & mutual waiver).",
      "MOM Singapore — Gross Rate of Pay & Annual Leave Encashment ((12 * Monthly Gross) / (52 * WorkDaysPerWeek))."
    ],
    "exclusions": [
      "Does not compute CPF contributions, IRAS IR21 tax clearance, or incomplete-month worked salary for partial calendar months.",
      "Contractual notice clauses with custom day/week formulas or non-standard shift schedules should be verified against the signed employment contract."
    ],
    "assumptions": [
      "All SGD monetary values use exact BigInt cents (moneyDigits = 2, 100 cents = S$1.00) with HALF_UP rounding.",
      "When contractNoticeMonths = 0, MOM Employment Act Sec. 10(3) statutory default applies based on exact serviceWeeks; contractual months use 30 calendar days per month for partial-day proration."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "sg-mom-ea-notice-2026",
      "from": "2019-04-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "serviceWeeks",
      "type": "integer",
      "min": "0",
      "max": "2600",
      "default": "52",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyGrossSalarySgd",
      "type": "money",
      "min": "100",
      "max": "50000000",
      "default": "5000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "contractNoticeMonths",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "noticeServedDays",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "departureMode",
      "type": "enum",
      "options": [
        "resign",
        "terminate"
      ],
      "default": "resign",
      "privacy": "private",
      "required": true
    },
    {
      "id": "workDaysPerWeek",
      "type": "enum",
      "options": [
        "5",
        "5.5",
        "6"
      ],
      "default": "5",
      "privacy": "private",
      "required": true
    },
    {
      "id": "unusedAnnualLeaveDays",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "1200",
      "default": "0.0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "sg2026": {
      "zero": "0",
      "one": "1",
      "seven": "7",
      "ten": "10",
      "twelve": "12",
      "fourteen": "14",
      "twentySix": "26",
      "twentyEight": "28",
      "thirty": "30",
      "oneHundredFour": "104",
      "twoHundredSixty": "260",
      "threeHundredSixtyFour": "364",
      "validModeTable": {
        "resign": "1",
        "terminate": "1"
      },
      "isTerminateTable": {
        "resign": "0",
        "terminate": "1"
      },
      "validWorkWeekTable": {
        "5": "1",
        "6": "1",
        "5.5": "1"
      },
      "annualWorkDaysTable": {
        "5": "260",
        "6": "312",
        "5.5": "286"
      }
    }
  },
  "nodes": [
    {
      "id": "guardServiceWeeks",
      "op": "round.clamp",
      "args": [
        "$in.serviceWeeks"
      ],
      "hardMin": "0",
      "hardMax": "2600",
      "errorField": "serviceWeeks"
    },
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.monthlyGrossSalarySgd"
      ],
      "hardMin": "100",
      "hardMax": "50000000",
      "errorField": "monthlyGrossSalarySgd"
    },
    {
      "id": "guardContractMonths",
      "op": "round.clamp",
      "args": [
        "$in.contractNoticeMonths"
      ],
      "hardMin": "0",
      "hardMax": "12",
      "errorField": "contractNoticeMonths"
    },
    {
      "id": "guardServedDays",
      "op": "round.clamp",
      "args": [
        "$in.noticeServedDays"
      ],
      "hardMin": "0",
      "hardMax": "365",
      "errorField": "noticeServedDays"
    },
    {
      "id": "modeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validModeTable",
        "$in.departureMode"
      ]
    },
    {
      "id": "guardMode",
      "op": "round.clamp",
      "args": [
        "$n.modeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "departureMode"
    },
    {
      "id": "weekValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validWorkWeekTable",
        "$in.workDaysPerWeek"
      ]
    },
    {
      "id": "guardWeek",
      "op": "round.clamp",
      "args": [
        "$n.weekValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "workDaysPerWeek"
    },
    {
      "id": "guardLeave",
      "op": "round.clamp",
      "args": [
        "$in.unusedAnnualLeaveDays"
      ],
      "hardMin": "0",
      "hardMax": "1200",
      "errorField": "unusedAnnualLeaveDays"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "lt26Weeks",
      "op": "logic.lt",
      "args": [
        "$in.serviceWeeks",
        "$p.twentySix"
      ],
      "requires": [
        "$n.guardServiceWeeks"
      ]
    },
    {
      "id": "lt104Weeks",
      "op": "logic.lt",
      "args": [
        "$in.serviceWeeks",
        "$p.oneHundredFour"
      ],
      "requires": [
        "$n.guardServiceWeeks"
      ]
    },
    {
      "id": "lt260Weeks",
      "op": "logic.lt",
      "args": [
        "$in.serviceWeeks",
        "$p.twoHundredSixty"
      ],
      "requires": [
        "$n.guardServiceWeeks"
      ]
    },
    {
      "id": "tier2Or4Weeks",
      "op": "logic.if",
      "args": [
        "$n.lt260Weeks",
        "$p.fourteen",
        "$p.twentyEight"
      ]
    },
    {
      "id": "tier1OrMoreWeeks",
      "op": "logic.if",
      "args": [
        "$n.lt104Weeks",
        "$p.seven",
        "$n.tier2Or4Weeks"
      ]
    },
    {
      "id": "defaultNoticeDaysRaw",
      "op": "logic.if",
      "args": [
        "$n.lt26Weeks",
        "$p.one",
        "$n.tier1OrMoreWeeks"
      ]
    },
    {
      "id": "defaultNoticeDays",
      "op": "math.add",
      "args": [
        "$n.defaultNoticeDaysRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isContractOverride",
      "op": "logic.gt",
      "args": [
        "$in.contractNoticeMonths",
        "$p.zero"
      ],
      "requires": [
        "$n.guardContractMonths"
      ]
    },
    {
      "id": "contractNoticeDays",
      "op": "math.mul",
      "args": [
        "$in.contractNoticeMonths",
        "$p.thirty"
      ],
      "requires": [
        "$n.guardContractMonths"
      ]
    },
    {
      "id": "requiredNoticeDays",
      "op": "logic.if",
      "args": [
        "$n.isContractOverride",
        "$n.contractNoticeDays",
        "$n.defaultNoticeDays"
      ]
    },
    {
      "id": "rawUnservedDays",
      "op": "math.sub",
      "args": [
        "$n.requiredNoticeDays",
        "$in.noticeServedDays"
      ],
      "requires": [
        "$n.guardServedDays"
      ]
    },
    {
      "id": "unservedNoticeDays",
      "op": "agg.max",
      "args": [
        "$n.zeroVal",
        "$n.rawUnservedDays"
      ]
    },
    {
      "id": "hasUnservedNotice",
      "op": "logic.gt",
      "args": [
        "$n.unservedNoticeDays",
        "$p.zero"
      ]
    },
    {
      "id": "annualWorkDays",
      "op": "lookup.exact",
      "args": [
        "$p.annualWorkDaysTable",
        "$in.workDaysPerWeek"
      ],
      "requires": [
        "$n.guardWeek"
      ]
    },
    {
      "id": "dailyGrossRateCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyGrossSalarySgd",
        "$p.twelve",
        "$n.annualWorkDays"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "leaveEncashmentCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.dailyGrossRateCents",
        "$in.unusedAnnualLeaveDays",
        "$p.ten"
      ],
      "requires": [
        "$n.guardLeave"
      ]
    },
    {
      "id": "contractFullSilCents",
      "op": "math.mul",
      "args": [
        "$in.monthlyGrossSalarySgd",
        "$in.contractNoticeMonths"
      ],
      "requires": [
        "$n.guardGross",
        "$n.guardContractMonths"
      ]
    },
    {
      "id": "safeContractDenom",
      "op": "logic.if",
      "args": [
        "$n.isContractOverride",
        "$n.contractNoticeDays",
        "$p.one"
      ]
    },
    {
      "id": "contractSilProratedCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.contractFullSilCents",
        "$n.unservedNoticeDays",
        "$n.safeContractDenom"
      ]
    },
    {
      "id": "annualGrossCents",
      "op": "math.mul",
      "args": [
        "$in.monthlyGrossSalarySgd",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "statutoryWeekSilCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossCents",
        "$n.unservedNoticeDays",
        "$p.threeHundredSixtyFour"
      ]
    },
    {
      "id": "isOneDayStatutory",
      "op": "logic.eq",
      "args": [
        "$n.defaultNoticeDays",
        "$p.one"
      ]
    },
    {
      "id": "statutorySilRawCents",
      "op": "logic.if",
      "args": [
        "$n.isOneDayStatutory",
        "$n.dailyGrossRateCents",
        "$n.statutoryWeekSilCents"
      ]
    },
    {
      "id": "silBeforeZeroCheck",
      "op": "logic.if",
      "args": [
        "$n.isContractOverride",
        "$n.contractSilProratedCents",
        "$n.statutorySilRawCents"
      ]
    },
    {
      "id": "salaryInLieuCents",
      "op": "logic.if",
      "args": [
        "$n.hasUnservedNotice",
        "$n.silBeforeZeroCheck",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isTerminateNum",
      "op": "lookup.exact",
      "args": [
        "$p.isTerminateTable",
        "$in.departureMode"
      ],
      "requires": [
        "$n.guardMode"
      ]
    },
    {
      "id": "isTerminate",
      "op": "logic.eq",
      "args": [
        "$n.isTerminateNum",
        "$p.one"
      ]
    },
    {
      "id": "negSalaryInLieuCents",
      "op": "math.sub",
      "args": [
        "$n.zeroVal",
        "$n.salaryInLieuCents"
      ]
    },
    {
      "id": "signedNoticePayCents",
      "op": "logic.if",
      "args": [
        "$n.isTerminate",
        "$n.salaryInLieuCents",
        "$n.negSalaryInLieuCents"
      ]
    },
    {
      "id": "netSettlementCents",
      "op": "math.add",
      "args": [
        "$n.leaveEncashmentCents",
        "$n.signedNoticePayCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "defaultNoticeDays",
      "ref": "$n.defaultNoticeDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isContractOverride",
      "ref": "$n.isContractOverride",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "requiredNoticeDays",
      "ref": "$n.requiredNoticeDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "unservedNoticeDays",
      "ref": "$n.unservedNoticeDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "dailyGrossRateCents",
      "ref": "$n.dailyGrossRateCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "salaryInLieuCents",
      "ref": "$n.salaryInLieuCents",
      "type": "money",
      "primary": true
    },
    {
      "id": "signedNoticePayCents",
      "ref": "$n.signedNoticePayCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "leaveEncashmentCents",
      "ref": "$n.leaveEncashmentCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "netSettlementCents",
      "ref": "$n.netSettlementCents",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
