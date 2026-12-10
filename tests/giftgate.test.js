import { describe, it, expect } from "vitest";
import {
  analyze, judge, parseTable, parseMoney, parseDate, isoDate, seasonalWindowFor,
  itemLimit, relationOf, itemOf, purposeOf, methodOf, pick, toCsv, truthy,
  RELATIONS, ITEMS, LIMIT, AXES,
} from "../assets/giftgate.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const bad = analyze(parseTable(SAMPLE_BAD_KO).rows);
const clean = analyze(parseTable(SAMPLE_CLEAN_KO).rows);
const badEn = analyze(parseTable(SAMPLE_BAD_EN).rows);
const cleanEn = analyze(parseTable(SAMPLE_CLEAN_EN).rows);

describe("값 해석", () => {
  it("금액을 원·만·억 표기에서 읽는다", () => {
    expect(parseMoney("120,000")).toBe(120000);
    expect(parseMoney("12만")).toBe(120000);
    expect(parseMoney("1억 5천만")).toBe(150000000);
    expect(parseMoney("5만원")).toBe(50000);
    expect(parseMoney("")).toBeNull();
    expect(parseMoney("없음")).toBeNull();
  });

  it("날짜 세 가지 표기를 같은 값으로 읽는다", () => {
    expect(parseDate("2026-09-08")).toBe(Date.UTC(2026, 8, 8));
    expect(parseDate("2026.9.8")).toBe(Date.UTC(2026, 8, 8));
    expect(parseDate("2026년 9월 8일")).toBe(Date.UTC(2026, 8, 8));
    expect(isoDate(parseDate("2026-09-08"))).toBe("2026-09-08");
  });

  it("신고·반환 표기를 예/아니오와 Y/N 모두 읽는다", () => {
    expect(truthy("예")).toBe(true);
    expect(truthy("Y")).toBe(true);
    expect(truthy("아니오")).toBe(false);
    expect(truthy("")).toBe(false);
  });
});

describe("명절 기간", () => {
  it("설·추석 앞 24일부터 뒤 5일까지를 잡는다", () => {
    expect(seasonalWindowFor(parseDate("2026-09-08"))).toBeTruthy();
    expect(seasonalWindowFor(parseDate("2026-09-01"))).toBeTruthy();
    expect(seasonalWindowFor(parseDate("2026-09-30"))).toBeTruthy();
    expect(seasonalWindowFor(parseDate("2026-08-31"))).toBeNull();
    expect(seasonalWindowFor(parseDate("2026-10-01"))).toBeNull();
    expect(seasonalWindowFor(parseDate("2026-11-03"))).toBeNull();
    expect(seasonalWindowFor(parseDate("2027-01-14"))).toBeTruthy();
    expect(seasonalWindowFor(parseDate("2027-02-13"))).toBeNull();
  });

  it("농수산물 한도는 명절에 30만원으로 오른다", () => {
    expect(itemLimit("agri", false)).toBe(150000);
    expect(itemLimit("agri", true)).toBe(300000);
    expect(itemLimit("gift", true)).toBe(50000);
    expect(itemLimit("wreath", true)).toBe(100000);
    expect(itemLimit("cash", true)).toBe(0);
  });
});

describe("표기 읽기", () => {
  it("관계는 직접 이해관계를 일반보다 먼저 읽는다", () => {
    expect(relationOf("직무관련자 · 직접 이해관계").key).toBe("direct");
    expect(relationOf("직무관련자 · 일반").key).toBe("job");
    expect(relationOf("Job-related · general").key).toBe("job");
    expect(relationOf("Personal acquaintance · not job-related").key).toBe("private");
    expect(relationOf("친족").key).toBe("family");
    expect(relationOf("모르는 말")).toBeNull();
  });

  it("품목 아홉 가지와 영어 표기를 읽는다", () => {
    expect(itemOf("농수산물·가공품").key).toBe("agri");
    expect(itemOf("Agricultural product").key).toBe("agri");
    expect(itemOf("Wedding money").key).toBe("moneyGift");
    expect(itemOf("Cash").key).toBe("cash");
    expect(itemOf("Gift coupon").key).toBe("amountVoucher");
    expect(itemOf("물품·용역상품권").key).toBe("voucher");
    expect(itemOf("Wreath").key).toBe("wreath");
  });

  it("목적과 전달 방법을 읽는다", () => {
    expect(purposeOf("사교·의례·부조").key).toBe("courtesy");
    expect(purposeOf("기타").key).toBe("other");
    expect(methodOf("택배").key).toBe("delivery");
    expect(pick(ITEMS, "없는 품목")).toBeNull();
  });
});

describe("한 건 판정", () => {
  const base = { relation: "job", item: "gift", value: 40000, date: "2026-11-03", method: "direct", purpose: "courtesy" };

  it("한도 안이면 허용", () => {
    expect(judge(base).status).toBe("allowed");
  });

  it("한도를 넘으면 금지", () => {
    const v = judge({ ...base, value: 60000 });
    expect(v.status).toBe("prohibited");
    expect(v.reasons.some((r) => r.code === "over_limit")).toBe(true);
  });

  it("직무 직접 이해관계는 액수와 무관하게 금지", () => {
    const v = judge({ ...base, relation: "direct", value: 10000 });
    expect(v.status).toBe("prohibited");
    expect(v.reasons.some((r) => r.code === "direct_interest")).toBe(true);
  });

  it("현금·금액상품권은 액수와 무관하게 금지", () => {
    expect(judge({ ...base, item: "cash", value: 10000 }).status).toBe("prohibited");
    expect(judge({ ...base, item: "amountVoucher", value: 5000 }).status).toBe("prohibited");
  });

  it("친족이 주는 금품은 적용 제외", () => {
    expect(judge({ ...base, relation: "family", item: "cash", value: 300000 }).status).toBe("allowed");
  });

  it("사적 친분은 100만원을 넘을 때만 문제된다", () => {
    expect(judge({ ...base, relation: "private", value: 180000 }).status).toBe("allowed");
    expect(judge({ ...base, relation: "private", value: 1200000 }).status).toBe("criminal");
  });

  it("1회 100만원 초과는 형사 위험", () => {
    const v = judge({ ...base, value: 1200000 });
    expect(v.status).toBe("criminal");
    expect(v.reasons.some((r) => r.code === "once_over")).toBe(true);
  });

  it("연간 누계 300만원 초과를 판정한다", () => {
    const v = judge({ ...base, value: 2000000 }, { priorYear: 1200000 });
    expect(v.status).toBe("criminal");
    expect(v.reasons.some((r) => r.code === "year_over")).toBe(true);
  });

  it("신고·반환하면 제재에서 빠진다", () => {
    const v = judge({ ...base, relation: "direct", value: 120000, reported: true, returned: true });
    expect(v.status).toBe("cleared");
  });

  it("명절 기간에는 농수산물 30만원까지 허용", () => {
    expect(judge({ ...base, item: "agri", value: 280000, date: "2026-09-10" }).status).toBe("allowed");
    expect(judge({ ...base, item: "agri", value: 280000, date: "2026-11-03" }).status).toBe("prohibited");
  });
});

describe("표본 대장", () => {
  it("어긋난 표본 — 78.8 B, 지적 28건", () => {
    expect(bad.score).toBe(78.8);
    expect(bad.grade).toBe("B");
    expect(bad.findings.length).toBe(28);
    expect(bad.blocked).toBe(true);
    expect(bad.stats).toMatchObject({
      total: 13, allowed: 4, review: 0, prohibited: 6, criminal: 2, cleared: 1,
      overCount: 3, directCount: 5, processCount: 8, valueSum: 4415000,
    });
    expect(bad.counts).toEqual({ high: 25, med: 1, low: 2 });
  });

  it("기준 안 표본 — 100.0 A+, 지적 0건", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.blocked).toBe(false);
    expect(clean.stats.allowed).toBe(8);
  });

  it("영문 표본도 같은 수치를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(badEn.stats).toEqual(bad.stats);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
  });

  it("같은 날 같은 제공자의 품목을 합산한다", () => {
    const rows = parseTable(`번호,받은날,제공자,관계,품목,가액,전달,목적,신고,반환
1,2026-10-21,박과장,직무관련자 · 일반,물품·용역상품권,50000,직접,원활한 직무수행,아니오,아니오
2,2026-10-21,박과장,직무관련자 · 일반,음식물,45000,직접,원활한 직무수행,아니오,아니오`).rows;
    const r = analyze(rows);
    expect(r.findings.some((f) => f.code === "combined_over")).toBe(true);
    expect(r.rows.every((x) => x.verdict === "prohibited")).toBe(true);
  });

  it("축의금과 화환을 함께 받으면 10만원까지", () => {
    const rows = parseTable(`번호,받은날,제공자,관계,품목,가액,전달,목적,신고,반환
1,2026-11-03,이사장,직무관련자 · 일반,축의금,50000,직접,사교·의례,아니오,아니오
2,2026-11-03,이사장,직무관련자 · 일반,화환·조화,80000,직접,사교·의례,아니오,아니오`).rows;
    const r = analyze(rows);
    expect(r.findings.some((f) => f.code === "combined_condolence")).toBe(true);
  });

  it("신고·반환한 금지 건은 차단에서 빠진다", () => {
    const rows = parseTable(`번호,받은날,제공자,관계,품목,가액,전달,목적,신고,반환
1,2026-09-08,김상무,직무관련자 · 직접 이해관계,선물,120000,직접,사교·의례,예,예`).rows;
    const r = analyze(rows);
    expect(r.rows[0].verdict).toBe("cleared");
    expect(r.blocked).toBe(false);
  });

  it("빈 줄·모르는 열을 견딘다", () => {
    const rows = parseTable("번호,받은날,제공자,관계,품목,가액,모르는열\n\n1,2026-11-03,김,친족,선물,30000,x").rows;
    expect(rows.length).toBe(1);
    expect(rows[0].giver).toBe("김");
  });
});

describe("내보내기와 축", () => {
  it("CSV 머리글과 행 수", () => {
    const csv = toCsv(bad, "ko");
    expect(csv.split("\n")[0]).toContain("번호");
    expect(csv.trim().split("\n").length).toBe(14);
    expect(toCsv(bad, "en").split("\n")[0]).toContain("No");
  });

  it("여덟 신호의 합은 100", () => {
    expect(AXES.reduce((a, x) => a + x.max, 0)).toBe(100);
  });

  it("한도 상수는 시행령 별표 1과 같다", () => {
    expect(LIMIT).toMatchObject({ meal: 50000, gift: 50000, agri: 150000, agriSeasonal: 300000, moneyGift: 50000, wreath: 100000, once: 1000000, year: 3000000 });
  });

  it("관계·품목 목록에 중복 키가 없다", () => {
    expect(new Set(RELATIONS.map((r) => r.key)).size).toBe(RELATIONS.length);
    expect(new Set(ITEMS.map((i) => i.key)).size).toBe(ITEMS.length);
  });
});
