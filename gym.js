'use strict';
const canvas=document.getElementById('gym'),ctx=canvas.getContext('2d',{alpha:false}),faces=[],stations={projects:{name:'The trophy shelf',sub:'01 / DESIGN PROJECTS',point:[-5.8,2.25,-6.7],view:[-4, -3.1,-.45]},locker:{name:'My athlete locker',sub:'02 / RÉSUMÉ',point:[6.8,2.45,-.3],view:[3.5,1.5,1.13]},process:{name:'The routine board',sub:'03 / HOW I DESIGN',point:[2.8,3.78,-8.35],view:[2.8,-4.45,0]},about:{name:'The team photo wall',sub:'04 / THE PERSON BEHIND THE DESIGN',point:[-7.65,3,1],view:[-4,1,-Math.PI/2]}};
let W,H,F,entered=false,cam={x:1,y:1.68,z:7,yaw:0,pitch:-.015},travel=null,keys={},drag=null,last=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.6);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);F=Math.min(W,H)*.88}addEventListener('resize',resize);resize();
function face(v,color){faces.push({v,color})}function box(x,y,z,w,h,d,c){let a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;face([[a,l,n],[b,l,n],[b,t,n],[a,t,n]],c);face([[a,l,f],[a,t,f],[b,t,f],[b,l,f]],c);face([[a,l,n],[a,t,n],[a,t,f],[a,l,f]],shade(c,.88));face([[b,l,n],[b,l,f],[b,t,f],[b,t,n]],shade(c,.78));face([[a,t,n],[b,t,n],[b,t,f],[a,t,f]],shade(c,1.1));face([[a,l,n],[a,l,f],[b,l,f],[b,l,n]],shade(c,.7))}
function shade(c,s){let n=parseInt(c.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,Math.round(v*s)).toString(16).padStart(2,'0')).join('')}
function cyl(x,y,z,r,h,c,rt=r){for(let i=0;i<10;i++){let a=i*Math.PI/5,b=(i+1)*Math.PI/5;face([[x+Math.cos(a)*r,y-h/2,z+Math.sin(a)*r],[x+Math.cos(b)*r,y-h/2,z+Math.sin(b)*r],[x+Math.cos(b)*rt,y+h/2,z+Math.sin(b)*rt],[x+Math.cos(a)*rt,y+h/2,z+Math.sin(a)*rt]],shade(c,.8+.2*Math.cos(a)))} }
// Floor, walls, exposed roof and a competition spring floor.
// Fixed concrete panels and carpet panels keep their material colour as the viewer moves.
for(let z=-9;z<9;z+=1) for(let x=-8;x<8;x+=1) {
  const variation=((x*37+z*59)%11)/900;
  const inMat=x>=-5&&x<5&&z>=-6&&z<6;
  face([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],shade('#e2ded9',1+variation-(inMat?.013:0)));
}box(-8,2.9,0,.18,5.8,18,'#eee9e7');box(8,2.9,0,.18,5.8,18,'#ebdce0');box(0,2.9,-9,16,5.8,.18,'#f4efeb');box(0,5.85,0,16,.12,18,'#dedad9');
for(let x=-7.5;x<8;x+=.75)box(x,.005,0,.012,.008,18,'#d3cbc6');for(let z=-8;z<9;z+=2)box(0,.01,z,16,.008,.014,'#d6ceca');
// The spring floor has a single, flush top. Its black trim and pink carpet
// share edges, so neither can cover the other as the camera turns.
function matTop(left,right,near,far,color) {
  face([[left,.23,near],[right,.23,near],[right,.23,far],[left,.23,far]],color);
}
matTop(-4.5,-4.325,-5,5,'#29272b');
matTop(4.325,4.5,-5,5,'#29272b');
matTop(-4.325,4.325,-5,-4.825,'#29272b');
matTop(-4.325,4.325,4.825,5,'#29272b');
matTop(-4.325,4.325,-4.825,4.825,'#d7a6b8');
const matSides=[
  {axis:0, edge:-4.5, sign:-1, points:[[-4.5,0,-5],[-4.5,.23,-5],[-4.5,.23,5],[-4.5,0,5]]},
  {axis:0, edge:4.5, sign:1, points:[[4.5,0,-5],[4.5,.23,-5],[4.5,.23,5],[4.5,0,5]]},
  {axis:2, edge:-5, sign:-1, points:[[-4.5,0,-5],[4.5,0,-5],[4.5,.23,-5],[-4.5,.23,-5]]},
  {axis:2, edge:5, sign:1, points:[[-4.5,0,5],[4.5,0,5],[4.5,.23,5],[-4.5,.23,5]]}
];
for(const side of matSides) {
  face(side.points,'#373136');
  faces.at(-1).matSide=side;
}
function matTape(left,right,near,far) {
  face([[left,.231,near],[right,.231,near],[right,.231,far],[left,.231,far]],'#fff8f8');
}
matTape(-4.07,-4.035,-4.56,4.56);
matTape(4.035,4.07,-4.56,4.56);
matTape(-4.035,4.035,-4.56,-4.525);
matTape(-4.035,4.035,4.525,4.56);
for(let z=-7;z<9;z+=4){box(0,5.35,z,16,.15,.13,'#343136');box(0,5.20,z,7,.07,.07,'#fff9e5');for(let x=-7;x<8;x+=2)box(x,4.95,z,.07,.65,.07,'#50494e')}
// Subtle perimeter shadows and recessed floor transitions ground the millwork.
for (let i=0;i<8;i++) {
  const width=.07;
  const tone=['#827676','#938585','#a49695','#b4a7a2','#c1b4ad','#cfc3bc','#dad0ca','#e3dad5'][i];
  const x=7.85-i*width;
  box(x,.013,0,width,.009,17.7,tone);
  box(-x,.013,0,width,.009,17.7,tone);
  box(0,.014,-8.82+i*width,15.8,.009,width,tone);
}
for (let i=0;i<5;i++) {
  const tone=['#80676e','#9d818b','#b099a0','#c3b0b1','#d3c4bf'][i];
  const offset=.049*i;
  box(0,.016,5.026+offset,9,.009,.055,tone);
  box(4.51+offset,.016,0,.055,.009,10,tone);
}
// Right wall windows and lower wall trim.
for(let z=-5;z<=6;z+=5.5){box(7.86,3.55,z,.06,2.4,3.3,'#d7e5e9');box(7.80,3.55,z,.09,2.55,.09,'#f4efeb');box(7.80,3.55,z,.09,.07,3.45,'#f4efeb')}
for(let z=-5;z<=6;z+=5.5) {
  box(7.78,3.55,z,.045,2.44,3.39,'#817980');
  box(7.75,3.55,z,.027,2.32,3.24,'#c6d4d7');
  for (const offset of [-.83,.83]) box(7.71,3.55,z+offset,.036,2.33,.043,'#5d565b');
  box(7.71,3.28,z,.039,.052,3.24,'#5d565b');
  box(7.72,2.36,z,.24,.084,3.43,'#8e8589');
}
box(-7.86,.22,0,.1,.4,18,'#29272b');box(7.86,.22,0,.1,.4,18,'#29272b');box(0,.22,-8.85,16,.4,.1,'#29272b');
// Trophy display: real dimensional cups, handles, plinths and shelves.
box(-5.7,1.2,-7.6,3.5,2.4,.65,'#302c30');box(-5.7,2.45,-7.6,3.75,.13,.95,'#fff0b2');box(-5.7,.75,-7.18,3.2,.04,.04,'#efc6d5');
for(let i=0;i<3;i++){let x=-6.8+i*1.1,h=[.8,1.1,.65][i];box(x,2.58,-7.6,.5,.16,.5,'#242225');box(x,2.7,-7.59,.30,.09,.31,'#ffe68d');cyl(x,2.85,-7.6,.06,.32,'#e2be4f');cyl(x,3.03+(h-.65)/2,-7.6,.12,h*.6,'#f5d55e',.29);cyl(x,3.03+h*.3,-7.6,.29,.035,'#fff1b0');for(let side of [-1,1]){cyl(x+side*.28,3.06,-7.6,.035,.31,'#e2be4f');box(x+side*.19,2.94,-7.6,.22,.045,.05,'#e2be4f');box(x+side*.24,3.21,-7.6,.14,.045,.05,'#e2be4f')}}
// Lockers, vents, handles, and a sitting bench.
for(let i=0;i<3;i++){let z=-1.2+i*.85;box(7.15,1.4,z,1.1,2.8,.8,i===1?'#eab0c6':'#f6d6e2');box(6.58,1.4,z,.035,2.66,.68,'#efc3d3');for(let j=0;j<3;j++)box(6.55,2.45-j*.095,z,.025,.025,.43,'#eee9e7');box(6.52,1.45,z-.22,.07,.25,.04,'#f8dc77');box(6.53,1.85,z,.035,.17,.29,'#fffbfc')}
box(5.4,.55,.4,.7,.14,3.6,'#f3d0df');for(let z of [-.8,1.6])box(5.4,.27,z,.45,.55,.11,'#2c292c');
// Recessed training wall and padded panels frame the spring floor.
box(0,1.1,-8.84,15.8,1.7,.18,'#292629');
for (let i=0;i<21;i++) {
  const x=(i-10)*.74;
  box(x,1.08,-8.71,.72,1.62,.12,i%5===0?'#ae8194':'#393438');
}
box(0,2,-8.55,15.8,.065,.12,'#efd475');
box(0,4.24,-8.8,5.9,1.06,.13,'#f4d6e0');
for (const side of [-1,1]) {
  for (let z=-6.7;z<7;z+=2.25) {
    box(side*7.86,2.54,z,.15,5.08,.12,'#eee7e8');
    box(side*7.81,.82,z,.19,1.10,2.19,'#ebc3d1');
  }
}
// Perimeter runway, contrasting edge tape, and rubber transition strips.
box(-5.15,.027,-.1,.78,.047,10.3,'#343033');
for(const x of [-5.53,-4.77]) box(x,.056,-.1,.035,.012,10.3,'#f1d678');
for(let z=-4.9;z<5;z+=.65) box(-5.15,.055,z,.40,.009,.012,'#64585e');
// Visible roof structure and diffused suspended fixtures.
for(const x of [-4.4,0,4.4]) box(x,5.29,0,.10,.12,17.4,'#555056');
for(const z of [-6,-2,2,6]) for(const x of [-3.5,3.5]) {
  box(x,5.04,z,.055,.48,.055,'#696367');
  box(x,4.78,z,2.65,.12,.23,'#423c40');
  box(x,4.70,z,2.48,.045,.16,'#fff6de');
}
// A dark millwork counter and a framed mirror give the locker zone its own identity.
box(7.80,3.58,3.46,.10,1.52,2.56,'#353035');
box(7.72,3.58,3.46,.04,1.41,2.43,'#dedee4');
box(7.69,4.03,3.46,.012,.055,2.35,'#f8eef2');
box(6.3,2.1,-7.7,1.7,4.2,.45,'#302b31');
for(let i=0;i<5;i++) box(6.3,.56+i*.70,-7.42,1.45,.31,.20,i%2?'#eec4d4':'#f8e6ec');
// Cork and pinned artefacts link the gym's routine board to a design studio.
function boardRect(x,y,width,height,z,color) {
  face([[x-width/2,y-height/2,z],[x+width/2,y-height/2,z],
        [x+width/2,y+height/2,z],[x-width/2,y+height/2,z]],color);
}
box(2.8,2.83,-8.49,3.72,2.02,.16,'#362e31');
boardRect(2.8,2.83,3.55,1.85,-8.392,'#ba8a5c');
for(let i=0;i<240;i++) {
  const x=1.06+((i*137)%349)*.01, y=1.94+((i*83)%175)*.01;
  boardRect(x,y,.03+(i%3)*.008,.012,-8.39,i%3?'#c69a6d':'#a97850');
}
function note(x,y,color,art) {
  boardRect(x+.023,y-.028,.66,.54,-8.381,'#98714f');
  boardRect(x,y,.66,.54,-8.372,color);
  boardRect(x,y+.23,.057,.052,-8.35,'#665057');
  art(x,y);
}
function ink(x,y,w,h,color='#60545c') {boardRect(x,y,w,h,-8.35,color)}
note(1.60,3.20,'#f8dce5',(x,y)=>{
  face([[x-.22,y+.01,-8.35],[x,y+.19,-8.35],[x+.22,y+.01,-8.35]],'#a6637e');
  ink(x,y-.066,.34,.17,'#a6637e');ink(x,y-.108,.079,.090,'#f8dce5');
});
note(2.41,3.20,'#fffaf5',(x,y)=>{
  ink(x,y,.43,.31);ink(x,y,.399,.279,'#fffaf5');
  ink(x-.043,y,.024,.275);ink(x+.088,y+.027,.24,.022);
  ink(x-.13,y-.055,.16,.022);
});
note(3.23,3.20,'#f9e298',(x,y)=>{
  ink(x,y+.065,.39,.027);ink(x,y-.069,.39,.027);
  for(let i=0;i<5;i++) ink(x-.16+i*.08,y+.002,.015,.13);
});
note(4.04,3.20,'#f6e8ec',(x,y)=>{
  for(let i=0;i<4;i++) ink(x-.17+i*.11,y,.09,.23,['#3c363a','#d89ab0','#fffbf5','#efd071'][i]);
});
note(2.02,2.50,'#fff9ee',(x,y)=>{
  ink(x,y-.14,.46,.026);ink(x-.10,y,.12,.18,'#9d7d69');
  ink(x+.04,y+.03,.12,.24,'#c490a2');ink(x+.18,y-.025,.10,.13,'#7c626d');
});
note(3.55,2.50,'#f7cfdf',(x,y)=>{
  for(let i=0;i<3;i++) {
    ink(x-.18,y+.12-i*.11,.07,.061);
    ink(x+.06,y+.12-i*.11,.30-i*.055,.018);
  }
});
box(2.8,.95,-7.55,3,.12,.8,'#ebc8d4');
for(const x of [1.5,4.1]) box(x,.46,-7.55,.075,.92,.65,'#302b2f');
box(2.4,1.03,-7.55,1,.02,.55,'#fffaf4');
for(let i=0;i<4;i++) box(2.1,1.045,-7.68+i*.085,.58,.009,.013,'#ac989e');
for(let i=0;i<3;i++) box(3.18+i*.22,1.043,-7.54,.18,.028,.27,['#d5a5b7','#e9ca82','#51434a'][i]);
// Team photo wall, illustrated placeholders until the user's photos arrive.
for(let i=0;i<4;i++){let z=-1.4+i*1.5;box(-7.84,2.5,z,.1,1.3,1.04,'#2d292d');box(-7.77,2.5,z,.045,1.13,.87,'#fff7fa');for(let n=0;n<3;n++){let zz=z-.25+n*.25;cyl(-7.73,2.68,zz,.095,.14,'#edb89e');box(-7.69,2.41,zz,.035,.36,.19,'#edb6cb')}box(-7.71,2.02,z,.03,.025,.5,'#b28798')}
box(-6.7,.58,1,1,.13,5.6,'#f3d0df');for(let z of [-1,3])box(-6.7,.28,z,.65,.56,.12,'#2c292c');
// Equipment gives the gym its lived-in scale.
for(let i=0;i<3;i++)cyl(-6.7,.48,6+i*.65,.42,.95,'#f1c0d2');box(6,.8,6.4,2,1.6,1.3,'#302c30');box(6,1.65,6.4,2.1,.12,1.4,'#f3ccdc');
// Rear viewing bench faces the mat.
box(0,.48,7.36,3.4,.14,.62,'#eac4d3');
box(0,.75,7.67,3.4,.42,.12,'#d6a3b5');
for(const x of [-1.36,1.36]) box(x,.22,7.35,.11,.44,.48,'#342e33');
function cameraPoint(v){const dx=v[0]-cam.x,dz=v[2]-cam.z,dy=v[1]-cam.y,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),xx=dx*c+dz*s,zz=dx*s-dz*c,cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);return [xx,dy*cp-zz*sp,zz*cp+dy*sp]}
function project(v){return [W/2+v[0]*F/v[2],H*.49-v[1]*F/v[2]]}
function clip(v){const o=[];for(let i=0;i<v.length;i++){let a=v[i],b=v[(i+1)%v.length],ai=a[2]>.12,bi=b[2]>.12;if(ai)o.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);o.push(a.map((q,j)=>q+(b[j]-q)*t))}}return o}
// Materials are illuminated once in room coordinates. Camera movement only changes projection.
function bakeRoomLighting() {
  for (const surface of faces) {
    const {v,color}=surface;
    const center=v.reduce((sum,point)=>sum.map((n,axis)=>n+point[axis]/v.length),[0,0,0]);
    const [x,y,z]=center;
    const daylight=Math.exp(-((x-6)**2/30+(z-1)**2/75));
    const overhead=Math.exp(-((x/7)**2+(z/10)**2));
    const nearFloor=Math.max(0,1-y/2);
    surface.color=shade(color,.88+.11*daylight+.09*overhead-.035*nearFloor);
  }
}
bakeRoomLighting();
function paintSurface({points,color}) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
// Depth testing keeps visibility stable when the camera passes between objects.
function createDepthRenderer() {
  const output=document.createElement('canvas');
  const gl=output.getContext('webgl',{alpha:false,antialias:true,depth:true});
  if(!gl) return null;
  const program=gl.createProgram();
  function attach(type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  attach(gl.VERTEX_SHADER,`
    attribute vec3 position;
    attribute vec3 color;
    uniform vec3 eye;
    uniform vec4 angles;
    uniform vec2 scale;
    varying vec3 material;
    void main() {
      vec3 d=position-eye;
      float x=d.x*angles.y+d.z*angles.x;
      float forward=d.x*angles.x-d.z*angles.y;
      float y=d.y*angles.w-forward*angles.z;
      float z=forward*angles.w+d.y*angles.z;
      gl_Position=vec4(x*scale.x,y*scale.y+z*.02,z*1.004-.241,z);
      material=color;
    }
  `);
  attach(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 material;
    void main(){gl_FragColor=vec4(material,1.0);}
  `);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const data=[];
  for(const {v,color} of faces) {
    const rgb=color.slice(1).match(/../g).map(channel=>parseInt(channel,16)/255);
    for(let i=1;i<v.length-1;i++) for(const p of [v[0],v[i],v[i+1]]) data.push(...p,...rgb);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  for(const [name,offset] of [['position',0],['color',12]]) {
    const attribute=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute,3,gl.FLOAT,false,24,offset);
  }
  const eye=gl.getUniformLocation(program,'eye');
  const angles=gl.getUniformLocation(program,'angles');
  const scale=gl.getUniformLocation(program,'scale');
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(.906,.875,.882,1);
  return function renderDepth() {
    if(gl.isContextLost()) return false;
    if(output.width!==canvas.width||output.height!==canvas.height) {
      output.width=canvas.width;
      output.height=canvas.height;
      gl.viewport(0,0,output.width,output.height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(eye,cam.x,cam.y,cam.z);
    gl.uniform4f(angles,Math.sin(cam.yaw),Math.cos(cam.yaw),Math.sin(cam.pitch),Math.cos(cam.pitch));
    gl.uniform2f(scale,2*F/W,2*F/H);
    gl.drawArrays(gl.TRIANGLES,0,data.length/6);
    ctx.drawImage(output,0,0,W,H);
    return true;
  };
}
let renderDepth;
try { renderDepth=createDepthRenderer(); } catch(error) {
  console.warn('Using the compatibility renderer.',error);
}
function draw() {
  if (!renderDepth?.()) drawCompatibility();
  drawLabels();
}
function drawCompatibility() {
  ctx.fillStyle = '#e7dfe1';
  ctx.fillRect(0,0,W,H);
  const visible = [];
  for (const {v,color,matSide} of faces) {
    if (matSide) {
      const camera = matSide.axis===0 ? cam.x : cam.z;
      if ((camera-matSide.edge)*matSide.sign<=0) continue;
    }
    const vertices = clip(v.map(cameraPoint));
    if (vertices.length < 3) continue;
    const points = vertices.map(project);
    const left = Math.max(0,Math.min(...points.map(p=>p[0])));
    const top = Math.max(0,Math.min(...points.map(p=>p[1])));
    const right = Math.min(W,Math.max(...points.map(p=>p[0])));
    const bottom = Math.min(H,Math.max(...points.map(p=>p[1])));
    if (left >= right || top >= bottom) continue;
    const level=v.every(point=>point[1]===v[0][1]) ? v[0][1] : null;
    const layer=matSide ? 2 : level!==null && level<=.02 && level>=0 ? 0
      : level===.23 ? 3 : level===.231 ? 4 : 5;
    visible.push({points,color,layer,
      depth:vertices.reduce((sum,p)=>sum+p[2],0)/vertices.length});
  }
  visible.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);
  for (const surface of visible) paintSurface(surface);
}
function drawLabels() {
  if (window.rustRoutine?.active) {
    for (const station of Object.values(stations)) station.button.style.display='none';
    return;
  }
worldText('SHIRA SILVER',[-.6,4.35,-8.72],.19,'#272327');worldText('INTERIOR DESIGN PORTFOLIO',[-.6,3.97,-8.70],.08,'#ab6b83');worldText('DESIGN PROCESS',[2.8,3.99,-8.3],.09,'#66515a');worldText('MEET THE DESIGN STUDENT',[-7.7,3.65,1],.06,'#66515a');
for(const [key,s]of Object.entries(stations)){const q=cameraPoint(s.point),p=project(q),visible=q[2]>.5&&p[0]>20&&p[0]<W-20&&p[1]>85&&p[1]<H-180;s.button.style.display=visible?'block':'none';if(visible){s.button.style.left=p[0]+'px';s.button.style.top=p[1]+'px'}}}
function worldText(t,v,size,color){let q=cameraPoint(v);if(q[2]<.3)return;let p=project(q),fs=size*F/q[2];if(fs<5)return;ctx.fillStyle=color;ctx.textAlign='center';ctx.font=`600 ${Math.min(70,fs)}px Arial`;ctx.fillText(t,p[0],p[1])}
for(const [k,s]of Object.entries(stations)){s.button=document.createElement('button');s.button.className='marker';s.button.innerHTML='<b>＋</b>'+s.name;s.button.setAttribute('aria-label','Explore '+s.name);s.button.onclick=()=>{enter();go(k,true)};document.getElementById('markers').append(s.button)}
const dialog=document.getElementById('panel');panels.projects.label='01 / The trophy shelf';panels.locker.label='02 / My athlete locker';panels.process.label='03 / The routine board';panels.about.label='04 / The team photo wall';
function openPanel(k){keys={};const p=panels[k];document.getElementById('panelLabel').textContent=p.label;document.getElementById('panelContent').innerHTML=p.html;dialog.showModal();dialog.scrollTop=0}
function enter(){entered=true;document.body.classList.add('entered')}
function go(k,open=false){window.rustRoutine?.leave();const s=stations[k];enter();keys={};travel={from:{...cam},to:{x:s.view[0],z:s.view[1],yaw:s.view[2],pitch:0},start:performance.now(),duration:reduced?0:1150,key:k,open};document.querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===k));document.getElementById('location').innerHTML=s.name.toUpperCase()+'<span>'+s.sub+'</span>'}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go,true));document.getElementById('enter').onclick=()=>{enter();canvas.focus()};document.getElementById('home').onclick=()=>{window.rustRoutine?.leave();travel={from:{...cam},to:{x:1,z:7,yaw:0,pitch:-.015},start:performance.now(),duration:reduced?0:1000};document.getElementById('location').innerHTML='THE ENTRANCE<span>01 / YOUR VISIT STARTS HERE</span>';document.querySelectorAll('[data-go]').forEach(b=>b.classList.remove('active'))};document.querySelector('.close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});document.getElementById('help').onclick=()=>{keys={};document.getElementById('panelLabel').textContent='Welcome to the gym';document.getElementById('panelContent').innerHTML='<h2>Make yourself at home.</h2><p><b>Walk:</b> use W A S D or the on-screen arrow buttons.<br><b>Look around:</b> drag across the gym, or use the left and right arrow keys.<br><b>Discover:</b> click the floating object labels to explore.<br><b>Take a shortcut:</b> choose a destination from the bottom bar.</p><p class="note">The spring floor anchors the room. The perimeter connects the project gallery, résumé locker, design pinboard, and photo wall.</p>';dialog.showModal()};
const accepted=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];addEventListener('keydown',e=>{if(dialog.open||window.rustRoutine?.active)return;const k=e.key.toLowerCase();if(accepted.includes(k)){e.preventDefault();enter();travel=null;keys[k]=true}});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{keys={};drag=null});document.addEventListener('visibilitychange',()=>{keys={};drag=null});canvas.onpointerdown=e=>{if(window.rustRoutine?.active)return;enter();travel=null;drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;cam.yaw+=(e.clientX-drag.x)*.004;cam.pitch=Math.max(-.55,Math.min(.6,cam.pitch-(e.clientY-drag.y)*.003));drag={...drag,x:e.clientX,y:e.clientY}};canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<8){let best=null,dist=100;for(const [k,s]of Object.entries(stations)){const q=cameraPoint(s.point);if(q[2]<.4)continue;const p=project(q),d=Math.hypot(e.clientX-p[0],e.clientY-p[1]-35);if(d<dist){best=k;dist=d}}if(best)go(best,true)}drag=null};canvas.onpointercancel=()=>drag=null;
const map={forward:'w',back:'s',left:'a',right:'d'};document.querySelectorAll('[data-move]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();enter();travel=null;keys[map[b.dataset.move]]=true;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[map[b.dataset.move]]=false}});
function blocked(x,z){return (x>4.9&&x<7.8&&z>-2&&z<2.7)||(x<-5.9&&z>-2.1&&z<4.1)||(x<-3.6&&z<-6.8)||(x>.9&&x<4.5&&z<-6.8)||(x>4.7&&z>5.4)||(x<-6&&z>5.4)}
function frame(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if(travel){let a=travel.duration===0?1:Math.min(1,(t-travel.start)/travel.duration),u=a*a*(3-2*a),delta=((travel.to.yaw-travel.from.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;cam.x=travel.from.x+(travel.to.x-travel.from.x)*u;cam.z=travel.from.z+(travel.to.z-travel.from.z)*u;cam.y=travel.from.y+((travel.to.y??1.68)-travel.from.y)*u;cam.yaw=travel.from.yaw+delta*u;cam.pitch=travel.from.pitch+(travel.to.pitch-travel.from.pitch)*u;if(a===1){let done=travel;travel=null;if(done.onArrival)done.onArrival();else if(done.open)openPanel(done.key)}}else if(!dialog.open&&!window.rustRoutine?.active){let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),side=(keys.d?1:0)-(keys.a?1:0),speed=2.6*dt/Math.max(1,Math.hypot(f,side));cam.yaw+=((keys.arrowright?1:0)-(keys.arrowleft?1:0))*dt*1.4;let x=Math.max(-7.3,Math.min(7.3,cam.x+(Math.sin(cam.yaw)*f+Math.cos(cam.yaw)*side)*speed)),z=Math.max(-8.2,Math.min(8.2,cam.z+(-Math.cos(cam.yaw)*f+Math.sin(cam.yaw)*side)*speed));if(!blocked(x,cam.z))cam.x=x;if(!blocked(cam.x,z))cam.z=z}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);
