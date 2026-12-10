#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 노드를 영어와 짝지어 data/i18n-pairs.json 을 만든다.

사용법: python3 _mk_i18n.py          (누락·불일치 보고)
        python3 _mk_i18n.py --write  (data/i18n-pairs.json 을 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent

TITLE_EN = "Giftgate — can you accept this gift?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "Can you accept this gift?",
    "og:description": "Meal KRW 50,000, gift KRW 50,000, produce KRW 150,000 (KRW 300,000 in a holiday window), condolence KRW 50,000. Direct interest, KRW 1m at once and KRW 3m a year. One case at a time. Never sent.",
    "twitter:title": "Giftgate — can you accept this gift?",
    "twitter:description": "Direct interest, type ceilings, holiday windows, KRW 1m at once. Eight signals on gifts and money.",
    "og:image:alt": "Giftgate screen — a single gift verdict under the Improper Solicitation Act",
}

TR = {
    0: "Giftgate — can you accept this gift?",
    1: "Skip to the single-case check",
    2: "Giftgate home",
    3: "Gifts and money under the Improper Solicitation Act",
    4: "Main sections",
    5: "Single case",
    6: "Register",
    7: "Verdict",
    8: "By case",
    9: "Report",
    10: "Rules",
    11: "Gift gate · Decree Schedule 1",
    12: "This gift,",
    13: "can you accept it?",
    14: "Who gives it",
    15: " and ",
    16: "how much",
    17: "decide the answer. A direct interest in your duties rules out even KRW 10,000, while a gift from someone unrelated to your work is allowed up to KRW 1m. The ceilings are KRW 50,000 for a meal, KRW 50,000 for a gift, KRW 150,000 for agricultural produce (KRW 300,000 around Seollal and Chuseok), KRW 50,000 for wedding or funeral money and KRW 100,000 for a wreath. This tool judges a single case at once, and points to the rows that fail in a register. Nothing you type is stored or sent.",
    18: "Try the sample case",
    19: "Check my register",
    20: "View the rules",
    21: "item types",
    22: "verdicts",
    23: "signals",
    24: "sent",
    25: "Sample gift receipt verdict summary",
    26: "Sample · thirteen receipts around Chuseok",
    27: "13 rows · 11 fields",
    28: "28 findings",
    29: "Verdict mix — 4 allowed · 6 not allowed · 2 criminal risk · 1 excused by report",
    30: "Allowed",
    31: "Not allowed",
    32: "Criminal risk",
    33: "Excused by report",
    34: "Case",
    35: "Where it fails",
    36: "Construction manager · gift",
    37: "Direct interest in duties",
    38: "Cooperative chair · produce",
    39: "KRW 280k (holiday KRW 300k)",
    40: "Trading CEO · envelope",
    41: "KRW 1.2m (KRW 1m at once)",
    42: "Job-related",
    43: "Above the ceiling",
    44: "Not reported",
    45: "01 — Single case",
    46: "One case, one answer",
    47: "Put in the date received, the relationship with the giver, and the item with its value. If the date falls between 24 days before and 5 days after Seollal or Chuseok, the agricultural ceiling rises to KRW 300,000. The verdict is allowed, for review, not allowed, criminal risk or excused by report — with the reason and the next step beside it.",
    48: "Case details",
    49: "Relationship",
    50: "Job-related · general",
    51: "Job-related · direct interest",
    52: "Job-related public official or staff",
    53: "Personal acquaintance · not job-related",
    54: "Family",
    55: "Item",
    56: "Gift",
    57: "Meal",
    58: "Agricultural product",
    59: "Agricultural voucher",
    60: "Goods or service voucher",
    61: "Wedding or funeral money",
    62: "Wreath or flowers",
    63: "Cash-value voucher or gift coupon",
    64: "Cash or securities",
    65: "Value (KRW)",
    66: "Date received",
    67: "Delivery method",
    68: "In person",
    69: "Delivery",
    70: "Received by spouse",
    71: "Left behind",
    72: "Purpose",
    73: "Courtesy or condolence",
    74: "Smooth performance of duties",
    75: "Comfort or encouragement",
    76: "Another purpose",
    77: "Already done",
    78: "Reported to the head of the institution",
    79: "Returned or refused to the giver",
    80: "Judge this case",
    81: "Fill a sample case",
    82: "If you have already received money from the same person this year, the verdict can change. A register with several receipts also totals the year.",
    83: "A gift from someone with a direct interest in your duties",
    84: "Value KRW 120,000 · gift ceiling KRW 50,000",
    85: "Value / ceiling",
    86: "120,000 / 50,000",
    87: "Next steps",
    88: "Basis — Act articles 8 and 9; Enforcement Decree article 17 and Schedule 1.",
    89: "02 — Register",
    90: "One line per receipt is enough",
    91: "A header line, then one line per receipt. Commas and tabs both work, and a table copied from Excel pastes straight in. Write the relationship as job-related, direct interest, public official, personal or family, and the item as gift, meal, produce, wedding money, wreath or cash. Write report and return as yes or no, and amounts as won figures or as 120k. The holiday window is read from the date received; for a delivery, enter the sending date.",
    92: "Gifts and money register",
    93: "Choose a register file",
    94: "Sample — receipts that fail",
    95: "Sample — receipts within the rules",
    96: "Clear",
    97: "Header example — no, received, giver, relationship, item, value, method, purpose, reported, returned, note. Similar column names are recognised; missing ones are skipped. The register is read inside the browser only.",
    98: "03 — Verdict",
    99: "Does this register hold to the rules?",
    100: "Each of the eight signals looks somewhere else. Relationship: was it received from someone with a direct interest in your duties? Was more than KRW 1m received at once or KRW 3m in the fiscal year? Is each type within Schedule 1? Were items from the same person on the same day added together? Was a prohibited receipt reported or returned? Was the holiday window applied correctly? Are the giver, date, item, purpose and outcome recorded? Each signal loses points in proportion to the rows it catches.",
    101: "Register score",
    102: "High",
    103: "Medium",
    104: "Low",
    105: "Eight signals",
    106: "What was found",
    107: "Severity filter",
    108: "All",
    109: "04 — By case",
    110: "Which case to look at first",
    111: "One bar is one receipt, and its length is how much relationship, ceiling, combination, process and record that row lost. A short bar cannot yet go to approval. Starting with direct interests and ceilings above the limit separates what must be returned from what needs only a report.",
    112: "Row completeness",
    113: "90 and above",
    114: "75–90",
    115: "Below 75",
    116: "receipts",
    117: "Above the ceiling",
    118: "Direct interest",
    119: "Giver, item, value",
    120: "Issue filter",
    121: "Value",
    122: "Combined",
    123: "Report and return",
    124: "Giver",
    125: "05 — Report",
    126: "Put the conditions beside the numbers",
    127: "How many out of how many, and against which ceiling and which window. The report does not decide legality; it lists what to look at again and what to do before approval.",
    128: "Report sentences",
    129: "Copy text",
    130: "Save Markdown",
    131: "Save TXT",
    132: "Save JSON",
    133: "Save CSV",
    134: "Print · PDF",
    135: "06 — Rules",
    136: "What is counted, and what is not",
    137: "A — Amounts",
    138: "Five lines, one per type",
    139: "KRW 50,000 for a meal, KRW 50,000 for a gift, KRW 150,000 for agricultural produce and its vouchers (KRW 300,000 from 24 days before to 5 days after Seollal or Chuseok), KRW 50,000 for wedding or funeral money and KRW 100,000 for a wreath. Goods and service vouchers count as gifts. Cash-value vouchers, gift coupons and cash or securities cannot be accepted at any amount.",
    140: "B — Combination",
    141: "Same day, same person: add it up",
    142: "When two or more of meal, condolence money and gift are received together, each must stay within its own ceiling and the total within the highest of them. A gift with produce is KRW 150,000 (KRW 300,000 in a holiday window); wedding money with a wreath is KRW 100,000. This tool groups the same giver on the same day as one receipt.",
    143: "C — People",
    144: "A direct interest makes the amount irrelevant",
    145: "Someone with a direct interest in your duties — an applicant for a permit, a bidder, a person you appraise or audit — cannot give even KRW 10,000. Even with no job relation, more than KRW 1m at once or KRW 3m in a fiscal year is a criminal matter. Gifts from family fall outside the Act.",
    146: "D — Process",
    147: "Report it and send it back",
    148: "A prohibited gift, or one received by your spouse, must be reported in writing to the head of your institution without delay and returned or refused. A public official who reports or returns is not subject to penalties. This tool marks such rows as excused by report.",
    149: "E — Holidays",
    150: "24 days before, 5 days after",
    151: "The KRW 300,000 produce ceiling runs from 24 days before to 5 days after Seollal or Chuseok. In 2026 that is 24 January–22 February and 1–30 September; in 2027, 14 January–12 February and 22 August–20 September. A delivered gift is counted from its sending date.",
    152: "F — Limits",
    153: "What this tool does not do",
    154: "It does not decide legality or criminal liability, and does not replace an audit, investigation or disciplinary process. A stricter institutional rule, a local ordinance or the financial disclosure duty under the Public Servants Ethics Act prevails. For a hard case, ask the Anti-Corruption and Civil Rights Commission (110).",
    155: "Amounts at a glance",
    156: "Decree Schedule 1 (amended 9 April 2025)",
    157: "Ceiling",
    158: "Note",
    159: "KRW 50,000",
    160: "A meal, snacks or drinks shared with the giver",
    161: "Includes goods and service vouchers",
    162: "Agricultural or marine product",
    163: "KRW 150,000",
    164: "KRW 300,000 from 24 days before to 5 days after Seollal or Chuseok",
    165: "KRW 100,000 when given as a wreath",
    166: "KRW 100,000",
    167: "With wedding money, KRW 100,000 combined",
    168: "Not acceptable",
    169: "Treated as securities",
    170: "Excluded when given by family",
    171: "One receipt from one person",
    172: "KRW 1,000,000",
    173: "Prohibited regardless of job relation",
    174: "One fiscal year, one person",
    175: "KRW 3,000,000",
    176: "A criminal matter if exceeded",
    177: "A stricter institutional rule prevails. This table follows the decree in force on 10 December 2026 and may change.",
    178: "A low score means the register has not passed the pre-approval check. The score is proportional to the rows, so a sample where eight of thirteen receipts need a report falls far.",
    179: "Giftgate — gifts and money under the Act, one case at a time or a whole register on eight signals. Nothing you enter is stored or sent.",
    180: "Footer links",
    181: "GitHub repository",
    182: "Rules and ceilings",
    183: "MIT licence",
    184: "Made by",
    185: "© 2026 Song Chang-gi · MIT License · no personal data",
    186: "Version",
}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


def main() -> int:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    p = P()
    p.feed(html)
    nodes = list(dict.fromkeys(p.nodes))
    (ROOT / "data/_nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=0), encoding="utf-8")
    missing = [i for i in range(len(nodes)) if i not in TR]
    extra = [i for i in TR if i >= len(nodes)]
    print(f"nodes={len(nodes)} translated={len(TR)} missing={len(missing)} extra={extra}")
    for i in missing[:10]:
        print("  missing", i, nodes[i][:60])
    if missing or extra:
        return 1
    pairs = {nodes[i]: TR[i] for i in range(len(nodes))}
    data = {"title_en": TITLE_EN, "meta_en": META_EN, "dict": pairs}
    if "--write" in sys.argv:
        (ROOT / "data/i18n-pairs.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        runtime = (ROOT / "data/i18n-runtime.js").read_text(encoding="utf-8")
        out = runtime.replace("__DICT__", json.dumps(pairs, ensure_ascii=False, indent=0))
        out = out.replace("__TITLE_EN__", json.dumps(TITLE_EN, ensure_ascii=False))
        out = out.replace("__META_EN__", json.dumps(META_EN, ensure_ascii=False))
        (ROOT / "i18n.js").write_text(out, encoding="utf-8")
        print("written data/i18n-pairs.json and i18n.js:", len(pairs), "pairs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
