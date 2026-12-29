# SWYNEX | Field Service Booking — Map Booking Flow

**App Development Internship · Task 01 · Synthetic training project**

This task maps a customer's journey from selecting a service and time slot to booking creation, confirmation, completion or cancellation. The main deliverable is the diagram; an optional offline simulator demonstrates the same lifecycle.

## Main deliverables

- [Booking flow diagram (PNG)](diagrams/booking-flow.png) · [PDF version](diagrams/booking-flow.pdf) · [Editable Graphviz source](diagrams/booking-flow.dot)
- [Interactive simulator](index.html) with original bookings, booking creation, state actions, filtering and reset.
- [Validation results](validation/validation-results.csv) (the supplied template's six-column format), [actual test output](validation/test-log.txt) and [input checks](validation/input-check.txt).
- [Assumptions, decisions and limitations](DECISIONS.md)
- Seven unmodified supplied files in `inputs/`.

## Run locally (Windows or macOS/Linux)

1. Extract the ZIP. Open the inner `SWYNEX-Map-booking-flow` folder in VS Code.
2. Double-click `index.html` to open it in a modern browser. No server, package installation, account or internet is required for the simulation.
3. Select a service and time, then create a booking. The simulator creates a pending record.
4. Click **Confirm booking**, then **Complete service** to reach closed, or **Cancel booking** from pending/open to reach cancelled. A terminal booking has no further actions.
5. Try creating a booking without a service or slot: an actionable error appears and no record is added.
6. Select an existing closed record, e.g. BOOKING-0003: only terminal status is shown.
7. Click **Reset simulation** to restore the original records.

## Reproduce validation

Use Node.js 18+ and Python 3.9+ (standard library only):

```sh
python scripts/prepare_data.py
node scripts/validate.js
```

To regenerate the diagram, optionally install Graphviz and run:

```sh
dot -Tpng -Gdpi=140 diagrams/booking-flow.dot -o diagrams/booking-flow.png
dot -Tpdf diagrams/booking-flow.dot -o diagrams/booking-flow.pdf
```

The data preparation script verifies the CSV schema, unique IDs, complete fields, record count and exact equality to the supplied mock JSON. It generates `assets/data.js` as a separate working copy. The browser and tests share the model in `assets/model.js`. The original files are never edited.

The automated tests actively exercised the shared model, wrote all observed results to the CSV and test log, and passed 7/7. Full browser automation could not run in the creation environment because a Chromium launcher was installed without its actual executable. The diagram was rendered and visually inspected; the HTML scripts were syntax checked, but the full browser UI still needs a manual smoke test on the user's machine. Optional browser checks are supplied in `scripts/browser_check.py` (install Python Playwright and run `python -m playwright install chromium`, then run that script). This is not a prerequisite to view the core deliverable.

## Lifecycle

| Current | Action | Result |
|---|---|---|
| No booking | Submit valid service + slot | pending |
| No booking | Missing/invalid input | Rejected; no record |
| pending | Confirm | open |
| pending | Cancel | cancelled |
| open | Complete | closed |
| open | Cancel | cancelled |
| closed or cancelled | Any state action | Rejected; state unchanged |

The original dataset provides `pending`, `open`, and `closed`. Their interpretations and the additional `cancelled` state are documented assumptions. A technician is assigned using supplied fictional technician names. All data is synthetic and there are no real customer details or production services.

## Original-to-output workflow

Read task brief + guide + dictionary → preserve seven inputs → document decisions → check and convert CSV to working JS data → map permitted transitions → create diagram and simulator → run seven automated model tests → record observed results → package for review.

The original CSV has 24 rows and the five columns booking_id, service, slot, status, technician. ID and slot remain text. No missing value is silently replaced. Status changes only affect the in-memory simulation.

## AI assistance

ChatGPT assisted with interpreting the supplied assignment, drafting the state diagram, implementing the offline simulator, creating and running validation checks, and documenting decisions. The submitter should review and run the project, verify the assumptions and observed evidence, and describe their own actual contributions honestly.

## Scope

No real availability, real booking identifiers, API calls, backend, authentication, payments, technician dispatch, notifications, persistence or capacity enforcement. See DECISIONS.md.
