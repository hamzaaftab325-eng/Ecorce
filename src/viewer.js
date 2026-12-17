import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const by=id=>document.getElementById(id), stage=by('studio'),canvas=stage.querySelector('canvas')
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>clamp(x)**2*(3-2*clamp(x)),mod=x=>(x%3+3)%3
const urls=['Black-Rose','Golden-Amber','Pale-Cedar'], quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const slots=Array.from({length:6},(_,j)=>{
 const i=mod(j-2),button=document.createElement('button')
 button.innerHTML='<img draggable="false" alt="" src="'+bottlePath(i)+'">'
 button.setAttribute('aria-label','Discover '+urls[i].replace('-',' '))
 button.onclick=()=>{if(performance.now()<suppress)return;if(mod(target)===i){if(scrollY<innerHeight*.75)by('product').scrollIntoView();else{spin+=Math.PI*2;request()}}else show(i)}
 by('flacons').append(button)
 return {button,i,k:j-3}
})
let renderer,camera,world,loaded=false,W,H,mobile,detailsEnd,position=1,target=1,from=1,start=-2000,yaw=0,spin=0,drag=null,suppress=0,hover=0,tilt=0
let boot=performance.now(),ready=false,enter=0,last=-1,raf=0
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;mobile=W<=760||W<=H
 detailsEnd=by('product').offsetHeight
 if(renderer){renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));renderer.setSize(W,H,false)
 camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,12000);camera.position.z=5000}
 request()
}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
window.rotateTo=(i,prev)=>{
 if(i===prev)return
 target+=mod(i-prev)===1?1:-1;start=performance.now();from=position;spin=0;yaw=0
 
 request()
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.target.closest('#flacons button,#collection')||e.target.closest('a,.prev,.next'))return
 drag={x:e.clientX,y:e.clientY,a:spin,center:!!e.target.closest('[data-center]'),id:e.pointerId}
 if(drag.center)e.target.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag){if(e.pointerType==='mouse')hover=(e.clientX/W-.5)*.48;request();return}
 if(drag.center&&drag.id===e.pointerId){spin=drag.a+(e.clientX-drag.x)*.022;request()}
})
document.addEventListener('pointerup',e=>{
 if(!drag)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>8){suppress=performance.now()+350
 if(!drag.center&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(e.clientY-drag.y))shift(dx<0?1:-1)
 else if(drag.center)spin=Math.round(spin/(2*Math.PI))*2*Math.PI}
 drag=null;request()
})
document.addEventListener('pointercancel',()=>{drag=null;spin=0;request()})
addEventListener('keydown',e=>{if(scrollY<H*.4&&!document.querySelector('dialog[open]')&&['ArrowRight','ArrowLeft'].includes(e.key))shift(e.key==='ArrowLeft'?-1:1)})
async function turntable(){
 const maps=await Promise.all(urls.map(async (_,i)=>{
   const img=new Image()
   img.src='assets/images/rotation/'+urls[i]+'.webp'
   await img.decode()
   return img
 }))
 for(const slot of slots){
  const sprite=document.createElement('span')
  sprite.className='turntable'
  sprite.style.backgroundImage='url("'+maps[slot.i].src+'")'
  slot.button.prepend(sprite)
  slot.sprite=sprite
 }
}
async function load(){
 try{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(!gl)throw Error('WebGL2 unavailable')
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 world=new T.Scene()
 const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 world.environment=gen.fromScene(room,.025).texture;room.dispose();gen.dispose()
 world.environmentIntensity=1.15
 const sun=new T.DirectionalLight(0xffeed9,1.35);sun.position.set(-3,4,5);world.add(sun)
 const rim=new T.DirectionalLight(0xfff5e9,1.6);rim.position.set(4,2,-3);world.add(rim)
 const loader=new GLTFLoader()
 const models=await Promise.all(urls.map(async(name,i)=>{
 const scene=(await loader.loadAsync('assets/models/'+name+'.glb')).scene
 const box=new T.Box3().setFromObject(scene), height=box.max.y-box.min.y
 scene.position.y=-(box.max.y+box.min.y)/2
 scene.traverse(o=>{if(!o.isMesh)return
 const m=o.material
 if(o.name.startsWith('Hollow')){
 o.material=new T.MeshPhysicalMaterial({color:0xfff8ec,transparent:true,opacity:.245,roughness:.045,metalness:.12,clearcoat:1,clearcoatRoughness:.05,specularIntensity:1.3,envMapIntensity:1.5,depthWrite:false,side:T.DoubleSide})
 o.renderOrder=2
 }else if(o.name.startsWith('Perfume')){
 o.material=new T.MeshPhysicalMaterial({color:[0x740d22,0xe59724,0xc39a5b][i],roughness:.145,metalness:.08,clearcoat:.65,clearcoatRoughness:.17,envMapIntensity:.56})
 }else if(o.name.startsWith('Letterpress')){
 if(m.map)m.map.anisotropy=8
 o.material=new T.MeshBasicMaterial({map:m.map,toneMapped:false,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }else if(m.metalness>.8){m.roughness=.17;m.envMapIntensity=1.25}
 })
 let group=new T.Group();group.add(scene);group.scale.setScalar(1/height)
 return group
 }))
 for(const slot of slots){slot.model=new T.Group();slot.model.add(models[slot.i].clone());world.add(slot.model)}
 resize();loaded=true
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();loaded=false;stage.classList.remove('rendered')})
 canvas.addEventListener('webglcontextrestored',()=>{loaded=true;request()})
 }catch(e){
   loaded=false
   try{await turntable()}catch(err){console.warn('Using product photographs',err)}
 }
 ready=true;request()
}
function frame(t){
 raf=0
 if(!enter){
 const pct=quiet?100:Math.min(ready?100:94,Math.floor((t-boot)/9))
 by('opening').querySelector('span').textContent=String(pct).padStart(3,'0')
 if(pct===100||t-boot>3300){enter=t;by('opening').classList.add('done')}
 }
 const appear=quiet?1:enter?ease((t-enter)/1100):0
 const dt=Math.min(60,t-last);last=t
 
 const s=scrollY/H,p=ease((s-.05)/.8),q=ease(s-1),fade=ease((s-.24)/.36)
 const bottom=mobile?0:detailsEnd-H
 const out=Math.max(0,scrollY-H-bottom)
 const cam=window.scentCamera
 const journey=cam&&cam.top<1&&cam.end>0
 stage.style.visibility=out>=H&&!journey?'hidden':'visible'
 by('cover').style.setProperty('--cover',1-fade)
 by('collection').style.pointerEvents=s<.35?'auto':'none'
 by('collection').inert=s>=.35
 by('cover').style.setProperty('--exit',((quiet?0:ease(s/.5))*H*.68+(1-appear)*H*.45)+'px')
 by('product').style.setProperty('--rise',(quiet?0:(1-p)*120)+'px')
 by('product').style.setProperty('--scene',ease((s-.45)/.47))
 if(out>=H&&!journey){position=target;return}
 const u=quiet?1:ease((t-start)/940)
 position=from+(target-from)*u; if(!quiet)by('rim').setAttribute('transform','rotate('+(t*.002+(position-1)*18)+')')
 by('inscription').style.opacity=String((1-ease(s/.25))*ease((u-.68)/.32)*appear)
 tilt+=(hover-tilt)*.07
 yaw+=(spin-yaw)*(quiet?1:1-Math.exp(-dt/(drag?45:185)))
 const base=mobile?.42:.414,heroSize=mobile?Math.min(.39,W/H*.84):.475
 const land=mobile?.75:.797,sz=mobile?Math.min(.367,W/H*.77):.518
 by('product').style.setProperty('--stageY',land*100+'%')
 for(const item of slots){
 let k=item.k
 k+=6*Math.round((position-1-k)/6);item.k=k
 // Keep duplicate bottles three slots apart as the virtual rail advances.
 const delta=k+1-position,d=Math.abs(delta),near=clamp(d),focus=k+1===target
 const visible=d<(mobile?1.58:2.64)&&(focus||s<.55)
 const b=item.button;b.hidden=!visible;if(item.model)item.model.visible=visible
 if(!visible)continue
 const drift=quiet?0:(1-p)*Math.sin(t*.00135+k*1.7)*.009
 const side=ease(s/.54)
 let x=.5+Math.sign(delta)*((mobile?.49:.335)*near+Math.max(0,d-1)*.162+near*side*.52)
 let y=base-delta*(mobile?.058:.071)+drift+(1-appear)*(.24+near*.12)
 let size=heroSize-(mobile?.112:.152)*near-.055*Math.max(0,d-1)
 if(focus){x+=mobile?0:q*.26;y+=(land-sz/2-base)*p+(mobile?0:(.50-land+sz/2)*q);size+=(sz-heroSize)*p;y-=out/H}
 let roll=(quiet?0:drift*1.35)+delta*.092
 let rotation=quiet?0:-delta*.22+(1-appear)*1.6+(focus?yaw+(loaded?tilt:0)+Math.sin(u*Math.PI)*.85+2*Math.PI*p+(mobile?0:Math.sin(q*Math.PI)*1.35+q*.12):0)
 if(journey&&focus){
   const {top,end,t,v,cx,cy,scale,bridge}=cam
   const intro=ease(1-top),phase=quiet?0:t*6*Math.PI
   const finish=ease((t-.79)*5)
   const breathe=quiet?0:Math.sin(phase)*.032*(1-finish)
   x=.5+(cx-.5)*bridge
   y=.49+Math.max(top,0)+.07*finish+(cy-.56)*bridge
   size=((mobile?.325:.49)+breathe)*(1-bridge)+scale*.65*bridge
   roll=quiet?0:Math.sin(phase+.2)*.115*(1-finish)
   rotation=quiet?0:Math.PI*2*(intro+ease(t/.93)+v)+yaw+(loaded?tilt:0)
 }
 const height=H*size,width=height*[.58,.572,.37][item.i]
 if(item.sprite){
   const index=((Math.round(rotation*18/Math.PI)%36)+36)%36
   if(item.index!==index){
    item.sprite.style.backgroundPosition=(index%6)*20+'% '+Math.floor(index/6)*20+'%'
    item.sprite.style.visibility=index===0?"hidden":"visible";b.lastElementChild.style.visibility=index===0?"visible":"hidden";item.index=index
   }
 }
 if(item.model){
 item.model.scale.setScalar(height);item.model.position.set((x-.5)*W,(.5-y)*H,-d*300)
 item.model.rotation.set(.045,rotation,roll,'ZXY')
 }
 b.style.width=width+'px';b.style.height=height+'px';b.style.left=x*100+'%';b.style.top=y*100+'%';b.style.transform='translate(-50%,-50%) rotate('+(-roll)+'rad)'
 b.style.zIndex=String(10-Math.round(d*2));b.toggleAttribute('data-center',focus);b.tabIndex=(journey&&focus||d<1.5&&s<1.4)?0:-1
 }
 if(loaded){renderer.render(world,camera);stage.classList.add('rendered')}
 if(!enter||drag||(!quiet&&(s<.9||appear<1||u<1||Math.abs(spin-yaw)>.0005||Math.abs(hover-tilt)>.002)))request()
}
addEventListener('resize',resize);window.renderBottle=request
resize();load()
