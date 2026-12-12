"""Browser QA for the real registry, using Playwright (test-only dependency)."""
import csv
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/entities.json").read_text())
PORT = int(os.environ.get("MEXORA_TEST_PORT", "8765"))
URL = f"http://127.0.0.1:{PORT}/"

def run():
    with sync_playwright() as p:
        options = {"headless": True}
        if os.environ.get("CHROMIUM_PATH"):
            options["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = p.chromium.launch(**options)
        page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(URL)
        expect(page.locator("#result-count")).to_have_text(f"{len(DATA)} of {len(DATA)} records")
        expect(page.locator("#results article")).to_have_count(min(36, len(DATA)))
        expect(page.locator("#coverage-summary details")).to_have_count(32)
        page.locator("#next").click()
        expect(page.locator("#page")).to_have_text(f"2 / {(len(DATA)+35)//36}")
        page.locator("#prev").click()
        page.locator("#state").select_option("Jalisco")
        count = sum(any(l.get("state") == "Jalisco" for l in e["locations"]) for e in DATA)
        expect(page.locator("#result-count")).to_have_text(f"{count} of {len(DATA)} records")
        expect(page.locator("#analysis-count")).to_have_text(f"{count} matching records")
        with page.expect_download() as dl:
            page.locator("#export-json").click()
        bundle = json.loads(Path(dl.value.path()).read_text())
        assert len(bundle["entities"]) == count
        ids = {e["id"] for e in bundle["entities"]}
        assert all(r["from_id"] in ids and r["to_id"] in ids for r in bundle["relationships"])
        with page.expect_download() as dl:
            page.locator("#export-csv").click()
        with open(dl.value.path(), newline="", encoding="utf-8") as stream:
            assert len(list(csv.DictReader(stream))) == count
        page.locator("#q").fill("__no_matching_entity__")
        expect(page.locator("#result-count")).to_have_text(f"0 of {len(DATA)} records")
        expect(page.locator("#export-json")).to_be_disabled()
        page.get_by_role("button", name="Clear filters").click()
        page.locator("#q").fill("event-posadev-2026")
        page.get_by_role("button", name="View profile: Posadev 2026", exact=True).click()
        expect(page.get_by_role("dialog")).to_be_visible()
        expect(page.locator("#profile-content")).to_contain_text("Announcement only")
        expect(page.locator("#profile-content")).to_contain_text("Claim-level evidence")
        page.locator("#profile-content details summary").first.click()
        page.get_by_role("button", name="Open related profile").first.click()
        expect(page.locator("#profile-title")).not_to_have_text("Posadev 2026")
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).not_to_be_visible()
        page.get_by_role("button", name="Clear filters").click()
        page.locator("#network-center").select_option("event-posadev-2026")
        expect(page.locator("#network-diagram svg")).to_be_visible()
        expect(page.locator("#network-list .network-row").first).to_be_visible()
        page.locator("#network-direction").select_option("incoming")
        expect(page.locator("#network-list .network-row summary").first).to_contain_text("Incoming")
        page.locator("#network-direction").select_option("all")
        page.locator("#network-list .network-row").first.get_by_role("button", name="Explore connections").click()
        expect(page.locator("#network-center")).not_to_have_value("event-posadev-2026")
        expect(page.locator("#atlas-map svg path")).to_have_count(32)
        expect(page.locator("#atlas-list button")).to_have_count(32)
        page.locator('#atlas-list button[data-state="Jalisco"]').click()
        expect(page.locator("#state")).to_have_value("Jalisco")
        expect(page.locator("#atlas-map path.selected")).to_have_count(1)
        page.locator("#atlas-unknown").click()
        expect(page.locator("#state")).to_have_value("__unknown")
        page.locator("#atlas-clear").click()
        expect(page.locator("#state")).to_have_value("")
        expect(page.locator("#op-results .opportunity").first).to_be_visible()
        page.locator("#op-kind").select_option("funding")
        expect(page.locator('#op-results [data-opportunity="coecytjal-ies-ci-2026-2027"]')).to_be_visible()
        page.locator("#op-kind").select_option("")
        page.locator("#op-query").fill("linuxeros")
        expect(page.locator('#op-results [data-opportunity="linuxeros-join"]')).to_be_visible()
        page.locator('#op-results [data-opportunity="linuxeros-join"]').get_by_role("button", name="View institution").click()
        expect(page.locator("#profile-content")).to_contain_text("Participation opportunities")
        page.keyboard.press("Escape")
        page.locator("#op-query").fill("")
        for width in (390, 768, 1440):
            page.set_viewport_size({"width": width, "height": 900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"horizontal overflow at {width}"
        page.emulate_media(color_scheme="dark")
        assert page.evaluate("getComputedStyle(document.body).backgroundColor") != ""
        assert not errors, errors
        browser.close()
        print("Browser QA passed: search, filters, pagination, profiles, exports, coverage, responsive widths.")

if __name__ == "__main__":
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for attempt in range(50):
            try:
                with urlopen(URL, timeout=1):
                    break
            except OSError:
                time.sleep(.1)
        else:
            raise RuntimeError("Preview server did not start")
        run()
    finally:
        server.terminate()
        server.wait(timeout=10)
