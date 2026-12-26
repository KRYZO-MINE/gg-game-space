(()=>{
 'use strict'
 const $=(q,within=document)=>within.querySelector(q)
 const all=(q,within=document)=>Array.from(within.querySelectorAll(q))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const home=!!$('.hero'), cfg=window.GG_CONFIG||{}
 for(const a of all('[data-download]')){
  if(cfg.downloadUrl)a.href=cfg.downloadUrl
  a.target='_blank';a.rel='noopener noreferrer'
  if(a.hasAttribute('data-download-label')&&cfg.downloadLabel)a.textContent=cfg.downloadLabel
 }
 all('[data-cfg]').forEach(el=>{if(cfg[el.dataset.cfg])el.textContent=cfg[el.dataset.cfg]})
 const menu=$('.menu'),nav=$('#nav-links')
 function showMenu(on){
  menu.setAttribute('aria-expanded',String(on))
  menu.setAttribute('aria-label',on?'Close menu':'Open menu')
  nav.classList.toggle('show',on)
 }
 menu.onclick=()=>showMenu(!nav.classList.contains('show'))
 document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)})
 document.addEventListener('focusin',e=>{if(!e.target.closest('header'))showMenu(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('show')){showMenu(false);menu.focus()}
 })
 const prog=$('.progress')
 const links=all(home?'#nav-links a[href^="#"]':'.doc-body aside a[href^="#"]')
 const sections=links.map(a=>document.getElementById(a.hash.slice(1)))
 let busy=false,active=-1
 function measure(){
  busy=false
  const full=document.documentElement.scrollHeight-innerHeight
  prog.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,full)))+')'
  let current=-1
  sections.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<142)current=j})
  if(full>0&&scrollY>=full-4&&sections.length)current=sections.length-1
  if(current===active)return
  active=current
  links.forEach((a,j)=>{
   if(j===current)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
   a.classList.toggle('active',j===current)
  })
 }
 function schedule(){if(!busy){busy=true;requestAnimationFrame(measure)}}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(document.body)
 measure()
 if(!motion.matches&&'IntersectionObserver' in window){
  document.documentElement.classList.add('js')
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('in');reveal.unobserve(e.target)}
  }),{rootMargin:'0px 0px 30px 0px'})
  all('.reveal').forEach(el=>reveal.observe(el))
 }
 for(const el of all('details')){
  const summary=$('summary',el)
  let anim=null
  summary.onclick=e=>{
   if(motion.matches||!el.animate)return
   e.preventDefault()
   const start=el.offsetHeight
   const open=anim?!anim.open:!el.open
   anim?.cancel()
   el.open=true
   const end=open?el.scrollHeight+1:summary.offsetHeight+1
   anim=el.animate([{height:start+'px',overflow:'hidden'},{height:end+'px',overflow:'hidden'}],{duration:320,easing:'cubic-bezier(.25,.7,.15,1)'})
   anim.open=open
   anim.onfinish=()=>{el.open=open;anim=null}
  }
 }
 const search=$('.search input')
 if(search){
  const rows=all('details')
  const filter=()=>{
   const val=search.value.toLowerCase().trim()
   rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(val))
   $('.empty').hidden=rows.some(row=>!row.hidden)
  }
  $('.empty button').onclick=()=>{search.value='';filter();search.focus()}
  search.oninput=filter
 }
 if(!home)return
 // Use the scroll position as the source of truth. Buttons seek along the same timeline.
 const tour=$('#features'),pin=$('.pin'),stage=$('.stage'),rig=$('.rig'),deck=$('.deck')
 const choices=all('.choice'),panels=all('.info'),keys=all('[data-tool]')
 const n=choices.length,clamp=x=>Math.max(0,Math.min(1,x)),pad=k=>String(k).padStart(2,'0')
 const paused=()=>motion.matches||document.body.classList.contains('paused')
 let running=false,selected=-1,travel=0,entry=-1,track=-1,barH=0
 let seeking=null,settle=0,layoutRequest=0,request=0
 const focusFrame=$('.display'),counter=$('.count b'),meter=all('.choice i')
 function select(i){
  if(i===selected)return
  const previous=selected
  selected=i
  focusFrame.dataset.focus=String(i)
  stage.dataset.current=String(i)
  counter.textContent=pad(i+1)
  keys.forEach(key=>key.setAttribute('aria-pressed',String(+key.dataset.tool===i)))
  const old=panels[previous],next=panels[i]
  const moveFocus=old?.contains(document.activeElement)
  if(old)old.hidden=true
  next.hidden=false
  if(moveFocus)choices[i].focus({preventScroll:true})
  if(!paused()&&previous>=0&&next.animate){
   const shift=(i>previous?1:-1)*16
   next.getAnimations().forEach(a=>a.cancel())
   next.animate([{opacity:0,transform:'translate3d(0,'+shift+'px,0)'},{opacity:1,transform:'none'}],{duration:345,easing:'cubic-bezier(.16,.75,.24,1)'})
   counter.animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],250)
   $('.selection i').animate([{opacity:.55,transform:'scale(.86)'},{opacity:0,transform:'scale(1.46)'}],{duration:540,easing:'ease-out'})
  }
 }
 function paintStrip(pos){
  if(Math.abs(pos-track)<.0002)return
  track=pos
  meter.forEach((line,i)=>{
   const fill=clamp(pos-i)
   line.style.transform='scaleX('+fill.toFixed(4)+')'
  })
 }
 function pose(k){
  if(Math.abs(k-entry)<.0002)return
  entry=k
  // The entrance happens as the phone comes into view, before the six stops.
  const q=(1-k)*(1-k)
  rig.style.transform='translate3d('+(-10*q)+'%,'+(42*q)+'%,0) rotateX('+(38*q)+'deg) rotateY('+(-24*q)+'deg) rotateZ('+(-10*q)+'deg) scale('+(1-.44*q)+')'
  rig.style.opacity=String(clamp(k*2.75))
  $('.glow').style.opacity=String(.12+.88*k)
  $('.glass').style.transform='translateX('+(k*230-120)+'%) skewX(-20deg)'
  $('.tool-description').style.opacity=String(clamp((k-.17)*1.72))
  $('.tool-description').style.transform='translate3d('+(q*60)+'px,0,0)'
 }
 function syncTour(){
  request=0
  if(!running)return
  const rect=tour.getBoundingClientRect()
  const passed=barH-rect.top
  const visible=Math.max(1,innerHeight-barH)
  pose(clamp(1+passed/(visible*.82)))
  const pos=clamp(passed/travel)*n
  if(seeking!==null){
   if(Math.abs(scrollY-seeking)<2)stopSeek()
   else return
  }
  select(Math.min(n-1,Math.floor(pos)))
  paintStrip(pos)
 }
 function scheduleTour(){if(!request&&running)request=requestAnimationFrame(syncTour)}
 function stopSeek(){seeking=null;clearTimeout(settle)}
 function refreshMode(){
  layoutRequest=0
  const prev=running,at=tour.getBoundingClientRect().top
  barH=Math.round($('.nav').getBoundingClientRect().height)
  const prevY=barH-at
  const fraction=travel?clamp(prevY/travel):0
  const wasInside=prev&&prevY>0&&prevY<travel
  const before=tour.offsetHeight
  const below=prevY>=before
  const maxH=innerHeight-barH
  const viewport=ruler.offsetHeight
  const height=Math.min(viewport||innerHeight,innerHeight)-barH
  tour.style.setProperty('--bar',barH+'px')
  tour.style.setProperty('--available',height+'px')
  const compact=innerWidth<=760&&height<570
  tour.classList.toggle('compact',compact)
  travel=Math.round(n*Math.max(245,Math.min(500,height*.5)))
  tour.style.setProperty('--travel',travel+'px')
  running=!paused()&&maxH>=430&&innerWidth>=300
  tour.classList.toggle('pinned',running)
  if(running&&stage.scrollHeight>height+3&&!compact&&innerWidth<=760){
   tour.classList.add('compact')
  }
  if(running&&stage.scrollHeight>height+3){
   running=false;tour.classList.remove('pinned')
  }
  if(!running){pose(1);paintStrip(selected+1)}
  if(below&&before!==tour.offsetHeight)window.scrollBy({top:tour.offsetHeight-before,behavior:'instant'})
  else if(wasInside&&Math.abs((running?travel*fraction:0)-prevY)>2){
   window.scrollBy({top:(running?travel*fraction:0)-prevY,behavior:'instant'})
  }
  syncTour()
 }
 function layout(){if(!layoutRequest)layoutRequest=requestAnimationFrame(refreshMode)}
 function seek(k,fromHero=false){
  const i=(k+n)%n
  select(i)
  paintStrip(i+.5)
  if(!running){
   if(fromHero)tour.scrollIntoView({behavior:paused()?'instant':'smooth'})
   return
  }
  stopSeek()
  const top=tour.getBoundingClientRect().top
  const target=Math.round(scrollY+top-barH+(i+.5)*travel/n)
  if(fromHero||top>barH+5||top<barH-travel-5){
   seeking=target
   settle=setTimeout(()=>{stopSeek();scheduleTour()},1700)
   window.scrollTo({top:target,behavior:'smooth'})
  }else{
   // The mockup stays pinned while only its selected state transitions.
   window.scrollTo({top:target,behavior:'instant'})
   scheduleTour()
  }
 }
 const ruler=document.createElement('span')
 ruler.className='screen-size';ruler.setAttribute('aria-hidden','true')
 document.body.append(ruler)
 select(0);paintStrip(1)
 refreshMode()
 document.fonts.ready.then(layout)
 addEventListener('resize',layout)
 addEventListener('pageshow',layout)
 addEventListener('scroll',scheduleTour,{passive:true})
 motion.addEventListener('change',layout)
 for(const type of ['wheel','touchstart','pointerdown','keydown']){
  window.addEventListener(type,()=>{if(seeking!==null){stopSeek();scheduleTour()}},{passive:true})
 }
 keys.forEach(key=>key.onclick=()=>seek(+key.dataset.tool))
 all('[data-jump]').forEach(key=>key.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  seek(+key.dataset.jump,true)
  choices[selected].focus({preventScroll:true})
 })
 $('.choices').onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
  e.preventDefault()
  const dest=e.key==='Home'?0:e.key==='End'?n-1:+e.target.dataset.tool+(e.key==='ArrowRight'?1:-1)
  seek(dest)
  choices[selected].focus({preventScroll:true})
 }
 $('.next').onclick=()=>seek(selected+1)
 $('.prev').onclick=()=>seek(selected-1)


 const dialog=$('dialog'),images=all('dialog img')
 let pos=0
 function gallery(n){
  pos=(n+images.length)%images.length
  images.forEach((img,k)=>img.hidden=k!==pos)
  $('output',dialog).textContent=(pos+1)+' / '+images.length
  if(!motion.matches)images[pos].animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],250)
 }
 $('[data-gallery]').onclick=()=>{dialog.showModal();gallery(0)}
 $('.close').onclick=()=>dialog.close()
 let touchX=null
 dialog.addEventListener('touchstart',e=>{touchX=e.touches.length===1?e.touches[0].clientX:null},{passive:true})
 dialog.addEventListener('touchend',e=>{
  if(touchX===null)return
  const d=e.changedTouches[0].clientX-touchX
  if(Math.abs(d)>42)gallery(pos+(d<0?1:-1))
  touchX=null
 },{passive:true})
 $('.gallery-bar button').onclick=()=>gallery(pos-1)
 $('.gallery-bar button:last-child').onclick=()=>gallery(pos+1)
 dialog.onkeydown=e=>{
  if(e.key==='ArrowRight')gallery(pos+1)
  if(e.key==='ArrowLeft')gallery(pos-1)
 }
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
 }
 const canvas=$('canvas'),art=$('.art'),ctx=canvas.getContext('2d')
 if(!ctx){$('.soundless').hidden=true;return}
 const btn=$('.soundless')
 let stopped=false,visible=true,frame=0,last=0,width=0,height=0
 const rand=Math.random
 const sparks=Array.from({length:55},()=>({x:rand(),y:rand(),speed:.036+rand()*.064,d:rand()*1.1+.3,t:rand()*6.28}))
 function resize(){
  const scale=Math.min(1.75,devicePixelRatio)
  width=canvas.offsetWidth;height=canvas.offsetHeight
  canvas.width=width*scale;canvas.height=height*scale
  ctx.setTransform(scale,0,0,scale,0,0)
 }
 function tick(now){
  frame=0
  if(stopped||!visible||document.hidden||motion.matches)return
  const dt=Math.min(42,now-last)/1000
  last=now
  ctx.clearRect(0,0,width,height)
  ctx.lineCap='round'
  sparks.forEach((s,i)=>{
   s.y-=dt*s.speed;s.x+=dt*s.speed*.66;s.t+=dt*1.7
   if(s.x>1.05||s.y<0){s.x=rand()*.94;s.y=1}
   const x=s.x*width,y=s.y*height
   if((s.x<.26||s.x>.85||s.y>.59)&&(i%2||width>620)){
    ctx.globalAlpha=(.42+.32*Math.sin(s.t))*Math.min(1,s.y*10,(1-s.y)*9)
    ctx.strokeStyle=i%3?'#fc621d':'#ffbf62'
    ctx.lineWidth=s.d;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s.d*4,y-s.d*3.8);ctx.stroke()
   }
  })
  frame=requestAnimationFrame(tick)
 }
 function start(){if(!frame&&!stopped&&visible&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick)}
 btn.onclick=()=>{
  stopped=!stopped
  document.body.classList.toggle('paused',stopped)
  refreshMode()
  btn.title=stopped?'Resume motion':'Pause motion'
  btn.setAttribute('aria-label',btn.title);start()
 }
 motion.addEventListener('change',()=>{resize();start()})
 document.addEventListener('visibilitychange',start)
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(art)
 addEventListener('resize',resize)
 resize();start()
})()
