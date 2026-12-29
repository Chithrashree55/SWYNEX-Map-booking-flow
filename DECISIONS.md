# Assumptions and decisions

Recorded before implementation, based on the supplied task brief and dataset guide.

| Decision | Rationale |
|---|---|
| Use the supplied 24 CSV records as the source of truth. | Preserve every original field and value; compare against mock JSON before generating a browser-readable working copy. |
| Treat `pending` as an accepted booking awaiting confirmation, `open` as confirmed/active, and `closed` as completed. | The supplied dataset gives labels but does not define the lifecycle. |
| Add `cancelled` only to the simulated working state. | Cancellation is required by the task but no cancelled example exists in the source dataset. No original data is edited. |
| Allow pending → open, pending → cancelled, open → closed and open → cancelled. | A customer can withdraw any non-terminal simulated booking. Closed and cancelled bookings cannot change state. |
| Require a service and time slot for a new booking. | Use the allowed fictional values found in the original records. Missing/unsupported values are rejected, not replaced. |
| Generate a new synthetic `DEMO-0001` style booking ID and assign a fictional technician from the source list. | No personal information, credentials, real dispatch or availability checks. Technician is a deterministic demo assignment. |
| Allow repeated service/slot/technician combinations. | The sources have repeats and no date, location or capacity. Enforcing uniqueness would invent a business rule. |
| Use an offline HTML/JS simulation and a separate Graphviz flow map. | Both the required diagram and working behavior are reviewable without external services or packages. |
| Keep simulation changes in memory. | Reset restores the original dataset. Reload discards scenario changes; no backend or production use. |

## Limitations

This is a fictional state-model exercise, not a production scheduling system. No dates, addresses, customer details, payments, inventory, notifications, authentication, concurrency, real technician availability, rescheduling or persistence are included. Cancellation rules and state interpretations are assumptions, not supplied business rules. A slot is a text time-of-day, without date or timezone.
