/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v3.0 런타임)
 *
 * 화면의 한국어 문자열을 그대로 키로 삼아 영어판으로 바꾼다. ?lang=en 링크·저장된 선택·
 * 브라우저 언어 순으로 언어를 정하고, 언어 바꿈 링크를 헤더에 끼워 넣는다.
 * 동적으로 그려지는 내용은 MutationObserver 로 다시 훑는다.
 */
(function () {
  'use strict';

  var DICT = {
"Giftgate — 이 선물, 받아도 되나": "Giftgate — can you accept this gift?",
"한 건 판정으로 바로 가기": "Skip to the single-case check",
"Giftgate 홈": "Giftgate home",
"청탁금지법 금품등 수수 판정": "Gifts and money under the Improper Solicitation Act",
"주요 섹션": "Main sections",
"한 건 판정": "Single case",
"대장": "Register",
"판정": "Verdict",
"건별": "By case",
"보고서": "Report",
"기준": "Rules",
"Gift gate · 시행령 별표 1": "Gift gate · Decree Schedule 1",
"이 선물,": "This gift,",
"받아도 되나": "can you accept it?",
"누가 주는지": "Who gives it",
"와": " and ",
"얼마인지": "how much",
"가 판정을 가릅니다. 직무와 직접 이해관계가 있으면 1만원짜리도 안 되고, 직무와 무관한 지인의 선물은 100만원까지만 됩니다. 음식 5만원, 선물 5만원, 농수산물 15만원(설·추석 앞뒤 30만원), 축의금 5만원(화환 10만원)이 시행령 별표 1의 가액입니다. 이 도구는 한 건을 바로 판정하고, 대장에 넣으면 어긋난 행을 번호로 짚습니다. 입력은 저장되지도 전송되지도 않습니다.": "decide the answer. A direct interest in your duties rules out even KRW 10,000, while a gift from someone unrelated to your work is allowed up to KRW 1m. The ceilings are KRW 50,000 for a meal, KRW 50,000 for a gift, KRW 150,000 for agricultural produce (KRW 300,000 around Seollal and Chuseok), KRW 50,000 for wedding or funeral money and KRW 100,000 for a wreath. This tool judges a single case at once, and points to the rows that fail in a register. Nothing you type is stored or sent.",
"사례로 판정하기": "Try the sample case",
"내 대장 검토": "Check my register",
"기준 보기": "View the rules",
"품목 유형": "item types",
"판정 갈래": "verdicts",
"판정 신호": "signals",
"전송": "sent",
"표본 금품 수수 판정 요약": "Sample gift receipt verdict summary",
"표본 · 추석 앞뒤 열세 건": "Sample · thirteen receipts around Chuseok",
"13행 · 11열": "13 rows · 11 fields",
"지적 28건": "28 findings",
"판정 분포 — 허용 4 · 금지 6 · 형사 위험 2 · 신고로 제외 1": "Verdict mix — 4 allowed · 6 not allowed · 2 criminal risk · 1 excused by report",
"허용": "Allowed",
"금지": "Not allowed",
"형사 위험": "Criminal risk",
"신고로 제외": "Excused by report",
"건": "Case",
"어긋난 자리": "Where it fails",
"건설사 김상무 · 선물": "Construction manager · gift",
"직무 직접 이해관계": "Direct interest in duties",
"농협 조합장 · 농수산물": "Cooperative chair · produce",
"28만원 (명절 30만원)": "KRW 280k (holiday KRW 300k)",
"물산 대표 · 봉투": "Trading CEO · envelope",
"120만원 (1회 100만원)": "KRW 1.2m (KRW 1m at once)",
"직무관련": "Job-related",
"상한 초과": "Above the ceiling",
"미신고": "Not reported",
"01 — 한 건 판정": "01 — Single case",
"한 건이면 바로 답이 나옵니다": "One case, one answer",
"받은 날, 준 사람과의 관계, 품목과 가액을 넣으세요. 날짜가 설·추석 앞 24일부터 뒤 5일 사이면 농수산물 한도를 30만원으로 올려 계산합니다. 판정은 허용·검토·금지·형사 위험·신고로 제외 다섯 갈래이고, 왜 그런지와 무엇을 해야 하는지를 함께 적습니다.": "Put in the date received, the relationship with the giver, and the item with its value. If the date falls between 24 days before and 5 days after Seollal or Chuseok, the agricultural ceiling rises to KRW 300,000. The verdict is allowed, for review, not allowed, criminal risk or excused by report — with the reason and the next step beside it.",
"사례 넣기": "Case details",
"관계": "Relationship",
"직무관련자 · 일반": "Job-related · general",
"직무관련자 · 직접 이해관계": "Job-related · direct interest",
"직무관련 공무원·임직원": "Job-related public official or staff",
"사적 친분 · 직무 무관": "Personal acquaintance · not job-related",
"친족": "Family",
"품목": "Item",
"선물": "Gift",
"음식물": "Meal",
"농수산물·가공품": "Agricultural product",
"농수산물 상품권": "Agricultural voucher",
"물품·용역상품권": "Goods or service voucher",
"축의금·조의금": "Wedding or funeral money",
"화환·조화": "Wreath or flowers",
"금액상품권·기프티콘": "Cash-value voucher or gift coupon",
"현금·유가증권": "Cash or securities",
"가액 (원)": "Value (KRW)",
"받은 날": "Date received",
"전달 방법": "Delivery method",
"직접 받음": "In person",
"택배·배송": "Delivery",
"배우자가 받음": "Received by spouse",
"두고 감": "Left behind",
"목적": "Purpose",
"사교·의례·부조": "Courtesy or condolence",
"원활한 직무수행": "Smooth performance of duties",
"위로·격려": "Comfort or encouragement",
"그 밖의 목적": "Another purpose",
"이미 처리한 일": "Already done",
"소속기관장에게 신고함": "Reported to the head of the institution",
"제공자에게 반환·거부 의사 표시함": "Returned or refused to the giver",
"판정하기": "Judge this case",
"사례 채우기": "Fill a sample case",
"같은 사람에게 올해 이미 받은 금액이 있으면 판정이 달라질 수 있습니다. 대장에 여러 건을 넣으면 연간 누계까지 계산합니다.": "If you have already received money from the same person this year, the verdict can change. A register with several receipts also totals the year.",
"직무관련자에게서 받은 선물입니다": "A gift from someone with a direct interest in your duties",
"가액 12만원 · 선물 한도 5만원": "Value KRW 120,000 · gift ceiling KRW 50,000",
"가액 / 한도": "Value / ceiling",
"120,000 / 50,000원": "120,000 / 50,000",
"다음 할 일": "Next steps",
"근거 — 청탁금지법 제8조, 시행령 제17조 및 별표 1.": "Basis — Act articles 8 and 9; Enforcement Decree article 17 and Schedule 1.",
"02 — 대장": "02 — Register",
"수수 한 건에 한 줄이면 됩니다": "One line per receipt is enough",
"머리글 한 줄과 수수 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 관계는 직무관련자·직접 이해관계·공무원·사적·친족으로, 품목은 선물·음식물·농수산물·축의금·화환·현금처럼 적습니다. 신고와 반환은 예/아니오로 적고, 가액은 원 단위 숫자나 “12만”처럼 적어도 됩니다. 명절 기간은 받은 날로 자동 판정하며, 택배는 발송일을 적으세요.": "A header line, then one line per receipt. Commas and tabs both work, and a table copied from Excel pastes straight in. Write the relationship as job-related, direct interest, public official, personal or family, and the item as gift, meal, produce, wedding money, wreath or cash. Write report and return as yes or no, and amounts as won figures or as 120k. The holiday window is read from the date received; for a delivery, enter the sending date.",
"금품등 수수 대장": "Gifts and money register",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 대장": "Sample — receipts that fail",
"표본 — 기준 안 대장": "Sample — receipts within the rules",
"비우기": "Clear",
"머리글 예 — 번호, 받은날, 제공자, 관계, 품목, 가액, 전달, 목적, 신고, 반환, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 대장은 브라우저 안에서만 읽습니다.": "Header example — no, received, giver, relationship, item, value, method, purpose, reported, returned, note. Similar column names are recognised; missing ones are skipped. The register is read inside the browser only.",
"03 — 판정": "03 — Verdict",
"이 대장은 기준 안인가": "Does this register hold to the rules?",
"여덟 신호는 각각 다른 자리를 봅니다. 관계·직무는 직무와 직접 이해관계인 사람에게서 받았는가, 1회 100만원과 연간 300만원은 넘지 않았는가, 유형별 가액은 시행령 별표 1 안인가, 같은 날 같은 사람에게 받은 음식·선물·경조사는 합산했는가, 금지에 해당하는데 신고·반환하지 않았는가, 명절 기간을 맞게 적용했는가, 제공자·날짜·품목·목적·처리 결과가 적혀 있는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere else. Relationship: was it received from someone with a direct interest in your duties? Was more than KRW 1m received at once or KRW 3m in the fiscal year? Is each type within Schedule 1? Were items from the same person on the same day added together? Was a prohibited receipt reported or returned? Was the holiday window applied correctly? Are the giver, date, item, purpose and outcome recorded? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"04 — 건별": "04 — By case",
"어느 건부터 다시 볼까": "Which case to look at first",
"막대 하나가 수수 한 건이고, 길이는 그 행이 관계·한도·합산·처리·기록에서 얼마나 걸렸는지입니다. 짧은 행은 “아직 결재에 올릴 수 없는 건”입니다. 직무관련과 상한 초과부터 손대면, 돌려보내야 할 건과 신고서만 쓰면 되는 건을 나눌 수 있습니다.": "One bar is one receipt, and its length is how much relationship, ceiling, combination, process and record that row lost. A short bar cannot yet go to approval. Starting with direct interests and ceilings above the limit separates what must be returned from what needs only a report.",
"건별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"수수 건": "receipts",
"가액 초과": "Above the ceiling",
"직무 직접": "Direct interest",
"제공자·품목·가액": "Giver, item, value",
"문제 유형 필터": "Issue filter",
"가액": "Value",
"합산": "Combined",
"신고·반환": "Report and return",
"제공자": "Giver",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 어느 한도와 어느 기간으로 보았는지를 함께 적습니다. 이 보고서는 수수의 적법성을 최종 판단하지 않고, 결재 전에 다시 볼 자리와 처리할 일을 정리할 뿐입니다.": "How many out of how many, and against which ceiling and which window. The report does not decide legality; it lists what to look at again and what to do before approval.",
"보고 문장": "Report sentences",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"A — 가액": "A — Amounts",
"품목마다 다른 다섯 개의 선": "Five lines, one per type",
"음식물 5만원, 선물 5만원, 농수산물·농수산가공품과 그 상품권 15만원(설·추석 앞 24일부터 뒤 5일까지는 30만원), 축의금·조의금 5만원, 화환·조화 10만원입니다. 물품·용역상품권은 선물로 봅니다. 금액상품권·기프티콘과 현금·유가증권은 가액과 관계없이 받을 수 없습니다.": "KRW 50,000 for a meal, KRW 50,000 for a gift, KRW 150,000 for agricultural produce and its vouchers (KRW 300,000 from 24 days before to 5 days after Seollal or Chuseok), KRW 50,000 for wedding or funeral money and KRW 100,000 for a wreath. Goods and service vouchers count as gifts. Cash-value vouchers, gift coupons and cash or securities cannot be accepted at any amount.",
"B — 합산": "B — Combination",
"같은 날, 같은 사람이면 더합니다": "Same day, same person: add it up",
"음식물·경조사비·선물 가운데 둘 이상을 함께 받으면 각각의 한도를 넘지 않으면서 그중 가장 높은 한도까지 합산합니다. 선물과 농수산물을 함께 받으면 15만원(명절 30만원), 축의금과 화환을 함께 받으면 10만원까지입니다. 이 도구는 같은 제공자·같은 날을 한 번의 수수로 묶어 계산합니다.": "When two or more of meal, condolence money and gift are received together, each must stay within its own ceiling and the total within the highest of them. A gift with produce is KRW 150,000 (KRW 300,000 in a holiday window); wedding money with a wreath is KRW 100,000. This tool groups the same giver on the same day as one receipt.",
"C — 사람": "C — People",
"직무와 직접 이해관계면 액수는 상관없습니다": "A direct interest makes the amount irrelevant",
"인·허가 신청인, 입찰 참여자, 인사·평가·감사 대상자처럼 직무와 직접 이해관계가 있으면 1만원짜리도 받을 수 없습니다. 직무와 관련이 없어도 같은 사람에게서 1회 100만원, 회계연도 300만원을 넘으면 형사처벌 대상입니다. 친족이 주는 금품은 청탁금지법 적용에서 빠집니다.": "Someone with a direct interest in your duties — an applicant for a permit, a bidder, a person you appraise or audit — cannot give even KRW 10,000. Even with no job relation, more than KRW 1m at once or KRW 3m in a fiscal year is a criminal matter. Gifts from family fall outside the Act.",
"D — 처리": "D — Process",
"받았다면 신고하고 돌려보냅니다": "Report it and send it back",
"수수 금지 금품을 받았거나 배우자가 받은 사실을 알게 되면 소속기관장에게 지체 없이 서면으로 신고하고, 제공자에게 반환하거나 거부 의사를 밝혀야 합니다. 신고하거나 반환한 공직자는 제재 대상에서 빠집니다. 이 도구는 신고·반환이 적힌 행을 “신고로 제외”로 표시합니다.": "A prohibited gift, or one received by your spouse, must be reported in writing to the head of your institution without delay and returned or refused. A public official who reports or returns is not subject to penalties. This tool marks such rows as excused by report.",
"E — 명절": "E — Holidays",
"설·추석 앞 24일, 뒤 5일": "24 days before, 5 days after",
"농수산물 30만원 한도는 설날·추석 전 24일부터 후 5일까지입니다. 2026년은 설 1월 24일~2월 22일, 추석 9월 1일~9월 30일이고, 2027년은 설 1월 14일~2월 12일, 추석 8월 22일~9월 20일입니다. 택배로 받은 선물은 발송일을 기준으로 봅니다.": "The KRW 300,000 produce ceiling runs from 24 days before to 5 days after Seollal or Chuseok. In 2026 that is 24 January–22 February and 1–30 September; in 2027, 14 January–12 February and 22 August–20 September. A delivered gift is counted from its sending date.",
"F — 한계": "F — Limits",
"이 도구가 하지 않는 일": "What this tool does not do",
"수수의 적법성이나 형사책임을 최종 판단하지 않고, 감사·수사·징계를 대신하지 않습니다. 기관이 더 엄격한 기준을 두었거나 지방자치단체 조례, 공직자윤리법의 재산등록 의무가 함께 적용되면 그 기준이 우선합니다. 판단이 어려운 건은 국민권익위원회 상담(110)으로 확인하세요.": "It does not decide legality or criminal liability, and does not replace an audit, investigation or disciplinary process. A stricter institutional rule, a local ordinance or the financial disclosure duty under the Public Servants Ethics Act prevails. For a hard case, ask the Anti-Corruption and Civil Rights Commission (110).",
"가액 범위 한눈에": "Amounts at a glance",
"시행령 별표 1 (2025.4.9. 개정)": "Decree Schedule 1 (amended 9 April 2025)",
"한도": "Ceiling",
"비고": "Note",
"50,000원": "KRW 50,000",
"제공자와 함께 하는 식사·다과·주류": "A meal, snacks or drinks shared with the giver",
"물품·물품상품권·용역상품권 포함": "Includes goods and service vouchers",
"농수산물·농수산가공품": "Agricultural or marine product",
"150,000원": "KRW 150,000",
"설·추석 앞 24일~뒤 5일에는 300,000원": "KRW 300,000 from 24 days before to 5 days after Seollal or Chuseok",
"화환·조화로 대신하면 100,000원": "KRW 100,000 when given as a wreath",
"100,000원": "KRW 100,000",
"축의금과 함께 받으면 합산 100,000원": "With wedding money, KRW 100,000 combined",
"받을 수 없음": "Not acceptable",
"유가증권으로 봅니다": "Treated as securities",
"친족이 주는 경우는 적용 제외": "Excluded when given by family",
"같은 사람 1회": "One receipt from one person",
"1,000,000원": "KRW 1,000,000",
"직무관련성과 무관하게 초과 금지": "Prohibited regardless of job relation",
"같은 사람 회계연도": "One fiscal year, one person",
"3,000,000원": "KRW 3,000,000",
"초과하면 형사처벌 대상": "A criminal matter if exceeded",
"기관이 정한 기준이 이보다 엄격하면 그 기준을 따릅니다. 이 표는 2026-12-10 기준 시행령을 옮긴 것이며, 개정되면 달라질 수 있습니다.": "A stricter institutional rule prevails. This table follows the decree in force on 10 December 2026 and may change.",
"낮은 점수는 “이 대장은 아직 결재 전 점검을 통과하지 못했다”는 뜻입니다. 점수는 행 수에 비례해 계산하므로, 표본처럼 열세 건 중 여덟 건이 신고 대상이면 크게 떨어집니다.": "A low score means the register has not passed the pre-approval check. The score is proportional to the rows, so a sample where eight of thirteen receipts need a report falls far.",
"청탁금지법 금품등 수수 판정 — 한 건은 바로, 대장은 여덟 신호로. 입력은 저장하지 않고 어디로도 보내지 않습니다.": "Giftgate — gifts and money under the Act, one case at a time or a whole register on eight signals. Nothing you enter is stored or sent.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"기준과 한도": "Rules and ceilings",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version"
};
  var TITLE_EN = "Giftgate — can you accept this gift?";
  var META_EN = {"og:locale": "en_US", "og:title": "Can you accept this gift?", "og:description": "Meal KRW 50,000, gift KRW 50,000, produce KRW 150,000 (KRW 300,000 in a holiday window), condolence KRW 50,000. Direct interest, KRW 1m at once and KRW 3m a year. One case at a time. Never sent.", "twitter:title": "Giftgate — can you accept this gift?", "twitter:description": "Direct interest, type ceilings, holiday windows, KRW 1m at once. Eight signals on gifts and money.", "og:image:alt": "Giftgate screen — a single gift verdict under the Improper Solicitation Act"};

  var KO = /[\uac00-\ud7af]/;
  var LS_KEY = 'i18n-lang';
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';

  function paramLang() {
    try {
      var v = String(new URLSearchParams(location.search).get('lang') || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }
  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }
  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }
  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return 'ko';
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return 'ko'; }
  }

  var q = paramLang();
  var lang = q || storedLang() || autoLang();
  if (q) remember(q);
  var isEN = lang === 'en';

  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j];
        var v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  function applyText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [];
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;
      var t = lookup(n.nodeValue);
      if (t != null) jobs.push([n, t]);
    }
    for (var i = 0; i < jobs.length; i++) jobs[i][0].nodeValue = jobs[i][1];
  }

  function applyAll() {
    if (!document.body) return;
    applyText(document.body);
    applyAttrs(document.body);
    if (isEN) {
      if (document.title) document.title = TITLE_EN;
      Object.keys(META_EN).forEach(function (k) {
        var sel = 'meta[property="' + k + '"],meta[name="' + k + '"]';
        var el = document.querySelector(sel);
        if (el) el.setAttribute('content', META_EN[k]);
      });
    }
  }

  function buildSwitch() {
    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }
    var box = document.createElement('span');
    box.className = 'lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : '언어');
    function hrefFor(l) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', l);
        return u.pathname + u.search;
      } catch (e) { return '?lang=' + l; }
    }
    box.innerHTML =
      '<a href="' + hrefFor('ko') + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true">/</span>' +
      '<a href="' + hrefFor('en') + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>';
    box.addEventListener('click', function (e) {
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });
    var css = '.lang-switch{display:inline-flex;align-items:center;gap:2px;margin-left:10px;font:700 12px/1 var(--mono,system-ui);letter-spacing:.04em}'
      + '.lang-switch a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:999px;color:var(--muted,#44524d);text-decoration:none}'
      + '.lang-switch a[aria-current="true"]{background:var(--navy-soft,#dde8e1);color:var(--navy,#1f3b33)}'
      + '.lang-switch .ls-sep{color:var(--rule,#c8d2cb)}';
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    if (host) host.appendChild(box); else document.body.appendChild(box);
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
