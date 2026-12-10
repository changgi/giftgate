/*!
 * app.js — Giftgate 화면 제어. 엔진(giftgate.js)은 순수 함수, 여기서는 DOM·내보내기만 다룬다.
 * 입력은 브라우저를 떠나지 않는다. 저장소·쿠키·네트워크를 쓰지 않는다.
 */
import { analyze, judge, parseTable, toCsv, AXES, ITEMS, RELATIONS, PURPOSES, METHODS, LIMIT, itemLimit, isoDate, parseDate, seasonalWindowFor } from "./giftgate.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const EN = (document.documentElement.lang || "ko").toLowerCase().startsWith("en");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const nf = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const fmtInt = (n) => (n == null || Number.isNaN(n) ? "—" : nf.format(Math.round(n)));
const money = (n) => (n == null || Number.isNaN(n) ? "—" : EN ? `KRW ${nf.format(Math.round(n))}` : `${nf.format(Math.round(n))}원`);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const VLABEL = {
  ko: { allowed: "허용", review: "검토 필요", prohibited: "금지", criminal: "형사 위험", cleared: "신고로 제외" },
  en: { allowed: "Allowed", review: "Needs review", prohibited: "Not allowed", criminal: "Criminal risk", cleared: "Excused by report" },
};
const SEV = { ko: { high: "높음", med: "보통", low: "낮음" }, en: { high: "High", med: "Medium", low: "Low" } };
const L = (ko, en) => (EN ? en : ko);
const vlabel = (v) => (EN ? VLABEL.en : VLABEL.ko)[v] || v;
const sevLabel = (s) => (EN ? SEV.en : SEV.ko)[s] || s;

const SAMPLE = (kind) => (EN
  ? (kind === "bad" ? SAMPLE_BAD_EN : SAMPLE_CLEAN_EN)
  : (kind === "bad" ? SAMPLE_BAD_KO : SAMPLE_CLEAN_KO));

/* ── 발견 코드 → 문장 ─────────────────────────────────────────────────── */
function findingText(f, row) {
  const giver = row && row.giver ? row.giver : L("제공자", "the giver");
  const d = f;
  const itemName = EN ? (d.itemEn || d.item || "the item") : (d.item || "품목");
  const map = {
    ko: {
      security: () => `${giver}에게서 받은 ${d.item || "현금·유가증권"}은 가액과 관계없이 받을 수 없습니다.`,
      event_exception: () => "공식 행사에서 제공되는 교통·숙박·음식물은 별도 예외 사유를 확인해야 합니다.",
      direct_interest: () => `직무와 직접 이해관계가 있는 제공자입니다. 가액과 관계없이 받을 수 없습니다.`,
      once_over: () => `같은 사람에게서 1회 ${money(d.cap)}을 넘었습니다 — ${money(d.value)}.`,
      year_over: () => `같은 사람에게서 회계연도 누계 ${money(d.cap)}을 넘었습니다 — ${money(d.total)}.`,
      over_limit: () => `${itemName} 한도를 넘었습니다 — 가액 ${money(d.value)} / 한도 ${money(d.limit)}${d.seasonal ? " (명절 기준)" : ""}.`,
      purpose: () => "목적이 사교·의례·부조나 원활한 직무수행으로 적혀 있지 않습니다. 목적을 소명해야 합니다.",
      seasonal_claim: () => `명절 기간이 아닌데 농수산물 ${money(d.limit)}을 넘었습니다 — ${money(d.value)}.`,
      seasonal_false: () => "명절 기간으로 표시했지만 받은 날이 설·추석 앞 24일~뒤 5일 밖입니다.",
      spouse: () => "배우자가 받은 경우에도 같은 기준이 적용되고, 알게 되면 신고 대상입니다.",
      delivery: () => "택배는 발송일을 기준으로 명절 기간을 봅니다. 발송일을 확인하세요.",
      delivery_date: () => "명절 표시와 발송일이 맞지 않습니다.",
      record: () => "제공자·날짜·품목·가액·목적 가운데 적지 않은 칸이 비어 있습니다.",
      combined_over: () => `같은 날 같은 사람에게 받은 품목을 합산하면 ${money(d.total)}로, 합산 한도 ${money(d.cap)}을 넘습니다.`,
      combined_condolence: () => `축의금과 화환을 함께 받아 합산 ${money(d.total)}로 10만원을 넘습니다.`,
      combined_row: () => "같은 날 같은 제공자에게서 다른 품목을 함께 받았습니다.",
      process: () => "수수 금지에 해당하는데 신고하거나 반환한 기록이 없습니다.",
      cleared: () => `신고·반환 기록이 있어 제재 대상에서 빠집니다${d.reported ? " (신고)" : ""}${d.returned ? " (반환)" : ""}.`,
      reported: () => "신고·반환 기록이 확인됩니다.",
    },
    en: {
      security: () => `${itemName} from ${giver} cannot be accepted at any amount.`,
      event_exception: () => "Travel, lodging or food provided at an official event needs a separate exception on record.",
      direct_interest: () => "The giver has a direct interest in your duties. Nothing can be accepted, whatever the amount.",
      once_over: () => `More than ${money(d.cap)} from one person in a single receipt — ${money(d.value)}.`,
      year_over: () => `More than ${money(d.cap)} from one person in the fiscal year — ${money(d.total)}.`,
      over_limit: () => `Over the ${String(itemName).toLowerCase()} ceiling — ${money(d.value)} against ${money(d.limit)}${d.seasonal ? " (holiday window)" : ""}.`,
      purpose: () => "The purpose is not recorded as courtesy, condolence or smooth performance of duties.",
      seasonal_claim: () => `Over the ${money(d.limit)} agricultural ceiling outside a holiday window — ${money(d.value)}.`,
      seasonal_false: () => "Marked as a holiday window, but the date is outside 24 days before to 5 days after Seollal or Chuseok.",
      spouse: () => "A gift received by a spouse follows the same rules and must be reported once known.",
      delivery: () => "For a delivery, the holiday window is counted from the sending date. Check it.",
      delivery_date: () => "The holiday mark and the sending date do not match.",
      record: () => "The giver, date, item, value or purpose is missing.",
      combined_over: () => `Items from the same person on one day add up to ${money(d.total)}, above the combined ceiling of ${money(d.cap)}.`,
      combined_condolence: () => `Wedding money and a wreath together come to ${money(d.total)}, above KRW 100,000.`,
      combined_row: () => "Another item was received from the same person on the same day.",
      process: () => "This is a prohibited receipt with no report or return on record.",
      cleared: () => `Reported or returned, so penalties are set aside${d.reported ? " (reported)" : ""}${d.returned ? " (returned)" : ""}.`,
      reported: () => "A report or return is on record.",
    },
  };
  const fn = (EN ? map.en : map.ko)[f.code];
  return fn ? fn() : f.code;
}

function findingTitle(f, row) {
  const who = row && row.giver ? row.giver : L("건", "the case");
  const map = {
    ko: {
      security: `${who} · 유가증권`, event_exception: `${who} · 공식 행사`, direct_interest: `${who} · 직무 직접 이해관계`,
      once_over: `${who} · 1회 100만원 초과`, year_over: `${who} · 연간 300만원 초과`, over_limit: `${who} · 가액 초과`,
      purpose: `${who} · 목적 미기재`, seasonal_claim: `${who} · 명절 아닌 날 초과`, seasonal_false: `${who} · 명절 표시 오류`,
      spouse: `${who} · 배우자 수령`, delivery: `${who} · 택배 발송일`, delivery_date: `${who} · 발송일 불일치`,
      record: `${who} · 기록 누락`, combined_over: `${who} · 합산 초과`, combined_condolence: `${who} · 경조사 합산`,
      combined_row: `${who} · 같은 날 중복`, process: `${who} · 미신고`, cleared: `${who} · 신고·반환`, reported: `${who} · 신고 확인`,
    },
    en: {
      security: `${who} · securities`, event_exception: `${who} · official event`, direct_interest: `${who} · direct interest`,
      once_over: `${who} · over KRW 1m at once`, year_over: `${who} · over KRW 3m a year`, over_limit: `${who} · above the ceiling`,
      purpose: `${who} · purpose missing`, seasonal_claim: `${who} · over outside a holiday`, seasonal_false: `${who} · holiday mark wrong`,
      spouse: `${who} · received by spouse`, delivery: `${who} · delivery date`, delivery_date: `${who} · date mismatch`,
      record: `${who} · record incomplete`, combined_over: `${who} · combined over`, combined_condolence: `${who} · condolence combined`,
      combined_row: `${who} · same day`, process: `${who} · not reported`, cleared: `${who} · reported or returned`, reported: `${who} · report confirmed`,
    },
  };
  const fn = (EN ? map.en : map.ko)[f.code];
  return fn || f.code;
}

/* ── 한 건 판정 ───────────────────────────────────────────────────────── */
function renderVerdict(v, input) {
  const badge = $("#v-badge");
  badge.dataset.v = v.status;
  badge.textContent = vlabel(v.status);
  $("#v-date").textContent = input.date || "—";

  const item = ITEMS.find((i) => i.key === v.itemKey);
  const titleMap = {
    ko: {
      allowed: "이 정도면 받아도 됩니다",
      review: "받기 전에 한 가지를 더 확인해야 합니다",
      prohibited: "받을 수 없습니다",
      criminal: "받으면 형사처벌 대상입니다",
      cleared: "신고·반환으로 제재에서 빠집니다",
    },
    en: {
      allowed: "This one can be accepted",
      review: "One more thing to confirm before accepting",
      prohibited: "This cannot be accepted",
      criminal: "Accepting this is a criminal matter",
      cleared: "Reported or returned, so penalties are set aside",
    },
  };
  $("#v-title").textContent = (EN ? titleMap.en : titleMap.ko)[v.status];
  const limitTxt = v.limit > 0 ? `${L("한도", "ceiling")} ${money(v.limit)}` : L("받을 수 없는 품목", "cannot be accepted");
  $("#v-sub").textContent = `${L("가액", "Value")} ${money(v.value)} · ${item ? (EN ? item.en : item.ko) : ""} · ${limitTxt}`;

  const g = $("#v-gauge");
  const scale = Math.max(v.value, v.limit || v.value, 1);
  const fill = Math.min(100, (v.value / scale) * 100);
  const mark = v.limit > 0 ? Math.min(100, (v.limit / scale) * 100) : 100;
  g.style.width = `${v.limit > 0 ? Math.max(2, fill) : 100}%`;
  g.classList.toggle("over", v.limit === 0 || v.value > v.limit);
  $(".gauge__mark").style.left = `calc(${mark}% - 1px)`;
  $("#v-gauge-label").textContent = v.limit > 0
    ? `${fmtInt(v.value)} / ${fmtInt(v.limit)}${EN ? "" : "원"}`
    : L("받을 수 없음", "Not acceptable");

  const list = $("#v-reasons");
  list.innerHTML = "";
  const seen = new Set();
  v.reasons.forEach((r) => {
    const key = r.code + (r.item || "");
    if (seen.has(key)) return;
    seen.add(key);
    const li = document.createElement("li");
    li.dataset.sev = r.sev;
    li.textContent = findingText(r, { giver: input.giver || L("제공자", "the giver") });
    list.appendChild(li);
  });
  if (!v.reasons.length) {
    const li = document.createElement("li");
    li.dataset.sev = "low";
    li.textContent = L("가액과 관계 모두 기준 안입니다. 받은 사실과 목적을 기록해 두세요.", "Both the amount and the relationship are within the rules. Record the receipt and its purpose.");
    list.appendChild(li);
  }

  const todo = $("#v-todo");
  todo.innerHTML = "";
  const steps = [];
  if (v.status === "criminal") {
    steps.push(L("받은 금품을 지체 없이 제공자에게 반환하고, 소속기관장에게 서면으로 신고하세요.", "Return it to the giver without delay and report it in writing to the head of your institution."));
    steps.push(L("1회 100만원·연간 300만원 초과는 직무 관련성과 무관하게 형사처벌(3년 이하 징역 또는 3천만원 이하 벌금) 대상입니다.", "Above KRW 1m at once or KRW 3m a year is a criminal matter regardless of job relation (up to 3 years or a KRW 30m fine)."));
    steps.push(L("반환·신고 기록을 남기면 제재 대상에서 빠집니다. 감사·법무 담당과 함께 처리하세요.", "A return or report on record sets penalties aside. Handle it with your audit or legal officer."));
  } else if (v.status === "prohibited") {
    steps.push(L("제공자에게 반환하거나 거부 의사를 분명히 밝히세요. 돌려줄 수 없으면 소속기관장에게 인도합니다.", "Return it, or state clearly that you refuse it. If it cannot be returned, hand it to the head of your institution."));
    steps.push(L("소속기관장에게 지체 없이 서면 신고하고, 신고서 사본을 남기세요.", "Report it in writing to the head of your institution without delay and keep a copy."));
    steps.push(L("기관이 더 엄격한 기준을 두었는지 확인하세요. 기관 기준이 우선합니다.", "Check whether your institution sets a stricter rule; that rule prevails."));
  } else if (v.status === "review") {
    steps.push(L("목적과 대가성 여부를 확인해 기록하세요. 사교·의례·부조가 아니면 받을 수 없습니다.", "Confirm and record the purpose. If it is not courtesy, condolence or smooth duties, it cannot be accepted."));
    steps.push(L("명절 한도를 적용한 경우 실제 발송일과 기간을 확인하세요.", "If a holiday ceiling applied, check the actual sending date and window."));
    steps.push(L("판단이 어려우면 국민권익위원회 상담(110)에 문의한 기록을 남기세요.", "If it is unclear, record a query to the Anti-Corruption and Civil Rights Commission (110)."));
  } else if (v.status === "cleared") {
    steps.push(L("신고·반환 기록과 영수증을 함께 보관하세요.", "Keep the report, the return record and any receipt together."));
    steps.push(L("같은 제공자에게서 다시 받지 않도록 대장에 누계를 남기세요.", "Record the running total so nothing further is accepted from the same person."));
  } else {
    steps.push(L("받은 사실, 제공자, 목적을 대장에 남기세요. 기록이 곧 소명입니다.", "Record the receipt, giver and purpose. The record is your explanation."));
    steps.push(L("같은 사람에게서 또 받으면 합산됩니다. 연간 누계를 확인하세요.", "Further gifts from the same person are added together. Watch the yearly total."));
  }
  steps.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    todo.appendChild(li);
  });

  $("#v-basis").textContent = L(
    "근거 — 청탁금지법 제8조(금품등 수수 금지), 제9조(신고·처리), 시행령 제17조 및 별표 1(2025.4.9. 개정).",
    "Basis — Act articles 8 and 9; Enforcement Decree article 17 and Schedule 1 (amended 9 April 2025).",
  );
  $("#judge-note").textContent = `${L("판정", "Verdict")} ${vlabel(v.status)}`;
}

function runJudge() {
  const input = {
    relation: $("#j-relation").value,
    item: $("#j-item").value,
    value: Number($("#j-value").value) || 0,
    date: $("#j-date").value,
    method: $("#j-method").value,
    purpose: $("#j-purpose").value,
    reported: $("#j-reported").getAttribute("aria-pressed") === "true",
    returned: $("#j-returned").getAttribute("aria-pressed") === "true",
    giver: L("제공자", "the giver"),
  };
  renderVerdict(judge(input), input);
}

/* ── 대장 ─────────────────────────────────────────────────────────────── */
let state = { result: null, sev: "all", code: "all", source: "" };

function setStatus(text) {
  $("#input-status").textContent = text;
  $("#report-note").textContent = text;
}

function runRegister(text, label) {
  const parsed = parseTable(text);
  if (!parsed.rows.length) {
    setStatus(L("읽을 행이 없습니다", "No rows to read"));
    return null;
  }
  const result = analyze(parsed.rows);
  state.result = result;
  state.source = label || L("대장", "register");
  renderResult(result);
  setStatus(`${fmtInt(result.rows.length)}${L("행", " rows")} · ${L("지적", "findings")} ${fmtInt(result.findings.length)}${L("건", "")}`);
  return result;
}

function renderResult(res) {
  renderScore(res);
  renderAxes(res);
  renderFindings(res);
  renderChart(res);
  renderTable(res);
  renderReport(res);
}

function renderScore(res) {
  $("#score").textContent = res.score.toFixed(1);
  const grade = $("#grade");
  grade.textContent = res.grade;
  grade.dataset.grade = res.grade;
  $("#c-high").textContent = fmtInt(res.counts.high);
  $("#c-med").textContent = fmtInt(res.counts.med);
  $("#c-low").textContent = fmtInt(res.counts.low);
  const gate = $("#gate");
  gate.textContent = res.blocked
    ? L("결재 전 보류 — 금지·형사 위험 건이 있습니다", "Hold before approval — a prohibited or criminal case is present")
    : L("결재 전 점검 통과 — 금지 건 없음", "Ready for review — no prohibited case");
  gate.dataset.on = res.blocked ? "0" : "1";
  $("#score-note").textContent = `${fmtInt(res.rows.length)}${L("건", " cases")} · ${fmtInt(res.findings.length)}${L("지적", " findings")}`;
  $("#map-note").textContent = `${L("가장 낮은 건", "Lowest")} ${res.stats.worst}${L("점", "")}`;
}

function renderAxes(res) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  AXES.forEach((a) => {
    const got = res.axes[a.key] || 0;
    const wrap = document.createElement("div");
    wrap.className = "axis";
    wrap.dataset.on = got >= a.max * 0.75 ? "1" : "0";
    wrap.innerHTML = `<span class="axis__name">${esc(EN ? a.en : a.ko)}</span>`
      + `<span class="axis__track"><i style="width:${Math.round((got / a.max) * 100)}%"></i></span>`
      + `<span class="axis__val">${got.toFixed(1)} / ${a.max}</span>`;
    box.appendChild(wrap);
  });
  const lost = AXES.reduce((acc, a) => (res.axes[a.key] < acc.v ? { ko: a.ko, en: a.en, v: res.axes[a.key] } : acc), { ko: "", en: "", v: 99 });
  $("#axes-note").textContent = `${L("가장 많이 잃은 신호", "Biggest loss")} — ${EN ? lost.en : lost.ko}`;
}

function renderFindings(res) {
  const list = $("#findings");
  list.innerHTML = "";
  const rows = res.rows;
  const items = res.findings.filter((f) => (state.sev === "all" ? true : f.sev === state.sev))
    .sort((a, b) => ({ high: 0, med: 1, low: 2 }[a.sev] - { high: 0, med: 1, low: 2 }[b.sev]) || a.row - b.row);
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = L("이 필터에서는 발견한 것이 없습니다.", "Nothing found under this filter.");
    list.appendChild(li);
    return;
  }
  items.slice(0, 60).forEach((f) => {
    const row = rows[f.row - 1];
    const li = document.createElement("li");
    li.dataset.sev = f.sev;
    li.innerHTML = `<span class="sev" data-sev="${f.sev}">${sevLabel(f.sev)}</span>`
      + `<span class="finding__body"><span class="finding__head"><span class="finding__title">${esc(findingTitle(f, row))}</span>`
      + `<span class="finding__line">${L("행", "Row")} ${esc(row ? row.no : f.no)} · ${esc(row ? row.line : f.line)}${L("번째 줄", " line")}</span></span>`
      + `<p class="finding__text">${esc(findingText(f, row))}</p></span>`;
    list.appendChild(li);
  });
  if (items.length > 60) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = L(`${items.length - 60}건을 더 있습니다. CSV로 내려받아 보세요.`, `${items.length - 60} more findings. Download the CSV to see all.`);
    list.appendChild(li);
  }
}

function statusOf(row) {
  const s = row.score;
  return s >= 90 ? "ok" : s >= 75 ? "watch" : "tight";
}

function renderChart(res) {
  const chart = $("#row-chart");
  chart.innerHTML = "";
  res.rows.forEach((r) => {
    const row = document.createElement("div");
    row.className = "srow";
    row.dataset.status = statusOf(r);
    const v = VLABEL[EN ? "en" : "ko"][r.verdict] || "";
    row.innerHTML = `<span class="srow__name">${esc(r.no)}</span>`
      + `<span class="srow__track"><i style="width:${r.score}%"></i></span>`
      + `<span class="srow__val">${r.score} · ${esc(v)}</span>`;
    row.title = `${r.giver} — ${v} ${r.score}`;
    chart.appendChild(row);
  });
  $("#k-rows").textContent = fmtInt(res.stats.total);
  $("#k-over").textContent = fmtInt(res.stats.overCount);
  $("#k-direct").textContent = fmtInt(res.stats.directCount);
  $("#k-process").textContent = fmtInt(res.stats.processCount);
}

const CODE_GROUP = {
  relation: ["direct_interest"], limit: ["over_limit", "once_over", "year_over", "security"],
  combined: ["combined_over", "combined_condolence"], process: ["process"],
};

function renderTable(res) {
  const body = $("#ident-table tbody");
  body.innerHTML = "";
  const rows = res.rows.filter((r) => {
    if (state.code === "all") return true;
    return (r.findings || []).some((f) => CODE_GROUP[state.code].includes(f.code));
  });
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    const limit = r.limit != null && r.limit > 0 ? money(r.limit) : L("받을 수 없음", "not acceptable");
    tr.innerHTML = `<td class="name">${esc(r.giver || "—")}</td>`
      + `<td>${esc(r.item ? (EN ? r.item.en : r.item.ko) : r.itemRaw || "—")}</td>`
      + `<td class="num">${money(r.value)} <span style="color:var(--faint)">/ ${esc(limit)}</span></td>`
      + `<td><span class="dot" style="background:${r.verdict === "allowed" ? "var(--ok)" : r.verdict === "cleared" ? "var(--navy)" : r.verdict === "review" ? "#a8741c" : "var(--signal)"}"></span>${esc(vlabel(r.verdict))}</td>`;
    body.appendChild(tr);
  });
  $("#ident-note").textContent = `${fmtInt(rows.length)} / ${fmtInt(res.rows.length)}${L("건", "")}`;
  $("#ident-hint").textContent = rows.length
    ? L("가액/한도에서 한도가 ‘받을 수 없음’인 품목은 액수와 관계없이 받을 수 없습니다.", "Where the ceiling reads “not acceptable”, the item cannot be accepted at any amount.")
    : L("이 필터에 맞는 건이 없습니다.", "No case matches this filter.");
}

/* ── 보고서·내보내기 ─────────────────────────────────────────────────── */
function reportLines(res) {
  const s = res.stats;
  const top = res.providerRows.filter((p) => p.over);
  const lines = [];
  if (EN) {
    lines.push(`Giftgate verdict — ${s.total} cases: ${s.allowed} allowed, ${s.review} for review, ${s.prohibited} not allowed, ${s.criminal} criminal risk, ${s.cleared} excused by report. Register score ${res.score.toFixed(1)} (${res.grade}).`);
    lines.push(`Look first at ${s.overCount} cases above a type ceiling, ${s.directCount} receipts from a direct-interest giver and ${s.processCount} prohibited receipts without a report or return.`);
    if (top.length) lines.push(`${top.length} giver(s) exceed the KRW 3m yearly limit — ${top.map((p) => `${p.name} ${money(p.total)}`).join(", ")}.`);
    lines.push(`Judged against Enforcement Decree Schedule 1 (meal 50,000; gift 50,000; agricultural 150,000, 300,000 in a holiday window; wedding or funeral money 50,000; wreath 100,000) and the 2026–2027 Seollal and Chuseok windows.`);
    lines.push("This report does not decide legality and does not replace an audit, investigation or disciplinary process.");
  } else {
    lines.push(`Giftgate 판정 — ${s.total}건 가운데 허용 ${s.allowed}건, 검토 ${s.review}건, 금지 ${s.prohibited}건, 형사 위험 ${s.criminal}건, 신고로 제외 ${s.cleared}건입니다. 대장 점수는 ${res.score.toFixed(1)}점(${res.grade})입니다.`);
    lines.push(`가액 초과 ${s.overCount}건, 직무 직접 이해관계 ${s.directCount}건, 신고·반환 누락 ${s.processCount}건을 먼저 보세요.`);
    if (top.length) lines.push(`회계연도 300만원을 넘은 제공자가 ${top.length}명 있습니다 — ${top.map((p) => `${p.name} ${money(p.total)}`).join(", ")}.`);
    lines.push("판정은 시행령 별표 1(음식 5만·선물 5만·농수산물 15만/명절 30만·축의금 5만·화환 10만)과 2026~2027년 설·추석 기간을 기준으로 했습니다.");
    lines.push("이 보고서는 수수의 적법성을 최종 판단하지 않으며 감사·수사·징계를 대신하지 않습니다.");
  }
  return lines;
}

function renderReport(res) {
  const list = $("#report-list");
  list.innerHTML = "";
  reportLines(res).forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    list.appendChild(li);
  });
  $("#report-note").textContent = `${fmtInt(res.rows.length)}${L("건", " cases")} · ${res.grade}`;
}

function download(name, text, mime) {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function buildMd(res) {
  const head = EN ? "# Giftgate verdict" : "# Giftgate 판정";
  return `${head}\n\n` + reportLines(res).map((l) => `- ${l}`).join("\n") + "\n\n"
    + (EN ? "| No | Giver | Item | Value | Verdict |\n| --- | --- | --- | --- | --- |\n" : "| 번호 | 제공자 | 품목 | 가액 | 판정 |\n| --- | --- | --- | --- | --- |\n")
    + res.rows.map((r) => `| ${r.no} | ${r.giver || "—"} | ${r.item ? (EN ? r.item.en : r.item.ko) : r.itemRaw} | ${r.value == null ? "—" : fmtInt(r.value)} | ${vlabel(r.verdict)} |`).join("\n") + "\n";
}

/* ── 연결 ─────────────────────────────────────────────────────────────── */
function boot() {
  $("#judge-sample").addEventListener("click", fillJudgeSample);
  $("#j-sample").addEventListener("click", fillJudgeSample);
  $("#j-run").addEventListener("click", runJudge);
  ["#j-relation", "#j-item", "#j-value", "#j-date", "#j-method", "#j-purpose"].forEach((sel) => {
    $(sel).addEventListener("change", runJudge);
    $(sel).addEventListener("input", runJudge);
  });
  ["#j-reported", "#j-returned"].forEach((sel) => {
    $(sel).addEventListener("click", () => {
      const el = $(sel);
      el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") === "true" ? "false" : "true");
      runJudge();
    });
  });

  $("#sample-bad").addEventListener("click", () => { $("#doc-text").value = SAMPLE("bad"); runRegister(SAMPLE("bad"), L("어긋난 표본", "flawed sample")); });
  $("#sample-bad-2")?.addEventListener("click", () => { $("#doc-text").value = SAMPLE("bad"); runRegister(SAMPLE("bad")); });
  $("#sample-clean").addEventListener("click", () => { $("#doc-text").value = SAMPLE("clean"); runRegister(SAMPLE("clean"), L("기준 안 표본", "clean sample")); });
  $("#run-btn").addEventListener("click", () => runRegister($("#doc-text").value, L("내 대장", "my register")));
  $("#clear-btn").addEventListener("click", () => { $("#doc-text").value = ""; setStatus(L("비었습니다", "Empty")); });
  $("#file-input").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { $("#doc-text").value = String(reader.result || ""); runRegister($("#doc-text").value, f.name); };
    reader.readAsText(f, "utf-8");
  });

  $$(".seg[data-sev]").forEach((b) => b.addEventListener("click", () => {
    state.sev = b.dataset.sev;
    $$(".seg[data-sev]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (state.result) renderFindings(state.result);
  }));
  $$(".seg2[data-code]").forEach((b) => b.addEventListener("click", () => {
    state.code = b.dataset.code;
    $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (state.result) renderTable(state.result);
  }));

  $("#copy-btn").addEventListener("click", async () => {
    if (!state.result) return;
    const text = reportLines(state.result).join("\n");
    try { await navigator.clipboard.writeText(text); $("#copy-btn").textContent = L("복사됨", "Copied"); setTimeout(() => { $("#copy-btn").textContent = L("문장 복사", "Copy text"); }, 1600); }
    catch { window.prompt(L("복사할 문장", "Text to copy"), text); }
  });
  $("#md-btn").addEventListener("click", () => state.result && download("giftgate-report.md", buildMd(state.result), "text/markdown;charset=utf-8"));
  $("#txt-btn").addEventListener("click", () => state.result && download("giftgate-report.txt", reportLines(state.result).join("\n") + "\n", "text/plain;charset=utf-8"));
  $("#json-btn").addEventListener("click", () => state.result && download("giftgate-report.json", JSON.stringify({
    tool: "Giftgate", version: "1.0.0", generated: new Date().toISOString(), score: state.result.score, grade: state.result.grade,
    stats: state.result.stats, axes: state.result.axes,
    rows: state.result.rows.map((r) => ({ no: r.no, date: isoDate(r.dateTs), giver: r.giver, relation: r.relation ? r.relation.key : null, item: r.item ? r.item.key : null, value: r.value, seasonal: r.seasonal, verdict: r.verdict, findings: r.findings.map((f) => f.code) })),
  }, null, 2), "application/json;charset=utf-8"));
  $("#csv-btn").addEventListener("click", () => state.result && download("giftgate-register.csv", toCsv(state.result, EN ? "en" : "ko"), "text/csv;charset=utf-8"));
  $("#print-btn").addEventListener("click", () => window.print());

  $("#doc-text").value = SAMPLE("bad");
  runRegister($("#doc-text").value, L("표본 대장", "sample register"));
  fillJudgeSample();
}

function fillJudgeSample() {
  $("#j-relation").value = "direct";
  $("#j-item").value = "gift";
  $("#j-value").value = "120000";
  $("#j-date").value = "2026-09-08";
  $("#j-method").value = "direct";
  $("#j-purpose").value = "courtesy";
  $("#j-reported").setAttribute("aria-pressed", "false");
  $("#j-returned").setAttribute("aria-pressed", "false");
  runJudge();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
