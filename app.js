const el=id=>document.getElementById(id)
const pct=n=>n==null?'—':(n*100).toLocaleString('en-US',{maximumFractionDigits:1,minimumFractionDigits:1})+'%'
const usd=n=>n>=1e9?'$'+(n/1e9).toFixed(2)+'B':'$'+(n/1e6).toFixed(1)+'M'
const lengthInDays=(start,end)=>Math.round((Date.parse(end)-Date.parse(start))/86400000)
let data,asset='BTC',windowSize='All',mode='Drawdown',category='All',selected=events.at(-1),cycle=null
const prices={}
function choose(id,items,current,select){
  el(id).replaceChildren(...items.map(v=>{
    const b=document.createElement('button')
    b.textContent=typeof v==='number'?({365:'1Y',1095:'3Y',1825:'5Y'}[v]||v+'D'):v
    b.setAttribute('aria-pressed',v===current)
    b.onclick=()=>select(v)
    return b
  }))
}
function inspectAsset(name){
  asset=name
  cycle=null
  render()
}
function jump(){
  el('assets').scrollIntoView({block:'start'})
}
function render(){
  choose('assets',Object.keys(prices),asset,inspectAsset)
  choose('period',[30,90,180,365,1095,1825,'All'],cycle?null:windowSize,v=>{windowSize=v;inspectAsset(asset)})
  choose('mode',['Drawdown','Growth'],mode,v=>{mode=v;render()})
  const last=cycle?shift(cycle,365):data.dates.at(-1)
  const all=Object.entries(prices).map(([name,series])=>{
    const first=Object.keys(series)[0]
    const from=cycle||(windowSize==='All'?first:shift(last,-windowSize))
    if(cycle&&first>from)return null
    const start=from<first?first:from
    const dates=Object.keys(series).filter(d=>d>=start&&d<=last)
    const levels=dates.map(d=>series[d])
    return {name,first,start,dates,levels,...drawdown(levels)}
  }).filter(Boolean)
  const d=all.find(a=>a.name===asset),dates=d.dates,days=dates.length-1
  const launch=events.find(e=>e.ticker===asset)
  el('coverage').textContent=`${launch.title} · ${launch.date}     /     First price · ${d.first}     /     Showing ${d.start} to ${last} UTC`
  const recovery=d.recovery<0?'Open':(d.recovery-d.trough)+'d'
  el('stats').innerHTML=[
    ['Max drawdown',pct(d.deepest),'Peak to trough'],
    ['Time to bottom',(d.trough-d.origin)+'d','From the prior high'],
    ['Recovery',recovery,d.recovery<0?'Still below prior high':'From the trough'],
    ['Period return',pct(d.change),days+' daily intervals']
  ].map(([k,v,n])=>`<div><small>${k}</small><b>${v}</b><p>${n}</p></div>`).join('')
  el('title').textContent=asset+' / USD  ·  '+(mode==='Growth'?'Growth · log scale':mode)
  el('dates').textContent=cycle?cycle+' → '+last:'Through '+last+' · starts vary by asset'
  el('story').textContent=d.deepest===0?'No close below a prior high.':
    `The deepest decline ran from ${dates[d.origin]} to ${dates[d.trough]}. `+
    (d.recovery<0?'The previous peak was still unrecovered at the final close.':'The prior peak was regained on '+dates[d.recovery]+'.')
  el('rows').innerHTML=all.sort((a,b)=>b.deepest-a.deepest).map(a=>
    `<tr><td><button aria-pressed="${a.name===asset}">${a.name}</button></td><td>${a.start}</td><td>${pct(a.change)}</td><td>${pct(a.deepest)}</td><td>${a.underwater} / ${a.dates.length-1} days</td><td>${pct(a.path.at(-1))}</td></tr>`).join('')
  el('rows').onclick=e=>{if(e.target.tagName==='BUTTON'){asset=e.target.textContent;render();jump()}}
  plot(d)
  renderEpisodes(d)
  renderCycles()
}
function plot(d){
  const {dates,levels}=d,days=dates.length-1
  const growth=mode==='Growth'
  const values=growth?levels.map(v=>Math.log10(v/levels[0])):d.path
  const svg=el('chart'),w=svg.clientWidth,h=225,right=w-66
  const low=Math.min(growth?0:-.1,Math.floor(Math.min(...values)*10)/10)
  const high=growth?Math.max(.1,Math.ceil(Math.max(...values)*10)/10):0
  const x=i=>right*i/days,y=v=>25+h*(high-v)/(high-low||.1)
  const color=growth?'#65d4c1':'#ff856d'
  svg.setAttribute('viewBox',`0 0 ${w} 282`)
  const path=values.map((v,i)=>x(i).toFixed(2)+','+y(v).toFixed(2)).join(' ')
  let html=`<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="${growth?.45:.05}"/><stop offset="1" stop-color="${color}" stop-opacity="${growth?.05:.45}"/></linearGradient></defs>`
  const multiple=v=>Number(v.toPrecision(3)).toLocaleString('en-US',{notation:'compact',maximumSignificantDigits:3})+'×'
  for(let i=0;i<=4;i++){
    const yy=25+h*i/4,v=high-(high-low)*i/4
    html+=`<path d="M0 ${yy}H${right}" stroke="#343b47"/><text x="${w}" y="${yy+4}" text-anchor="end">${growth?multiple(10**v):+((v*100).toFixed(1))+'%'}</text>`
  }
  const ticks=w<530?2:6
  for(let i=0;i<=ticks;i++){
    const j=Math.round(days*i/ticks),date=dates[j]
    html+=`<text x="${x(j)}" y="275" text-anchor="${i?'middle':'start'}">${days>730?date.slice(0,7):date.slice(5)}</text>`
  }
  const base=growth?250:25
  html+=`<polygon points="0,${base} ${path} ${right},${base}" fill="url(#fade)"/><polyline points="${path}" stroke="${color}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`
  const visible=[]
  halvings.forEach((date,k)=>{
    const i=dates.indexOf(date)
    if(i<0)return
    visible.push(`H${k+1} · ${date}`)
    html+=`<path d="M${x(i)} 19V250" stroke="#efc778" stroke-dasharray="4 5"/><text x="${x(i)}" y="12" text-anchor="middle" style="fill:#efc778">H${k+1}</text>`
  })
  el('markers').textContent=visible.length?'BTC halvings   /   '+visible.join('    '):''
  svg.innerHTML=html+'<path id="guide" stroke="#fff9" stroke-dasharray="3 4"/><circle id="dot" r="4" stroke="#fff" stroke-width="2" fill="'+color+'"/>'
  let index=growth?days:d.trough
  function show(i){
    index=Math.min(days,Math.max(0,i))
    el('readout').textContent=dates[index]+'  /  '+(growth?multiple(levels[index]/levels[0]):pct(d.path[index]))
    el('guide').setAttribute('d',`M${x(index)} 25V250`)
    el('dot').setAttribute('cx',x(index))
    el('dot').setAttribute('cy',y(values[index]))
  }
  show(index)
  svg.onpointermove=e=>show(Math.round((e.clientX-svg.getBoundingClientRect().left)*days/right))
  svg.onpointerleave=()=>show(growth?days:d.trough)
  svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(index+(e.key==='ArrowLeft'?-1:1))}
}
function recordLinks(records){
  return records.map(([label,value,url])=>`
    <div class="record">
      <a href="${url}" target="_blank" rel="noopener noreferrer" title="${value}">
        ${label} ↗<code>${value}</code>
      </a>
      <button type="button" data-copy="${value}" aria-label="Copy ${label}" aria-live="polite">Copy</button>
    </div>`).join('')
}
document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-copy]')
  if(!button)return
  try{
    await navigator.clipboard.writeText(button.dataset.copy)
    button.textContent='Copied'
    setTimeout(()=>button.textContent='Copy',1600)
  }catch{
    window.prompt('Copy this identifier',button.dataset.copy)
  }
})
function renderCycles(){
  el('rewards').innerHTML=halvings.map((date,i)=>{
    const reward=50/2**i
    return `<div class="cycleCard"><button data-date="${date}" aria-pressed="${cycle===date}"><small>H${i+1} · ${date}</small>
    <b>${reward} → ${reward/2} BTC</b>Block ${((i+1)*210000).toLocaleString('en-US')}
    <span>90D <em>${pct(changeBetween(prices.BTC,date,90))}</em></span>
    <span>365D <em>${pct(changeBetween(prices.BTC,date,365))}</em></span></button><div class="blockLinks">${recordLinks(halvingRecords[i])}</div></div>`
  }).join('')
  el('rewards').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    cycle=cycle===b.dataset.date?null:b.dataset.date
    asset='BTC';mode='Growth';windowSize='All';render();jump()
  }
  el('cycleNote').textContent='BTC returns start at the halving day’s close. The comparison table includes assets with the full selected cycle. Four historical observations cannot predict future returns.'
}
function timeline(){
  choose('kind',['All','Network','Token','Upgrade'],category,v=>{
    category=v
    selected=events.filter(e=>v==='All'||e.type===v).at(-1)
    timeline()
    el('rail').scrollTop=0
  })
  const entries=events.filter(e=>category==='All'||e.type===category).reverse()
  const scroll=el('rail').scrollTop
  el('rail').innerHTML=entries.map((e,i)=>`<button data-event="${i}" aria-pressed="${selected===e}"><small>${e.date.slice(0,4)}</small>${e.title}</button>`).join('')
  el('rail').scrollTop=scroll
  el('rail').onclick=e=>{
    const b=e.target.closest('button')
    if(b){selected=entries[+b.dataset.event];timeline()}
  }
  const {date,title,ticker,type,description,source,chain}=selected
  const tvl=data.tvl[chain],last=data.dates.at(-1)
  const first=ticker&&Object.keys(prices[ticker])[0]
  const late=ticker&&type!=='Upgrade'&&first>date
  const move=series=>date.length===10&&series?pct(changeBetween(series,date,90)):'—'
  const metric=(key,value)=>`<div><small>${key}</small><b>${value}</b></div>`
  el('event').innerHTML=`<small>${date} · ${type}</small><h3>${title}</h3><p>${description}</p>
  <div class="moves">${metric('BTC · 90D',move(prices.BTC))}${metric('Global TVL · 90D',move(data.tvl.Global))}
  ${ticker?metric(ticker+(late?' · first 90D':' · 90D'),late?pct(changeBetween(prices[ticker],first,90)):move(prices[ticker])):''}</div>
  <p>${late?'First '+ticker+' price window begins '+first+'. ':''}${tvl?.[last]?chain+' DeFi TVL on '+last+' · '+usd(tvl[last]):''}</p>
  <div class="evidence"><small>On-chain records · opens in a new tab</small>
  <p>${evidence[date].note}</p>${recordLinks(evidence[date].records)}</div>
  <div class="row">${ticker?'<button id="explore">Explore '+ticker+' history ↑</button>':''}<a href="${source}" target="_blank" rel="noopener noreferrer">Event source ↗</a></div>`
  if(ticker)el('explore').onclick=()=>{windowSize='All';mode='Growth';inspectAsset(ticker);jump()}
}
Promise.all(['snapshot.json','archive.json'].map(url=>fetch(url).then(r=>r.json()))).then(([d,archive])=>{
  data=d
  for(const [symbol,series] of Object.entries(d.series)){
    const {levels,start}=archive[symbol]
    if(lengthInDays(start,d.dates[0])!==levels.length-1)throw Error('Archive date mismatch')
    prices[symbol]=Object.fromEntries(chainLevels(levels,series).map((v,i)=>[shift(start,i),v]))
  }
  render()
  timeline()
  window.onresize=render
}).catch(err=>{console.error(err);el('title').textContent='Snapshot unavailable. Serve the project over HTTP and retry.'})

let order='Deepest'
function renderEpisodes(d){
  const list=episodes(d.levels)
  const current=list.find(e=>!e.recovered)
  el('outstanding').textContent=current?
    `${asset} ended ${pct(-d.path.at(-1))} below its ${d.dates[current.peak]} high. Regaining it would require a ${pct(current.needed)} rise from the final close.`:
    `${asset} finished at a window high.`
  const sorted=order==='Deepest'?list.sort((a,b)=>a.depth-b.depth):
    order==='Longest'?list.sort((a,b)=>b.elapsed-a.elapsed):list.reverse()
  choose('order',['Deepest','Longest','Latest'],order,v=>{order=v;renderEpisodes(d)})
  el('episodes').innerHTML=sorted.slice(0,6).map((e,i)=>
    `<tr><td><button data-index="${i}">${d.dates[e.peak]} ↗</button></td>
    <td><span class="depth" style="--loss:${-e.depth*100}%">${pct(e.depth)}</span></td>
    <td>${d.dates[e.trough]}</td><td>${e.recovered?d.dates[e.end]:'Open'}</td>
    <td>${e.elapsed}d</td></tr>`).join('')||'<tr><td colspan="5">No declines in this window.</td></tr>'
  el('episodes').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const row=sorted[+btn.dataset.index]
    const dates=d.dates.slice(row.peak,row.end+1)
    const values=d.levels.slice(row.peak,row.end+1)
    const max=values[0],w=800,h=96
    const points=values.map((v,i)=>`${w*i/(values.length-1)},${8+h*(1-v/max)/-row.depth}`)
    el('episodeDetail').innerHTML=`<b>${dates[0]} → ${dates.at(-1)}</b>
      <p>${row.trough-row.peak} days to the low · ${row.recovered?(row.end-row.trough)+' days from low to recovery':'Still open at the end of this window'}</p>
      <svg viewBox="0 0 800 112" role="img" aria-label="Selected decline relative to its opening peak">
      <path d="M0 8H800" stroke="#738092" stroke-dasharray="4 4"/>
      <polyline stroke="#ff856d" fill="none" stroke-width="2" points="${points.join(' ')}"/></svg>`
  }
  el('episodeDetail').replaceChildren()
  el('episodeCSV').disabled=!list.length
  el('episodeCSV').onclick=()=>{
    const lines=['asset,peak,trough,through,status,depth_fraction,days,remaining_gain_fraction',
      ...sorted.map(e=>[asset,d.dates[e.peak],d.dates[e.trough],d.dates[e.end],e.recovered?'recovered':'open',e.depth,e.elapsed,e.needed].join(','))]
    const a=document.createElement('a')
    a.download=asset+'-drawdowns-'+d.start+'-'+d.dates.at(-1)+'.csv'
    a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
}
