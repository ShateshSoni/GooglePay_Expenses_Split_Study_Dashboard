'use strict';
const {rows,themes}=window.RESEARCH;
const sources=['Play Store','App Store','Reddit'];
const bySource=s=>rows.filter(r=>r.source===s);
const direct=rows.filter(r=>r.direct);
const ranked=themes.map(t=>({...t,count:direct.filter(r=>r.themes.includes(t.id)).length})).sort((a,b)=>b.count-a.count);
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n.toLocaleString('en-IN');
const main=document.querySelector('main');
const pages={overview:'Overview',evidence:'Evidence explorer',opportunities:'Opportunities',investigation:'Investigation',lab:'Discovery lab'};
const shapes={overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',evidence:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',opportunities:'m3 16 6-6 4 3 8-9 M15 4h6v6',investigation:'M4 4h16v16H4z M8 9h8 M8 13h5 M8 17h3',lab:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M8 15h8',layers:'m2 8 10-5 10 5-10 5z M3 13l9 5 9-5 M3 17l9 5 9-5',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 2'};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>';
const href=(page,params={})=>'#'+page+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
const link=(label,page,params={})=>'<a class="link" href="'+esc(href(page,params))+'">'+esc(label)+' →</a>';
const pill=(s,focus=false)=>'<span class="pill '+(focus?'focus':'')+'">'+esc(s)+'</span>';
const heading=(k,t,d)=>'<section class="page"><div class="cap">'+k+'</div><h1>'+t+'</h1><p>'+d+'</p></section>';
const lookup=p=>rows.find(r=>r.id.startsWith(p));
const ref=(prefix,label)=>link(label,'evidence',{id:lookup(prefix).id});
const themeName=id=>themes.find(t=>t.id===id)?.title||id;
const tile=(ic,label,n,caption,page,params)=>'<a class="stat" href="'+esc(href(page,params))+'"><span class="label">'+icon(ic)+label+'</span><strong>'+n+'</strong><small>'+caption+'</small></a>';
function overview(){
 return '<section class="hero"><div><div class="cap">Google Pay &nbsp;/&nbsp; Expense split research</div><h1>The seven-day<br>settlement gap</h1><p>What happens between adding a shared expense and everyone paying their share?</p><div class="scope">India &nbsp;·&nbsp; App reviews and public conversations</div></div><div class="diagram"><div class="cap">Example · Shared dinner</div><div class="track">Expense added <span>Day 0</span></div><div class="track">Two of three shares paid <span>Day 3</span></div><div class="track">One share outstanding <span>Day 7 · Open</span></div></div></section>'+
 '<div class="sec"><h2>Research overview</h2><small>Imported snapshot</small></div><div class="stats">'+
 tile('layers','Source records',num(rows.length),'across three sources','evidence',{})+
 tile('evidence','Shared expenses',num(direct.length),'records in project scope','evidence',{scope:'direct'})+
 tile('opportunities','Research themes',themes.length,'possible reasons to investigate','opportunities',{})+
 tile('clock','Settlement window','7 days','from adding an expense','investigation',{})+'</div>'+
 '<div class="twocol"><section class="panel"><div class="cap">Opportunity signals</div><h2>Where settlement gets stuck</h2><p>Shared-expense records by research theme. One record can support multiple themes.</p>'+ranked.map(t=>'<a class="bar" href="'+esc(href('evidence',{theme:t.id}))+'"><span>'+t.title+'</span><span class="rail"><i style="width:'+100*t.count/ranked[0].count+'%"></i></span><b>'+t.count+'</b></a>').join('')+link('Compare opportunities','opportunities')+'</section>'+
 '<section class="panel"><div class="cap">Source coverage</div><h2>Inside the corpus</h2><p>App reviews carry star ratings. Each Reddit record represents one discussion thread.</p><div class="srcmix" aria-hidden="true">'+sources.map((s,i)=>'<span style="flex:'+bySource(s).length+';background:'+['#248878','#5377b8','#b47142'][i]+'"></span>').join('')+'</div>'+sources.map((s,i)=>'<a class="src" href="'+esc(href('evidence',{source:s}))+'"><span><i class="dot '+['','app','reddit'][i]+'"></i>'+s+'</span><b>'+num(bySource(s).length)+'</b></a>').join('')+link('Explore the evidence','evidence')+'</section></div>'+
 '<div class="sec"><h2>Start an investigation</h2></div><div class="grid"><section class="card"><div class="cap">Google Pay groups</div><h3>What happens when a split falls out of view?</h3><p>Store reviewers describe searching by group name to recover outstanding requests. Follow the evidence from both stores.</p>'+link('Investigate this question','investigation')+'</section><section class="card"><div class="cap">Counterexample</div><h3>When is a balance left open on purpose?</h3><p>A group offsets expenses across outings and settles the remainder quarterly. A different group pays by UPI before going home.</p>'+ref('1ynzna4','Read the Reddit discussion')+'</section></div>';
}
function opportunities(){
 return heading('Evidence synthesis','Opportunity areas','Compare candidate explanations by the number of linked records. These counts describe mentions within the selected sample. Testing their effect on settlement requires follow-up research.')+
 '<div class="grid">'+ranked.map(t=>{
 const records=direct.filter(r=>r.themes.includes(t.id));
 return '<a class="card theme" href="'+esc(href('evidence',{theme:t.id}))+'"><div class="cap">Shared-expense evidence</div><h2>'+t.title+'</h2><p>'+t.desc+'</p><strong class="nums">'+t.count+'</strong> records<div class="pills">'+sources.map(s=>pill(s+' · '+records.filter(r=>r.source===s).length)).join('')+'</div><span class="link">Inspect evidence →</span></a>';
 }).join('')+'</div><div class="notice" style="margin-top:18px">'+direct.filter(r=>!r.themes.length).length+' shared-expense records have no assigned research theme. They include positive experiences, feature mentions, and feedback with too little detail. '+link('Read unassigned records','evidence',{scope:'direct',theme:'unassigned'})+'</div>';
}
function record(r,open=false){
 const excerpt=r.text.length>185?r.text.slice(0,185).trimEnd()+'…':r.text;
 return '<article class="panel evidence"><div class="pills">'+pill(r.source)+pill(r.direct?'Shared expense':'Context',r.direct)+(r.rating?pill(r.rating+' / 5 ★'):'')+'</div><details '+(open?'open':'')+'><summary class="quote">'+esc(excerpt)+'</summary>'+
 (r.text.length>185?'<p class="quote">'+esc(r.text)+'</p>':'')+
 (r.group?'<p><b>Group</b> · '+esc(r.group)+'</p>':'')+(r.outcome?'<p><b>Reported outcome</b> · '+esc(r.outcome)+'</p>':'')+
 (r.conclusion?'<p><b>Research interpretation</b> · '+esc(r.conclusion)+'</p>':'')+'<p><b>Source topics</b> · '+esc(r.tags.join(' · '))+'</p>'+
 (r.match?'<p><b>Screening terms</b> · '+esc(r.match)+'</p>':'')+
 (r.themes.length?'<div class="pills">'+r.themes.map(id=>pill(themeName(id),true)).join('')+'</div>':'')+
 '<p class="meta">'+esc(r.kind)+' · '+esc(r.id)+(r.votes!==null?' · '+num(r.votes)+' helpful votes':'')+'</p><a class="link" target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+(r.source==='Reddit'?'Open Reddit thread':r.source==='App Store'?'Open App Store listing':'Open Play Store review')+' ↗</a></details></article>';
}
const select=(id,title,values,chosen)=>'<label>'+title+'<select id="'+id+'">'+values.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===chosen?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
function evidence(params){
 const p=Object.fromEntries(params);
 const topics=[...new Set(rows.flatMap(r=>r.tags))].sort();
 main.innerHTML=heading('Source library','Evidence explorer','Read the original store feedback and the supplied Reddit thread summaries. Open any record to see its source and research labels.')+
 '<div class="panel filters"><label>Search text or ID<input id="q" type="search" placeholder="Search the evidence…" value="'+esc(p.q||p.id||'')+'"></label>'+
 select('source','Source',[['','All sources'],...sources.map(s=>[s,s])],p.source)+
 select('scope','Scope',[['','Whole corpus'],['direct','Shared expenses'],['context','Other feedback']],p.scope)+
 select('theme','Research theme',[['','All themes'],...ranked.map(t=>[t.id,t.title]),['unassigned','Unassigned']],p.theme)+
 select('topic','Source topic',[['','All topics'],...topics.map(s=>[s,s])],p.topic)+
 select('rating','Rating',[['','All ratings'],...['5','4','3','2','1'].map(s=>[s,s+' stars']),['none','Unrated']],p.rating)+
 '<a href="#evidence" class="btn alt" id="reset">Reset</a></div><div id="results"></div>';
 let page=0,filtered=[];
 const get=id=>document.getElementById(id).value;
 function render(){
 const q=get('q').trim().toLowerCase(),s=get('source'),scope=get('scope'),th=get('theme'),topic=get('topic'),rating=get('rating');
 filtered=rows.filter(r=>(!s||s===r.source)&&(!scope||r.direct===(scope==='direct'))&&(!th||(th==='unassigned'?!r.themes.length:r.themes.includes(th)))&&(!topic||r.tags.includes(topic))&&(!rating||(rating==='none'?r.rating===null:r.rating===Number(rating)))&&(!q||[r.id,r.text,r.group,r.outcome,r.conclusion].join(' ').toLowerCase().includes(q)));
 const start=page*20;
 document.querySelector('#results').innerHTML='<p class="status" role="status">'+num(filtered.length)+' matching records'+(filtered.length?' · Showing '+num(start+1)+'–'+num(Math.min(start+20,filtered.length)):' · Try clearing a filter or changing your search.')+'</p>'+filtered.slice(start,start+20).map(r=>record(r,filtered.length===1)).join('')+
 (filtered.length>20?'<div class="pagebar"><button class="btn alt" id="prev" '+(!page?'disabled':'')+'>Previous</button><button class="btn alt" id="next" '+(start+20>=filtered.length?'disabled':'')+'>Next</button></div>':'');
 for(const [id,d] of [['prev',-1],['next',1]]){const b=document.getElementById(id);if(b)b.onclick=()=>{page+=d;render();document.querySelector('.filters').scrollIntoView()}}
 }
 document.querySelector('.filters').oninput=()=>{page=0;const query={};for(const id of ['q','source','scope','theme','topic','rating'])if(get(id))query[id]=get(id);history.replaceState(null,'',href('evidence',query));render()};
 document.querySelector('#reset').onclick=e=>{e.preventDefault();location.hash='evidence';evidence(new URLSearchParams())};render();
}
function investigation(){
 const pairs=[
 ['Recovering an older group','A Play reviewer describes having to remember a group name after the expense leaves recent activity. An iOS reviewer asks how they could find a pending split if they forgot the name.','ca1b2b7e','Play Store account','14700787','App Store account'],
 ['An open record after money changed hands','A friend paid through another platform. The reviewer says they could not mark the remaining balance as paid. Here an open record and an unpaid person can mean different things.','1b016fb5','External payment account','182740a9','Conflicting balance account'],
 ['Timing can be a group decision','A group bookkeeper says larger expenses were usually settled within days and small amounts rolled forward. Other groups describe quarterly offsets or paying by UPI before leaving dinner.','15khkgp','Bookkeeper’s account','1ynzna4','Compare group routines'],
 ['Agreeing on the amount','A diner paid for their own order after disputing an equal split. In another discussion, a payer avoided covering the bill because asking acquaintances to repay felt uncomfortable.','1h8k3t4','Disputed dinner share','1db7k79','Payer’s account']];
 return heading('Research notebook','Why do shared expenses stay open?','Working hypothesis: in groups with several open splits, members can lose track of which expense needs action and whether an outside payment has already cleared it.')+
 '<div class="stack"><section class="panel"><div class="cap">Business metric</div><h2>Full settlement within seven days</h2><p class="equation"><b>Eligible shared expenses with every share paid or recorded as paid by day 7</b><br>÷ All shared expenses added in the same cohort with seven full days of observation</p><p>Start the clock when the expense is added. Include recorded cash or external transfers. One outstanding share keeps the whole expense open. Store the final-share timestamp and report reversals, edits and cancelled expenses separately.</p><div class="notice"><b>Observed settlement rate: unavailable.</b> The CSVs contain feedback records. Measuring the rate requires expense-level creation times and the payment or recording time for each share.</div></section>'+
 '<section class="panel"><div class="cap">Journey decomposition</div><h2>Where to investigate the delay</h2>'+[
 ['1. Agree on a share','Can each participant identify the expense and accept the amount? Ask who chose the split and what was disputed.'],
 ['2. Find the open expense','Can the participant recover the request when ready to pay? Measure success finding the right pending expense in a task.'],
 ['3. Pay or acknowledge the share','Did money change hands in GPay, by cash or through another app? Compare the reported payment time with the time it was recorded.'],
 ['4. Close the last share','When did the final participant settle? Ask whether leaving the balance open was intentional.']
 ].map(([h,p])=>'<div class="pair"><b>'+h+'</b><p>'+p+'</p></div>').join('')+'</section>'+
 '<section class="panel"><div class="cap">Evidence trails</div><h2>Four explanations to test</h2>'+pairs.map(([h,p,a,l,b,m])=>'<div class="pair"><b>'+h+'</b><p>'+p+'</p>'+ref(a,l)+' &nbsp; '+ref(b,m)+'</div>').join('')+'</section>'+
 '<section class="panel"><div class="cap">Reading the seven-day signal</div><h2>Timing depends on what the author measured</h2><div class="pair"><b>Reported group practice</b><p>A reviewer says people tend to settle after a few weeks. That points to a timing question but gives no creation and final-payment dates for a particular expense.</p>'+ref('1e71567a','Inspect the wording')+'</div><div class="pair"><b>Duration of a bug</b><p>An iOS reviewer describes two weeks of difficulty opening the settle action. This measures time with a technical problem. The age of each affected expense is unknown.</p>'+ref('10283220','Inspect the wording')+'</div></section>'+
 '<section class="panel"><div class="cap">Primary research plan</div><h2>Reconstruct one recent expense per person</h2><p>Recruit five or six people who shared an expense in the past three months. Include organizers and people who owe a share, fast and slow settlers, and both recurring and one-off groups. Start with people managing several splits.</p><ol><li>What was the expense, who added it, and how did you agree on each share?</li><li>Walk through each payment and how the group knew it had happened.</li><li>At day seven, was anyone unpaid, already paid elsewhere, or intentionally carrying a balance?</li><li>Compare a quickly settled expense. What was different?</li></ol><p>Use participant codes and approximate dates. Record uncertain timing as unknown. Keep payment credentials, names, screenshots and contact details out of the research log.</p></section></div>';
}
const idx=window.SEARCH_INDEX;
const vocabulary=new Map(idx.vocab.map((w,i)=>[w,i]));
function unpack(s){return new Int8Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)}
let termWeights,documents;
function initIndex(){if(!documents){termWeights=unpack(idx.terms);documents=unpack(idx.docs)}}
function semanticQuery(input){
 initIndex();
 const counts=new Map();
 for(const word of input.toLowerCase().match(/[a-z]{2,}/g)||[]){const i=vocabulary.get(word);if(i!==undefined)counts.set(i,(counts.get(i)||0)+1)}
 if(!counts.size)return null;
 const dim=idx.dimensions,q=new Float64Array(dim);
 for(const [i,n] of counts){const w=(1+Math.log(n))*idx.idf[i];for(let j=0;j<dim;j++)q[j]+=w*termWeights[i*dim+j]*idx.scale[j]}
 const norm=Math.hypot(...q);if(!norm)return null;
 return q.map(x=>x/norm);
}
function neighbors(vector,scope){
 const hits=[],dim=idx.dimensions;
 rows.forEach((r,i)=>{if(scope&&!r.direct)return;let dot=0,norm=0;for(let j=0;j<dim;j++){const v=documents[i*dim+j];dot+=v*vector[j];norm+=v*v}if(norm>0)hits.push({r,score:dot/Math.sqrt(norm)})});
 return hits.sort((a,b)=>b.score-a.score);
}
function lab(){
 main.innerHTML=heading('AI-assisted research','Discovery lab','Enter a research question or a feedback excerpt. A local language index retrieves related source records so you can check the evidence yourself.')+
 '<div class="stack"><form class="panel" id="queryform"><label class="field">Question or feedback<textarea id="query" maxlength="2400" required placeholder="For example, how do people find older groups with unpaid splits?"></textarea></label><div class="actions"><button class="btn" type="submit">Find related evidence →</button><label><input type="checkbox" id="directOnly" checked> Shared expenses only</label></div><div class="chips">'+['I cannot find my old split group','My friend paid me in another app','We take turns paying for dinner'].map(q=>'<button type="button" data-example="'+esc(q)+'">'+q+'</button>').join('')+'</div></form>'+
 '<div id="matches" aria-live="polite"></div><section class="panel"><div class="cap">AI evidence log</div><h2>How the workflow works</h2><div class="pair"><b>Import and scope</b><p>All '+num(rows.length)+' source records are searchable. The shared-expense subset starts with the supplied topic labels and removes reviewed mismatches. The source CSVs were already screened for relevance, so proportions apply only to this collection. Storefront selection does not verify each reviewer’s location.</p></div><div class="pair"><b>Retrieve and compare</b><p>The builder fits TF-IDF and a 72-dimensional latent semantic analysis model to review text and Reddit summaries and outcomes. The browser projects your words into that space and ranks records by cosine similarity. Theme counts elsewhere use reviewed source-to-theme mappings. Similarity measures language overlap and associations, not truth or frequency in the population.</p></div><div class="pair"><b>Corrections made during review</b><p>A device split-screen complaint and a request to divide reward money both carried the shared-expenses label. Their original tags remain visible, and both now sit in contextual feedback.</p>'+ref('6e1fb789','Split-screen example')+' &nbsp; '+ref('62154453','Reward example')+'</div><div class="pair"><b>Source and validation limits</b><p>Store reviews are self-selected. A Reddit thread may describe several groups or apps. Quiet, successful settlements are easy to miss. This snapshot has no independent human-labelled accuracy benchmark. The review exercise below measures agreement on scope. Retrieval relevance and timing claims require separate checks.</p></div></section></div>';
 main.querySelector('.stack').insertAdjacentHTML('beforeend','<section class="panel" id="bench"></section>');runReviewBench();
 const form=document.querySelector('#queryform'),input=document.querySelector('#query'),dest=document.querySelector('#matches');
 function run(){
 const vec=semanticQuery(input.value);
 const hits=vec?neighbors(vec,document.querySelector('#directOnly').checked).filter(h=>h.score>=.32).slice(0,6):[];
 if(!hits.length){dest.innerHTML='<div class="notice">No close evidence found. Try wording from a specific expense, group, or payment event.</div>';return}
 const counts=new Map();for(const h of hits)for(const t of h.r.themes)counts.set(t,(counts.get(t)||0)+1);
 const labels=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,3);
 dest.innerHTML='<div class="sec nospace"><h2>Related evidence</h2><small>'+hits.length+' records</small></div>'+
 (labels.length?'<div class="notice">Themes in these results: '+labels.map(([t,c])=>'<a href="'+href('evidence',{theme:t})+'">'+esc(themeName(t))+' ('+c+')</a>').join(' · ')+'</div>':'')+
 hits.map(h=>'<div class="meta" style="margin-top:16px">Similarity '+h.score.toFixed(2)+'</div>'+record(h.r)).join('');
 }
 form.onsubmit=e=>{e.preventDefault();run()};form.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{input.value=b.dataset.example;run()});document.querySelector('#directOnly').onchange=()=>{if(input.value.trim())run()};
}
document.querySelector('#nav').innerHTML=Object.entries(pages).map(([id,name])=>'<a data-page="'+id+'" href="#'+id+'">'+icon(id)+name+'</a>').join('');
function route(){
 const [slug,query]=location.hash.slice(1).split('?'),page=Object.hasOwn(pages,slug)?slug:'overview';
 document.querySelector('#crumb').textContent=pages[page];document.title=pages[page]+' · Google Pay Expense Split Research';
 for(const a of document.querySelectorAll('nav a')){const on=a.dataset.page===page;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(page==='evidence')evidence(new URLSearchParams(query));else if(page==='lab')lab();else main.innerHTML=({overview,opportunities,investigation})[page]();
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
const reviewSample=['368fdbd3','1b016fb5','6e1fb789','7d93eff8','cde86c95','155372e5','e48b6304','182740a9','10283220','14692015','12734103','62154453','14265040','10282744','1h8k3t4','1ynzna4','15khkgp','1db7k79','1rbn00e','1lgpru4'].map(lookup);
function runReviewBench(){
 const host=document.getElementById('bench');
 let labels={};
 try{labels=JSON.parse(localStorage.getItem('settlement-scope-audit-v1'))||{}}catch{}
 let pos=reviewSample.findIndex(r=>!labels[r.id]);if(pos<0)pos=0;
 function render(){
  const r=reviewSample[pos],rated=reviewSample.filter(x=>labels[x.id]),correct=rated.filter(x=>(labels[x.id]==='direct')===x.direct);
  host.innerHTML='<div class="cap">Human validation</div><h2>Review a 20-record golden set</h2><p>Decide whether each record concerns sharing an expense or settling a group balance. This fixed sample includes direct examples and likely false positives. Compare your judgement with the dashboard’s scope labels.</p>'+
  '<div class="status">Record '+(pos+1)+' of 20 · '+rated.length+' labelled'+(rated.length?' · Scope agreement '+correct.length+'/'+rated.length:'')+'</div>'+pill(r.source)+'<p class="quote">'+esc(r.text)+'</p>'+
  '<div class="actions"><button class="btn" data-label="direct">Shared expense</button><button class="btn alt" data-label="context">Other feedback</button></div>'+
  (labels[r.id]?'<div class="notice">Your label: '+(labels[r.id]==='direct'?'Shared expense':'Other feedback')+' · Engine label: '+(r.direct?'Shared expense':'Other feedback')+'</div>':'')+
  '<div class="actions"><button class="btn alt" id="back" '+(pos===0?'disabled':'')+'>Previous record</button><button class="btn alt" id="forward" '+(pos===19?'disabled':'')+'>Next record</button><button class="btn alt" id="auditcsv" '+(!rated.length?'disabled':'')+'>Export labels</button></div>';
  host.querySelectorAll('[data-label]').forEach(b=>b.onclick=()=>{labels[r.id]=b.dataset.label;try{localStorage.setItem('settlement-scope-audit-v1',JSON.stringify(labels))}catch{}render()});
  host.querySelector('#back').onclick=()=>{pos--;render()};host.querySelector('#forward').onclick=()=>{pos++;render()};
  host.querySelector('#auditcsv').onclick=()=>{const values=[['record_id','source','human_scope','engine_scope','agreement'],...rated.map(x=>[x.id,x.source,labels[x.id],x.direct?'direct':'context',String((labels[x.id]==='direct')===x.direct)])];const url=URL.createObjectURL(new Blob([values.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='settlement-scope-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)};
 }
 render();
}

route();
