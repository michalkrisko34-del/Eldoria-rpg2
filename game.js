import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab8c0);
scene.fog = new THREE.Fog(0x9ab8c0, 28, 105);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xc9e7ff, 0x4c5b3b, 1.55); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe3b2, 2.0);
sun.position.set(-25,38,20); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-42; sun.shadow.camera.right=42; sun.shadow.camera.top=42; sun.shadow.camera.bottom=-42;
scene.add(sun);

const mat=(color,roughness=1,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x527448), trunkMat=mat(0x59402c), leafMat=mat(0x315d3b), leafLight=mat(0x477849), stoneMat=mat(0x777d7a), woodMat=mat(0x79502f), roofMat=mat(0x593b35);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180,1,1),groundMat);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

// Gently rolling visual hills around the playable meadow.
for(let i=0;i<18;i++){
  const hill=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat(i%2?0x587b4a:0x688454));
  const s=8+Math.random()*12; hill.scale.set(s*.95,s*.25,s*.75);
  hill.position.set((Math.random()-.5)*125,-1.7,(Math.random()-.5)*125);
  hill.receiveShadow=true; scene.add(hill);
}

// Forest props; keep a clear starting meadow.
const colliders=[];
function tree(x,z,scale=1){
  const group=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.34*scale,2.4*scale,7),trunkMat);
  trunk.position.y=1.2*scale; trunk.castShadow=true; group.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.35*scale,3.3*scale,8),Math.random()>.5?leafMat:leafLight);
  crown.position.y=3.35*scale; crown.castShadow=true; group.add(crown);
  group.position.set(x,0,z); scene.add(group); colliders.push({x,z,r:.65*scale});
}
for(let i=0;i<95;i++){
  let x=(Math.random()-.5)*100,z=(Math.random()-.5)*100;
  if(Math.hypot(x,z)<13) continue;
  tree(x,z,.75+Math.random()*.65);
}
// Distant castle silhouette.
const castle=new THREE.Group();
const wall=new THREE.Mesh(new THREE.BoxGeometry(13,5,4),stoneMat); wall.position.y=2.5; castle.add(wall);
for(const x of [-5.5,5.5]){
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.3,8,8),stoneMat);tower.position.set(x,4,0);castle.add(tower);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(1.5,2.2,8),roofMat);cap.position.set(x,9,0);castle.add(cap);
}
castle.position.set(-23,0,-38);castle.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(castle);

// Player placeholder model assembled from simple 3D shapes.
const player=new THREE.Group(); scene.add(player);
const bodyMat=mat(0x344c65), skinMat=mat(0xd0a47d), darkMat=mat(0x242b31), capeMat=mat(0x7d2630);
const body=new THREE.Mesh(new CapsuleGeometrySafe(.42,.85,4,8),bodyMat);body.position.y=1.15;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),skinMat);head.position.y=1.95;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8,0,Math.PI*2,0,Math.PI*.52),darkMat);hair.position.y=2.08;player.add(hair);
const cape=new THREE.Mesh(new THREE.BoxGeometry(.62,.95,.12),capeMat);cape.position.set(0,1.25,.36);player.add(cape);
const leftLeg=new THREE.Mesh(new THREE.BoxGeometry(.2,.62,.23),darkMat);leftLeg.position.set(-.17,.35,0);player.add(leftLeg);
const rightLeg=leftLeg.clone();rightLeg.position.x=.17;player.add(rightLeg);
player.position.set(0,0,0);

// Compatibility helper for environments where CapsuleGeometry is unavailable.
function CapsuleGeometrySafe(radius,length,capSegments,radialSegments){
  if(THREE.CapsuleGeometry) return new THREE.CapsuleGeometry(radius,length,capSegments,radialSegments);
  return new THREE.CylinderGeometry(radius,radius,length+radius*2,radialSegments);
}

// Crystal collectibles.
const crystals=[];
const crystalMat=new THREE.MeshStandardMaterial({color:0x6beaff,emissive:0x168db7,emissiveIntensity:1.6,metalness:.2,roughness:.22});
for(let i=0;i<12;i++){
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.48),crystalMat);
  let a=Math.random()*Math.PI*2,r=10+Math.random()*30;
  crystal.position.set(Math.cos(a)*r,.85,Math.sin(a)*r);
  crystal.castShadow=true;scene.add(crystal);crystals.push({mesh:crystal,active:true});
}
// Stones and wood pickups.
const resources=[];
for(let i=0;i<18;i++){
  const isWood=i%2===0;
  const obj=new THREE.Mesh(isWood?new THREE.BoxGeometry(.55,.65,.55):new THREE.DodecahedronGeometry(.42),isWood?woodMat:stoneMat);
  let a=Math.random()*Math.PI*2,r=8+Math.random()*34;
  obj.position.set(Math.cos(a)*r,.38,Math.sin(a)*r);obj.rotation.set(Math.random(),Math.random(),Math.random());scene.add(obj);
  resources.push({mesh:obj,type:isWood?'wood':'stone',active:true});
}

let state={x:0,z:0,health:100,crystals:0,wood:0,stone:0,dayTime:.22,built:false};
try{const saved=JSON.parse(localStorage.getItem('eldoria-save-v010')||'null');if(saved){state={...state,...saved};}}catch{}
player.position.set(state.x||0,0,state.z||0);
function updateUI(){
 document.querySelector('#healthText').textContent=state.health;
 document.querySelector('#crystalText').textContent=state.crystals;
 document.querySelector('#questText').textContent=`Zozbierané kryštály: ${state.crystals} / 5`;
 document.querySelector('#progressFill').style.width=Math.min(100,state.crystals/5*100)+'%';
 document.querySelector('#invCrystals').textContent=state.crystals;
 document.querySelector('#invWood').textContent=state.wood;
 document.querySelector('#invStone').textContent=state.stone;
 document.querySelector('#timeText').textContent=state.dayTime%1>.72||state.dayTime%1<.18?'Noc':'Deň';
}
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1900)}
function persist(){state.x=player.position.x;state.z=player.position.z;try{localStorage.setItem('eldoria-save-v010',JSON.stringify(state));}catch{}}
function save(){persist();toast('Postup uložený v tomto zariadení.')}
function placeHut(x,z){const hut=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(3,1.7,2.5),woodMat);base.position.y=.9;hut.add(base);const roof=new THREE.Mesh(new THREE.ConeGeometry(2.25,1.7,4),roofMat);roof.rotation.y=Math.PI/4;roof.position.y=2.45;hut.add(roof);hut.position.set(x,0,z);hut.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(hut);}
updateUI();
if(state.built) placeHut(Number.isFinite(state.hutX)?state.hutX:player.position.x+3, Number.isFinite(state.hutZ)?state.hutZ:player.position.z-2);

// A small shelter can be placed near the hero.
function build(){
 document.querySelector('#buildPanel').classList.remove('hidden');
}
document.querySelector('#confirmBuild').addEventListener('click',()=>{
 if(state.built){toast('Prístrešok už stojí.');return}
 if(state.wood<2||state.stone<1){toast('Potrebuješ 2 drevá a 1 kameň.');return}
 state.wood-=2;state.stone-=1;state.built=true;state.hutX=player.position.x+3;state.hutZ=player.position.z-2;
 placeHut(state.hutX,state.hutZ);
 document.querySelector('#buildPanel').classList.add('hidden');updateUI();save();toast('Prístrešok postavený!');
});
document.querySelector('#buildBtn').addEventListener('click',build);
document.querySelector('#inventoryBtn').addEventListener('click',()=>document.querySelector('#inventory').classList.remove('hidden'));
document.querySelector('#closeInventory').addEventListener('click',()=>document.querySelector('#inventory').classList.add('hidden'));
document.querySelector('#closeBuild').addEventListener('click',()=>document.querySelector('#buildPanel').classList.add('hidden'));
document.querySelector('#saveBtn').addEventListener('click',save);

// Keyboard + touch input.
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='i')document.querySelector('#inventory').classList.remove('hidden');if(e.key.toLowerCase()==='b')build();if(e.key.toLowerCase()==='j')magic();if(e.code==='Space')jump()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let joy={x:0,y:0,active:false};
const joystick=document.querySelector('#joystick'),stick=document.querySelector('#stick');
joystick.addEventListener('pointerdown',e=>{joy.active=true;joystick.setPointerCapture(e.pointerId);moveJoy(e)});
joystick.addEventListener('pointermove',e=>{if(joy.active)moveJoy(e)});
function moveJoy(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=35,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
function endJoy(){joy.active=false;joy.x=0;joy.y=0;stick.style.transform='translate(0,0)'}
joystick.addEventListener('pointerup',endJoy);joystick.addEventListener('pointercancel',endJoy);
document.querySelector('#jumpBtn').addEventListener('click',jump);
document.querySelector('#attackBtn').addEventListener('click',magic);

let verticalVelocity=0,onGround=true;
function jump(){if(onGround){verticalVelocity=6.2;onGround=false}}
let magicCooldown=0;
function magic(){
 if(magicCooldown>0)return;magicCooldown=1;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.09,8,32),new THREE.MeshBasicMaterial({color:0x8beaff,transparent:true,opacity:.9}));
 ring.rotation.x=Math.PI/2;ring.position.set(player.position.x,.35,player.position.z);scene.add(ring);
 let scale=1;const anim=()=>{scale+=.12;ring.scale.setScalar(scale);ring.material.opacity-=.045;if(ring.material.opacity<=0){scene.remove(ring);ring.geometry.dispose();ring.material.dispose()}else requestAnimationFrame(anim)};anim();
 toast('Magický výboj!');
}

// Camera orbit: drag on the open world to rotate view.
let dragging=false,lastX=0,lastY=0,yaw=0.0,pitch=.28;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.clientX>innerWidth*.35){dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.003,-.05,.8)});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);

// Day/night cycle.
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 state.dayTime=(state.dayTime+dt*.003)%1;
 const night=state.dayTime>.72||state.dayTime<.18;
 const blend=night?0.25:1;
 sun.intensity=night?.35:2.0;hemi.intensity=night?.55:1.55;
 scene.background.set(night?0x101b35:0x9ab8c0);scene.fog.color.set(night?0x101b35:0x9ab8c0);
 document.querySelector('#timeText').textContent=night?'Noc':'Deň';
 const forward=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-joy.y;
 const side=(keys.d||keys.arrowright?1:0)+(keys.a||keys.arrowleft?-1:0)+joy.x;
 const moving=Math.hypot(forward,side)>.08;
 const speed=7.2*dt;
 const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed;
 const dz=(Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed;
 const nx=player.position.x+dx,nz=player.position.z+dz;
 if(Math.abs(nx)<78&&Math.abs(nz)<78&&!colliders.some(c=>Math.hypot(nx-c.x,nz-c.z)<c.r+.45)){player.position.x=nx;player.position.z=nz}
 if(moving){player.rotation.y=Math.atan2(dx,dz);leftLeg.rotation.x=Math.sin(performance.now()*.012)*.45;rightLeg.rotation.x=-leftLeg.rotation.x}
 verticalVelocity-=17*dt;player.position.y+=verticalVelocity*dt;if(player.position.y<=0){player.position.y=0;verticalVelocity=0;onGround=true}
 // Collect nearby items.
 for(const c of crystals){if(c.active&&c.mesh.position.distanceTo(new THREE.Vector3(player.position.x,0,player.position.z))<1.6){c.active=false;scene.remove(c.mesh);state.crystals++;updateUI();persist();toast('Získal si magický kryštál!') }else if(c.active){c.mesh.rotation.y+=dt*1.3;c.mesh.position.y=.85+Math.sin(performance.now()*.002+c.mesh.position.x)*.13}}
 for(const r of resources){if(r.active&&Math.hypot(r.mesh.position.x-player.position.x,r.mesh.position.z-player.position.z)<1.5){r.active=false;scene.remove(r.mesh);if(r.type==='wood')state.wood++;else state.stone++;updateUI();persist();toast(r.type==='wood'?'Získal si drevo.':'Získal si kameň.')}else if(r.active)r.mesh.rotation.y+=dt*.5}
 if(magicCooldown>0)magicCooldown-=dt;
 // Third-person follow camera.
 const distance=7.5, height=3.2;
 const target=new THREE.Vector3(player.position.x-Math.sin(yaw)*distance*Math.cos(pitch),player.position.y+height,player.position.z-Math.cos(yaw)*distance*Math.cos(pitch));
 target.y+=Math.sin(pitch)*distance;
 camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1.1,player.position.z);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
addEventListener('pagehide',()=>{state.x=player.position.x;state.z=player.position.z;try{localStorage.setItem('eldoria-save-v010',JSON.stringify(state))}catch{}});
document.querySelector('#loading').style.display='none';
toast('Vitaj v Eldorii. Preskúmaj les a nájdi kryštály!');
