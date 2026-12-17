const products=['Black-Rose','Golden-Amber','Pale-Cedar']
const bottlePath=i=>'assets/images/products/'+products[i]+'.webp'
const editorial=i=>'assets/images/editorial/'+["orange-blossom", "honey", "cedarwood", "afternoon-light", "amber", "monochrome", "rose", "grasse", "golden-hour", "mandarin", "ginger", "labdanum", "vanilla", "cistus", "velvet", "mist", "gardens", "sunlight"][i]+'.webp'
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)],modal=document.querySelector('dialog'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const scents=[
['Black Rose','#601424',['Orange blossom','Damask rose','Cedar'],[0,6,2],'A rose at dusk. Orange blossom lights up the first few moments before the velvet petals settle into dry cedarwood.','Rose after dark.',[175,260]],
['Golden Amber','#76371f',['Mandarin','Honey','Labdanum'],[0,1,2],'Golden labdanum warmed by the sun, honeyed benzoin and a halo of orange blossom. Like late light poured through a jar of honey.','Bottled sunlight.',[185,270]],
['Pale Cedar','#49432a',['Neroli','Cedar','Benzoin'],[0,2,1],'Freshly cut cedar in a sunlit studio. A green flash of neroli softens into the quiet sweetness of resin on warm skin.','Wood in the light.',[165,250]]]
let active=1,size=0,cart=JSON.parse(localStorage.getItem('ecorceBag')||'{}')
let path=''
for(let i=0;i<20;i++){let a=i*Math.PI/10,b=a+Math.PI/20,c=a+Math.PI/10;path+=(i?'':'M496 0')+' Q'+427*Math.cos(b)+' '+427*Math.sin(b)+' '+496*Math.cos(c)+' '+496*Math.sin(c)}
for(let id of ['edge','inner'])$(id).setAttribute('d',path+'Z')
function selectProduct(i){if(i===active)$('product').scrollIntoView();else show(i)}
function shift(d){show((active+3+d)%3)}
function show(i){
let last=active;active=i;$('number').textContent='No. 0'+(i+1)+'  /  03';let [name,tone,notes,photos,copy,motto]=scents[i]
$('collection').style.setProperty('--tone',tone)
$('poem').textContent=motto;window.rotateTo?.(i,last)
for(let id of ['title','big','label'])$(id).textContent=name
$('big').innerHTML=name.split(' ')[0]+'<br><em>'+name.split(' ')[1]+'</em>';if(!reduce)$('title').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650})
$('accord').textContent=notes.join('  ·  ');$('copy').textContent=copy;$('motto').textContent=motto
all('.bottle').forEach(b=>{b.src=bottlePath(i);b.alt=name})
$('notes').innerHTML=notes.map((n,k)=>'<div><small>'+['Opening','Heart','Base'][k]+'</small>'+n+'</div>').join('')
buildStory(i)
choose(0);motion()}
function choose(i){size=i;$('sizes').innerHTML=[50,100].map((ml,k)=>'<button aria-pressed="'+(k===i)+'" class="'+(k===i?'active':'')+'" onclick="choose('+k+')">'+ml+' ml</button>').join('');$('price').textContent='€'+scents[active][6][size]}
function panel(html){$('panel').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const houseMenu=$('navigation')
function menu(){
 const titles=['Collection',scents[active][0],'All scents','Scent journey','Fragrance notes','Worn & wanted','Our studio']
 const sections=['collection','product','more','journey','signature','gallery','maison']
 const shots=[16,bottlePath(active),8,9,0,3,7]
 const preview=k=>{
  const img=$('preview'),product=k===1
  img.src=product?shots[k]:editorial(shots[k])
  img.classList.toggle('packshot',product)
  $('previewName').textContent=titles[k]
  if(!reduce)img.animate([{opacity:.2,scale:1.06},{opacity:1,scale:1}],{duration:430,easing:'ease-out'})
 }
 $('links').innerHTML=sections.map((id,k)=>'<a href="#'+id+'" style="--i:'+k+'"><small>0'+(k+1)+'</small>'+titles[k]+'</a>').join('')
 all('#links a').forEach((link,k)=>{link.onpointerenter=link.onfocus=()=>preview(k)})
 preview(1)
 houseMenu.showModal()
 $('menuButton').setAttribute('aria-expanded','true')
}
function dismiss(after){
 if(!houseMenu.open||houseMenu.classList.contains('leaving'))return
 const finish=()=>{houseMenu.close();houseMenu.classList.remove('leaving');$('menuButton').setAttribute('aria-expanded','false');after?.()}
 if(reduce)return finish()
 houseMenu.classList.add('leaving')
 setTimeout(finish,310)
}
houseMenu.oncancel=e=>{e.preventDefault();dismiss()}
houseMenu.onclick=e=>{
 const link=e.target.closest('a')
 if(!link)return
 e.preventDefault()
 dismiss(()=>{const el=$(link.hash.slice(1));el.tabIndex=-1;el.focus({preventScroll:true});location.hash=link.hash;el.scrollIntoView()})
}
function change(key,d){cart[key]=(cart[key]||0)+d;if(cart[key]<=0)delete cart[key];localStorage.setItem('ecorceBag',JSON.stringify(cart));bag()}
function add(){change('p'+active+size,1)}
function countBag(){return $('count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function bag(review=false){
let total=0,items=Object.entries(cart).map(([key,q])=>{let [,i,s]=key,p=scents[i][6][s]*q;total+=p;return '<div class=line><img src="'+bottlePath(i)+'" alt=""><div>'+scents[i][0]+' · '+[50,100][s]+' ml<br>'+(review?'Qty '+q:'<button aria-label="Decrease quantity" onclick="change(\''+key+'\',-1)">−</button> '+q+' <button aria-label="Increase quantity" onclick="change(\''+key+'\',1)">+</button>')+'</div>€'+p+'</div>'}).join('')
panel('<h3>'+(review?'Order review':'Your bag')+'</h3>'+(countBag()?items+'<div class=line>Total <b>€'+total+'</b></div>'+(review?'<p>Demo checkout. No payment will be taken and no order will be sent.</p><button onclick="bag()">Edit bag</button><button class=buy onclick="complete()">Complete demo order</button>':'<button class=buy onclick="bag(true)">Demo checkout</button>'):'<p>Your bag is empty.</p>')+'<a href="#collection" onclick="modal.close()" style="font:1rem dm">Continue exploring</a>')}
function complete(){cart={};localStorage.removeItem('ecorceBag');countBag();panel('<h3>Thank you.</h3><p>Your demo is complete. No payment or shipment was created.</p><a href="#collection" onclick="modal.close()">Back to Écorce</a>')}
const captions=['Orange blossom','Wild honey','Cedarwood','Afternoon light','Golden Amber','In monochrome','Damask rose','Grasse','Golden hour','Mandarin','Ginger','Labdanum','Vanilla','Cistus','Red velvet','In the air','The gardens','Late sunlight']
const accords=[
[[0,9],[6,1],[2,12]],[[0,9,10],[13,1],[11,2,12]],[[0,10],[2,13],[11,12]]]
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
const racks={}
function rack(id,items,make){
 const el=$(id)
 let pos=0,goal=0,raf=0,down=null,block=0
 const draw=()=>{
  let compact=innerWidth<=760
  const pitch=compact?.382:.131
  for(const [k,b] of Array.from(el.children).entries()){
   let delta=k-pos,N=el.children.length
   delta-=Math.round(delta/N)*N
   let x=delta*pitch*(1+.012*delta**2)
   if(compact)x=delta*pitch
   b.hidden=Math.abs(x)>.82
   if(b.hidden)continue
   let z=clamp(Math.abs(x)*1.9),h=1+z*z*(compact?.32:.8),slant=3+z*9
   b.style.left=(50+100*x)+'%'
   b.style.width=(100*pitch*(compact?.91:.93+.32*z*z))+'%'
   b.style.height=h*52+'%'
   b.style.zIndex=Math.round(10+z*10)
   b.style.clipPath=Math.abs(x)<.04?'none':x<0?'polygon(0 0,100% '+slant+'%,100% '+(100-slant)+'%,0 100%)':'polygon(0 '+slant+'%,100% 0,100% 100%,0 '+(100-slant)+'%)'
   b.tabIndex=Math.abs(x)<pitch*.5?0:-1
  }
 }
 const tick=()=>{raf=0;pos+=reduce?goal-pos:(goal-pos)*.14;if(Math.abs(goal-pos)<.001)pos=goal;draw();if(pos!==goal)raf=requestAnimationFrame(tick)}
 function move(n){goal=Math.round(goal+n);if(!raf)tick()}
 el.innerHTML=Array.from({length:Math.ceil(13/items.length)*items.length},(_,k)=>make(items[k%items.length])).join('')
 el.onpointerdown=e=>{if(e.button!==0)return;down=[e.clientX,pos,e.target.closest('button')];el.setPointerCapture(e.pointerId);cancelAnimationFrame(raf);raf=0}
 el.onpointermove=e=>{if(!down)return;pos=goal=down[1]+(down[0]-e.clientX)/(el.clientWidth*(innerWidth<=760?.38:.14));draw()}
 el.onpointerup=e=>{if(!down)return;let [x,,button]=down;down=null;move(0);if(Math.abs(e.clientX-x)<7&&button){block=performance.now()+400;button.click()}}
 el.onpointercancel=()=>{down=null;move(0)}
 el.onclick=e=>{if(e.isTrusted&&performance.now()<block)e.stopImmediatePropagation()}
 el.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}
 el.onwheel=e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();goal+=e.deltaX/150;if(!raf)tick()}}
 el.ondragstart=e=>e.preventDefault()
 racks[id]={move,draw};draw()
}
function zoom(i){panel('<img class=full src="'+editorial(i)+'" alt="'+captions[i]+'"><h3>'+captions[i]+'</h3>')}
function gallery(i){
 $('filters').innerHTML=['All','Muse','Ingredients','Studio'].map((n,k)=>'<button aria-pressed="'+(k===i)+'" class="'+(k===i?'active':'')+'" onclick="gallery('+k+')">'+n+'</button>').join('')
 rack('rail',[[14,0,8,3,5,7,4,6,15,16],[3,5,14,15],[6,9,0,2,1,10,11,12,13],[7,4,16,8,17]][i],k=>'<button onclick="zoom('+k+')"><img draggable="false" src="'+editorial(k)+'" alt="'+captions[k]+'"></button>')
 if(!reduce)$('rail').animate([{opacity:.35,translate:'0 12px'},{opacity:1,translate:'none'}],{duration:420})
}
function pick(i){modal.close();show(i);$('product').scrollIntoView()}
function consult(){
 panel('<small>Fragrance finder</small><h3>What draws you in?</h3>'+['Velvet petals at dusk','Honey in warm sunlight','Freshly cut cedar'].map((n,i)=>'<button class=choice onclick="result('+i+')">'+n+'</button>').join(''))
}
function result(i){
 panel('<small>Your signature</small><h3>'+scents[i][0]+'</h3><img class=recommend src="'+bottlePath(i)+'" alt=""><p>'+scents[i][4]+'</p><button class=buy onclick="pick('+i+')">Discover '+scents[i][0]+'</button><button class=choice onclick="consult()">Start again</button>')
}
function buildStory(i){
 const notes=accords[i],images=[[14,6,5,15],[3,8,5,0],[16,5,2,15]][i]
 const photo=n=>'<figure><img src="'+editorial(n)+'" alt=""><figcaption>'+captions[n]+'</figcaption></figure>'
 $('portraits').innerHTML=images.map(photo).join('')
 $('orbit').innerHTML=images.map(photo).join('')
 $('pyramid').innerHTML=notes.map((group,k)=>'<div><small>'+['Top notes','Heart notes','Base notes'][k]+'</small>'+group.map(n=>captions[n]).join('<br>')+'</div>').join('')
 $('cloud').innerHTML=notes.flat().map((n,k)=>'<div>'+photo(n)+'<span>'+captions[n]+'</span></div>').join('')
 $('edition').textContent=scents[i][0].split(' ')[0];$('mantra').textContent=scents[i][5]
 $('maison').style.setProperty('--hue',scents[i][1])
 all('.editorialBottle').forEach(b=>{b.src=bottlePath(i);b.alt=scents[i][0]})
 rack('others',[(i+1)%3,(i+2)%3,i],k=>'<button onclick="pick('+k+')"><img src="'+bottlePath(k)+'" alt=""><span>'+scents[k][0]+'</span></button>')
}
all('.curved').forEach((d,k)=>{
 const phrase=k?'Made in Grasse   •   Composed on skin   •   House of Écorce   •   ':'Pure perfume   •   From petal to resin   •   Grasse, France   •   '
 d.innerHTML='<svg viewBox="0 0 1400 200" aria-hidden="true"><path id="bend'+k+'" fill="none" d="M-30 162 Q700 -68 1430 162"/><text><textPath href="#bend'+k+'" startOffset="-20%">'+phrase.repeat(10)+'</textPath></text></svg>'
})
function motion(){
 const H=$('studio').clientHeight,W=innerWidth,m=W<=760||W<=H
 const rect=id=>$(id).getBoundingClientRect()
 const j=rect('journey'),a=rect('signature'),strip=rect('maison')
 const t=clamp(-j.top/Math.max(1,j.height-H)),v=clamp(-a.top/Math.max(1,a.height-H)),p=clamp(-rect('product').top/H)
 const g=document.querySelector('.wheel').getBoundingClientRect()
 window.scentCamera={top:j.top/H,end:a.bottom/H,t,v,cx:(g.x+g.width/2)/W,cy:(g.y+g.height/2)/H,scale:g.width/H,bridge:smooth(1-j.bottom/H)}
 window.renderBottle?.()
 const onStage=j.top<H&&j.bottom>0
 if(onStage){
 const f=t*3.55
 $('movement').textContent=['Top notes','Heart notes','Base notes','Signature'][Math.min(3,Math.floor(f))]
 $('percent').textContent=String(Math.round(t*100)).padStart(3,'0')
 document.querySelector('progress').value=t
 const nodes=all('#cloud>div')
 nodes.forEach((d,k)=>{
 const q=(f/3*nodes.length-k+.65)/2
 const depth=clamp(q),z=m?.22+.94*depth:.22+1.28*depth**1.55,dir=k%2?1:-1
 const x=dir*(m?.09+.065*depth:.16+.21*depth**1.5)
 const y=m?dir*(.206+.137*depth):([-.34,.30,.31,-.33][k%4])*(.22+depth*1.07)
 d.style.opacity=smooth(q*5)*(1-smooth((q-.76)*4.2))
 d.style.transform='translate(-50%,-50%) translate('+x*100+'vw,'+y*100+'svh) scale('+z+') rotate('+dir*(-7+depth*5)+'deg)'
 })
 all('.ripples i').forEach((d,k)=>{let u=(t*4+k/3)%1;d.style.transform='scale('+(u*2.5+.18)+')';d.style.opacity=Math.sin(u*Math.PI)*.58})
 $('motto').style.opacity=smooth((t-.83)*8);$('motto').style.translate='0 '+(1-smooth((t-.83)*8))*32+'px'
 }
 if(a.top<H&&a.bottom>0){
 all('#pyramid div').forEach((b,k)=>{b.classList.toggle('current',Math.round(v*2)===k)})
 all('#orbit figure').forEach((b,k)=>{let r=k*Math.PI/2+v*1.8+.55;b.style.opacity=1-smooth((-Math.cos(r)-.42)*5)*smooth((-Math.sin(r)-.34)*5);b.style.transform='translate(-50%,-50%) translate('+Math.cos(r)*24+'vw,'+Math.sin(r)*34+'svh) rotate('+Math.sin(r)*9+'deg)'})
 }
 document.querySelector('footer').style.setProperty('--curve',15*(1-smooth(1-document.querySelector('footer').getBoundingClientRect().top/H))+'vw')
 if(!reduce){
 all('#portraits figure').forEach((d,k)=>{d.style.transform='translateY('+((k%2?1:-1)*(p-.38)*(m?15:38))+'svh) rotate('+[7,-8,4,-5][k]+'deg)'})
 $('strip').style.transform='translate3d('+(-clamp(-strip.top/(strip.height-H))*($('strip').scrollWidth-document.documentElement.clientWidth))+'px,0,0)'
 all('.curved textPath').forEach(b=>b.setAttribute('startOffset',(-18-scrollY/H*2.6)+'%'))
 }
}
let pending=false
function refresh(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;motion()})}}
onresize=()=>{Object.values(racks).forEach(r=>r.draw());refresh()};onscroll=refresh
show(1);gallery(0);countBag()
document.fonts.ready.then(refresh)
if(!reduce){
 let observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{clipPath:'inset(100% 0 0)',translate:'0 30px'},{clipPath:'inset(-20% -5%)',translate:'0 0'}],{duration:850,easing:'cubic-bezier(.2,.72,.25,1)'});observer.unobserve(e.target)}}))
 all('.row h2,.consult h2,.details>div,footer strong,.composition h2').forEach(el=>observer.observe(el))
}
