(function(root,factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.Concierge=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const rates=Object.freeze({labor:7500,mileage:200,box:350,stairs:2500,base:5000});
  const fields=Object.freeze({crew:[1,6],hours:[1,12],miles:[0,250],boxes:[0,150],stairs:[0,6]});
  const presets=Object.freeze({
    studio:Object.freeze({crew:2,hours:3,miles:8,boxes:12,stairs:0}),
    apartment:Object.freeze({crew:3,hours:4,miles:18,boxes:24,stairs:2}),
    office:Object.freeze({crew:4,hours:6,miles:25,boxes:40,stairs:1})
  });
  function estimate(input){
    if(!input || typeof input!=='object') throw new TypeError('Provide a service scope.');
    const scope={};
    for(const [key,[min,max]] of Object.entries(fields)){
      let n=input[key];
      if(typeof n!=='number' || !Number.isInteger(n) || n<min || n>max)
        throw new RangeError(key+' must be a whole number from '+min+' to '+max+'.');
      scope[key]=n;
    }
    const lines=[
      {label:'Service setup',quantity:1,rateCents:rates.base},
      {label:'Crew hours',quantity:scope.crew*scope.hours,rateCents:rates.labor},
      {label:'Travel miles',quantity:scope.miles,rateCents:rates.mileage},
      {label:'Packing boxes',quantity:scope.boxes,rateCents:rates.box},
      {label:'Flights of stairs',quantity:scope.stairs,rateCents:rates.stairs}
    ].map(x=>Object.freeze({...x,amountCents:x.quantity*x.rateCents}));
    const subtotalCents=lines.reduce((s,x)=>s+x.amountCents,0);
    const contingencyCents=Math.round(subtotalCents*0.1);
    return Object.freeze({scope:Object.freeze(scope),lines:Object.freeze(lines),subtotalCents,contingencyCents,totalCents:subtotalCents+contingencyCents});
  }
  function createSession(){
    let current=null, approved=null, revision=0;
    const activity=[];
    const record=event=>activity.push(Object.freeze({revision,event}));
    return Object.freeze({
      draft(input){const next=estimate(input);current=next;approved=null;revision++;record('Draft calculated');return current;},
      invalidate(){if(current){current=null;approved=null;record('Scope edited — approval cleared');}},
      approve(confirmed){if(!current || confirmed!==true) throw new Error('Calculate and explicitly review a draft first.');if(!approved){approved=Object.freeze({revision,estimate:current});record('Human review confirmed');}return approved;},
      exportScope(){if(!approved || approved.estimate!==current) throw new Error('Review and approve the current revision first.');
        return {kind:'illustrative-estimate',fictional:true,notABindingQuote:true,revision:approved.revision,estimate:approved.estimate,activity:activity.slice()};
      },
      status(){return {revision,current,approved:Boolean(approved),activity:activity.slice()};}
    });
  }
  return Object.freeze({rates,fields,presets,estimate,createSession});
});
