const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const paths = {
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 spark:'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM19 2v6m-3-3h6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
 copy:'M9 9H21V21H9ZM15 6V3H3v12h3',
 expand:'M14 3h7v7m0-7-8 8M10 21H3v-7m0 7 8-8',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 Docs:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h6',
 Guides:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 API:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 Blog:'M4 3h16v18H4ZM8 8h8m-8 4h8m-8 4h4'
}
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
all('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
try { document.body.classList.toggle('dark',localStorage.getItem('theme')==='dark') } catch {}
$('#theme').onclick=()=>{
 const dark=document.body.classList.toggle('dark')
 try {localStorage.setItem('theme',dark?'dark':'light')} catch {}
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{if($('nav').classList.contains('open')) $('#menu').click()}
const dialog=$('dialog'), form=$('form')
$('.close').onclick=()=>dialog.close()
all('.demo').forEach(b=>b.onclick=()=>{
 $('#modalTitle').textContent='Request a demo'
 form.hidden=false
 dialog.querySelector('.record')?.remove()
 dialog.showModal()
})
form.oninput=()=>{
 $('form a').hidden=true
 $('form [role=status]').textContent=''
}
form.onsubmit=e=>{
 e.preventDefault()
 const {person,email,project}=Object.fromEntries(new FormData(form))
 $('form a').href='mailto:hello@aimyraoai.com?subject=Aimyrao%20demo&body='+encodeURIComponent(person+' ('+email+')\n'+project)
 $('form a').hidden=false
 $('form [role=status]').textContent='Your request is ready. Send it by email to complete your request.'
}
function choices(selector,change){
 const buttons=all(selector)
 buttons.forEach((b,index)=>b.onclick=()=>{
   buttons.forEach(el=>el.setAttribute('aria-pressed',el===b))
   change(index,b.textContent)
 })
}
choices('.billing button',annual=>{
 all('[data-price]').forEach(el=>{
  const price=Number(el.dataset.price)
  el.textContent='$'+(annual?Math.round(price*.8)*12:price)
  el.nextSibling.textContent=annual?' / year':' / month'
 })
})
const catalog=[
 ['Vector search overview','Docs','Learn how vector search finds semantically similar content.'],
 ['Getting started with vector search','Guides','Build your first vector index and run a similarity query.'],
 ['Vector search API','API','Query a vector collection with custom filters and limits.'],
 ['Hybrid search explained','Blog','Combine keyword matching with vector similarity.'],
 ['Vector embeddings','Docs','Represent documents as dense vectors for retrieval.'],
 ['Tuning vector recall','Guides','Evaluate vector results against labeled examples.'],
 ['Search analytics','Docs','Understand query volume and zero-result searches.'],
 ['Index documents','API','Add or replace records in a search index.'],
 ['Metadata filters','Docs','Narrow results by category, price or date.'],
 ['Product search','Guides','Build a faceted catalog with sortable product prices.'],
 ['Ranking by freshness','Blog','Balance relevance and recency in news search.'],
 ['Autocomplete','API','Return query suggestions for a partial phrase.'],
 ['Reranking results','Blog','Measure the impact of a second ranking pass.'],
 ['AI retrieval for support','Guides','Ground AI answers in help center documents.'],
 ['List collections','API','Fetch collection sizes and update timestamps.'],
 ['Evaluating fuzzy search','Blog','Test spelling variations against common keywords.']
].map(([title,category,summary],i)=>({id:i+1,title,category,summary,date:'2026-12-'+(10+i)}))
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function display(panel,text){
 const pre=$(panel+' pre')
 pre.dataset.raw=text
 pre.innerHTML=text.split('\n').map(line=>'<span>'+escapeHTML(line).replace(/"(?:\\.|[^"\\])*"(?::)?|\b\d+(?:\.\d+)?\b/g,part=>{
  const tag=part.endsWith(':')?'b':part.startsWith('"')?'u':'s'
  return '<'+tag+'>'+part+'</'+tag+'>'
 })+'</span>').join('')
 pre.scrollTop=0
}
all('.copy').forEach(b=>b.onclick=async()=>{
 const pre=b.closest('.console').querySelector('pre')
 try{await navigator.clipboard.writeText(pre.dataset.raw);b.textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);b.textContent='Selected'}
 setTimeout(()=>b.innerHTML=icon('copy'),1500)
})
// Accept one insertion, deletion, substitution or adjacent transposition.
function near(a,b){
 if(a.length<3||Math.abs(a.length-b.length)>1)return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length))
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function rank(item,terms){
 let score=0
 const hits=[]
 for(const term of terms){
  let weight=0
  for(const [field,w] of [[item.title,1],[item.category,.9],[item.summary,.7]]){
   const lower=field.toLowerCase()
   if(lower.includes(term)){
    hits.push(term)
    weight=Math.max(weight,w-(lower.startsWith(term)?0:.04))
   }else{
    const word=lower.split(/\W+/).find(t=>near(term,t))
    if(word){hits.push(word);weight=Math.max(weight,w*.75)}
   }
  }
  if(!weight)return null
  score+=weight
 }
 return {...item,score:terms.length?Number((score/terms.length).toFixed(3)):1,hits}
}
const q=$('#q')
let category='All',preview=0,language=0
function render(){
 const start=performance.now()
 const query=q.value.trim()
 const terms=query.toLowerCase().split(/\s+/).filter(Boolean)
 const sort=$('select').selectedIndex
 const results=catalog.filter(i=>category==='All'||i.category===category).map(i=>rank(i,terms)).filter(Boolean)
 results.sort([(a,b)=>b.score-a.score,(a,b)=>b.date.localeCompare(a.date),(a,b)=>a.title.localeCompare(b.title)][sort])
 const ms=Math.ceil((performance.now()-start)*100)/100
 $('.stats span').innerHTML=results.length+' result'+(results.length===1?'':'s')+' <b>'+icon('bolt')+(ms<1?'&lt;1':ms)+'ms</b>'
 const list=$('#results')
 list.replaceChildren()
 list.scrollTop=0
 if(!results.length)list.innerHTML='<p style="padding:20px 0">No matches. Try another term or choose All.</p>'
 results.forEach(item=>{
  const btn=document.createElement('button')
  btn.className='result'
  const highlight=s=>item.hits.length?s.replace(new RegExp(item.hits.map(t=>t.replace(/[^a-z0-9]/gi,'\\$&')).join('|'),'gi'),'<mark>$&</mark>'):s
  btn.innerHTML='<i class="'+item.category+'">'+icon(item.category)+'</i><div><b>'+highlight(item.title)+'</b><p>'+highlight(item.summary)+'</p></div><small>'+item.category+'</small>'
  btn.onclick=()=>{
   form.hidden=true
   dialog.querySelector('.record')?.remove()
   $('#modalTitle').textContent=item.title
   dialog.insertAdjacentHTML('beforeend','<section class="record"><small>'+item.category+' · '+item.date+'</small><p>'+item.summary+'</p>Relevance score · '+item.score+'</section>')
   dialog.showModal()
  }
  list.append(btn)
 })
 const params={query,category,sort:['relevance','newest','title'][sort]}
 const response={query,total:results.length,results:results.map(({id,title,category,score})=>({id,title,category,score}))}
 display('.lab',JSON.stringify(preview?params:response,null,2))
 if(!$('#developers'))return
 const body=JSON.stringify(params,null,2)
 const url='"https://api.example.com/search"'
 display('#developers',[
 'const response = await fetch('+url+', {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify('+body.replaceAll('\n','\n  ')+')\n});\n\nconst { results } = await response.json();',
 'import requests\n\nquery = '+body+'\n\nresponse = requests.post(\n    '+url+', json=query, timeout=10\n)\nprint(response.json()["results"])',
 'curl -X POST '+url+' --json '+String.fromCharCode(39)+body.replaceAll("'", "'\\''")+"'"
 ][language])
}
if(q){
 q.maxLength=100
 q.oninput=render
 $('select').onchange=render
 choices('.filters button',(_,label)=>{category=label;render()})
 choices('.lab .tabs button:not(.copy)',i=>{preview=i;render()})
 choices('#developers .tabs button:not(.copy)',i=>{language=i;render()})
 $('#clear').onclick=()=>{q.value='';q.focus();render()}
 if($('#reset'))$('#reset').onclick=()=>{q.value='vector';$('select').selectedIndex=0;$('.filters button').click();$('.lab .tabs button').click()}
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!dialog.open&&document.activeElement!==q){e.preventDefault();q.select()}
 })
 render()
}
