
// ---------- Quick build and the tidier Build editor ----------
// Quick build: today's workout from focus, time, rep range and gear; a whole program from a few questions.
// Editor: one line per exercise (tap to open), settings in a sheet, one "Reps plan" choice, folded coverage.
let QB_EQ=null,QB_ROLL=0;
const QB_T=()=>S.bOpenAll!=null?S.bOpenAll:!!navigator.webdriver;   // automated checks see every control at once
const QB_FOCUS=[['push','Push'],['pull','Pull'],['legs','Legs'],['upper','Upper'],['lower','Lower'],['full','Full body'],['arms','Arms'],['core','Core']];
const QB_TIME=[30,45,60,75,90];
const QB_RR=[['mix','Mixed'],['3–5','Heavy 3–5'],['6–8','Strength 6–8'],['9–11','Size 9–11'],['12–15','Pump 12–15']];
const QB_RR_HINT={mix:'Lower reps on the big lifts, higher reps on the small ones.','3–5':'The first two big lifts go heavy. The rest stay at 6–8 to go easier on elbows and knees.','6–8':'Every exercise at 6–8 reps.','9–11':'Every exercise at 9–11 reps.','12–15':'Every exercise at 12–15 reps.'};
const QB_GEAR=[['gym','Full gym',null],['db','Dumbbells',['db','bw','bd']],['mc','Machines',['mc','cb','bw']],['bw','Bodyweight',['bw','bd']]];
const QB_GOAL=[['strength','Strength',['4–6','8–10'],['6–8','4–6','3–5']],['both','Strength and size',['6–10','10–15'],['9–11','6–8','3–5']],['size','Size',['8–12','12–15'],['12–15','10–12','8–10']]];
const QB_SPLIT={2:['full','full'],3:['full','full','full'],4:['upper','lower','upper','lower'],5:['push','pull','legs','upper','lower'],6:['push','pull','legs','push','pull','legs']};
const QB_SPLIT_N={2:'Full body ×2',3:'Full body ×3',4:'Upper / Lower ×2',5:'Push / Pull / Legs / Upper / Lower',6:'Push / Pull / Legs ×2'};
const QB_STYLE=[['same','Same reps every week'],['cycle','Rep range that drops'],['pyr','Weekly pyramid']];
function qbOpts(){
  tplDefaults();const q=A.qb||(A.qb={});
  if(!q.focus)q.focus='push';if(!q.mins)q.mins=QB_TIME.reduce((b,m)=>Math.abs(m-A.tplMins)<Math.abs(b-A.tplMins)?m:b,45);
  if(!q.rr)q.rr='mix';if(!q.gear)q.gear='gym';if(!q.goal)q.goal='both';if(!q.days)q.days=Math.min(6,Math.max(2,+A.days||4));if(!q.len)q.len=8;if(!q.style)q.style='cycle';
  return q;
}
function qbWith(eq,roll,fn){const a=QB_EQ,r=QB_ROLL;QB_EQ=eq;QB_ROLL=roll;try{return fn();}finally{QB_EQ=a;QB_ROLL=r;}}
function qbReps(items,rr){
  if(rr==='mix')return items;
  items.forEach((x,i)=>{if(isTimed(x.n))return;const e=findEx(x.g,x.n),c=!!(e&&e.c);let r=rr;if(rr==='3–5'&&(i>=2||!c))r='6–8';x.reps=r;x.rest=restFor(c,r);});
  return items;
}
const qbFocusN=k=>(QB_FOCUS.find(x=>x[0]===k)||['','Workout'])[1];
function qbDraft(){
  const q=qbOpts(),key=[q.focus,q.mins,q.rr,q.gear,S.qbRoll|0].join('|');
  if(!S.qbDraft||S.qbDraft.key!==key){
    const T=TPL.find(x=>x[0]===q.focus),G=QB_GEAR.find(x=>x[0]===q.gear);
    const items=qbWith(G[2],S.qbRoll|0,()=>qbReps(tplItems(T,'straight',q.mins,[]),q.rr));
    S.qbDraft={key,items,out:[]};
  }
  return S.qbDraft;
}
function qbSwap(i){
  const D=qbDraft(),x=D.items[i];if(!x)return;const q=qbOpts(),G=QB_GEAR.find(z=>z[0]===q.gear);
  const e0=findEx(x.g,x.n),kind=e0&&e0.c?'c':'i';D.out.push(x.n);
  const pick=()=>autoPick(x.g,kind,new Set(D.items.map(z=>z.n).concat(D.out)));
  let e=qbWith(G[2],0,pick);
  if(!e){D.out=[x.n];e=qbWith(G[2],0,pick);}
  if(!e){toast('No other '+GROUPS[x.g].n.toLowerCase()+' exercise fits your gear');return;}
  D.items[i]=Object.assign({},x,{n:e.name,g:e.g});
}
function qbPrune(){const L=builds(),q=L.filter(b=>b.quick&&b.id!==A.activeBuild);while(q.length>5){const b=q.shift();L.splice(L.indexOf(b),1);}}
function qbStart(edit){
  const q=qbOpts(),D=qbDraft(),n=qbFocusN(q.focus);
  const b=newBuild('day');b.quick=1;b.name=`${n} · ${q.mins} min`;b.phases[0].days[0].name=n;b.phases[0].days[0].items=D.items.map(x=>Object.assign({},x));
  S.qb=null;S.qbDraft=null;S.qbRoll=0;qbPrune();
  if(edit){S.bId=b.id;S.bPh=0;S.bDay=0;S.bOpenIt=-1;save();rebuild();renderBuildTab();window.scrollTo(0,0);return;}
  A.activeBuild=b.id;A.mode='custom';save();rebuild();S.gymDay=null;S.review=null;S.tab='gym';window.scrollTo(0,0);render();toast(`${b.name} is ready. Have a good session.`);
}
function qbProgram(){
  const q=qbOpts(),G=QB_GOAL.find(x=>x[0]===q.goal),split=QB_SPLIT[q.days],mins=q.mins;
  const seen={};
  const days=split.map(k=>{const T=TPL.find(x=>x[0]===k);seen[k]=(seen[k]||0)+1;const items=qbWith(null,seen[k]-1,()=>tplItems(T,'straight',mins,[]));
    items.forEach(x=>{if(isTimed(x.n))return;const e=findEx(x.g,x.n),c=!!(e&&e.c);x.reps=c?G[2][0]:G[2][1];x.rest=restFor(c,x.reps);});
    return {id:uid('d'),name:T[1]+(split.filter(z=>z===k).length>1?' '+'ABC'[seen[k]-1]:''),items};});
  const b=newBuild('program');b.quick=0;b.name=`${G[1]} · ${q.days} days`;b.prog='load';
  if(q.style==='pyr'){
    const ST=patSteps('wpyr',false);let seq=[];while(seq.length<q.len)seq=seq.concat(seq.length?ST.slice(1):ST);seq=seq.slice(0,q.len);
    b.phases=seq.map(([name,weeks,cr,ir,cs])=>({id:uid('p'),name,weeks:1,days:days.map(d=>({id:uid('d'),name:d.name,items:d.items.map(x=>{const e=findEx(x.g,x.n),c=!!(e&&e.c);if(isTimed(x.n))return Object.assign({},x);return Object.assign({},x,{reps:c?cr:ir,sets:c?cs:3,rest:restFor(c,c?cr:ir)});})}))}));
    b.deload=0;b.pattern='wpyr';b.patternRev=false;
  }else{
    b.phases=[{id:uid('p'),name:'Phase 1',weeks:q.len,days}];b.deload=4;
    if(q.style==='cycle'){b.wr={on:true,ranges:G[3].slice(),unit:'week',start:dayStart()};wrAll(b,true);}
  }
  b.start=dayStart();A.activeBuild=b.id;A.mode='custom';
  S.qb=null;S.bId=b.id;S.bPh=0;S.bDay=0;S.bOpenIt=-1;save();rebuild();S.gymDay=null;renderBuildTab();window.scrollTo(0,0);
  toast(`${b.name} is ready and running in the Gym tab`);
}
function qbChips(key,list,fmt){const q=qbOpts();return `<div class="chips">${list.map(v=>{const k=Array.isArray(v)?v[0]:v,n=Array.isArray(v)?v[1]:fmt(v);return `<button class="chip ${String(q[key])===String(k)?'on':''}" data-qbset="${key}|${k}" aria-pressed="${String(q[key])===String(k)}">${n}</button>`;}).join('')}</div>`;}
function qbHome(){
  const L=builds(),recent=L.filter(b=>b.kind==='day'&&b.phases[0].days[0]&&b.phases[0].days[0].items.length).slice(-3).reverse();
  const others=L.filter(b=>!recent.includes(b)||b.kind!=='day');
  return `<div class="bld qb">
    <div><div class="eyebrow">Build</div><h1 class="display">What are we doing?</h1></div>
    <button class="qb-big pri" data-qb="day"><b>Today's workout</b><span>Pick a focus and your time. Ready in seconds.</span></button>
    <button class="qb-big" data-qb="prog"><b>A full program</b><span>A few questions. Weeks, days and reps are filled in for you.</span></button>
    ${recent.length?`<div class="qb-sec"><div class="qb-lbl">Again</div>${recent.map(b=>`<div class="qb-again"><span><b>${esc(b.name)}</b><small>${buildSummary(b)}</small></span><button class="chip sm" data-bopen="${b.id}">Edit</button><button class="chip sm ink on" data-qbrep="${b.id}">Repeat</button></div>`).join('')}</div>`:''}
    ${others.length?`<div class="qb-sec"><div class="qb-lbl">Your builds</div>${others.slice().reverse().map(x=>{const act=x.id===A.activeBuild&&A.mode==='custom';return `<button class="qb-row" data-bopen="${x.id}"><span><b>${esc(x.name)}</b><small>${KIND_N[x.kind]} · ${buildSummary(x)}</small></span>${act?'<span class="tag plan">In the Gym tab</span>':'<i aria-hidden="true">›</i>'}</button>`;}).join('')}</div>`:''}
    <div class="qb-sec"><div class="qb-lbl">Start from blank</div><div class="chips"><button class="chip sm" data-bnew="day">Single workout</button><button class="chip sm" data-bnew="week">Week</button><button class="chip sm" data-bnew="program">Program</button>${PLAN?'<button class="chip sm" data-bnew="copy">Copy my suggested plan</button>':''}</div></div>
    ${coachHTML('lib')}
    <p class="hint" style="text-align:left;margin:0">Builds are kept on this device. Use Save to my account in a build's ⋯ menu to keep it with your account.</p>
  </div>`;
}
function qbDayHTML(){
  const q=qbOpts(),D=qbDraft(),mins=dayMins(daysToBlocks({items:D.items},x=>x));
  return `<div class="bld qb">
    <div class="qb-top"><button class="ib" data-qb="home" aria-label="Back">‹</button><div><div class="eyebrow">Today</div><h1 class="display">Quick workout</h1></div></div>
    <div class="field"><label>Focus</label>${qbChips('focus',QB_FOCUS)}</div>
    <div class="field"><label>Time</label>${qbChips('mins',QB_TIME,m=>m+' min')}</div>
    <div class="field"><label>Rep range</label>${qbChips('rr',QB_RR)}<span class="hint" style="text-align:left">${QB_RR_HINT[q.rr]}</span></div>
    <div class="field"><label>Gear</label>${qbChips('gear',QB_GEAR)}</div>
    <p class="hint" style="text-align:left;margin:0">Time, rep range and gear remember your last choice, so most days it is one tap: the focus.</p>
    <div class="qb-list">
      <div class="qb-lh"><b>${qbFocusN(q.focus)} · about ${mins} min · ${D.items.length} exercises</b><button class="chip sm" data-qbroll="1">↻ Shuffle</button></div>
      ${D.items.map((x,i)=>`<div class="qb-it"><span><b>${esc(x.n)}</b><small>${x.sets} × ${esc(x.reps)} · ${fmtRest(x.rest)} rest</small></span><button class="chip sm" data-qbswap="${i}">Swap</button></div>`).join('')||'<div class="empty">Nothing fits that gear for this focus. Try another.</div>'}
    </div>
    <div class="qb-bar"><button class="btn ghost" data-qbgo="edit" ${D.items.length?'':'disabled'}>Edit first</button><button class="btn" data-qbgo="start" ${D.items.length?'':'disabled'}>Start workout</button></div>
  </div>`;
}
function qbProgHTML(){
  const q=qbOpts(),G=QB_GOAL.find(x=>x[0]===q.goal);
  const reps=q.style==='same'?`${G[2][0]} reps on big lifts, ${G[2][1]} on small ones, every week; weights go up`:q.style==='cycle'?`reps ${G[3].join(' → ')}, then a lighter week`:'reps go 15–20 → 10–12 → 6–8 → 3–5 and back down, one step a week';
  const cells=Array.from({length:q.len},(_,i)=>`<span class="tw${q.style!=='pyr'&&(i+1)%4===0?' dl':''}">${i+1}</span>`).join('');
  return `<div class="bld qb">
    <div class="qb-top"><button class="ib" data-qb="home" aria-label="Back">‹</button><div><div class="eyebrow">New program</div><h1 class="display">Quick program</h1></div></div>
    <div class="field"><label>Goal</label>${qbChips('goal',QB_GOAL)}</div>
    <div class="field"><label>Days a week</label>${qbChips('days',[2,3,4,5,6],v=>v)}<span class="hint" style="text-align:left">${QB_SPLIT_N[q.days]}</span></div>
    <div class="field"><label>Time per workout</label>${qbChips('mins',QB_TIME,m=>m+' min')}</div>
    <div class="field"><label>How long</label>${qbChips('len',[4,8,12],v=>v+' weeks')}</div>
    <div class="field"><label>How reps change</label>${qbChips('style',QB_STYLE)}<span class="hint" style="text-align:left">${reps.charAt(0).toUpperCase()+reps.slice(1)}.</span></div>
    <div class="panel qb-sum"><b>What you'll get</b><span>${q.len} weeks, ${q.days} days a week (${QB_SPLIT_N[q.days]}), about ${q.mins} min each. ${reps.charAt(0).toUpperCase()+reps.slice(1)}.${q.style==='pyr'?'':' Every 4th week is lighter so your joints recover.'}</span><div class="tl">${cells}</div><span class="hint" style="text-align:left;margin:0">It starts this week in the Gym tab. Every setting stays editable afterwards.</span></div>
    <div class="qb-bar"><button class="btn" data-qbprog="1">Make my program</button></div>
  </div>`;
}

// ---------- the editor ----------
function bTag(t,k){return `<span class="btag ${k}">${t}</span>`;}
function renderBuildTab(){
  const el=$('#tabBuild');const b=curBuild();
  if(!b){el.innerHTML=S.qb==='day'?qbDayHTML():S.qb==='prog'?qbProgHTML():qbHome();return;}
  const T=QB_T();
  const days=custDays();
  if(S.bDay==null||S.bDay>=days.length)S.bDay=Math.max(0,days.length-1);
  const ph=curPhase();const isDay=b.kind==='day',isProg=b.kind==='program';
  const active=b.id===A.activeBuild&&A.mode==='custom';
  const C=customCtx();
  const target=PLAN?({muscle:[10,20],fat:[8,14],strength:[6,12],general:[6,12],athletic:[6,12]}[PLAN.goal]):[10,20];
  const d=days[S.bDay]||days[0];
  const its=d?d.items.map(x=>({x,e:findEx(x.g,x.n)})).filter(o=>o.e):[];
  const wv=isDay?volFromItems(its.map(o=>({e:o.e,sets:o.x.sets}))):volFromItems(phaseItems(ph));
  const rowsV=Object.keys(GROUPS).map(g=>({g,d:wv.d[g],i:wv.ind[g],e:wv.eff[g]}));
  const maxV=Math.max(22,...rowsV.map(r=>r.e));const fmt1=v=>Math.round(v*10)/10;
  const missing=rowsV.filter(r=>r.e===0).map(r=>GROUPS[r.g].n);
  const indOnly=rowsV.filter(r=>r.d===0&&r.i>0).map(r=>GROUPS[r.g].n);
  const tw=totalWeeks(b),cw=b.start?progWeek(b):0;
  const repMode=wrOn(b)?'cycle':(isProg&&(S.bRepMode==='pattern'||(!S.bRepMode&&b.pattern)))?'pattern':'own';
  const repsLine=repMode==='cycle'?`${b.wr.ranges.map(esc).join(' → ')} <small>(${WR_UNIT_N[wrUnit(b)].toLowerCase()} ${wrWeek(b)+1} now)</small>`:repMode==='pattern'&&b.pattern&&PHP[b.pattern]?`${PHP[b.pattern][0]}${b.patternRev?' (reversed)':''}${isProg&&cw?` <small>(${esc(phaseAt(b,cw).p.name)} now)</small>`:''}`:'each exercise its own';
  const setLine=isProg?`${tw} weeks · ${PROG_N[b.prog||'load'][0]==='Weights'?'weights go up':PROG_N[b.prog||'load'][0]==='Sets'?'sets build up':'weights and sets go up'}${+b.deload?` · lighter every ${+b.deload}th week`:''}`:isDay?'Single workout':`${days.length} day${days.length===1?'':'s'}, repeats every week`;
  // header
  let html=`<div class="bld ed2${isDay?' one':''}">
    <div class="b2-head"><button class="ib" data-bback="1" aria-label="All builds">‹</button>
      <div class="b2-title"><small>${KIND_N[b.kind]}${active?` · in the Gym tab${isProg?`, week ${progWeek(b)} of ${tw}`:''}`:''}</small><input id="bTitle" data-btitle="1" value="${esc(b.name)}" maxlength="40" aria-label="Build name"></div>
      <button class="ib" data-bmenu="1" aria-label="More actions" aria-expanded="${!!S.bMenu}">⋯</button></div>`;
  if(S.bMenu)html+=`<div class="b2-menu" role="menu">
      <div class="seg kind" role="radiogroup" aria-label="Build type">${['day','week','program'].map(k=>`<button data-bkind="${k}" class="${b.kind===k?'on':''}" role="radio" aria-checked="${b.kind===k}">${KIND_N[k]}</button>`).join('')}</div>
      ${isDay?'':`<button data-bdup="1">Duplicate this day</button>`}${isProg?`<button data-bphdup="1">Duplicate this phase</button>`:''}
      <button data-bdupb="1">Duplicate build</button><button id="saveBtn">${A.savedId?'Save changes to my account':'Save to my account'}</button>
      ${active?`<button data-gmode="auto">${PLAN?'Use the suggested plan instead':'Stop training this build'}</button>`:''}
      ${isDay?'':`<button data-bdeld="1" class="red">Remove this day</button>`}${isProg&&b.phases.length>1?`<button data-bphdel="1" class="red">Delete this phase</button>`:''}
      <button data-bdelb="1" class="red">Delete build</button></div>`;
  if(S.bDelB)html+=`<div class="delbar" role="alert"><span>Delete <b>${esc(b.name)}</b>?</span><button class="chip sm del" data-bdelbyes="1">Delete</button><button class="chip sm" data-bdelbno="1">Keep</button></div>`;
  if(S.bPhDel)html+=`<div class="delbar" role="alert"><span>Delete <b>${esc(ph.name)}</b>?</span><button class="chip sm del" data-bphdelyes="1">Delete</button><button class="chip sm" data-bphdelno="1">Keep</button></div>`;
  if(S.saving)html+=`<div class="panel" style="display:grid;gap:10px"><div class="field"><label for="planName">Plan name</label><input id="planName" value="${esc(defaultName())}" maxlength="60"></div><div class="row">${A.savedId?`<button class="btn" id="saveUpd">Update saved plan</button><button class="btn ghost" id="saveNew">Save as new</button>`:`<button class="btn" id="saveNew">Save</button>`}<button class="btn ghost" id="saveCancel" style="flex:0 0 auto">Cancel</button></div></div>`;
  // settings card
  html+=`<button class="b2-set" data-bsheet="1"><span><small>Settings</small><span>${setLine}</span><span>Reps: <b>${repsLine}</b></span></span><i>Edit</i></button>`;
  // settings sheet
  if(S.bSheet||T){
    let sh=`<div class="b2-sh-h"><h2 class="display">Settings</h2>${T&&!S.bSheet?'':'<button class="btn" data-bsheet="0" style="width:auto;padding:10px 18px">Done</button>'}</div>
      <div class="field"><label>Build type</label><div class="seg kind" role="radiogroup" aria-label="Build type">${['day','week','program'].map(k=>`<button data-bkind="${k}" class="${b.kind===k?'on':''}" role="radio" aria-checked="${b.kind===k}">${KIND_N[k]}</button>`).join('')}</div></div>`;
    if(isProg){
      let acc=0;const cells=[];
      b.phases.forEach((p,pi)=>{for(let k=1;k<=(+p.weeks||1);k++){acc++;cells.push(`<span class="tw ph${pi%4}${isDeload(b,acc)?' dl':''}${acc===cw?' now':''}${pi===S.bPh?' sel':''}" title="Week ${acc}">${acc}</span>`);}});
      sh+=`<div class="field"><label>Timeline · ${tw} weeks</label><div class="tl">${cells.join('')}</div>
        <div class="tl-leg">${b.phases.map((p,pi)=>`<span><i class="ph${pi%4}"></i>${esc(p.name)} · ${p.weeks} wk</span>`).join('')}${+b.deload?'<span><i class="dlk"></i>Lighter week</span>':''}${cw?'<span><i class="nowk"></i>This week</span>':''}</div></div>
        <div class="field"><label>Phases</label><div class="chips">${b.phases.map((p,pi)=>`<button class="chip sm ${pi===S.bPh?'on':''}" data-bph="${pi}">${esc(p.name)}</button>`).join('')}<button class="chip sm" data-baddph="1">+ Add phase</button></div></div>
        <div class="phset"><div class="field"><label for="bPhName">Phase name</label><input id="bPhName" data-bphname="1" value="${esc(ph.name)}" maxlength="30"></div>
          <div class="field"><label>Weeks</label><span class="stp"><button class="ib" data-bphw="-1" aria-label="Fewer weeks">−</button><b>${ph.weeks}</b><button class="ib" data-bphw="1" aria-label="More weeks">+</button></span></div></div>
        <div class="field"><label>How it progresses</label><div class="chips">${Object.entries(PROG_N).map(([k,[n,dd]])=>`<button class="chip sm ${(b.prog||'load')===k?'on':''}" data-bprog="${k}" title="${dd}">${n==='Weights'?'Weights go up':n==='Sets'?'Add sets':'Both'}</button>`).join('')}</div><span class="hint" style="text-align:left">${PROG_N[b.prog||'load'][1]}.</span></div>
        <div class="field"><label>Lighter week</label><div class="chips">${[[0,'None'],[4,'Every 4th'],[5,'Every 5th'],[6,'Every 6th']].map(([v,n])=>`<button class="chip sm ${+b.deload===v?'on':''}" data-bdl="${v}">${n}</button>`).join('')}</div></div>
        ${active?`<div class="field"><label>Current week</label><span class="stp"><button class="ib" data-bcw="-1" aria-label="Previous week">−</button><b>${cw}</b><small>of ${tw}</small><button class="ib" data-bcw="1" aria-label="Next week">+</button></span></div>`:''}`;
    }
    const card=(k,title,desc,attr,inner)=>`<div class="rp ${repMode===k?'on':''}"><button class="rp-h" ${attr} aria-pressed="${repMode===k}"><i aria-hidden="true"></i><span><b>${title}</b><small>${desc}</small></span></button>${(repMode===k||(T&&k==='pattern'&&repMode!=='cycle'))&&inner?inner:''}</div>`;
    const wrIn=wrOn(b)?wrHTML(b).replace(/<div class="wr-h">[\s\S]*?<\/div>/,'').replace('class="panel wr"','class="wr rp-in"'):'';
    let patIn='';
    if(isProg&&(repMode==='pattern'||(T&&repMode!=='cycle'))){
      patIn=`<div class="rp-in"><div class="chips">${Object.entries(PHP).map(([k,[n,dsc]])=>`<button class="chip sm ${(S.bPat||b.pattern)===k?'on':''}" data-bpat="${k}" aria-pressed="${(S.bPat||b.pattern)===k}" title="${dsc}">${n}</button>`).join('')}</div>
      ${S.bPat?(()=>{const P=PHP[S.bPat],ST=patSteps(S.bPat,S.bPatRev),wk=ST.reduce((t,x)=>t+x[1],0),has=ph.days.some(x=>x.items.length),pal=P[2].every((x,i)=>x[0]===P[2][P[2].length-1-i][0]);return `<div class="panel" style="background:var(--surface-2);border:0;display:grid;gap:8px;padding:12px"><b>${P[0]}${S.bPatRev?' (reversed)':''}: ${S.bPatRev?(pal?'heavy at both ends, light in the middle':'the same steps in the opposite order'):P[1]}.</b>
          <div class="chips"><button class="chip sm ${S.bPatRev?'on':''}" data-bpatrev="1" aria-pressed="${!!S.bPatRev}">⇄ Reverse${pal?' (start heavy)':' order'}</button></div>
          <div class="tl">${ST.map((x,i)=>Array.from({length:x[1]},()=>`<span class="tw ph${i%4}" title="${x[0]}: main lifts ${x[2]} reps">${x[2].split('–')[0]}</span>`).join('')).join('')}</div>
          <span class="hint" style="text-align:left;font-size:13px">${ST.map(x=>`${x[0]} ${x[1]} wk (${x[2]} reps)`).join(' → ')}. ${wk} weeks.</span>
          ${has?`<span class="hint" style="text-align:left;font-size:13px">Uses the exercises in <b>${esc(ph.name)}</b>${b.phases.length>1?` and replaces your ${b.phases.length} phases`:''}.</span><div class="row"><button class="btn" data-bpatgo="1" style="padding:11px">Apply pattern</button><button class="btn ghost" data-bpatx="1" style="padding:11px 18px;flex:none;width:auto">Cancel</button></div>`:`<span class="hint" style="text-align:left;font-size:13px;color:var(--red)">Add exercises to ${esc(ph.name)} first, then apply.</span>`}</div>`;})():`<span class="hint" style="text-align:left;font-size:13px">Pick a pattern to preview it. It builds the phases for you.</span>`}</div>`;
    }
    sh+=`<div class="field"><label>Reps plan</label><div class="rps">
      ${card('own','Each exercise keeps its own reps','Set reps on each exercise yourself.',repMode==='cycle'?'data-bwr="off"':'data-brep="own"','')}
      ${card('cycle','A rep range that cycles',`For example 9–11, then 6–8, then 3–5, and it repeats. Changes every ${b.kind==='day'?'workout':'week'} unless you pick otherwise.`,repMode==='cycle'?'data-brep="cycle"':'data-bwr="on"',wrIn)}
      ${isProg?card('pattern','A ready-made pattern','Weekly pyramid, wave, linear and more. Builds the phases for you.','data-brep="pattern"',patIn):''}
    </div></div>`;
    html+=S.bSheet?`<div class="b2-sheet" role="dialog" aria-modal="true" aria-label="Build settings"><div class="b2-sh">${sh}</div></div>`:`<div class="panel b2-inline">${sh}</div>`;
  }
  // day row
  if(!isDay){
    html+=`<div class="b2-tabs">${isProg&&b.phases.length>1?`<label class="b2-ph"><select data-bphsel="1" aria-label="Phase">${b.phases.map((p,pi)=>`<option value="${pi}" ${pi===S.bPh?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><span class="b2-div"></span>`:''}${days.map((dd,i)=>`<button class="daytab ${i===S.bDay?'on':''}" data-bday="${i}">${esc(dd.name||'Day '+(i+1))}</button>`).join('')}<button class="daytab add" data-badd-day="1" aria-label="Add day">+</button></div>`;
  }
  // coverage
  const covOpen=S.bCov;
  const covSum=its.length||!isDay?(days.some(x=>x.items.length)?(missing.length?`<span class="warn">Not trained${isDay?'':' this week'}: ${missing.join(', ')}</span>`:'<span class="ok">Every muscle group gets work</span>'):'<span>Add exercises to see what you train</span>'):'<span>Add exercises to see what you train</span>';
  html+=`<div class="panel b2-cov${isDay?'':' bweek'}"><button class="b2-cov-h" data-bcov="1" aria-expanded="${!!covOpen}"><span><b>${isDay?'Coverage':(isProg?esc(ph.name)+' · coverage each week':'Coverage this week')}</b>${covSum}</span><i>${covOpen?'Hide':'Show'}</i></button>
    ${covOpen?`${bodyPair(wv.eff,isDay?8:16)}<div class="legend"><span>0 sets</span><span class="ramp"></span><span>${isDay?8:16}+${isDay?'':' / week'}</span></div>
      ${indOnly.length?`<p class="bnote"><b>Only indirect work:</b> ${indOnly.join(', ')}.</p>`:''}
      <details class="vdet"${S.bVol?' open':''}><summary data-bvol="1">Sets per muscle</summary>
      <div class="vol" style="margin-top:10px">${rowsV.map(r=>`<div class="vrow bv"><span>${GROUPS[r.g].n}</span><span class="vtrack"><span class="band" style="left:${target[0]/maxV*100}%;width:${(target[1]-target[0])/maxV*100}%"></span><span class="fill" style="width:${r.d/maxV*100}%"></span><span class="fill ind" style="left:${r.d/maxV*100}%;width:${r.i/maxV*100}%"></span></span><span class="n">${r.d}${r.i?`<small>+${fmt1(r.i)}</small>`:''}</span></div>`).join('')}</div>
      <div class="vnote"><i></i>Target ${target[0]}–${target[1]} sets a week. Solid bar: direct sets. Light bar: indirect sets from compound lifts.</div></details>`:''}</div>`;
  // the day
  const mins=its.length?dayMins(daysToBlocks(d,x=>x)):0;
  html+=`<div class="day bday b2-day">
    ${isDay?(its.length?`<div class="b2-dh"><span></span><span class="b2-min">≈ ${mins} min</span></div>`:''):`<div class="b2-dh"><input id="bName" data-bname="1" value="${esc(d.name||'')}" maxlength="40" placeholder="Day ${S.bDay+1} name" aria-label="Day ${S.bDay+1} name">${its.length?`<span class="b2-min">≈ ${mins} min</span>`:''}</div>`}
    ${!isDay&&S.bConfirmDel?`<div class="delbar" role="alert"><span>Remove <b>${esc(d.name||'this day')}</b>${d.items.length?` and its ${d.items.length} exercise${d.items.length===1?'':'s'}`:''}?</span><button class="chip sm del" data-bdelyes="1">Remove</button><button class="chip sm" data-bdelno="1">Keep</button></div>`:''}
    ${its.length?bLoadWarn(days,S.bDay,isDay):''}
    ${its.length?`<div class="blist">${d.items.map((x,i)=>{const e=findEx(x.g,x.n);if(!e)return '';const ssPrev=i>0&&d.items[i-1].ss;const open=T||S.bOpenIt===i;const lock=wrLocked(b,x);
      const reps=lock?wrRange(b):isPerSet(x)?repsList(x.reps).join('/'):x.reps;
      const tags=(lock?bTag('Reps plan','rp'):'')+(x.ss||ssPrev?bTag('Superset','ss'):'')+(x.tech==='drop'?bTag('Drop set','dr'):'')+(isPerSet(x)&&!lock?bTag('Per set','ps'):'')+(fits(e,C)?'':bTag('Check','warn'));
      return `<div class="bit b2-it${open?' open':''}${x.ss||ssPrev?' ss':''}">
      <button class="b2-row" data-bit="${i}" aria-expanded="${open}"><span class="b2-n bit-name">${ssPrev?'<em>then</em>':''}${esc(e.name)}</span><span class="b2-d"><span class="mono">${x.sets} × ${esc(reps)} · ${fmtRest(x.rest)}</span>${tags}</span><i aria-hidden="true">${open?'⌃':'⌄'}</i></button>
      ${open?`<div class="b2-body">
      <small class="b2-meta">${GROUPS[e.g].n} · ${EQ[e.eq]}${e.c?' · compound':''}${fits(e,C)?'':` · <span style="color:var(--red)">${!C.equip.has(e.eq)?'not in your equipment':e.inj.some(k=>C.inj.has(k))?(e.inj.some(k=>C.inj.has(k)&&(k==='pg'||k==='pp'))?e.inj.filter(k=>C.inj.has(k)&&(k==='pg'||k==='pp')).map(k=>INJ_N[k])[0]:'loads your '+e.inj.filter(k=>C.inj.has(k)).map(k=>INJ_N[k]).join(', ')):'outside your usual picks'}</span>`}</small>
      <div class="bit-ctl">
        <span class="stp"><button class="ib" data-bset="${i}|-1" aria-label="Fewer sets">−</button><b>${x.sets}</b><small>sets</small><button class="ib" data-bset="${i}|1" aria-label="More sets">+</button></span>
        ${lock?`<span class="bf wr-r"><b>${esc(wrRange(b))}</b><small>reps · from the reps plan</small></span>`:''}${isPerSet(x)||lock?'':`<label class="bf"><input id="breps-${i}" data-breps="${i}" value="${esc(x.reps)}" maxlength="16" title="${isTimed(x.n)?'Seconds, e.g. 30–45 s':'One range for every set, e.g. 8–12'}" aria-label="${isTimed(x.n)?'Seconds':'Reps'} for ${esc(e.name)}"><small>${isTimed(x.n)?'time':'reps'}</small></label>`}
        <label class="bf"><select id="brest-${i}" data-brest="${i}" aria-label="Rest for ${esc(e.name)}">${RESTS.map(r=>`<option value="${r}" ${+x.rest===r?'selected':''}>${fmtRest(r)}</option>`).join('')}</select><small>rest</small></label>
      </div>
      ${wrOn(b)&&!isTimed(x.n)?`<label class="wr-ck"><input type="checkbox" data-bwrlock="${i}" ${x.lock?'checked':''}> Follow the reps plan</label>`:''}
      <div class="chips">${i<d.items.length-1?`<button class="chip sm ${x.ss?'on':''}" data-bss="${i}" aria-pressed="${!!x.ss}">${x.ss?'Superset ✓':'Superset with next'}</button>`:''}<button class="chip sm ${x.tech==='drop'?'on':''}" data-bdrop="${i}" aria-pressed="${x.tech==='drop'}">${x.tech==='drop'?'Drop set ✓':'Drop set'}</button>${isTimed(x.n)||lock?'':`<button class="chip sm ${isPerSet(x)?'on':''}" data-bper="${i}" aria-pressed="${isPerSet(x)}">${isPerSet(x)?'Reps per set ✓':'Reps per set'}</button>`}
        ${(()=>{const to=UNI_OF[e.name]||TWO_OF[e.name];if(!to)return '';const t2=Object.values(EX).flat().find(z=>z.name===to);return t2?`<button class="chip sm bside" data-bside="${i}" data-bsideto="${esc(to)}" data-bsideg="${t2.g}">${UNI_OF[e.name]?'⇆ 1-leg version':'⇆ Both legs'}</button>`:'';})()}</div>
      ${isPerSet(x)&&!lock&&!isTimed(x.n)?`<div class="bper"><div class="bper-row">${repsList(x.reps).map((v,k)=>`<label class="bps"><small>Set ${k+1}</small><input data-bpset="${i}|${k}" value="${esc(v)}" maxlength="6" inputmode="text" aria-label="Set ${k+1} reps for ${esc(e.name)}"></label>`).join('')}</div></div>`:''}
      ${moveOf(e.name)?`<button class="how" data-bhow="${esc(e.name)}" aria-expanded="${S.bHow===e.name}">${S.bHow===e.name?'Hide diagram':'How to do it ›'}</button>${S.bHow===e.name?moveHTML(e.name):''}`:''}
      <div class="b2-mv"><button class="chip sm" data-bup="${i}" ${i===0?'disabled':''}>↑ Move up</button><button class="chip sm" data-bdown="${i}" ${i===d.items.length-1?'disabled':''}>↓ Move down</button><button class="chip sm del" data-bdel="${i}" aria-label="Remove ${esc(e.name)}">Remove</button></div>
      </div>`:''}</div>`;}).join('')}</div>`:`<div class="empty" style="text-align:left">No exercises yet. Add them one at a time or fill this ${isDay?'workout':'day'} from a template.</div>`}
    ${S.bPick?`<div class="bpick-wrap">${renderPicker(C)}</div>`:`<div class="b2-add"><button class="btn" data-bpick="1">+ Add exercise</button>${S.coachOpen?'':'<button class="btn ghost" data-coach="open">Coach</button>'}</div>`}
    ${S.coachOpen?coachHTML('ed'):''}
    ${d&&d.items.length?'':(tplDefaults(),`<div class="tplrow"><div class="eyebrow">Fill from a template</div>
      <div class="field"><label>Workout type</label><div class="chips">${TTYPE.map(([k,n])=>`<button class="chip sm ${A.tplType===k?'on':''}" data-btype="${k}" aria-pressed="${A.tplType===k}">${n}</button>`).join('')}</div><span class="hint" style="text-align:left;font-size:13px">${TTYPE.find(x=>x[0]===A.tplType)[2]}.</span></div>
      <div class="field"><label>Workout length</label><div class="chips">${TTIME.map(([m,n])=>`<button class="chip sm ${A.tplMins===m?'on':''}" data-btime="${m}" aria-pressed="${A.tplMins===m}">${n}</button>`).join('')}</div></div>
      <div class="field"><label>Muscles</label><div class="chips">${TPL.map(([k,n])=>`<button class="chip" data-btpl="${k}">${n}</button>`).join('')}</div></div></div>`)}
  </div>`;
  const ready=b.phases.some(p=>p.days.some(x=>x.items.length));
  html+=`<div class="b2-bar">${active?`<button class="btn" data-tab="gym">Go to the Gym tab</button>`:ready?`<button class="btn" data-btrain="${b.id}">Train this</button>`:`<span class="hint" style="margin:0">Add an exercise to train this.</span>`}</div>`;
  el.innerHTML=html+'</div>';
}
// close the ⋯ menu before any of its actions run
document.addEventListener('click',ev=>{const t=ev.target.closest('button');if(t&&S.bMenu&&t.closest('.b2-menu'))S.bMenu=false;},true);
document.addEventListener('click',ev=>{
  const t=ev.target.closest('button');if(!t)return;const D=t.dataset;
  if(D.qb){S.qb=D.qb==='home'?null:D.qb;S.qbRoll=0;S.qbDraft=null;renderBuildTab();window.scrollTo(0,0);return;}
  if(D.qbset){const [k,v]=D.qbset.split('|');const q=qbOpts();q[k]=/^\d+$/.test(v)?+v:v;S.qbRoll=0;save();bRender();return;}
  if(D.qbroll){S.qbRoll=(S.qbRoll|0)+1;bRender();return;}
  if(D.qbswap){qbSwap(+D.qbswap);bRender();return;}
  if(D.qbgo){qbStart(D.qbgo==='edit');return;}
  if(D.qbprog){qbProgram();return;}
  if(D.qbrep){const b=builds().find(x=>x.id===D.qbrep);if(!b)return;A.activeBuild=b.id;A.mode='custom';save();rebuild();S.gymDay=null;S.review=null;S.tab='gym';window.scrollTo(0,0);render();toast(`${b.name} is ready`);return;}
  if(D.bit){const i=+D.bit;S.bOpenIt=S.bOpenIt===i?-1:i;bRender();return;}
  if(D.bmenu){S.bMenu=!S.bMenu;bRender();return;}
  if(D.bsheet){S.bSheet=D.bsheet==='1';S.bMenu=false;document.documentElement.classList.toggle('b2-lock',S.bSheet);bRender();return;}
  if(D.bcov){S.bCov=!S.bCov;bRender();return;}
  if(D.brep){if(D.brep==='own'||D.brep==='pattern'){S.bRepMode=D.brep;bMutB(b=>{if(b.wr)b.wr.on=false;if(D.brep==='own'){b.pattern=null;}});}return;}
},true);
document.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;if(t.dataset.bwr==='on')S.bRepMode='cycle';if(t.dataset.bwr==='off')S.bRepMode='own';if(t.dataset.bopen||t.dataset.bback||t.dataset.bnew){S.bOpenIt=-1;S.bMenu=false;S.bSheet=false;S.bCov=false;S.bRepMode=null;S.qb=null;document.documentElement.classList.remove('b2-lock');}},true);
document.addEventListener('click',ev=>{if(S.bSheet&&ev.target.classList&&ev.target.classList.contains('b2-sheet')){S.bSheet=false;document.documentElement.classList.remove('b2-lock');bRender();}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.bphsel!=null){S.bPh=+t.value;S.bDay=0;S.bOpenIt=-1;bRender();}});
