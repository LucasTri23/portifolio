const album = document.querySelector('.album')
const button = album.querySelector('button')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
button.disabled = false
album.querySelector('.note').hidden = false
button.onclick = () => {
  const photo = button.firstElementChild
  if (button.dataset.busy) return
  if (reduced.matches || !window.gsap) return button.append(photo)
  button.dataset.busy = '1'
  gsap.to(photo, {
    xPercent: -40, rotation: -16, opacity: 0, duration: .32,
    onComplete() {
      button.append(photo)
      gsap.set(photo, {clearProps:'all'})
      gsap.from(button.firstElementChild, {
        rotation:-7, xPercent:-4, duration:.55, ease:'back.out(1.5)', clearProps:'all', onComplete:() => delete button.dataset.busy
      })

    }
  })
}

if (window.gsap) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const path = document.querySelector('h1 path')
    const length = path.getTotalLength()
    gsap.timeline({defaults:{ease:'power3.out'}})
      .from('header .label,h1,header p,.actions',{y:24,opacity:0,stagger:.09,duration:.75})
      .from('.album',{rotation:-12,y:38,opacity:0,duration:.8},.12)
      .fromTo(path,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.75},.55)

    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        gsap.from(target,{y:32,opacity:0,duration:.75,ease:'power3.out',clearProps:'all', onComplete:() => delete button.dataset.busy})
      }
    })
    document.querySelectorAll('.project,.split,article').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  })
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
    const spin = gsap.to(star.rotation,{z:'+='+Math.PI*2, duration:32,repeat:-1,ease:'none',onUpdate:draw})
    const observer = new IntersectionObserver(([entry]) => spin.paused(!entry.isIntersecting))
    observer.observe(host)
    const tilt = gsap.quickTo(star.rotation,'y',{duration:.7,onUpdate:draw})
    const move = event => tilt(event.clientX/innerWidth*1.5-1)
    window.addEventListener('pointermove',move)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove',move)
    }
  })
}
if (window.gsap) sculpture().catch(console.warn)


