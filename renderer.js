// Orthographic world in metres. X east, Z south, Y up.
const vertex = `
attribute vec3 pos, tint;
attribute vec2 uv;
uniform vec3 focus;
uniform vec4 angle;
uniform vec2 scale;
uniform float mode;
varying vec3 rgb;
varying vec2 tex;
varying vec3 world;
void main(){
  vec3 p=pos-focus;
  float x=dot(p.xz,angle.xy), z=dot(p.xz,vec2(-angle.y,angle.x));
  vec2 screen=vec2(x,p.y*angle.w-z*angle.z);
  float depth=p.y*angle.z+z*angle.w;
  if(mode==3.){
    screen.y+=tint.r;
    depth+=tint.r*angle.z;
  }
  gl_Position=vec4(screen*scale,-depth/80.,1.);
  rgb=tint; tex=uv; world=pos;
}`
const fragment = `
precision highp float;
uniform vec2 viewport, scale; uniform sampler2D atlas;
uniform float mode, clock;
varying vec3 rgb;
varying vec2 tex;
varying vec3 world;
void main(){
 float alpha=1.;
 vec3 c=rgb;
 if(mode==1. || mode==3.){
   vec4 t=texture2D(atlas,tex);
   if(t.a<(mode==1.?.5:.08))discard;
   if(mode==3.)alpha=t.a;
   c=t.rgb;
 } else if(mode==2.){
   vec2 p=floor(world.xz*10.)*.1;
   float w=sin(p.y*13.+sin(p.x*3.+clock*1.7)+clock*2.)+sin(p.y*7.+p.x*1.3-clock*1.6);
   float level=texture2D(atlas,tex).r;
   float a=sin(p.x*1.6+p.y*2.+clock)+sin(p.x*.8-p.y*1.4-clock);
   c=mix(vec3(.07,.58,.78),vec3(.22,.84,.85),clamp(level*.95+floor(a*1.3)*.045,0.,1.));
   if(w>1.65)c+=vec3(.07,.07,.06);
   if(w>1.93 || level>.89 + w*.045)c=vec3(.83,1.,.96);
   else if(level>.77+w*.05)c=vec3(.43,.91,.89);
 } else if(mode==0. && gl_FragCoord.z<.49 && world.y>.22){
   vec2 q=gl_FragCoord.xy;
   vec2 d=vec2(1./scale.x,1./scale.y)*vec2(gl_FragCoord.x/viewport.x-.5,gl_FragCoord.y/viewport.y-.5);
   if(length(d)<.7 && mod(q.x+2.*q.y,4.)>=1.)discard;
 }
 gl_FragColor=vec4(c,alpha);
}`

const colorCache=new Map()
function color(hex,k) {
  let key=hex+k
  if(!colorCache.has(key)){
    const n=parseInt(hex.slice(1),16)
    colorCache.set(key,[(n>>16)*k/255,((n>>8)&255)*k/255,(n&255)*k/255])
  }
  return colorCache.get(key)
}
function quad(a,p,q,r,s,c){
  for (const [v,u,w] of [[p,0,0],[q,1,0],[r,1,1],[p,0,0],[r,1,1],[s,0,1]])
    a.push(v[0],v[1],v[2],c[0],c[1],c[2],u,w)
}
export function renderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl) throw Error('WebGL을 사용할 수 없습니다. 브라우저의 하드웨어 가속을 켜 주세요.')
  const program=gl.createProgram()
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,code);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const u=Object.fromEntries(['scale','focus','angle','mode','clock','viewport'].map(k=>[k,gl.getUniformLocation(program,k)]))
  const attrib=['pos','tint','uv'].map(k=>gl.getAttribLocation(program,k))
  for(const a of attrib) gl.enableVertexAttribArray(a)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
  const chunks=new Map(),textures=new WeakMap(), draws=[]
  function box(x,y,z,w,h,d,hex){
    const cx=Math.floor(x/6)*6+3, cz=Math.floor(z/6)*6+3,key=cx+':'+cz
    if(!chunks.has(key))chunks.set(key,{cx,cz,a:[]})
    const a=chunks.get(key).a,L=x-w/2,R=x+w/2,N=z-d/2,S=z+d/2,T=y+h
    quad(a,[L,T,N],[R,T,N],[R,T,S],[L,T,S],color(hex,1))
    quad(a,[L,T,S],[R,T,S],[R,y,S],[L,y,S],color(hex,.9))
    quad(a,[L,T,N],[R,T,N],[R,y,N],[L,y,N],color(hex,.78))
    quad(a,[L,T,N],[L,T,S],[L,y,S],[L,y,N],color(hex,.95))
    quad(a,[R,T,N],[R,T,S],[R,y,S],[R,y,N],color(hex,.74))
    if(y>.12)quad(a,[L,y,N],[R,y,N],[R,y,S],[L,y,S],color(hex,.64))
  }
  function buffer(a){
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)
    return {b,count:a.length/8}
  }
  function bind(image){
    if(!textures.has(image)){
      const t=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,t)
      for (const flag of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,flag,gl.NEAREST)
      for (const flag of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,flag,gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      textures.set(image,t)
    }
    gl.bindTexture(gl.TEXTURE_2D,textures.get(image))
  }
  function draw({b,count},mode,image){
    if(image)bind(image)
    gl.uniform1f(u.mode,mode)
    gl.bindBuffer(gl.ARRAY_BUFFER,b)
    gl.vertexAttribPointer(attrib[0],3,gl.FLOAT,false,32,0)
    gl.vertexAttribPointer(attrib[1],3,gl.FLOAT,false,32,12)
    gl.vertexAttribPointer(attrib[2],2,gl.FLOAT,false,32,24)
    gl.drawArrays(gl.TRIANGLES,0,count)
  }
  function plane(image,y,mode){
    const a=[]
    quad(a,[-40,y,-48],[56,y,-48],[56,y,48],[-40,y,48],[1,1,1])
    draws.push([buffer(a),mode,image])
  }
  function finish(){
    for(const chunk of chunks.values()){
      Object.assign(chunk,buffer(chunk.a));delete chunk.a
    }
  }
  const dynamic=gl.createBuffer()
  let X,Z,C,S,P,H,W,D
  function project(x,z,y=0){
    const dx=x-X,dz=z-Z
    return [(.5+(dx*C-dz*S)/W)*innerWidth,(.5+((dx*S+dz*C)*P-(y-.6)*H)/D)*innerHeight]
  }
  function vector(x,y){return [x*C+y*S,-x*S+y*C]}
  function toWorld(x,y){
    const [dx,dz]=vector((x/innerWidth-.5)*W,((y/innerHeight-.5)*D-.6*H)/P)
    return [X+dx,Z+dz]
  }
  function begin(x,z,yaw,pitch,width,time){
    X=x;Z=z;C=Math.cos(yaw);S=Math.sin(yaw);P=Math.sin(pitch);H=Math.cos(pitch)
    W=width;D=W*canvas.height/canvas.width
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.disable(gl.BLEND)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform2f(u.viewport,canvas.width,canvas.height)
    gl.uniform2f(u.scale,2/W,2/D)
    gl.uniform1f(u.clock,time)
    gl.uniform4f(u.angle,C,-S,P,H)
    gl.uniform3f(u.focus,X,.6,Z)
    for(const args of draws)draw(...args)
    for(const part of chunks.values()){
      const dx=part.cx-X,dz=part.cz-Z
      if(Math.abs(dx*C-dz*S)<W/2+6&&Math.abs(dx*S+dz*C)*P<D/2+9)draw(part,0)
    }
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  }
  function sprite(img,x,z,w,h,y=0,flat=false,flip=false){
    const a=[],dx=C*w*.5*(flip?-1:1),dz=-S*w*.5*(flip?-1:1)
    for(const [i,j] of [[-1,1],[1,1],[1,0],[-1,1],[1,0],[-1,0]]){
      const shift=flat?h*(.5-j):0
      a.push(x+i*dx+S*shift,y,z+i*dz+C*shift,flat?0:j*h,0,0,(i+1)/2,1-j)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW)
    draw({b:dynamic,count:6},3,img)
  }
  return {box,begin,sprite,finish,plane,project,toWorld,vector}
}
