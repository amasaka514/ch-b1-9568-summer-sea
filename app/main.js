const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const icons = {
 next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',down:'M5 9l7 7 7-7',
 save:'M6 3h12v18l-6-4-6 4Z',
 user:'M4 21a8 7 0 0116 0M17 7a5 5 0 11-10 0 5 5 0 0110 0',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 time:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 6v6l4 2',
 bars:'M4 20v-4h3v4ZM11 20V10h3v10ZM18 20V4h3v16Z',
 zoom:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',close:'M5 5l14 14M5 19L19 5',
 check:'M5 12l5 5L20 6',circle:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M8 12l3 3 5-6',
 pen:'M4 16L17 3l4 4-13 13-5 1ZM14 6l4 4M4 16l4 4',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 018 0v3M12 15v2',
 book:'M5 2h10l4 4v16H5ZM9 10h6M9 14h6M9 18h3',
 play:'M8 5L19 12L8 19Z',collapse:'M6 9l6-6 6 6M6 15l6 6 6-6',expand:'M6 3l6 6 6-6M6 21l6-6 6 6'
}
const icon = name => `<svg width="18" height="18" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
let timer
function toast(msg){
 $('#toast').textContent=msg
 $('#toast').hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>$('#toast').hidden=true,2600)
}
function start(course){
 const chapters=course.chapters, all=chapters.flatMap(ch=>ch.lessons)
 const open=all.filter(x=>x.preview)
 const allowed=id=>open.some(x=>x.id===id)
 const key='isle:summer:v1'+(location.search==='?test'?':test':'')
 let data={}, temporary=false
 function degrade(){ temporary=true; $('#warning').hidden=false }
 try{
   const raw=localStorage.getItem(key)
   try{data=JSON.parse(raw)||{}}catch{toast('本地记录已损坏，已恢复初始状态')}
 }catch{degrade()}
 let current=allowed(data.current)?data.current:open[0].id
 let saved=data.saved===true
 const done=new Set(Array.isArray(data.done)?data.done.filter(allowed):[])
 const folded=new Set()
 let tab=0
 function persist(){
   if(temporary)return
   try{localStorage.setItem(key,JSON.stringify({current,saved,done:[...done]}))}
   catch{degrade()}
 }
 $('h1').textContent=course.title
 const total=all.reduce((s,x)=>s+x.minutes,0)
 $('#meta').innerHTML=[['user',course.teacher+' 老师'],['layers',chapters.length+' 章 · '+all.length+' 节课'],['time',Math.floor(total/60)+' 小时 '+total%60+' 分钟'],['bars',course.level]].map(([i,t])=>`<span>${icon(i)}${t}</span>`).join('')
 function saveLabel(){
   $('#save').innerHTML=icon('save')+(saved?'已收藏':'收藏课程')
   $('#save').setAttribute('aria-pressed',saved)
 }
 $('#save').onclick=()=>{saved=!saved;persist();saveLabel()}
 $('#jump').onclick=()=>$('aside').scrollIntoView()
 function select(id){
   if(!allowed(id)){
     const note=$('#toast')
     clearTimeout(timer)
     $('#r'+id).after(note)
     note.textContent='本节暂未开放，仅前 4 节可试看'
     note.hidden=false
     note.scrollIntoView({block:'nearest'})
     return
   }
   current=id
   persist();show();catalog()
   if(matchMedia('(max-width: 900px)').matches || $('article').getBoundingClientRect().top<0){
     $('#lesson').focus({preventScroll:true})
     $('article').scrollIntoView({block:'start'})
   }
 }
 function mark(id,value){
   if(!allowed(id)||typeof value!=='boolean')return false
   if(value)done.add(id);else done.delete(id)
   persist();status();catalog()
   return true
 }
 function status(){
   const isDone=done.has(current)
   $('#done').innerHTML=icon(isDone?'check':'circle')+(isDone?'已完成':'标记完成')
   $('#done').setAttribute('aria-pressed',isDone)
   $('#done').title=isDone?'取消完成':'标记完成'
   $('#count').textContent=`已完成 ${done.size} / ${all.length} 节`
   $('#percent').textContent=done.size*100/all.length+'%'
   $('progress').value=done.size
   $('#jump').textContent='目录 · '+$('#percent').textContent
 }
 function show(){
   const x=open.find(item=>item.id===current),i=open.indexOf(x)
   $('#number').textContent='第 '+String(x.id).padStart(2,'0')+' 节  /  图文试看'
   $('#lesson').textContent=x.title
   $('#art').src='../inputs/'+x.image
   $('#art').alt=x.alt
   $('#desc').textContent=x.text
   $('#practice').textContent=x.practice
   $('#colors').innerHTML=x.colors.map(color=>`<button style="background:${color}" aria-label="查看色值 ${color}" aria-pressed="false"></button>`).join('')
   $$('#colors button').forEach((el,j)=>el.onclick=()=>{
     $$('#colors button').forEach(b=>b.setAttribute('aria-pressed',b===el))
     $('#hex').textContent=x.colors[j]
   })
   $('#colors button').click()
   $('#prev').disabled=i===0
   $('#next').disabled=i===open.length-1
   $('#prev').onclick=()=>select(open[i-1].id)
   $('#next').onclick=()=>select(open[i+1].id)
   status()
 }
 $('#done').onclick=()=>mark(current,!done.has(current))
 function catalog(){
   const focused=document.activeElement.id
   const note=$('#list #toast')
   if(note){note.hidden=true;document.body.append(note)}
   const visible=x=>tab===0||(tab===1?x.preview:done.has(x.id))
   const indices=chapters.map((ch,j)=>j).filter(j=>chapters[j].lessons.some(visible))
   const collapse=indices.some(j=>!folded.has(j))
   $('#fold').hidden=!indices.length
   $('#fold').innerHTML=collapse?'全部收起'+icon('collapse'):'全部展开'+icon('expand')
   $('#fold').onclick=()=>{indices.forEach(j=>collapse?folded.add(j):folded.delete(j));catalog()}
   $$('.tabs button').forEach((el,j)=>el.setAttribute('aria-pressed',j===tab))
   $('#list').innerHTML=indices.map(j=>{
     const ch=chapters[j]
     return `<section><button class="chapter" id="ch${j}" aria-expanded="${!folded.has(j)}">第${'一二三四'[j]}章　${ch.title}${icon('down')}</button>
     <div ${folded.has(j)?'hidden':''}>${ch.lessons.filter(visible).map(x=>{
       const active=current===x.id, checked=done.has(x.id)
       const sign=checked?'check':active?'play':x.preview?'book':'lock'
       return `<button class="row" id="r${x.id}" aria-current="${active}" data-id="${x.id}">
        <i class="${sign}">${icon(sign)}</i><span>${x.title}</span>
        ${x.preview?`<em>${checked?'已完成':'试看'}</em>`:'<span class="sr">受限</span>'}<time>${x.minutes}:00</time></button>`
     }).join('')}</div></section>`
   }).join('')||'<p class="empty">还没有完成的课时</p>'
   indices.forEach(j=>$('#ch'+j).onclick=()=>{
     if(folded.has(j))folded.delete(j);else folded.add(j)
     catalog()
   })
   $$('.row').forEach(el=>el.onclick=()=>select(Number(el.dataset.id)))
   if(focused)document.getElementById(focused)?.focus({preventScroll:true})
 }
 $$('.tabs button').forEach((el,j)=>el.onclick=()=>{tab=j;folded.clear();catalog()})
 $('#zoom').onclick=()=>{
   $('dialog img').src=$('#art').src
   $('dialog img').alt=$('#art').alt
   $('dialog').showModal()
 }
 $('dialog').onclick=()=>$('dialog').close()
 if(location.search==='?test')window.setCompleted=mark
 saveLabel();show();catalog()
 $('main').hidden=false
}
fetch('../inputs/course.json').then(r=>r.json()).then(start).catch(err=>{
 $('#error').hidden=false;console.error(err)
})
