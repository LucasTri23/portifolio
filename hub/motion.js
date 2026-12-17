const album = document.querySelector('.album')
const button = album.querySelector('.deck')
const pause = album.querySelector('.pause')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const loops = new Set()
let paused = false
let visible = true
function syncLoops() {
  loops.forEach(animation => animation.paused(paused || !visible || document.hidden))
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  syncLoops()
}).observe(album)
document.addEventListener('visibilitychange', syncLoops)
pause.onclick = () => {
  paused = !paused
  pause.textContent = paused ? '▶' : 'Ⅱ'
  pause.setAttribute('aria-label', paused ? 'Retomar animações' : 'Pausar animações')
  syncLoops()
}

button.disabled = false
album.querySelector('.note').hidden = false
let flipping = false
function flip() {
  const photo = button.firstElementChild
  if (flipping) return
  if (reduced.matches || paused || !window.gsap) return button.append(photo)
  flipping = true
  const next = photo.nextElementSibling
  gsap.timeline({onComplete(){
    button.append(photo)
    gsap.set([photo,next],{clearProps:'all'})
    flipping = false
  }})
    .to(photo,{xPercent:-88,yPercent:-8,rotation:-26,rotationY:32,duration:.48,ease:'power2.inOut'})
    .to(next,{rotation:6,x:0,scale:1.04,duration:.5,ease:'power2.out'},.15)
    .set(photo,{zIndex:0},.48)
    .to(photo,{xPercent:0,yPercent:0,rotation:0,rotationY:0,duration:.55,ease:'power3.out'},.48)
    .to(next,{scale:1,duration:.38},.65)
}
button.onclick = flip

if (window.gsap) {
  const name = document.querySelector('h1 span')
  const letters = Array.from(name.firstChild.textContent, char => {
    const letter = document.createElement('i')
    letter.textContent = char
    letter.setAttribute('aria-hidden','true')
    return letter
  })
  name.closest('h1').setAttribute('aria-label','Oi, eu sou o Lucas.')
  name.firstChild.replaceWith(...letters)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const path = name.querySelector('path')
    const length = path.getTotalLength()
    gsap.timeline({defaults:{ease:'power3.out'}})
      .from('nav > *',{y:-40,opacity:0,duration:.65,stagger:.08})
      .from('header .label,h1,header p,.actions',{y:60,opacity:0,stagger:.14,duration:.85},.1)
      .from(letters,{rotation:-32,yPercent:95,opacity:0,stagger:.075,duration:.75,ease:'back.out(1.8)'},.35)
      .from('.deck img',{xPercent:75,yPercent:-35,rotation:42,opacity:0,stagger:-.14,duration:.9,ease:'back.out(1.3)',clearProps:'all'},.12)
      .from('.star',{scale:0,rotation:-220,duration:1,ease:'elastic.out(1,.5)'},.8)
      .fromTo(path,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.7},1)
      .from('.note',{opacity:0,x:-30,duration:.5},1.25)

    pause.hidden = false
    const cycle = gsap.timeline({repeat:-1})
      .to(letters,{yPercent:-13,stagger:.055,duration:.23,yoyo:true,repeat:1,ease:'sine.inOut'},3.7)
      .call(() => {
        if (!button.matches(':focus-visible') && !button.matches(':hover')) flip()
      },[],4.6)
    const float = gsap.to(button,{y:-13,rotation:2,duration:2.2,ease:'sine.inOut',repeat:-1,yoyo:true})
    loops.add(cycle)
    loops.add(float)
    syncLoops()
    const rx = gsap.quickTo(button,'rotationX',{duration:.6})
    const ry = gsap.quickTo(button,'rotationY',{duration:.6})
    function move(e) {
      if (e.pointerType !== 'mouse' || paused || !visible) return
      rx((.5-e.clientY/innerHeight)*18)
      ry((e.clientX/innerWidth-.5)*28)
    }
    window.addEventListener('pointermove',move)
    if (window.ScrollTrigger) animateScroll()
    return () => {
      loops.delete(cycle)
      loops.delete(float)
      pause.hidden = true
      window.removeEventListener('pointermove',move)
    }
  })
}

function animateScroll() {
  gsap.registerPlugin(ScrollTrigger)
  const scrub = (trigger,start='top 96%',end='top 55%') => ({trigger,start,end,scrub:.45})
  gsap.to('.album',{yPercent:-16,rotation:9,ease:'none',scrollTrigger:scrub('header','top top','bottom top')})
  document.querySelectorAll('.project').forEach((project,i) => {
    const shot = project.querySelector('.shot')
    gsap.from(shot,{clipPath:i%2?'inset(0 0 0 95%)':'inset(0 95% 0 0)',ease:'power2.out',
      scrollTrigger:scrub(project)})
    gsap.from(shot.firstElementChild,{scale:1.32,ease:'none',scrollTrigger:scrub(project,'top bottom','bottom 45%')})
    gsap.from(project.querySelectorAll('small,h3,p'),{x:55,opacity:0,stagger:.15,
      scrollTrigger:scrub(project.lastElementChild,'top 98%','top 70%')})
  })
  gsap.from('.split img',{rotation:16,scale:.75,scrollTrigger:scrub('.split','top bottom','top 30%')})
  document.querySelectorAll('h2,article').forEach(el => {
    gsap.from(el,{y:48,opacity:0,rotation:2,scrollTrigger:{trigger:el,start:'top 97%',toggleActions:'play none none reset'},duration:.75,ease:'power3.out'})
  })
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true})
}
// Keep the printed asterisk if WebGL or Three.js are unavailable.
async function sculpture() {
  const host = album.querySelector('.star')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!context) return
  await new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'hub/three.min.js'
    script.onload = resolve
    script.onerror = reject
    document.head.append(script)
  })
  const T = window.THREE
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.setSize(340,340,false)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1.45,1.45,1.45,-1.45,.1,20)
  camera.position.z = 6
  const star = new T.Group()
  const outline = new T.Shape()
  for (let i=0;i<8;i++) {
    const angle = i*Math.PI/4
    for (const [x,y] of [[1.16,-.14],[1.16,.14],[.338,.14]]) {
      const px = x*Math.cos(angle)-y*Math.sin(angle)
      const py = x*Math.sin(angle)+y*Math.cos(angle)
      if (!i && y<0) outline.moveTo(px,py)
      else outline.lineTo(px,py)
    }
  }
  outline.closePath()
  const geometry = new T.ExtrudeGeometry(outline,{depth:.29,bevelSegments:5,bevelSize:.055,bevelThickness:.055})
  geometry.center()
  star.add(new T.Mesh(geometry,new T.MeshPhongMaterial({color:0x163bef,shininess:65,specular:0x879aff})))
  const light = new T.DirectionalLight(0xffffff,2.5)
  light.position.set(-3,5,5)
  scene.add(star,light,new T.AmbientLight(0xffffff,1.25))
  star.rotation.set(.32,-.38,.2)
  const draw = () => renderer.render(scene,camera)
  draw()
  host.replaceChildren(canvas)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const spin = gsap.to(star.rotation,{z:'+='+Math.PI*2, duration:10,repeat:-1,ease:'none',onUpdate:draw})
    loops.add(spin)
    syncLoops()
    const tilt = gsap.quickTo(star.rotation,'y',{duration:.7,onUpdate:draw})
    const move = event => !paused && visible && tilt(event.clientX/innerWidth*1.5-1)
    window.addEventListener('pointermove',move)
    return () => {
      loops.delete(spin)
      window.removeEventListener('pointermove',move)
    }
  })
}
if (window.gsap) sculpture().catch(console.warn)



