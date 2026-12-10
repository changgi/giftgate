/*!
 * giftgate.js — 부정청탁 및 금품등 수수의 금지에 관한 법률(청탁금지법) 금품등 수수 판정 엔진.
 *
 * 순수 함수만 둔다. DOM·네트워크·저장소를 쓰지 않으므로 Node(vitest)에서 그대로 시험한다.
 * 기준: 법 제8조·제9조, 시행령 제17조 및 별표 1(2025.4.9. 개정), 시행령 제17조제2항(명절 기간).
 */

/* ── 품목 유형 ─────────────────────────────────────────────────────────── */
export const ITEMS = [
  { key: "meal", ko: "음식물", en: "Meal", group: "meal", limit: 50000, aliases: ["음식", "음식물", "식사", "meal", "food", "다과", "주류"] },
  { key: "agri", ko: "농수산물·가공품", en: "Agricultural or marine product", group: "agri", limit: 150000, aliases: ["농수산물", "농수산가공품", "농산물", "수산물", "agri", "produce"] },
  { key: "agriVoucher", ko: "농수산물 상품권", en: "Agricultural voucher", group: "agri", limit: 150000, aliases: ["농수산물상품권", "농수산상품권", "agri voucher"] },
  { key: "amountVoucher", ko: "금액상품권·기프티콘", en: "Cash-value voucher or gift coupon", group: "security", limit: 0, aliases: ["금액상품권", "기프티콘", "문화상품권", "온누리상품권", "지역사랑상품권", "백화점상품권", "gift coupon"] },
  { key: "voucher", ko: "물품·용역상품권", en: "Goods or service voucher", group: "gift", limit: 50000, aliases: ["상품권", "물품상품권", "용역상품권", "voucher", "기프트카드"] },
  { key: "moneyGift", ko: "축의금·조의금", en: "Wedding or funeral money", group: "condolence", limit: 50000, aliases: ["축의금", "조의금", "부의금", "축조의금", "wedding money", "funeral money", "condolence money"] },
  { key: "wreath", ko: "화환·조화", en: "Wreath or flower stand", group: "condolence", limit: 100000, aliases: ["화환", "조화", "근조화환", "wreath", "flowers"] },
  { key: "cash", ko: "현금·유가증권", en: "Cash or securities", group: "security", limit: 0, aliases: ["현금", "유가증권", "수표", "cash", "securities"] },
  { key: "gift", ko: "선물", en: "Gift", group: "gift", limit: 50000, aliases: ["선물", "gift", "물품"] },
  { key: "courtesy", ko: "공식 행사 교통·숙박", en: "Travel or lodging at an official event", group: "event", limit: 0, aliases: ["교통", "숙박", "공식행사", "행사", "travel", "lodging"] },
];

export const RELATIONS = [
  { key: "family", ko: "친족", en: "Family", aliases: ["친족", "가족", "family"] },
  { key: "private", ko: "사적 친분 · 직무 무관", en: "Personal acquaintance · not job-related", aliases: ["사적", "친분", "지인", "personal", "not job-related", "private"] },
  { key: "direct", ko: "직무관련자 · 직접 이해관계", en: "Job-related · direct interest", aliases: ["직접", "직접이해관계", "인허가", "입찰", "감사대상", "direct interest", "direct"] },
  { key: "public", ko: "직무관련 공무원·임직원", en: "Job-related public official or staff", aliases: ["공무원", "임직원", "공직자", "public official", "staff"] },
  { key: "job", ko: "직무관련자 · 일반", en: "Job-related · general", aliases: ["직무관련", "일반", "job-related", "general", "job"] },
];

export const PURPOSES = [
  { key: "courtesy", ko: "사교·의례·부조", en: "Courtesy, courtesy gift or condolence", aliases: ["사교", "의례", "부조", "명절", "courtesy"] },
  { key: "smooth", ko: "원활한 직무수행", en: "Smooth performance of duties", aliases: ["원활", "직무수행", "업무", "smooth"] },
  { key: "encourage", ko: "위로·격려(상급자가 하급자에게)", en: "Comfort or encouragement (superior to subordinate)", aliases: ["격려", "위로", "encourage"] },
  { key: "other", ko: "그 밖의 목적", en: "Another purpose", aliases: ["기타", "other", "청탁", "부탁"] },
];

export const METHODS = [
  { key: "direct", ko: "직접 받음", en: "Received in person", aliases: ["직접", "대면", "direct"] },
  { key: "delivery", ko: "택배·배송", en: "Delivery", aliases: ["택배", "배송", "delivery", "courier"] },
  { key: "spouse", ko: "배우자가 받음", en: "Received by spouse", aliases: ["배우자", "spouse"] },
  { key: "left", ko: "두고 감", en: "Left behind", aliases: ["두고", "놓고", "left"] },
];

export const LIMIT = {
  meal: 50000,
  gift: 50000,
  voucher: 50000,
  agri: 150000,
  agriSeasonal: 300000,
  moneyGift: 50000,
  wreath: 100000,
  once: 1000000,
  year: 3000000,
};

/* 명절 기간 = 설날·추석 전 24일부터 후 5일까지 (시행령 제17조제2항). */
export const HOLIDAYS = [
  { key: "2026-seollal", ko: "2026 설날", en: "2026 Seollal", day: "2026-02-17" },
  { key: "2026-chuseok", ko: "2026 추석", en: "2026 Chuseok", day: "2026-09-25" },
  { key: "2027-seollal", ko: "2027 설날", en: "2027 Seollal", day: "2027-02-07" },
  { key: "2027-chuseok", ko: "2027 추석", en: "2027 Chuseok", day: "2027-09-15" },
];

const DAY = 86400000;

export function parseDate(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/);
  if (m) {
    const d = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return Number.isNaN(d) ? null : d;
  }
  m = s.match(/^(\d{1,2})[-./](\d{1,2})$/);
  if (m) return Date.UTC(2026, +m[1] - 1, +m[2]);
  return null;
}

export function isoDate(ts) {
  if (ts == null) return "";
  const d = new Date(ts);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function seasonalWindows() {
  return HOLIDAYS.map((h) => {
    const t = parseDate(h.day);
    return { ...h, start: t - 24 * DAY, end: t + 5 * DAY };
  });
}

export function seasonalWindowFor(ts) {
  if (ts == null) return null;
  return seasonalWindows().find((w) => ts >= w.start && ts <= w.end) || null;
}

export function parseMoney(raw) {
  const s = String(raw == null ? "" : raw).trim().replace(/\s+/g, "");
  if (!s) return null;
  if (/^[\d,]+(\.\d+)?$/.test(s)) return Math.round(Number(s.replace(/,/g, "")));
  let total = 0;
  let hit = false;
  const eok = s.match(/([\d.]+)억/);
  if (eok) { total += Number(eok[1]) * 100000000; hit = true; }
  const cheonman = s.match(/([\d.]+)천만/);
  if (cheonman) { total += Number(cheonman[1]) * 10000000; hit = true; }
  const man = cheonman ? null : s.match(/([\d.]+)만/);
  if (man) { total += Number(man[1]) * 10000; hit = true; }
  const cheon = cheonman ? null : s.match(/([\d.]+)천/);
  if (cheon) { total += Number(cheon[1]) * 1000; hit = true; }
  const won = s.match(/([\d,]+)원$/);
  if (won && !hit) { total += Number(won[1].replace(/,/g, "")); hit = true; }
  return hit ? Math.round(total) : null;
}

export function pick(list, raw) {
  const s = String(raw == null ? "" : raw).trim().toLowerCase();
  if (!s) return null;
  return list.find((x) => x.key.toLowerCase() === s || x.ko.toLowerCase() === s || x.en.toLowerCase() === s
    || (x.aliases || []).some((a) => s.includes(a.toLowerCase()))) || null;
}

export const relationOf = (raw) => pick(RELATIONS, raw);
export const itemOf = (raw) => pick(ITEMS, raw);
export const purposeOf = (raw) => pick(PURPOSES, raw);
export const methodOf = (raw) => pick(METHODS, raw);

export function itemLimit(itemKey, seasonal) {
  const item = ITEMS.find((i) => i.key === itemKey);
  if (!item) return 0;
  if (itemKey === "agri" || itemKey === "agriVoucher") return seasonal ? LIMIT.agriSeasonal : LIMIT.agri;
  return item.limit;
}

const GROUP_CAP = (seasonal) => ({ meal: LIMIT.meal, gift: LIMIT.gift, agri: seasonal ? LIMIT.agriSeasonal : LIMIT.agri, condolence: LIMIT.wreath });

export function truthy(v) {
  const s = String(v == null ? "" : v).trim().toLowerCase();
  return ["y", "yes", "예", "네", "o", "true", "1", "신고", "반환", "했다"].includes(s);
}

/* ── 표 읽기 ────────────────────────────────────────────────────────────── */
const HEADER_ALIASES = {
  no: ["번호", "no", "id", "연번"],
  date: ["받은날", "받은날짜", "수수일", "일자", "날짜", "date", "received"],
  giver: ["제공자", "준사람", "giver", "provider", "from"],
  relation: ["관계", "직무관련", "relation"],
  item: ["품목", "유형", "item", "type"],
  value: ["가액", "금액", "value", "amount"],
  method: ["전달", "전달방법", "method", "channel"],
  purpose: ["목적", "명목", "purpose"],
  reported: ["신고", "신고여부", "reported"],
  returned: ["반환", "반환여부", "returned"],
  note: ["비고", "메모", "note", "remark"],
};

export function parseCsvLine(line, sep) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') q = false; else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function parseTable(text) {
  const raw = String(text == null ? "" : text).replace(/\r\n?/g, "\n").trim();
  if (!raw) return { rows: [], header: [], unknown: [] };
  const lines = raw.split("\n").filter((l) => l.trim() !== "");
  const sep = lines[0].includes("\t") ? "\t" : ",";
  const head = parseCsvLine(lines[0], sep).map((h) => h.replace(/\s+/g, ""));
  const map = {};
  const unknown = [];
  head.forEach((h, idx) => {
    const key = Object.keys(HEADER_ALIASES).find((k) => HEADER_ALIASES[k].some((a) => h.toLowerCase().includes(a.toLowerCase())));
    if (key && map[key] == null) map[key] = idx; else if (!key) unknown.push(h);
  });
  const rows = lines.slice(1).map((line, i) => {
    const cells = parseCsvLine(line, sep);
    const row = { line: i + 2 };
    Object.keys(HEADER_ALIASES).forEach((k) => { row[k] = map[k] == null ? "" : (cells[map[k]] || ""); });
    return row;
  }).filter((r) => Object.keys(HEADER_ALIASES).some((k) => k !== "no" && String(r[k]).trim() !== ""));
  return { rows, header: head, map, unknown };
}

/* ── 한 건 판정 ─────────────────────────────────────────────────────────── */
export function judge(input, opts = {}) {
  const rel = input.relation || "job";
  const itemKey = input.item || "gift";
  const value = Math.max(0, Number(input.value) || 0);
  const dateTs = input.date ? parseDate(input.date) : null;
  const season = input.seasonal == null ? !!seasonalWindowFor(dateTs) : !!input.seasonal;
  const window = seasonalWindowFor(dateTs);
  const item = ITEMS.find((i) => i.key === itemKey) || ITEMS[1];
  const limit = itemLimit(itemKey, season);
  const purpose = input.purpose || "";
  const reported = !!input.reported;
  const returned = !!input.returned;
  const priorYear = Math.max(0, Number(opts.priorYear) || 0);
  const reasons = [];
  const add = (code, sev, data = {}) => reasons.push({ code, sev, ...data });

  const family = rel === "family";
  if (!family && item.group === "security") add("security", "high", { item: item.ko, itemEn: item.en });
  else if (item.group === "event") add("event_exception", "low", { item: item.ko, itemEn: item.en });

  if (!family && rel === "direct") add("direct_interest", "high", {});

  if (!family && value > LIMIT.once) add("once_over", "high", { value, cap: LIMIT.once });
  if (!family && priorYear + value > LIMIT.year) add("year_over", "high", { total: priorYear + value, cap: LIMIT.year });

  const limitApplies = rel === "job" || rel === "public";
  if (limitApplies && item.group !== "security" && item.group !== "event" && value > limit) {
    add("over_limit", "high", { value, limit, item: item.ko, itemEn: item.en, seasonal: season });
  }
  if (limitApplies && (purpose === "other" || purpose === "") && item.group !== "security") add("purpose", "med", {});
  if (itemKey === "agri" || itemKey === "agriVoucher") {
    if (value > LIMIT.agri && !season) add("seasonal_claim", "med", { value, limit: LIMIT.agri });
    if (season && !window && input.seasonal === true) add("seasonal_false", "med", {});
  }
  if (input.method === "spouse") add("spouse", "low", {});
  if (input.method === "delivery") add("delivery", "low", { window });
  if (!input.giver || !input.date || !input.item || !input.value) add("record", "low", {});

  const high = reasons.some((r) => r.sev === "high");
  const med = reasons.some((r) => r.sev === "med");
  const clearedByReport = (reported || returned) && high;

  let status;
  if (reasons.some((r) => ["once_over", "year_over"].includes(r.code))) status = clearedByReport ? "cleared" : "criminal";
  else if (high) status = clearedByReport ? "cleared" : "prohibited";
  else if (med) status = "review";
  else status = "allowed";

  if (clearedByReport) add("reported", "low", { reported, returned });

  return {
    status, reasons, value, limit, season, window,
    group: item.group, itemKey, item: item.ko, itemEn: item.en,
    limitApplies, reported, returned, priorYear, total: priorYear + value,
  };
}

/* ── 대장 분석 ──────────────────────────────────────────────────────────── */
export const AXES = [
  { key: "relation", max: 15, ko: "관계·직무", en: "Relationship" },
  { key: "once", max: 15, ko: "1회 100만원", en: "KRW 1m per gift" },
  { key: "year", max: 10, ko: "연간 300만원", en: "KRW 3m per year" },
  { key: "limit", max: 20, ko: "유형별 가액", en: "Type ceilings" },
  { key: "combined", max: 10, ko: "합산", en: "Combined receipt" },
  { key: "process", max: 10, ko: "신고·반환", en: "Report and return" },
  { key: "season", max: 10, ko: "명절·시기", en: "Seasonal window" },
  { key: "record", max: 10, ko: "기록", en: "Record" },
];

export function analyze(inputRows, opts = {}) {
  const rows = (inputRows || []).map((r, i) => {
    const rel = relationOf(r.relation);
    const item = itemOf(r.item);
    const purpose = purposeOf(r.purpose);
    const method = methodOf(r.method);
    const dateTs = parseDate(r.date);
    const value = parseMoney(r.value);
    const autoSeason = !!seasonalWindowFor(dateTs);
    const seasonFlag = String(r.seasonal == null ? "" : r.seasonal).trim().toLowerCase();
    const seasonal = seasonFlag ? truthy(seasonFlag) : autoSeason;
    return {
      idx: i + 1, line: r.line || i + 2,
      no: String(r.no || "").trim() || String(i + 1),
      dateRaw: r.date, dateTs, giver: String(r.giver || "").trim(),
      relationRaw: r.relation, relation: rel, itemRaw: r.item, item, valueRaw: r.value, value,
      methodRaw: r.method, method, purposeRaw: r.purpose, purpose,
      seasonal, seasonAuto: autoSeason,
      reported: truthy(r.reported), returned: truthy(r.returned),
      note: String(r.note || "").trim(),
      validity: {
        giver: !!String(r.giver || "").trim(), date: dateTs != null, item: !!item, value: value != null && value > 0,
        purpose: !!purpose, relation: !!rel,
      },
    };
  });

  const total = rows.length || 1;
  const findings = [];
  const addF = (row, code, sev, data = {}) => findings.push({ row: row ? row.idx : 0, line: row ? row.line : 0, no: row ? row.no : "", code, sev, ...data });

  /* 같은 제공자·같은 날 = 한 번의 수수로 보아 합산한다. */
  const txs = new Map();
  rows.forEach((r) => {
    if (!r.giver || r.dateTs == null) return;
    if (r.relation && !["job", "public"].includes(r.relation.key)) return;
    const k = `${r.giver}|${r.dateTs}`;
    if (!txs.has(k)) txs.set(k, []);
    txs.get(k).push(r);
  });
  const combinedFlag = new Set();
  txs.forEach((list) => {
    if (list.length < 2) return;
    const groups = {};
    list.forEach((r) => {
      if (!r.item || !r.value) return;
      const g = r.item.group;
      groups[g] = (groups[g] || 0) + r.value;
    });
    const present = Object.keys(groups).filter((g) => !["security", "event"].includes(g));
    /* 경조사는 축의금+화환을 함께 받으면 10만원까지 합산한다. */
    const condolencePair = groups.condolence != null && list.filter((r) => r.item && r.item.group === "condolence").length > 1;
    if (condolencePair && groups.condolence > LIMIT.wreath) {
      list.forEach((r) => { if (r.item && r.item.group === "condolence") combinedFlag.add(r.idx); });
      addF(list[0], "combined_condolence", "high", { total: groups.condolence, cap: LIMIT.wreath });
    }
    if (present.length >= 2) {
      const caps = present.map((g) => GROUP_CAP(list.some((r) => r.seasonal))[g]);
      const cap = Math.max(...caps);
      const sum = present.reduce((a, g) => a + groups[g], 0);
      if (sum > cap) {
        present.forEach((g) => list.forEach((r) => { if (r.item && r.item.group === g) combinedFlag.add(r.idx); }));
        addF(list[0], "combined_over", "high", { total: sum, cap, groups: present });
      }
    }
  });

  /* 연간 300만원 — 제공자별 회계연도 누계. */
  const yearTotals = new Map();
  rows.forEach((r) => {
    if (!r.giver || !r.value || (r.relation && r.relation.key === "family")) return;
    const y = r.dateTs != null ? new Date(r.dateTs).getUTCFullYear() : (opts.year || 2026);
    const k = `${r.giver}|${y}`;
    yearTotals.set(k, (yearTotals.get(k) || 0) + r.value);
  });
  const prior = new Map();
  rows.forEach((r) => {
    if (!r.giver || !r.value || r.dateTs == null || (r.relation && r.relation.key === "family")) return;
    const y = new Date(r.dateTs).getUTCFullYear();
    const k = `${r.giver}|${y}`;
    const before = prior.get(k) || 0;
    prior.set(k, before + r.value);
    if (before + r.value > LIMIT.year) addF(r, "year_over", "high", { total: before + r.value, cap: LIMIT.year });
  });

  rows.forEach((r) => {
    const limit = r.item ? itemLimit(r.item.key, r.seasonal) : 0;
    const applies = r.relation && (r.relation.key === "job" || r.relation.key === "public");
    r.limit = limit;

    if (!r.validity.giver || !r.validity.date || !r.validity.item || !r.validity.value || !r.validity.relation) {
      addF(r, "record", "low", {});
    }
    const family = r.relation && r.relation.key === "family";
    if (r.item && r.item.group === "security" && !family) addF(r, "security", "high", { item: r.item.ko, itemEn: r.item.en });
    if (r.item && r.item.group === "event") addF(r, "event_exception", "low", {});
    if (r.relation && r.relation.key === "direct") addF(r, "direct_interest", "high", {});
    if (r.value != null && r.value > LIMIT.once && !family) addF(r, "once_over", "high", { value: r.value, cap: LIMIT.once });
    if (applies && r.item && !["security", "event"].includes(r.item.group) && r.value != null && r.value > limit) {
      addF(r, "over_limit", "high", { value: r.value, limit, item: r.item.ko, itemEn: r.item.en, seasonal: r.seasonal });
    }
    if (applies && r.item && r.item.group !== "security" && (!r.purpose || r.purpose.key === "other")) addF(r, "purpose", "med", {});
    if (r.item && (r.item.key === "agri" || r.item.key === "agriVoucher")) {
      if (r.value != null && r.value > LIMIT.agri && !r.seasonal) addF(r, "seasonal_claim", "med", { value: r.value, limit: LIMIT.agri });
      if (r.seasonal && !r.seasonAuto) addF(r, "seasonal_false", "med", {});
    }
    if (r.method && r.method.key === "spouse") addF(r, "spouse", "low", {});
    if (r.method && r.method.key === "delivery" && r.seasonal && !r.seasonAuto) addF(r, "delivery_date", "low", {});
    if (combinedFlag.has(r.idx)) addF(r, "combined_row", "high", {});
  });

  /* 처리(신고·반환) — 수수 금지에 해당하는데 신고·반환이 없으면 따로 센다. */
  const prohibitionByRow = new Map();
  findings.forEach((f) => {
    if (["direct_interest", "security", "over_limit", "combined_over", "combined_condolence", "once_over", "year_over"].includes(f.code)) {
      prohibitionByRow.set(f.row, true);
    }
  });
  rows.forEach((r) => {
    if (prohibitionByRow.get(r.idx) && !(r.reported || r.returned)) addF(r, "process", "high", {});
    if (prohibitionByRow.get(r.idx) && (r.reported || r.returned)) addF(r, "cleared", "low", { reported: r.reported, returned: r.returned });
  });

  /* 행 판정 */
  const sevOf = { high: 3, med: 2, low: 1 };
  const rowFindings = new Map();
  findings.forEach((f) => {
    if (!rowFindings.has(f.row)) rowFindings.set(f.row, []);
    rowFindings.get(f.row).push(f);
  });
  rows.forEach((r) => {
    const fs = rowFindings.get(r.idx) || [];
    const high = fs.some((f) => f.sev === "high" && f.code !== "process");
    const hasCriminal = fs.some((f) => ["once_over", "year_over"].includes(f.code));
    const clearedOnly = fs.some((f) => f.code === "cleared");
    const med = fs.some((f) => f.sev === "med");
    r.findings = fs;
    r.score = Math.max(0, 100 - fs.reduce((a, f) => a + sevOf[f.sev] * 4, 0));
    if (hasCriminal) r.verdict = clearedOnly && !fs.some((f) => f.code === "process") ? "cleared" : "criminal";
    else if (high) r.verdict = clearedOnly && !fs.some((f) => f.code === "process") ? "cleared" : "prohibited";
    else if (med) r.verdict = "review";
    else if (fs.some((f) => f.code === "process")) r.verdict = "prohibited";
    else r.verdict = "allowed";
  });

  /* 신호 점수 */
  const affected = (codes) => {
    const set = new Set(findings.filter((f) => codes.includes(f.code)).map((f) => f.row));
    return set.size;
  };
  const axes = {
    relation: { hit: affected(["direct_interest"]), max: 15 },
    once: { hit: affected(["once_over"]), max: 15 },
    year: { hit: affected(["year_over"]), max: 10 },
    limit: { hit: affected(["over_limit"]), max: 20 },
    combined: { hit: affected(["combined_over", "combined_condolence"]), max: 10 },
    process: { hit: affected(["process"]), max: 10 },
    season: { hit: affected(["seasonal_claim", "seasonal_false", "delivery_date"]), max: 10 },
    record: { hit: affected(["record"]), max: 10 },
  };
  const axisScores = {};
  AXES.forEach((a) => {
    const n = axes[a.key].hit;
    axisScores[a.key] = Math.max(0, a.max * (1 - n / total));
  });
  const score = Math.round(Object.values(axisScores).reduce((a, b) => a + b, 0) * 10) / 10;
  const grade = score >= 95 ? "A+" : score >= 88 ? "A" : score >= 78 ? "B" : score >= 65 ? "C" : "D";
  const blocked = rows.some((r) => ["prohibited", "criminal"].includes(r.verdict));

  const counts = { high: 0, med: 0, low: 0 };
  findings.forEach((f) => { counts[f.sev] += 1; });

  const providerRows = [...yearTotals.entries()].map(([k, v]) => {
    const [name, year] = k.split("|");
    return { name, year: Number(year), total: v, over: v > LIMIT.year };
  }).sort((a, b) => b.total - a.total);

  return {
    rows, findings, axes: axisScores, score, grade, blocked, counts,
    stats: {
      total: rows.length,
      allowed: rows.filter((r) => r.verdict === "allowed").length,
      review: rows.filter((r) => r.verdict === "review").length,
      prohibited: rows.filter((r) => r.verdict === "prohibited").length,
      criminal: rows.filter((r) => r.verdict === "criminal").length,
      cleared: rows.filter((r) => r.verdict === "cleared").length,
      valueSum: rows.reduce((a, r) => a + (r.value || 0), 0),
      overCount: rows.filter((r) => (r.findings || []).some((f) => f.code === "over_limit")).length,
      directCount: rows.filter((r) => (r.findings || []).some((f) => f.code === "direct_interest")).length,
      processCount: rows.filter((r) => (r.findings || []).some((f) => f.code === "process")).length,
      providers: providerRows.length,
      worst: rows.length ? Math.min(...rows.map((r) => r.score)) : 0,
    },
    providerRows,
  };
}

export function toCsv(result, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["No", "Date", "Giver", "Relationship", "Item", "Value", "Seasonal", "Verdict", "Findings"]
    : ["번호", "받은날", "제공자", "관계", "품목", "가액", "명절", "판정", "지적"];
  const lines = [head.join(",")];
  const q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  result.rows.forEach((r) => {
    lines.push([
      q(r.no), q(isoDate(r.dateTs)), q(r.giver), q(r.relation ? (en ? r.relation.en : r.relation.ko) : r.relationRaw),
      q(r.item ? (en ? r.item.en : r.item.ko) : r.itemRaw), q(r.value == null ? "" : r.value),
      q(r.seasonal ? (en ? "Y" : "예") : (en ? "N" : "아니오")), q(r.verdict), q((r.findings || []).map((f) => f.code).join("|")),
    ].join(","));
  });
  return lines.join("\n") + "\n";
}
