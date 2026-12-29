/* Shared state model for browser demonstration and automated validation. */
const BookingModel = (() => {
  const TRANSITIONS = Object.freeze({
    pending: Object.freeze({confirm: "open", cancel: "cancelled"}),
    open: Object.freeze({complete: "closed", cancel: "cancelled"}),
    closed: Object.freeze({}),
    cancelled: Object.freeze({})
  });
  function createStore(source) {
    const initial = source.map(r => ({...r}));
    const options = {
      services: [...new Set(initial.map(r => r.service))].sort(),
      slots: [...new Set(initial.map(r => r.slot))].sort(),
      technicians: [...new Set(initial.map(r => r.technician))].sort()
    };
    let records, seq;
    function reset() { records = initial.map(r => ({...r})); seq = 0; }
    reset();
    function create(service, slot) {
      if (!service || !slot) throw Error("Select both a service and a time slot.");
      if (!options.services.includes(service) || !options.slots.includes(slot))
        throw Error("Use a supplied service and time slot.");
      seq++;
      const record = {booking_id: "DEMO-" + String(seq).padStart(4, "0"),
        service, slot, status: "pending", technician: options.technicians[(seq-1) % options.technicians.length]};
      records.push(record);
      return {...record};
    }
    function transition(id, action) {
      const record = records.find(r => r.booking_id === id);
      if (!record) throw Error("Booking not found.");
      const next = TRANSITIONS[record.status]?.[action];
      if (!next || !Object.hasOwn(TRANSITIONS[record.status], action))
        throw Error("Cannot " + action + " a " + record.status + " booking.");
      record.status = next;
      return {...record};
    }
    return {options, create, transition, reset,
      all: () => records.map(r => ({...r})),
      actions: status => Object.keys(TRANSITIONS[status] || {})};
  }
  return {createStore, TRANSITIONS};
})();
if (typeof module !== "undefined") module.exports = BookingModel;
