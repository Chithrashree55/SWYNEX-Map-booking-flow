"""Create working data from the original CSV, with schema and JSON parity checks."""
import csv, json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
with (root / "inputs/practice-data(4).csv").open(newline="", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    fields = ["booking_id", "service", "slot", "status", "technician"]
    assert reader.fieldnames == fields
    rows = list(reader)
assert len(rows) == 24 and len({r["booking_id"] for r in rows}) == len(rows)
assert all(r[k] for r in rows for k in fields)
assert rows == json.loads((root / "inputs/mock-input(4).json").read_text())
(root / "assets/data.js").write_text(
    "// Generated working copy: original CSV checked against supplied JSON.\n"
    "const SOURCE_BOOKINGS = " + json.dumps(rows, indent=2) + ";\n"
    "if (typeof module !== 'undefined') module.exports = SOURCE_BOOKINGS;\n", encoding="utf-8")
print("Verified: 24 unique complete records; CSV and JSON match exactly.")
