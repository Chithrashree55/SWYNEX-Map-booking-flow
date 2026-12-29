"""Optional UI checks: pip install playwright; playwright install chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    kwargs = {"headless": True}
    if os.environ.get("CHROMIUM_PATH"):
        kwargs["executable_path"] = os.environ["CHROMIUM_PATH"]
    browser = p.chromium.launch(**kwargs)
    page = browser.new_page(viewport={"width": 1280, "height": 1050})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "index.html").as_uri())
    assert page.locator("#records tr").count() == 24
    assert page.locator(".flow img").evaluate("(img) => img.complete && img.naturalWidth > 0")
    page.screenshot(path=str(root/"validation/dashboard.png"))
    page.get_by_role("button", name="Create booking").click()
    assert "Select both" in page.locator("#message").inner_text()
    assert page.locator("#records tr").count() == 24
    page.select_option("#service", "Repair")
    page.select_option("#slot", "14:00")
    page.get_by_role("button", name="Create booking").click()
    assert page.locator("#records tr").count() == 25
    assert "pending" in page.locator("#details").inner_text()
    page.get_by_role("button", name="Confirm booking").click()
    assert "open" in page.locator("#details").inner_text()
    page.get_by_role("button", name="Cancel booking").click()
    assert "cancelled" in page.locator("#details").inner_text()
    assert page.locator("#actions button").count() == 0
    page.screenshot(path=str(root/"validation/cancellation.png"))
    page.get_by_role("button", name="Reset simulation").click()
    assert page.locator("#records tr").count() == 24
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=str(root/"validation/mobile.png"))
    assert not errors, errors
    browser.close()
log = ("PASS: HTML loaded; 24 rows; diagram rendered.\nPASS: missing input displayed error; 24 rows unchanged.\n"
       "PASS: created pending booking; 25 rows; confirmed open; cancelled; no further action buttons.\n"
       "PASS: reset restored 24 rows.\nPASS: 390px mobile viewport has no page-level horizontal overflow.\n"
       "PASS: no uncaught page errors.\n")
(root/"validation/browser-log.txt").write_text(log, encoding="utf-8")
print(log)
