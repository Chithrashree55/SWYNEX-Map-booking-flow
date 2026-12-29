const store = BookingModel.createStore(SOURCE_BOOKINGS);
const $ = id => document.getElementById(id);
let selected = SOURCE_BOOKINGS[0].booking_id;
const make = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if(cls) el.className=cls; return el; };
for(const [id, key] of [["service","services"],["slot","slots"]]){
  for(const value of store.options[key]) $(id).append(new Option(value,value));
}
function message(text,type=""){ $("message").textContent=text; $("message").className="message "+type; }
function badge(status){return make("span",status,"badge "+status);}
function render(){
  const records=store.all();
  $("counts").replaceChildren();
  for(const state of ["pending","open","closed","cancelled"]){
    const card=make("div","","stat");
    card.append(make("span",state),make("strong",String(records.filter(r=>r.status===state).length)));
    $("counts").append(card);
  }
  const record=records.find(r=>r.booking_id===selected);
  $("details").replaceChildren(); $("actions").replaceChildren();
  if(record){
    const details=make("dl","");
    for(const [label,key] of [["Booking ID","booking_id"],["Service","service"],["Time slot","slot"],["Technician","technician"],["Status","status"]]){
      const value=make("dd",key==="status"?"":record[key]);
      if(key==="status")value.append(badge(record.status));
      details.append(make("dt",label),value);
    }
    $("details").append(details);
    const actions = store.actions(record.status);
    if(!actions.length) $("actions").append(make("p","Terminal booking — no further changes allowed.","muted"));
    for(const action of actions){
      const button=make("button",({confirm:"Confirm booking",complete:"Complete service",cancel:"Cancel booking"})[action],action==="cancel"?"danger":"primary");
      button.onclick=()=>{try{const next=store.transition(selected,action); message(next.booking_id+" is now "+next.status+".","success");render();}catch(error){message(error.message,"error");}};
      $("actions").append(button);
    }
  }
  $("records").replaceChildren();
  const filtered=records.filter(r=>$("filter").value==="all"||r.status===$("filter").value);
  for(const r of filtered){
    const tr=make("tr","",r.booking_id===selected?"selected":"");
    for(const key of ["booking_id","service","slot","technician"])tr.append(make("td",r[key]));
    const state=make("td","");state.append(badge(r.status));tr.append(state);
    const td=make("td",""); const button=make("button","Select","row-button"); button.setAttribute("aria-label","Select "+r.booking_id);
    button.onclick=()=>{selected=r.booking_id; message("Selected "+selected+"."); render();};
    td.append(button);tr.append(td);$("records").append(tr);
  }
  if(!filtered.length){const row=make("tr","");const cell=make("td","No bookings match this filter.");cell.colSpan=6;row.append(cell);$("records").append(row);}
}
$("booking-form").addEventListener("submit",event=>{
  event.preventDefault();
  try{const r=store.create($("service").value,$("slot").value);selected=r.booking_id;$("filter").value="all";message(r.booking_id+" created. Status: pending.","success");render();}
  catch(error){message(error.message,"error");}
});
$("filter").onchange=render;
$("reset").onclick=()=>{store.reset();selected=SOURCE_BOOKINGS[0].booking_id;$("filter").value="all";$("booking-form").reset();message("Restored the 24 original bookings.","success");render();};
render();
