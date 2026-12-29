const el=id=>document.getElementById(id)
const pct=n=>(100*n).toFixed(1)+'%'
const label=s=>new Date(s).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})
let data,asset='BTC',days=365
function choose(id,items,current,select){
  el(id).replaceChildren(...items.map(v=>{
    const b=document.createElement('button')
    b.textContent=typeof v==='number'?v+'D':v
    b.setAttribute('aria-pressed',v===current)
    b.onclick=()=>{select(v);render()}
    return b
  }))
}
function render(){
  choose('assets',Object.keys(data.series),asset,v=>asset=v)
  choose('period',[30,90,180,365],days,v=>days=v)
  const dates=data.dates.slice(-days-1)
  const all=Object.entries(data.series).map(([name,v])=>({name,...drawdown(v.slice(-days-1))}))
  const d=all.find(a=>a.name===asset)
  const recovery=d.recovery<0?'Open':(d.recovery-d.trough)+'d'
  el('stats').innerHTML=[
    ['Max drawdown',pct(d.deepest),'Peak to trough'],
    ['Time to bottom',(d.trough-d.origin)+'d','From the prior high'],
    ['Recovery',recovery,d.recovery<0?'Still below prior high':'From the trough'],
    ['Period return',pct(d.change),days+' daily intervals']
  ].map(([k,v,n])=>`<div><small>${k}</small><b>${v}</b><p>${n}</p></div>`).join('')
  el('title').textContent=asset+' / USD  ·  Drawdown'
  el('dates').textContent=dates[0]+' → '+dates.at(-1)+' UTC'
  el('story').textContent=d.deepest===0?'No close below a prior high.':
    `The deepest decline ran from ${dates[d.origin]} to ${dates[d.trough]}. `+
    (d.recovery<0?'The previous peak was still unrecovered at the final close.':'The prior peak was regained on '+dates[d.recovery]+'.')
  el('rows').innerHTML=all.sort((a,b)=>b.deepest-a.deepest).map(a=>
    `<tr><td><button aria-pressed="${a.name===asset}">${a.name}</button></td><td>${pct(a.change)}</td><td>${pct(a.deepest)}</td><td>${a.underwater} / ${days} days</td><td>${pct(a.path.at(-1))}</td></tr>`).join('')
  el('rows').onclick=e=>{if(e.target.tagName==='BUTTON'){asset=e.target.textContent;render()}}
  plot(d,dates)
}
function plot(d,dates){
  const svg=el('chart'),w=svg.clientWidth,h=225,right=w-47
  const limit=Math.max(.1,Math.ceil(-d.deepest*10)/10)
  const x=i=>right*i/days,y=v=>10-h*v/limit
  svg.setAttribute('viewBox',`0 0 ${w} 270`)
  const path=d.path.map((v,i)=>x(i)+','+y(v)).join(' ')
  let html='<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#ff8367" stop-opacity=".08"/><stop offset="1" stop-color="#ff6348" stop-opacity=".52"/></linearGradient></defs>'
  for(let i=0;i<=4;i++){
    const yy=10+h*i/4
    html+=`<path d="M0 ${yy}H${right}" stroke="#343b47"/><text x="${w}" y="${yy+4}" text-anchor="end">${+(-limit*25*i).toFixed(1)}%</text>`
  }
  const ticks=w<530?2:6
  for(let i=0;i<=ticks;i++){
    const j=Math.round(days*i/ticks)
    html+=`<text x="${x(j)}" y="260" text-anchor="${i?'middle':'start'}">${label(dates[j])}</text>`
  }
  svg.innerHTML=html+`<polygon points="0,10 ${path} ${right},10" fill="url(#fade)"/><polyline points="${path}" stroke="#ff856d" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path id="guide" stroke="#fff9" stroke-dasharray="3 4"/><circle id="dot" r="5" stroke="#fff" stroke-width="2" fill="#ff6844"/>`
  let index=d.trough
  function show(i){
    index=Math.min(days,Math.max(0,i))
    el('readout').textContent=dates[index]+'  /  '+pct(d.path[index])
    el('guide').setAttribute('d',`M${x(index)} 10V235`)
    el('dot').setAttribute('cx',x(index))
    el('dot').setAttribute('cy',y(d.path[index]))
  }
  show(index)
  svg.onpointermove=e=>show(Math.round((e.clientX-svg.getBoundingClientRect().left)*days/right))
  svg.onpointerleave=()=>show(d.trough)
  svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(index+(e.key==='ArrowLeft'?-1:1))}
}
fetch('snapshot.json').then(r=>r.json()).then(d=>{data=d;render();window.onresize=render})
.catch(()=>el('title').textContent='Snapshot unavailable. Serve the project over HTTP and retry.')
