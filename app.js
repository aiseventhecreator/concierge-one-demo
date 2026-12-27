'use strict';
const $=id=>document.getElementById(id);
const C=globalThis.Concierge, session=C.createSession(), keys=Object.keys(C.fields);
const format=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
function resetReview(){ $('reviewed').checked=false; }
function render(){
  const state=session.status(), e=state.current;
  $('status').textContent=state.approved?'Reviewed':e?'Draft · rev '+state.revision:'Scope changed';
  $('total').textContent=e?format(e.totalCents):'—';
  $('subtotal').textContent=e?format(e.subtotalCents):'—';
  $('contingency').textContent=e?format(e.contingencyCents):'—';
  $('lines').replaceChildren();
  if(e) for(const line of e.lines){
    const tr=document.createElement('tr');
    for(const text of [line.label,line.quantity+' × '+format(line.rateCents),format(line.amountCents)]){
      const td=document.createElement('td');td.textContent=text;tr.append(td);
    } $('lines').append(tr);
  }
  $('reviewed').disabled=!e||state.approved;
  $('approve').disabled=!e||state.approved||!$('reviewed').checked;
  $('export').disabled=!state.approved;
  $('audit').replaceChildren();
  for(const item of state.activity.slice().reverse()){
    const li=document.createElement('li');li.textContent='Rev '+item.revision+' — '+item.event;$('audit').append(li);
  }
}
function calculate(){
  try{
    session.draft(Object.fromEntries(keys.map(key=>[key,$(key).valueAsNumber])));
    resetReview();$('feedback').textContent='Draft ready for review.';
  }catch(e){session.invalidate();resetReview();$('feedback').textContent=e.message;}
  render();
}
function invalidate(){session.invalidate();resetReview();$('feedback').textContent='Scope changed. Recalculate before approval.';render();}
function preset(){for(const key of keys) $(key).value=C.presets[$('scenario').value][key];invalidate();calculate();}
$('scenario').addEventListener('change',preset);
for(const key of keys) $(key).addEventListener('input',invalidate);
$('scope').addEventListener('submit',e=>{e.preventDefault();calculate();});
$('reviewed').addEventListener('change',render);
$('approve').addEventListener('click',()=>{try{session.approve($('reviewed').checked);$('feedback').textContent='Human review recorded. JSON export is available.';}catch(e){$('feedback').textContent=e.message;}render();});
$('export').addEventListener('click',()=>{
  try{
    const data=session.exportScope(), url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='concierge-fictional-scope-r'+data.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('feedback').textContent='Download requested. This is a fictional estimate, not a binding quote.';
  }catch(e){$('feedback').textContent=e.message;}
});
preset();
