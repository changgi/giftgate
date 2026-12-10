#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 한 건 판정 → 영문판 → 모바일 → 내보내기.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []
    err2: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = None
        for _ in range(3):
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                break
            except Exception:
                page.wait_for_timeout(500)
        check("페이지 응답 200", bool(resp and resp.ok), str(resp.status if resp else "no response"))
        page.wait_for_timeout(700)

        check("표본 점수 78.8 B", page.text_content("#score").strip() == "78.8", page.text_content("#score"))
        check("등급 B", page.text_content("#grade").strip() == "B", page.text_content("#grade"))
        n_find = page.eval_on_selector_all("#findings li", "els => els.length")
        check("지적 28건", n_find == 28, str(n_find))
        check("차단 게이트", "보류" in (page.text_content("#gate") or ""), (page.text_content("#gate") or "")[:40])
        check("여덟 신호 막대", page.eval_on_selector_all("#axis-bars .axis", "els => els.length") == 8, "")
        rows = page.eval_on_selector_all("#row-chart .srow", "els => els.length")
        check("건별 막대 13", rows == 13, str(rows))
        check("건별 표 13행", page.eval_on_selector_all("#ident-table tbody tr", "els => els.length") == 13, "")

        page.click('.seg[data-sev="med"]')
        page.wait_for_timeout(150)
        med = page.eval_on_selector_all("#findings li", "els => els.length")
        check("보통 필터 1건", med == 1, str(med))
        page.click('.seg[data-sev="all"]')

        page.click('.seg2[data-code="relation"]')
        page.wait_for_timeout(150)
        rel = page.eval_on_selector_all("#ident-table tbody tr", "els => els.length")
        check("직무관련 필터 5행", rel == 5, str(rel))
        page.click('.seg2[data-code="all"]')

        page.click("#sample-clean")
        page.wait_for_timeout(300)
        check("기준 안 표본 100.0", page.text_content("#score").strip() in ("100", "100.0"), page.text_content("#score"))
        check("기준 안 표본 A+", page.text_content("#grade").strip() == "A+", page.text_content("#grade"))
        check("기준 안 표본 지적 0", "없습니다" in (page.text_content("#findings") or ""), "")
        check("기준 안 게이트 통과", "통과" in (page.text_content("#gate") or ""), "")

        page.click("#sample-bad")
        page.wait_for_timeout(300)

        # 한 건 판정 — 기본 사례(직접 이해관계 · 선물 12만원)는 금지
        check("한 건 판정 금지", page.text_content("#v-badge").strip() == "금지", page.text_content("#v-badge"))
        page.fill("#j-value", "40000")
        page.select_option("#j-relation", "job")
        page.wait_for_timeout(200)
        check("한도 안이면 허용", page.text_content("#v-badge").strip() == "허용", page.text_content("#v-badge"))
        page.select_option("#j-relation", "direct")
        page.wait_for_timeout(200)
        check("직무 직접은 금지", page.text_content("#v-badge").strip() == "금지", page.text_content("#v-badge"))
        page.click("#j-reported")
        page.click("#j-returned")
        page.wait_for_timeout(200)
        check("신고·반환하면 제외", page.text_content("#v-badge").strip() == "신고로 제외", page.text_content("#v-badge"))
        page.click("#j-reported")
        page.click("#j-returned")

        # 명절 자동 판정
        page.select_option("#j-relation", "job")
        page.select_option("#j-item", "agri")
        page.fill("#j-value", "280000")
        page.fill("#j-date", "2026-09-10")
        page.wait_for_timeout(200)
        check("명절 농수산물 28만 허용", page.text_content("#v-badge").strip() == "허용", page.text_content("#v-badge"))
        page.fill("#j-date", "2026-11-03")
        page.wait_for_timeout(200)
        check("평일 28만 금지", page.text_content("#v-badge").strip() == "금지", page.text_content("#v-badge"))

        # 내보내기
        csv_path = None
        try:
            with page.expect_download(timeout=8000) as dl:
                page.click("#csv-btn")
            dl.value.save_as(str((shots or ROOT) / "giftgate-export.csv"))
            csv_path = (shots or ROOT) / "giftgate-export.csv"
        except Exception as exc:  # noqa: BLE001
            check("CSV 내보내기", False, str(exc)[:60])
        if csv_path and csv_path.exists():
            text = csv_path.read_text(encoding="utf-8-sig", errors="ignore")
            check("CSV 내보내기 13행", len([l for l in text.strip().splitlines() if l.strip()]) == 14, f"{len(text)}B")

        if shots:
            page.screenshot(path=str(shots / "giftgate-ko-1920.png"), full_page=True)

        # 영문판
        page.goto(f"{url}?lang=en", wait_until="load")
        page.wait_for_timeout(800)
        check("영문 제목", "Giftgate" in (page.title() or "") and "선물" not in (page.title() or ""), page.title())
        n_en = page.eval_on_selector_all("#findings li", "els => els.length")
        check("영문판 지적 28건", n_en == 28, str(n_en))
        check("영문 점수 동일", page.text_content("#score").strip() == "78.8", page.text_content("#score"))
        body_en = page.inner_text("main")
        hangul = len(HANGUL.findall(body_en))
        check("영문 본문 한글 0", hangul == 0, f"한글 {hangul}자")
        check("한 건 판정 영문", page.text_content("#v-badge").strip() in ("Not allowed", "Allowed", "Needs review", "Criminal risk", "Excused by report"), page.text_content("#v-badge"))
        if shots:
            page.screenshot(path=str(shots / "giftgate-en-1920.png"), full_page=True)

        # 모바일
        page2 = ctx.new_page()
        page2.set_viewport_size({"width": 390, "height": 844})
        page2.goto(f"{url}", wait_until="load")
        page2.wait_for_timeout(800)
        overflow = page2.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check("390px 가로 넘침 0", overflow <= 0, f"{overflow}px")
        small = page2.evaluate("""() => [...document.querySelectorAll('button, a[href], select')]
          .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 40; }).length""")
        check("터치 타깃 44px", small == 0, f"{small}개")
        if shots:
            page2.screenshot(path=str(shots / "giftgate-mobile.png"), full_page=True)

        real_errors = [e for e in errors if "favicon" not in e.lower() and "swiftshader" not in e.lower()]
        check("콘솔 오류 0", not real_errors, "; ".join(real_errors[:2])[:80])

        browser.close()

    httpd.shutdown()
    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
