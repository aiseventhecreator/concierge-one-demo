const test=require('node:test'), assert=require('node:assert/strict'), C=require('../engine.js');
test('studio: each line, subtotal, contingency and total in cents',()=>{
  const e=C.estimate(C.presets.studio);
  assert.deepEqual(e.lines.map(x=>x.amountCents),[5000,45000,1600,4200,0]);
  assert.equal(e.subtotalCents,55800);assert.equal(e.contingencyCents,5580);assert.equal(e.totalCents,61380);
});
test('apartment and office examples reconcile',()=>{for(const s of [C.presets.apartment,C.presets.office]){const e=C.estimate(s);assert.equal(e.totalCents,e.lines.reduce((a,x)=>a+x.amountCents,0)+e.contingencyCents);}});
for(const [key,[min,max]] of Object.entries(C.fields)){
  test(key+' accepts min/max and rejects invalid values',()=>{
    for(const value of [min,max]) assert.doesNotThrow(()=>C.estimate({...C.presets.studio,[key]:value}));
    for(const value of [min-1,max+1,NaN,Infinity,null,undefined,'3',1.25]) assert.throws(()=>C.estimate({...C.presets.studio,[key]:value}),RangeError);
  });
}
test('reject missing scope',()=>assert.throws(()=>C.estimate(null),TypeError));
test('approval cannot bypass calculation or confirmation',()=>{const s=C.createSession();assert.throws(()=>s.approve(true));assert.throws(()=>s.exportScope());s.draft(C.presets.studio);assert.throws(()=>s.approve(false));assert.throws(()=>s.approve('true'));assert.throws(()=>s.exportScope());});
test('approved export contains exact revision and fiction disclaimer',()=>{const s=C.createSession();const e=s.draft(C.presets.studio);s.approve(true);const x=s.exportScope();assert.equal(x.revision,1);assert.equal(x.estimate,e);assert.equal(x.fictional,true);assert.equal(x.notABindingQuote,true);assert.deepEqual(x.activity.map(a=>a.event),['Draft calculated','Human review confirmed']);});
test('editing clears approval and export',()=>{const s=C.createSession();s.draft(C.presets.studio);s.approve(true);s.invalidate();assert.equal(s.status().approved,false);assert.equal(s.status().current,null);assert.throws(()=>s.exportScope());assert.throws(()=>s.approve(true));});
test('recalculation invalidates approval and changes revision',()=>{const s=C.createSession();s.draft(C.presets.studio);s.approve(true);s.draft(C.presets.office);assert.throws(()=>s.exportScope());s.approve(true);assert.equal(s.exportScope().revision,2);});
test('draft snapshots protected from mutable original input and export history',()=>{const s=C.createSession(),input={...C.presets.studio};s.draft(input);input.hours=12;s.approve(true);const x=s.exportScope();assert.equal(x.estimate.scope.hours,3);assert(Object.isFrozen(x.estimate.lines));x.activity.pop();assert.equal(s.exportScope().activity.length,2);});
test('bounded randomized arithmetic and integer cents',()=>{let seed=64;for(let i=0;i<256;i++){let input={};for(const [key,[min,max]] of Object.entries(C.fields)){seed=(seed*1664525+1013904223)>>>0;input[key]=min+seed%(max-min+1);}const e=C.estimate(input);assert.equal(e.subtotalCents,5000+7500*input.crew*input.hours+200*input.miles+350*input.boxes+2500*input.stairs);assert.equal(e.totalCents,e.subtotalCents+Math.round(e.subtotalCents/10));assert(Number.isSafeInteger(e.totalCents));}});
