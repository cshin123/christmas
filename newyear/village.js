// The village itself: scenery, light and the elf characters. Shares its art and shaders with the Christmas page.
// Everything that people do in it is in play.js.
'use strict';
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

function buildVillage(el){
const small=innerWidth<700;
const T=THREE,C=x=>new T.Color(x),V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
// The 3D pass is drawn at LV pixels per CSS pixel, then sharpened up to the screen's own size.
const DPR=devicePixelRatio||1,dpr=Math.max(Math.min(DPR,1),Math.min(DPR,3,Math.sqrt(3.8e6/(innerWidth*innerHeight))));let LV=Math.min(dpr,2.4);
{const k='shadowmap_pars_fragment',a=T.ShaderChunk[k],i=a.indexOf('SHADOWMAP_TYPE_PCF_SOFT )\n'),p=a.indexOf('shadow = (',i),e=a.indexOf(') * ( 1.0 / 9.0 );',p);if(i>0&&p>0&&e>0)T.ShaderChunk[k]=a.slice(0,p)+'float s0=texture2DCompare(shadowMap,uv,shadowCoord.z),s1=texture2DCompare(shadowMap,uv+vec2(dx,0.),shadowCoord.z),s2=texture2DCompare(shadowMap,uv+vec2(0.,dy),shadowCoord.z),s3=texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z);shadow=mix(mix(s0,s1,f.x),mix(s2,s3,f.x),f.y);'+a.slice(e+18)}
// parts: [geometry, colour, position, rotation, scale] merged into one vertex-coloured geometry
const P=(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1],k=0)=>[g,c,p,r,s,k],BRICK=1,PLANK=2,DOTS=3,STRIPE=4,STONE=5,WOOD=6,KNIT=7,SNOW=8,CANDY=9,PLAID=10,TILE=11;
function merge(parts){const pos=[],nor=[],col=[],pat=[];for(let[g0,c,p,r,s,kd=0]of parts){{if(g0===ball3&&Math.max(...s)<.21)g0=lo;const l=g0.index?g0.toNonIndexed():g0,A=l.attributes.position,B=l.attributes.normal;for(let i=0;i<A.count;i+=3){const nx=Math.abs(B.getX(i)),ny=Math.abs(B.getY(i)),nz=Math.abs(B.getZ(i));for(let q=i;q<i+3;q++){const x=A.getX(q)*s[0],y=A.getY(q)*s[1],z=A.getZ(q)*s[2];nx>ny&&nx>nz?pat.push(z,y,kd):ny>nz?pat.push(x,z,kd):pat.push(x,y,kd)}}}const g=(g0.index?g0.toNonIndexed():g0.clone()).applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s)));const k=C(c),a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length;i++){pos.push(a[i]);nor.push(b[i])}for(let i=0;i<a.length;i+=3)col.push(k.r,k.g,k.b)}
 const o=new T.BufferGeometry();for(const[n,a]of[['position',pos],['normal',nor],['color',col],['pat',pat]])o.setAttribute(n,new T.Float32BufferAttribute(a,3));return o}
const box3=new T.BoxGeometry(1,1,1),ball3=new T.SphereGeometry(1,20,14),lo=new T.SphereGeometry(1,10,8),cyl=new T.CylinderGeometry(1,1,1,16),cone=new T.ConeGeometry(1,1,16),tor=(r,t,a=TAU)=>new T.TorusGeometry(r,t,8,28,a);
const noiseT=(()=>{const n=256,c=64,d=new Uint8Array(n*n*4),v=Float32Array.from({length:c*c},Math.random),at=(x,y)=>v[(y%c)*c+x%c];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/4|0,Y=y/4|0;let f=x/4-X,g=y/4-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const q=(at(X,Y)*(1-f)+at(X+1,Y)*f)*(1-g)+(at(X,Y+1)*(1-f)+at(X+1,Y+1)*f)*g;d.fill(q*255,(y*n+x)*4,(y*n+x)*4+4)}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const NOISE='uniform sampler2D nT;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){return texture2D(nT,p*.015625+.001953).r;}\n';
const ROOM='#include <lights_fragment_begin>\n{vec3 w=inverseTransformDirection(normal,viewMatrix),q=w*w;irradiance+=3.1416*1.08*(q.x*(w.x>0.?vec3(.154,.271,.652):vec3(.932,.329,.195))+q.y*(w.y>0.?vec3(.81,.786,.844):vec3(.034,.023,.056))+q.z*(w.z>0.?vec3(.373,.289,.267):vec3(.042,.043,.101)));}\n';
const room=h=>{h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_begin>',ROOM);h.uniforms.nT={value:noiseT}},soft=o=>{const m=new T.MeshLambertMaterial(o);m.onBeforeCompile=room;return m};
const skin=m=>{m.onBeforeCompile=h=>{room(h);h.vertexShader='attribute vec3 pat;varying vec3 vP;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=pat;');h.fragmentShader='varying vec3 vP;\n'+NOISE+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 q=vP.xy;float k=floor(vP.z+.5),fw=max(fwidth(q.x),fwidth(q.y)),far=clamp(1.-fw*9.,0.,1.);vec3 c=diffuseColor.rgb,o=c;
 if(k==1.||k==5.){vec2 z=k==1.?vec2(.36,.17):vec2(.8,.46),b=q/z;b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b),e=min(f,1.-f)*z;float m=smoothstep(.008,.03,min(e.x,e.y)),n=hs(floor(b));c=k==1.?mix(o*.5+.16,o*(.72+.5*n)*(.88+.24*ns(q*22.)),m):mix(o*.6,o*(.84+.24*n)*(.9+.2*ns(q*9.)),m);}
 else if(k==2.){float f=fract(q.y/.27);c=o*mix(.55,1.05,smoothstep(0.,.16,f))*(.88+.24*ns(q*vec2(3.,34.)));}
 else if(k==3.){vec2 b=q/.27;b.x+=.5*mod(floor(b.y),2.);float d=length(fract(b)-.5);c=mix(o,vec3(1.,.95,.88),smoothstep(.24,.19,d));}
 else if(k==4.){c=mix(o,vec3(1.,.95,.88),smoothstep(.46,.5,abs(fract((q.x+q.y)*2.1)-.5)*2.));}
 else if(k==6.){c=o*(.68+.6*ns(q*vec2(26.,2.5)));}
 else if(k==7.){vec2 b=q*vec2(15.,19.);b.y+=abs(fract(b.x)-.5)*1.4;c=o*(.68+.5*smoothstep(.1,.6,abs(fract(b.y)-.5)*2.));}
 else if(k==8.){c=o*(.9+.13*ns(q*4.)+.07*ns(q*19.));}
 else if(k==9.){c=mix(vec3(.78,.02,.06),vec3(1.,.95,.92),step(.5,fract((q.y+q.x*.7)*2.4)));}
 else if(k==10.){vec2 f=abs(fract(q*1.9)-.5);float a=step(f.x,.13),d=step(f.y,.13),g=step(abs(f.x-.3),.022)+step(abs(f.y-.3),.022);c=o*(1.-.38*a)*(1.-.38*d)+vec3(.9,.72,.3)*min(g,1.)*.75;}
 else if(k==11.){vec2 b=q/vec2(.3,.24);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);c=o*(.55+.5*smoothstep(0.,.35,f.y))*(.8+.4*hs(floor(b)))*(.75+.25*smoothstep(0.,.08,f.x));}
 else if(k==12.){c=o*(.8+.2*ns(q*95.)+.16*ns(q*38.));}
 else if(k==13.){c=o*(.7+.42*ns(vec2(q.x*105.+3.*ns(q*16.),q.y*13.)));}
 diffuseColor.rgb=mix(o,c,k>7.5&&k<9.5||k==3.||k==4.||k==10.?1.:.35+.65*far);}`)};return m};
const snowy=m=>{m.onBeforeCompile=h=>{room(h);h.vertexShader='varying vec3 vW;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');h.fragmentShader='varying vec3 vW;\n'+NOISE+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=vW.xz;float n=ns(p*.35)*.5+ns(p*1.3)*.3+ns(p*6.)*.2;diffuseColor.rgb*=.66+.6*n;float d=length(vW-cameraPosition);vec2 g=floor(p*17.);float tw=hs(g+floor(cameraPosition.xz*2.5+g*.13));diffuseColor.rgb+=vec3(.9,1.,1.25)*step(.9965,tw)*smoothstep(26.,9.,d)*smoothstep(7.,12.,d)*7.;}`)};return m};
const matte=skin(new T.MeshLambertMaterial({vertexColors:true})),shiny=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.55}),bulbsM=new T.MeshBasicMaterial({vertexColors:true}),lit=new T.MeshBasicMaterial({color:C('#ffb63d').multiplyScalar(2.1)}),dim=new T.MeshStandardMaterial({color:'#3a2230',roughness:.3});
const mesh=(g,m=matte,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;return o};
const paint2=(w,h,f)=>{const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'));const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;return t};
const glowT=paint2(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');for(let i=1;i<=12;i++){const u=i/12;q.addColorStop(u,`rgba(255,255,255,${(Math.exp(-4.2*u)*(1-u)**1.5).toFixed(3)})`)}x.fillStyle=q;x.fillRect(0,0,64,64)});
const glintT=paint2(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);[[0,'#fff'],[.3,'#fff'],[.46,'#fff7'],[.62,'#fff1'],[1,'#fff0']].forEach(s=>q.addColorStop(...s));x.fillStyle=q;x.fillRect(0,0,64,64)});
const glow=(c,s,o=1)=>{const e=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));e.scale.setScalar(s);return e};
const points=(n,size,f,add=true)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),k=new Float32Array(n*3);for(let i=0;i<n;i++){const[x,y,z,c]=f(i),q=C(c||'#fff');p.set([x,y,z],i*3);k.set([q.r,q.g,q.b],i*3)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(k,3));const o=new T.Points(g,new T.PointsMaterial({size:size*.8,map:glintT,vertexColors:true,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));o.frustumCulled=false;return o};
const skyT=paint2(4,512,x=>{const q=x.createLinearGradient(0,0,0,512);[[0,'#040920'],[.25,'#0a1640'],[.4,'#1b2f6b'],[.48,'#4460a0'],[.5,'#5a74b0'],[1,'#5a74b0']].forEach(s=>q.addColorStop(...s));x.fillStyle=q;x.fillRect(0,0,4,512)});

function sky3(sc,far=150){const s=new T.Mesh(new T.SphereGeometry(far,32,24),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,toneMapped:false}));sc.add(s);
 const st=points(520,1.1,()=>{const a=R(0,TAU),e=R(.28,1.35);return[Math.cos(a)*Math.cos(e)*far*.9,Math.sin(e)*far*.9,Math.sin(a)*Math.cos(e)*far*.9,pick(['#fff','#ffe3cf','#cfe3ff'])]});st.material.fog=false;sc.add(st);
 const mg=merge([...Array(26)].flatMap((_,i)=>{const a=i/26*TAU+R(-.08,.08),r=far*R(.5,.62),h=R(14,30),w=R(13,20),p=[Math.cos(a)*r,h/2-3,Math.sin(a)*r],k=new T.ConeGeometry(1,1,6);return[P(k,'#2c3f78',p,[0,i,0],[w,h,w]),P(k,'#b9c8ee',[p[0],h*.835-3+.1,p[2]],[0,i,0],[w*.34,h*.34,w*.34])]}));sc.add(new T.Mesh(mg,soft({vertexColors:true,flatShading:true})))}
function lights(sc,sh){sc.add(new T.HemisphereLight('#5f82e0','#39406f',.46));const d=new T.DirectionalLight('#b4caff',.95);d.position.set(9,15,11);if(sh){d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:2,far:45});d.shadow.bias=-.0008;d.shadow.normalBias=.05}sc.add(d);d.hemi=sc.children.find(o=>o.isHemisphereLight);return d}
function rend(el){const r=new T.WebGLRenderer({canvas:el,antialias:false,powerPreference:'high-performance'});r.setPixelRatio(dpr);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;return r}
function env(r,sc){const e=new T.Scene();e.background=C('#141c3c');for(const[c,p,s]of[['#fff',[0,8,3],[6,.2,6]],['#ff9a6a',[-8,1,2],[.2,5,8]],['#7aa8ff',[8,3,-2],[.2,6,5]],['#ffe9c9',[2,3,8],[3,3,.2]]]){const m=new T.Mesh(box3,new T.MeshBasicMaterial({color:C(c).multiplyScalar(4)}));m.position.set(...p);m.scale.set(...s);e.add(m)}const g=new T.PMREMGenerator(r);sc.environment=g.fromScene(e,.03).texture}
// particle pool for fireworks and sparkles
function sparks(sc,n=2600,size=.55){const o=points(n,size,()=>[0,-99,0,'#000']);o.material.fog=false;sc.add(o);const v=new Float32Array(n*3),L=new Float32Array(n),D=new Float32Array(n),k=new Float32Array(n*3),G=new Float32Array(n);let h=0;const p=o.geometry.attributes.position,c=o.geometry.attributes.color;
 return{emit(x,y,z,cnt,cs,sp,life=1.6,gr=2.2){for(let i=0;i<cnt;i++){h=(h+1)%n;const a=R(0,TAU),u=R(-1,1),q=Math.sqrt(1-u*u),s=sp*R(.75,1),cc=C(pick(cs));p.setXYZ(h,x,y,z);v.set([Math.cos(a)*q*s,u*s,Math.sin(a)*q*s],h*3);k.set([cc.r,cc.g,cc.b],h*3);L[h]=D[h]=life*R(.7,1.1);G[h]=gr}},
 step(dt){const dr=Math.exp(-1.5*dt);let any=false;for(let i=0;i<n;i++){if(L[i]<=0)continue;any=true;L[i]-=dt;const j=i*3;v[j]*=dr;v[j+1]=v[j+1]*dr-G[i]*dt;v[j+2]*=dr;p.array[j]+=v[j]*dt;p.array[j+1]+=v[j+1]*dt;p.array[j+2]+=v[j+2]*dt;const f=L[i]<=0?0:Math.min(1,L[i]/D[i]*1.8)*1.6;c.array[j]=k[j]*f;c.array[j+1]=k[j+1]*f;c.array[j+2]=k[j+2]*f}o.visible=any;if(any)p.needsUpdate=c.needsUpdate=true}}}
function snow3(sc,n,w,h){const o=points(n,.17,()=>[R(-w,w),R(0,h),R(-w,w),'#fff'],false);o.material.opacity=.9;sc.add(o);const p=o.geometry.attributes.position,q=[...Array(n)].map(()=>R(.7,1.7));return(dt,t,wx=0)=>{const k=1;for(let i=0;i<n;i++){const j=i*3;p.array[j]+=(Math.sin(t*.7+i)*.3+wx+(k>1?5:0))*dt;p.array[j+1]-=q[i]*k*dt;if(p.array[j+1]<0)p.array[j+1]+=h;if(p.array[j]>w)p.array[j]-=2*w;if(p.array[j]<-w)p.array[j]+=2*w}p.needsUpdate=true}}
// frame pacing: at most about 60 frames a second, and when frames are truly late, try a lighter 3D pass, keep the sharpest size that fixes it, and put it back if size was not the reason
const pace=(r,fm)=>{let a=[],stage=0,m0=0,m1=0,top=0,wait=60;return raw=>{if(stage>2||raw>.12)return;if(wait>0){wait--;return}a.push(raw);if(a.length<40)return;const m=a.sort((x,y)=>x-y)[20],to=x=>{fm.level(x);wait=12};a=[];if(!stage){if(m>.0215&&fm.lv>1.35){top=fm.lv;m0=m;stage=1;to(1.35)}}else if(stage==1){if(m>m0*.92){to(top);stage=3}else{m1=m;stage=2;to(Math.sqrt(1.35*top))}}else{if(m>m1*1.12)to(1.35);stage=3}}};
// bloom: the frame is drawn in high dynamic range, its brightest parts are blurred at low size and added back as glow
function film(r,strength=.75){if(!r.extensions.has('EXT_color_buffer_float'))return{size(){},draw(s,c){r.render(s,c)},lv:1,level(){}};
 const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter},main=new T.WebGLRenderTarget(4,4,{...o,samples:4}),q=[0,1,2,3].map(()=>new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false})),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
 const mat=(u,f)=>new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false});
 const hi=mat({a:null},'uniform sampler2D a;void main(){vec3 c=min(texture2D(a,u).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.8,l),1.);}'),
 bl=mat({a:null,d:new T.Vector2()},'uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
 mix=mat({a:null,b:null,c:null,k:strength,d:new T.Vector2(),z:.6},'uniform sampler2D a,b,c;uniform float k,z;uniform vec2 d;void main(){vec3 m=texture2D(a,u).rgb,n0=texture2D(a,u+vec2(d.x,0.)).rgb,n1=texture2D(a,u-vec2(d.x,0.)).rgb,n2=texture2D(a,u+vec2(0.,d.y)).rgb,n3=texture2D(a,u-vec2(0.,d.y)).rgb;m=clamp(m+(m-(n0+n1+n2+n3)*.25)*z,min(m,min(min(n0,n1),min(n2,n3))),max(m,max(max(n0,n1),max(n2,n3))));vec3 x=m+(texture2D(b,u).rgb*.7+texture2D(c,u).rgb*.55)*k;vec2 v=u-.5;x*=1.-dot(v,v)*.75;gl_FragColor=vec4(x,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
 let lv=LV;const go=(m,t)=>{quad.material=m;r.setRenderTarget(t);r.render(qs,oc)},blur=(x,y,n)=>{for(let i=0;i<n;i++){bl.uniforms.a.value=x.texture;bl.uniforms.d.value.set((1+i)/x.width,0);go(bl,y);bl.uniforms.a.value=y.texture;bl.uniforms.d.value.set(0,(1+i)/x.height);go(bl,x)}};
  const size=()=>{const v=r.getDrawingBufferSize(new T.Vector2()),p=r.getPixelRatio(),k=Math.min(1,lv/p),n=lv>2.1?2:4;if(main.samples!=n){main.dispose();main.samples=n}main.setSize(Math.max(4,Math.round(v.x*k)),Math.max(4,Math.round(v.y*k)));mix.uniforms.d.value.set(1/main.width,1/main.height);mix.uniforms.z.value=k<.99?.9:.35;q.forEach((t,i)=>t.setSize(Math.max(2,v.x/p/(i<2?2:8)|0),Math.max(2,v.y/p/(i<2?2:8)|0)))};
 return{main,size,get lv(){return lv},level(x){lv=x;size()},
 draw(s,c){r.setRenderTarget(main);r.render(s,c);hi.uniforms.a.value=main.texture;go(hi,q[0]);blur(q[0],q[1],2);bl.uniforms.a.value=q[0].texture;bl.uniforms.d.value.set(1/q[0].width,0);go(bl,q[2]);blur(q[2],q[3],3);mix.uniforms.a.value=main.texture;mix.uniforms.b.value=q[0].texture;mix.uniforms.c.value=q[2].texture;go(mix,null)}}}
const FW=['#ffc94d','#ff4d5e','#ffffff','#4fe0a0','#6fd0ff','#ff8ad0'];

/* ---------- sky and ground ---------- */
const r=rend(el),sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,400);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;env(r,sc);sc.fog=new T.Fog('#33487f',24,100);sky3(sc);const moonL=lights(sc,true);
const moon=new T.Mesh(new T.SphereGeometry(1,56,40),new T.MeshBasicMaterial({map:paint2(512,256,x=>{x.fillStyle='#fff3dc';x.fillRect(0,0,512,256);for(let i=0;i<90;i++){const X=i*197%512,Y=40+i*83%176,q=4+i*i%22;x.globalAlpha=.13;x.fillStyle=i%3?'#a99470':'#fff';x.beginPath();x.arc(X,Y,q,0,7);x.fill()}}),fog:false,toneMapped:false}));moon.scale.setScalar(6);moon.position.set(30,48,-96);sc.add(moon);const mg=glow('#a9bfff',44,.55);mg.position.copy(moon.position);sc.add(mg);
const aur=new T.Mesh(new T.CylinderGeometry(92,84,46,90,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float x=u.x*6.2832;float w=.34+.12*sin(x*3.+t*.16)+.07*sin(x*7.-t*.23);float d=u.y-w;float a=smoothstep(0.,.05,d)*exp(-max(d,0.)*5.);a*=.55+.45*sin(x*46.+sin(x*9.+t*.5)*4.+t*.4);a*=.5+.5*sin(x*2.+t*.1);vec3 c=mix(vec3(.12,.95,.62),vec3(.75,.25,.95),clamp(d*3.,0.,1.));gl_FragColor=vec4(c*a*.62*smoothstep(1.,.8,u.y),1.);}'}));aur.position.y=48;sc.add(aur);
// ground
const gg=new T.PlaneGeometry(190,190,90,90);gg.rotateX(-Math.PI/2);{const p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z),k=Math.min(1,Math.max(0,(d-7)/14));p.setY(i,k*(Math.sin(x*.21)*.5+Math.cos(z*.17+x*.08)*.6)-.02+Math.max(0,d-38)*.05)}gg.computeVertexNormals()}
const floor=mesh(gg,snowy(new T.MeshLambertMaterial({color:'#8098d8'})),false);floor.renderOrder=5;sc.add(floor);
const gy=(x,z)=>{const d=Math.hypot(x,z),k=Math.min(1,Math.max(0,(d-7)/14));return k*(Math.sin(x*.21)*.5+Math.cos(z*.17+x*.08)*.6)-.08};

/* ---------- things that stand in the way: [x, z, radius] ---------- */
const solid=[[0,0,3.7]],polar=(a,d)=>[Math.sin(a)*d,Math.cos(a)*d],UP=V(0,1,0),POND=[...polar(2.35,10.6),3.05];

/* ---------- houses, pines, lamps ---------- */
const houseT=new T.TextureLoader().load('../art/house.webp');houseT.colorSpace=T.SRGBColorSpace;houseT.anisotropy=4;houseT.flipY=false;const houseG=new T.BufferGeometry(),houseM=new T.MeshBasicMaterial({map:houseT,toneMapped:false});houseM.color.set(1.25,1.3,1.5);
const houses=[],smoke=[],glows=[];
fetch('../art/house.bin').then(r=>r.arrayBuffer()).then(b=>{const[n,m]=new Uint32Array(b,0,2),q=new Float32Array(b,8,6),p=new Uint16Array(b,32,n*3),u=new Uint16Array(b,32+n*6,n*2),x=new Uint32Array(b,(32+n*10+3)&~3,m),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=q[i%3]+p[i]/65535*q[3+i%3];houseG.setAttribute('position',new T.BufferAttribute(P,3));houseG.setAttribute('uv',new T.BufferAttribute(u,2,true));houseG.setIndex(new T.BufferAttribute(x,1));houseG.computeBoundingSphere();houses.forEach(h=>h.visible=true)});
for(let i=0;i<11;i++){
 const a=i/11*TAU+.28,d=13.5+i%3*3.6,[x,z]=polar(a,d),h=new T.Mesh(houseG,houseM);
 h.position.set(x,gy(x,z),z);h.rotation.y=a+Math.PI;h.scale.setScalar(.92+i%3*.07);if(i%2)h.scale.x*=-1;h.visible=false;sc.add(h);houses.push(h);solid.push([x,z,2.7]);
 const g=glow('#ff8a2d',4.6,.3);g.position.set(x*.84,1.6,z*.84);sc.add(g);glows.push([g,.3,d]);
 for(let k=0;k<3;k++){const e=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,color:'#c9d4f5'}));e.t=k/3;e.o=V(1.25,5.3,0).multiply(h.scale).applyAxisAngle(UP,h.rotation.y).add(h.position);sc.add(e);smoke.push(e)}
}
const pineT=new T.TextureLoader().load('../art/pine.webp');pineT.colorSpace=T.SRGBColorSpace;pineT.anisotropy=4;
const pineH=3.86,pineG=new T.PlaneGeometry(1,1).translate(0,.5,0).scale(pineH*1.12*.72,pineH*1.12,1).translate(0,-pineH*.05,0),pineM=new T.MeshBasicMaterial({map:pineT,alphaTest:.45,alphaToCoverage:true,color:C().setRGB(.62,.66,.86)});pineG.boundingSphere=new T.Sphere(V(0,pineH/2,0),pineH);
const inFilm={value:0};pineM.onBeforeCompile=q=>{q.uniforms.film=inFilm;q.vertexShader='uniform float film;\n'+q.vertexShader.replace('#include <project_vertex>','mat4 M=modelMatrix;\n#ifdef USE_INSTANCING\nM=M*instanceMatrix;\n#endif\nvec3 o0=M[3].xyz,rt=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float hs=fract(sin(o0.x*12.9+o0.z*78.2)*437.5);vMapUv.x=((hs>.5?uv.x:1.-uv.x)+step(.5,fract(hs*7.)))*.5;vec4 mvPosition=viewMatrix*vec4(o0+rt*position.x*length(M[0].xyz)+vec3(0.,position.y*length(M[1].xyz),0.),1.);if(film>.5)mvPosition.xyz=mix((viewMatrix*vec4(o0,1.)).xyz,mvPosition.xyz,smoothstep(6.,10.,distance(o0.xz,cameraPosition.xz)));gl_Position=projectionMatrix*mvPosition;')};
{const at=[];
 const sites=[[POND[0],POND[1],4],...[-2.05,-2.6,1.55].map(a=>[...polar(a,10.2),2.6])];
 for(let i=0;i<16;i++){const[x,z]=polar(i/16*TAU+.1,11.5+i%4*2.8);if(z>0&&Math.abs(x)<3||sites.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2])||solid.some(q=>q[2]==2.7&&Math.hypot(q[0]-x,q[1]-z)<2.9))continue;const s=.75+i*7%5*.1;at.push([x,gy(x,z),z,s,s]);solid.push([x,z,.6*s])}
 for(let i=0;i<130;i++){const d=24.5+i*37%130/130*33,[x,z]=polar(i*2.399,d),s=R(1.2,2.4);at.push([x,gy(x,z)+Math.max(0,d-38)*.05,z,s,s*R(.9,1.25)])}
 const forest=new T.InstancedMesh(pineG,pineM,at.length),m=new T.Matrix4(),q=new T.Quaternion();at.forEach(([x,y,z,s,h],i)=>forest.setMatrixAt(i,m.compose(V(x,y,z),q,V(s,h,s))));forest.frustumCulled=false;sc.add(forest)}
const later=()=>{const o=mesh(new T.BufferGeometry());o.visible=false;sc.add(o);return o};
const lamps=[...Array(6)].map((_,i)=>{const[x,z]=polar(i/6*TAU+.62,7.8),l=later();l.position.set(x,0,z);solid.push([x,z,.35]);const e=glow('#ff9a3a',2.6,.4);e.position.set(x,3.25,z);sc.add(e);glows.push([e,.4,7.8]);return l});
const strings=[];
for(let i=0;i<6;i++){const p0=i/6*TAU+.62,p1=p0+TAU/6,A=V(Math.sin(p0)*7.8,3.3,Math.cos(p0)*7.8),B=V(Math.sin(p1)*7.8,3.3,Math.cos(p1)*7.8),M=A.clone().add(B).multiplyScalar(.5),g=new T.Group();g.position.copy(M);const at=u=>A.clone().lerp(B,u).sub(M).add(V(0,-3.2*u*(1-u),0));g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.2,.4,.6,.8,1].map(at)),20,.018,4),new T.MeshBasicMaterial({color:'#141225'})));g.add(new T.Mesh(merge([...Array(15)].map((_,j)=>{const p=at((j+1)/16);return P(lo,['#ff2438','#ffb01f','#2fd670','#2f9dff','#ff62b8'][j%5],[p.x,p.y-.09,p.z],[0,0,0],[.075,.11,.075])})),bulbsM));sc.add(g);strings.push(g)}

/* ---------- everyone and everything else, filled in as the art arrives ---------- */
const put=(a,d,face=0,r=0)=>{const o=later(),[x,z]=polar(a,d);o.position.set(x,gy(x,z),z);o.rotation.y=a+face;if(r)solid.push([x,z,r]);return o};
const man=later();man.position.set(6.3,0,.9);man.rotation.y=.9;solid.push([6.3,.9,1.05]);
const church=put(Math.PI+.52,32,Math.PI);church.position.y=-.2;church.scale.setScalar(1.25);
const nuts=[.86,-.86,2.5,-2.5].map(a=>{const o=put(a,6.2,0,.6);o.position.y=0;return o});
const stalls=[-2.05,-2.6,1.55].map(a=>{const o=put(a,10.2,Math.PI,1.75),e=glow('#ff9a3a',3.4,.4);e.position.set(0,1.7,.3);o.add(e);glows.push([e,.4,10.2]);return o});
const choir=new T.Group(),sing=[1.2,1,1.08,1.24].map((s,i)=>{const o=later();o.position.set((i-1.5)*.82,0,-Math.abs(i-1.5)*.18);o.rotation.y=(1.5-i)*.16;o.scale.setScalar(s);choir.add(o);return o});choir.position.set(-6.2,0,1);choir.rotation.y=-.6;sc.add(choir);solid.push([-6.2,1,1.5]);
const pond=new T.Group();pond.position.set(POND[0],0,POND[1]);sc.add(pond);
{const ice=new T.Mesh(new T.CircleGeometry(3,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#6fb4e8',roughness:.06,metalness:.55,envMapIntensity:1.6}));ice.position.y=.62;ice.receiveShadow=true;pond.add(ice);pond.add(mesh(merge([...Array(26)].map((_,i)=>{const a=i/26*TAU;return P(lo,'#dfe7fb',[Math.sin(a)*3.1,.5,Math.cos(a)*3.1],[0,a,0],[.5,.3+(i*7%4)*.05,.4],SNOW)}))))}
const skaters=[0,1,2,3].map(()=>{const o=later();o.scale.setScalar(.82);pond.add(o);return o});
const cars=[0,1,2,3].map(later),gifts=[0,1,2,3,4,5].map(i=>{const g=new T.Group(),a=(i-1)*TAU/6+.52,box=later(),lid=later();lid.position.y=[1,1.2,.75,1.05,.9,1][i];g.add(box,lid);g.position.set(Math.sin(a)*2.75,0,Math.cos(a)*2.75);g.rotation.y=a+(i%2?.35:-.3);sc.add(g);return[box,lid]});
const track=merge([P(tor(4.25,.03),'#9a8f9c',[0,.1,0],[Math.PI/2,0,0]),P(tor(4.65,.03),'#9a8f9c',[0,.1,0],[Math.PI/2,0,0]),...[...Array(56)].map((_,i)=>{const a=i/56*TAU;return P(box3,'#7a4628',[Math.sin(a)*4.45,.04,Math.cos(a)*4.45],[0,a,0],[.13,.07,.72],WOOD)})]);sc.add(mesh(track));
const puffs=[...Array(7)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,color:'#fff'}));s.t=i/7;sc.add(s);return s});
const glit=[0,1,2].map(()=>{const o=points(260,.13,()=>{const a=R(0,TAU),d=R(4.9,15),x=Math.sin(a)*d,z=Math.cos(a)*d;return[x,gy(x,z)+.13,z,'#cfe4ff']});sc.add(o);return o});

/* ---------- the tree ---------- */
const Y0=.95,TH=6.5,rad=y=>{const t=Math.min(1,Math.max(0,(y-Y0)/TH)),f=(t*7)%1;return 2.95*Math.pow(1-t,.92)*(1.05-.24*f)+.06};
const tree3=new T.Group();sc.add(tree3);
tree3.add(mesh(merge([P(cyl,'#5a2f18',[0,.8,0],[0,0,0],[.34,1.6,.34]),P(new T.CylinderGeometry(1,.78,1,20),'#d3182f',[0,.35,0],[0,0,0],[.95,.8,.95]),P(tor(.95,.08),'#ffc94d',[0,.75,0],[Math.PI/2,0,0])])));
tree3.add(mesh(new T.ConeGeometry(2.2,TH-1,24).translate(0,Y0+(TH-1)/2,0),soft({color:'#06291d'})));
const firT=new T.TextureLoader().load('../art/fir.webp');firT.colorSpace=T.SRGBColorSpace;firT.anisotropy=4;
{const N=small?760:950,P0=[],U0=[],C0=[],N0=[],I0=[],o=V(),d=V(),x=V(),z=V(),p=V(),q=V();let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<N;i++){const top=i<46,t=top?i/46:1-Math.sqrt(1-(i+.5)/N*.995),a=i*2.39996+(rnd()-.5)*.25,y=top?Y0+TH*(1-.17*t):Y0+TH*t,rr=rad(y),el=top?1.45-.95*t:-.24+.8*t**1.5+(rnd()-.5)*.22,L=top?.26+.44*t:Math.min(rr*1.04,1.5+.35*rnd()),b=top?0:Math.max(0,rr-L*Math.cos(el)*.98),cell=!top&&rnd()<.27?3+(rnd()*3|0):rnd()*3|0;
  d.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el));o.set(Math.sin(a)*b,y-Math.sin(el)*.2,Math.cos(a)*b);
  for(const roll of[.55,-.55]){x.set(Math.cos(a),0,-Math.sin(a)).applyAxisAngle(d,roll+(rnd()-.5)*.35);z.crossVectors(d,x).normalize();if(z.y<0)z.negate();const k0=P0.length/3;
   for(let v=0;v<=4;v++)for(let h=0;h<=2;h++){const f=-.08+v/4*1.2,w=(h-1)*.48;p.copy(o).addScaledVector(d,f*L).addScaledVector(x,w*L).addScaledVector(z,(-.17*f*f-.22*Math.abs(w))*L);P0.push(p.x,p.y,p.z);U0.push((cell%3+h/2)/3,1-((cell/3|0)+1-v/4)/2);
     q.set(p.x,0,p.z).normalize().multiplyScalar(.8).addScaledVector(UP,.55).addScaledVector(z,.45).normalize();N0.push(q.x,q.y,q.z);
     const out=Math.min(1,Math.hypot(p.x,p.z)/(rad(Math.min(Y0+TH,Math.max(Y0,p.y)))+.02)),s1=.16+.94*Math.max(0,out)**2.1+(top?.45:0);const G=cell<3?[.26,.40,.25]:[.50,.52,.58];C0.push(s1*G[0],s1*G[1],s1*G[2])}
   for(let v=0;v<4;v++)for(let h=0;h<2;h++){const n=k0+v*3+h;I0.push(n,n+1,n+3,n+1,n+4,n+3)}}}
 const g=new T.BufferGeometry();for(const[n,a,k]of[['position',P0,3],['uv',U0,2],['normal',N0,3],['color',C0,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(I0);
 const m=new T.MeshLambertMaterial({map:firT,vertexColors:true,side:T.DoubleSide,alphaTest:.36,alphaToCoverage:true});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};const im=new T.Mesh(g,m);im.castShadow=im.receiveShadow=true;im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:firT,alphaTest:.36,side:T.DoubleSide});tree3.add(im)}
const NB=250,bc=['#ff3d4f','#ffc23d','#4fc3ff','#ff7ac8','#5fffa0'].map(C),bp=[...Array(NB)].map((_,i)=>{const t=1-Math.sqrt(1-i/NB*.97),y=Y0+.1+TH*t,a=i*.235+t*6;return[Math.sin(a)*(rad(y)+.04),y,Math.cos(a)*(rad(y)+.04)]});
const bulbM=new T.InstancedMesh(new T.SphereGeometry(.072,8,6),new T.MeshBasicMaterial({toneMapped:false}),NB);bp.forEach((p,i)=>{bulbM.setMatrixAt(i,new T.Matrix4().makeTranslation(...p));bulbM.setColorAt(i,bc[i%5])});tree3.add(bulbM);{const pts=[...Array(150)].map((_,i)=>{const u=i/149,y=Y0+.2+TH*.9*u,a=u*TAU*5.5+1,d=rad(y)+.03;return V(Math.sin(a)*d,y-.12*Math.sin(u*60),Math.cos(a)*d)}),g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),420,.05,5);tree3.add(mesh(g,new T.MeshStandardMaterial({color:'#ffc23d',metalness:.9,roughness:.22,emissive:'#7a4300',emissiveIntensity:.5})))}const halo=points(NB,.62,i=>[...bp[i],'#fff']);tree3.add(halo);
const ss=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,k=i%2?.27:.66;ss[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}ss.closePath();
const star3=new T.Mesh(new T.ExtrudeGeometry(ss,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.12,bevelSegments:1}).translate(0,0,-.05),new T.MeshStandardMaterial({color:'#ffd257',emissive:'#ff9d00',emissiveIntensity:.75,metalness:.7,roughness:.22}));star3.position.y=7.95;tree3.add(star3);const sg=glow('#ff9a2e',4.4,.75);sg.position.y=8;tree3.add(sg);
const cap=P(cyl,'#ffc94d',[0,.27,0],[0,0,0],[.07,.1,.07]),bau=c=>[merge([P(ball3,c,[0,0,0],[0,0,0],[.26,.26,.26]),cap]),shiny];
const caneC=new T.CatmullRomCurve3([[-.1,-.34],[-.1,0],[-.1,.16],[-.04,.3],[.08,.34],[.19,.27],[.21,.14]].map(p=>V(p[0],p[1],0))),caneT=paint2(256,8,x=>{x.fillStyle='#fff';x.fillRect(0,0,256,8);x.fillStyle='#e01e38';for(let i=0;i<8;i++)x.fillRect(i*32,0,16,8)});
const bellL=new T.LatheGeometry([[0,.27],[.09,.25],[.15,.1],[.18,-.08],[.28,-.22],[.25,-.23],[0,-.12]].map(p=>new T.Vector2(...p)),20);
const O3=[bau('#e8112d'),bau('#ffb52b'),bau('#1f8fe0'),[new T.TubeGeometry(caneC,26,.062,8),new T.MeshStandardMaterial({map:caneT,roughness:.25})],
 [merge([P(ball3,'#b5652a',[0,.2,0],[0,0,0],[.17,.17,.08]),P(ball3,'#b5652a',[0,-.04,0],[0,0,0],[.15,.2,.08]),P(ball3,'#b5652a',[-.16,.02,0],[0,0,.5],[.13,.07,.07]),P(ball3,'#b5652a',[.16,.02,0],[0,0,-.5],[.13,.07,.07]),P(ball3,'#b5652a',[-.09,-.25,0],[0,0,-.3],[.075,.15,.07]),P(ball3,'#b5652a',[.09,-.25,0],[0,0,.3],[.075,.15,.07]),...[[-.06,.24],[.06,.24]].map(p=>P(lo,'#fff',[...p,.08],[0,0,0],[.024,.024,.02])),P(lo,'#e01e38',[0,.03,.085],[0,0,0],[.028,.028,.02]),P(lo,'#e01e38',[0,-.08,.085],[0,0,0],[.028,.028,.02]),P(tor(.06,.012,Math.PI),'#fff',[0,.17,.08],[0,0,Math.PI])]),matte],
 [merge([P(bellL,'#ffb52b'),P(lo,'#a9680f',[0,-.22,0],[0,0,0],[.07,.07,.07]),P(lo,'#e01e38',[-.1,.28,.06],[0,0,.4],[.12,.07,.06]),P(lo,'#e01e38',[.1,.28,.06],[0,0,-.4],[.12,.07,.06])]),shiny],
 [merge([0,1,2].flatMap(i=>[P(box3,'#eaf6ff',[0,0,0],[0,0,i*Math.PI/3],[.045,.62,.045]),...[-1,1].flatMap(s=>[-1,1].map(k=>{const a=i*Math.PI/3,x=k*.055,y=s*.21;return P(box3,'#eaf6ff',[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),0],[0,0,a-s*k*.8],[.035,.16,.035])}))])),new T.MeshStandardMaterial({vertexColors:true,emissive:'#9fd4ff',emissiveIntensity:.5,roughness:.2})]];
for(let i=0;i<64;i++){const t=1-Math.sqrt(1-(i+.6)/67),y=Y0+.25+t*TH*.93,a=i*2.4,[g,m]=O3[[0,1,0,3,5,1,4,0,6,2][i%10]],o=mesh(g,m),d=rad(y)+.13;o.position.set(Math.sin(a)*d,y,Math.cos(a)*d);o.rotation.y=a;tree3.add(o)}
const warm=new T.PointLight('#ffb060',34,16,1.7);warm.position.set(0,3.4,4.4);sc.add(warm);
const sp=sparks(sc,1400),glints=sparks(sc,700,.17),snowStep=snow3(sc,small?700:1200,17,17);

/* ---------- baked characters: smooth shells with their light and fur already painted in ---------- */
const baked=[[houseM,houseM.color.clone()],[pineM,pineM.color.clone()]],CK=.30/1.15,TINT=[1.25,1.28,1.42],castAll=[],bring=(name,tint,use,dir='../art/')=>Promise.all([fetch(dir+name+'.bin').then(r=>r.ok?r.arrayBuffer():Promise.reject()),new T.TextureLoader().loadAsync(dir+name+'.webp')]).then(([b,t])=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const n=new Uint32Array(b,0,1)[0],o=4+n,m=new T.MeshBasicMaterial({map:t,toneMapped:false,color:C().setRGB(...tint)}),G={};baked.push([m,m.color.clone()]);
 for(const j of JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))){const s=o+j.o,p=new Uint16Array(b,s,j.v*3),P=new Float32Array(j.v*3),g=new T.BufferGeometry();for(let i=0;i<P.length;i++)P[i]=j.lo[i%3]+p[i]/65535*j.sz[i%3];g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,s+j.v*6,j.v*2),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,s+j.v*10,j.i),1));G[j.n]=g}return use(G,m)}),cast=(...a)=>castAll.push(bring(...a));
const as=(o,g,m)=>{o.geometry=g;o.material=m;o.visible=true};
const elfArt=[];
const singers=(n,G,m)=>{const dress=(o,arms,mouth)=>{as(o,G.body,m);const c=(g,x,y)=>{const q=mesh(g,m);q.position.set(x*CK,y*CK,0);o.add(q);return q};[-1,1].forEach((s,k)=>{c(G['arm'+k],s*.42,2.9).rotation.set(arms[0],0,s*arms[1]);c(G['leg'+k],s*.33,1.55).rotation.x=arms[2]*s});o.heads=(mouth?[G.head,G.head1]:[G.head]).map(g=>c(g,0,3.23));o.heads.forEach((h,i)=>h.visible=!i)};
 const book=()=>mesh(merge([-1,1].flatMap(q=>[P(box3,'#fffaf0',[q*.105,.60,.44],[-.75,q*-.22,0],[.21,.27,.02]),P(box3,'#8c1f2b',[q*.108,.587,.452],[-.75,q*-.22,0],[.23,.29,.012])])));
 sing.forEach((o,i)=>{if([2,0,3,1][i]==n){dress(o,[-1.12,-.2,0],1);o.add(book())}});skaters.forEach((o,i)=>{if([1,2,3,0][i]==n)dress(o,[0,1.25,.45])})};
[0,1,2,3].forEach(n=>cast('elf'+n,TINT,(G,m)=>{elfArt[n]={G,m};singers(n,G,m)},'art/'));
cast('train',TINT,(G,m)=>cars.forEach((o,i)=>as(o,G['car'+i],m)));
cast('stall',TINT,(G,m)=>stalls.forEach((o,i)=>as(o,G['stall'+i],m)));
cast('church',TINT,(G,m)=>as(church,G.church,m));
cast('nut',TINT,(G,m)=>nuts.forEach((o,i)=>as(o,G[['nut','nut1','nut2','nut'][i]],m)));
cast('misc',TINT,(G,m)=>{as(man,G.man,m);lamps.forEach(o=>as(o,G.lamp,m))});
cast('gift',TINT,(G,m)=>gifts.forEach(([b,l],i)=>{as(b,G['box'+i],m);as(l,G['lid'+i],m)}));

/* ---------- an elf that someone plays ---------- */
function makeElf(look){const{G,m}=elfArt[look],o=new T.Group(),part=(g,x,y)=>{const q=mesh(g,m);q.position.set(x*CK,y*CK,0);o.add(q);return q};
 part(G.body,0,0);const arms=[-1,1].map((s,k)=>part(G['arm'+k],s*.42,2.9)),legs=[-1,1].map((s,k)=>part(G['leg'+k],s*.33,1.55)),head=new T.Group();head.position.y=3.23*CK;const faces=[G.head,G.head1,G.head2].map(g=>{const q=mesh(g,m);head.add(q);return q});o.add(head);o.parts={head,faces,arms};
 o.scale.setScalar(1.15);o.rotation.order='YXZ';sc.add(o);let step=0,go=0;const seed=R(0,9);
 // s: speed in units a second, ice: skating, act: [name, seconds since it began]
 o.pose=(t,dt,s,ice,act)=>{go+=(Math.min(1,s/3.2)-go)*Math.min(1,dt*10);step+=dt*(ice?4.2:3+s*2.6);const w=Math.sin(step),[a,u]=act||['',0];let arm=.42+Math.sin(t*1.8+seed)*.06,sw=w*.75*go,hop=ice?0:Math.abs(w)*.09*go,lean=ice?.2*go:.1*go,turn=0,roll=(ice?w*.12:w*.04)*go,hx=Math.sin(t*.9+seed)*.05,hy=Math.sin(t*.6+seed)*.3*(1-go),mouth=0,L=[sw,-sw],Z=[-arm,arm];
  if(ice&&go>.1)Z=[-1-w*.2,1-w*.2];
  if(a=='wave'){const k=Math.min(1,u*5,(2.4-u)*5);Z[1]=arm+k*(2.15-arm+Math.sin(u*13)*.38);L[1]*=1-k;hy=0;hx=-.08*k;roll-=.05*k;mouth=1}
  if(a=='dance'){const k=Math.min(1,u*4,(4-u)*4),b=u*Math.PI*2*1.05;hop=Math.max(hop,k*Math.abs(Math.sin(b))*.3);turn=u>1.9&&u<2.9?(u-1.9)*TAU:0;Z=[-(arm+k*(1.7+Math.sin(b)*.55)),arm+k*(1.7-Math.sin(b)*.55)];roll+=Math.sin(b)*.16*k;mouth=1}
  if(a=='heart'){const k=Math.min(1,u*5,(2-u)*5);L=[-1.35*k,-1.35*k];Z=[-arm*(1-k)+.12*k,arm*(1-k)-.12*k];hx=-.12*k;mouth=1}
  if(o.holding&&a!='dance'&&a!='heart'){L[1]=-1.05+sw*.12;Z[1]=.2}
  if(a=='throw'){const k=u<.16?u/.16:Math.max(0,1-(u-.16)/.34),q=u<.16;L[0]=q?-2.9*k:-2.9+2.3*(1-k);Z[0]=-.25;roll+=q?.14*k:-.12*k;turn=q?-.35*k:-.35*k;mouth=1}
  if(a=='oof'){const k=Math.min(1,u*8,(.9-u)*3);Z=[-(arm+k*1.3),arm+k*1.3];lean-=.32*k;hx=-.3*k;mouth=1}
  if(a=='pick'){const k=Math.sin(Math.min(1,u/.45)*Math.PI);lean+=.5*k;L=[-1.1*k,-1.1*k]}
  if(a=='cheer'){const k=Math.min(1,u*5,(1.8-u)*4);Z=[-(arm+k*2.1+Math.sin(u*14)*.2*k),arm+k*2.1+Math.sin(u*14)*.2*k];L=[0,0];hop=Math.max(hop,k*Math.abs(Math.sin(u*8))*.24);mouth=1}
  if(a=='firework'){const k=Math.min(1,u*5,(1.6-u)*4);Z[1]=arm+k*(2.75-arm);L[1]*=1-k;hx=-.3*k;mouth=1}
  o.hop=hop;o.turn=turn;o.rotation.x=lean;o.rotation.z=roll;head.rotation.set(hx-lean*.6,hy,-roll*.8);arms.forEach((q,k)=>q.rotation.set(L[k],0,Z[k]));legs.forEach((q,k)=>q.rotation.x=(k?1:-1)*(ice?w*.35*go:sw)+(hop>.12?(k?.35:-.35)*hop*2:0));const b=((t*.9+seed)%3.4)<.13?2:mouth?1:0;faces.forEach((f,i)=>f.visible=i==b)};
 return o}

/* ---------- the people on the stage at midnight. act() moves them, tint() sets how bright they are in the dark ---------- */
const calmTurn=(o,v,dt)=>{for(const k in v)o[k]=(o[k]??0)+(v[k]-(o[k]??0))*Math.min(1,dt*7);return o};
function acting(o,move,m){const c0=m.color.clone(),at={},seed=R(0,9);baked.splice(baked.findIndex(b=>b[0]===m),1);o.act=(t,dt,a)=>{const y=Math.max(0,Math.sin(t*9.5))*.5+Math.max(0,Math.sin(t*14.3+1))*.5,k=calmTurn(at,{talk:a.talk?1:0,look:a.look||0,up:a.up?1:0,cheer:a.cheer?1:0,clap:a.clap?1:0,toast:a.toast?1:0,point:a.point?1:0,bow:a.bow||0},dt);move(t+seed,k,(a.open??(a.talk&&y>.32))||a.cheer&&Math.sin(t*2.3+seed)>.1,(t+seed)%3.6<.13,a)};o.tint=k=>m.color.copy(c0).multiplyScalar(k);return o}
// the host and Mrs. Claus share the elves' build
const figure=(name,dir)=>bring(name,TINT,(G,m)=>{const o=new T.Group(),part=(g,x,y)=>{const q=mesh(g,m);q.position.set(x*CK,y*CK,0);o.add(q);return q};part(G.body,0,0);const arms=[-1,1].map((s,k)=>part(G['arm'+k],s*.42,2.9)),head=new T.Group(),faces=[G.head,G.head1,G.head2].map(g=>{const q=mesh(g,m);head.add(q);return q});o.legs=[-1,1].map((s,k)=>part(G['leg'+k],s*.33,1.55));head.position.y=3.23*CK;o.add(head);o.rotation.order='YXZ';const y0={};
 return acting(o,(t,k,open,blink,a)=>{const g=Math.sin(t*2.6)*k.talk,b=Math.sin(t*6)*k.cheer;y0.v??=o.rotation.y;o.rotation.y=y0.v+(a.spin||0)+Math.sin(t*.8)*.05;o.rotation.x=k.bow*.42;o.rotation.z=Math.sin(t*1.3)*.02+b*.03;
  head.rotation.set(-.42*k.up*(1-k.toast*.3)+Math.sin(t*2.1)*.05*k.talk,k.look+Math.sin(t*.9)*.12,Math.sin(t*1.7)*.05);
  const wide=.38+k.talk*.35+k.clap*-.1;arms[0].rotation.set(-k.talk*(.5+g*.35)-k.clap*1.2-k.cheer*2.4,0,-(wide+k.cheer*(.3+b*.2))+k.clap*(.45+Math.sin(t*22)*.18));arms[1].rotation.set(-k.talk*(.4-g*.3)*(1-k.toast)-k.clap*1.2-k.cheer*(1-k.toast)*2.4-k.toast*2.35,0,(wide*(1-k.toast*.4)+k.cheer*(.3-b*.2)*(1-k.toast))-k.clap*(.45+Math.sin(t*22)*.18));
  faces.forEach((f,i)=>f.visible=i==(blink?2:open?1:0))},m)},dir);
// Santa is the film's Santa, standing up. His mouth is behind his beard, so talking shows in his face, his hand and his shoulders.
const santa=dir=>bring('santa',TINT,(G,m)=>{const o=new T.Group(),head=new T.Group(),fore=mesh(G.fore,m),faces=[G.head,G.head1,G.head2].map(g=>{const q=mesh(g,m);head.add(q);return q});head.position.set(0,5.45*CK,0);fore.position.set(-1.72*CK,3.45*CK,.62*CK);o.add(mesh(G.body,m),head,fore);const y0={};
 return acting(o,(t,k,open,blink)=>{y0.v??=o.position.y;o.position.y=y0.v+Math.abs(Math.sin(t*7))*k.talk*.018+Math.abs(Math.sin(t*5))*k.cheer*.05;o.rotation.z=Math.sin(t*1.2)*.018+k.cheer*Math.sin(t*5)*.035;head.rotation.set(-.4*k.up+Math.sin(t*2.2)*.05*k.talk+(open?-.035:0),k.look+Math.sin(t*.8)*.12,Math.sin(t*1.5)*.04);
  faces.forEach((f,i)=>f.visible=i==(blink?2:open?1:0));fore.rotation.set(-k.talk*(.2+Math.sin(t*2.4)*.22)-k.cheer*(.7+Math.sin(t*6)*.25)-k.point*.3,k.point*.7,Math.sin(t*2.9)*.16*(k.talk+k.cheer)-k.point*.4)},m)},dir);

/* ---------- mood: how the whole village is lit. midnight.js turns these ---------- */
// dim: everything but the ball and fireworks, 1 is normal. tree: how far up the tree's lights are on, 0 to 1.
// power(d): whether the lights that far from the tree are on. flash: a burst lighting up the scene, in colour.
const mood={dim:1,tree:1,power:()=>1,flash:0,colour:C('#fff'),ball:C('#fff'),ballOn:0,ballY:21};
const ballL=new T.PointLight('#cfe4ff',0,46,1.4);sc.add(ballL);

/* ---------- drones that write in the sky: words are painted on a small canvas and every lit pixel becomes a place for one drone ---------- */
const ND=small?1000:1300,dg=new T.Group();sc.add(dg);const drones=points(ND,.5,()=>[0,-99,0,'#000'],false);drones.material.fog=false;dg.add(drones);dg.visible=false;const dT=new Float32Array(ND*3),dC=new Float32Array(ND*3);let flying=false;
for(let i=0;i<ND;i++){const a=i*2.4,q=R(3,9);drones.geometry.attributes.position.setXYZ(i,Math.cos(a)*q,-14,Math.sin(a)*q)}
const word=(...l)=>x=>{const big=Math.max(...l.map(t=>t.length));let f=Math.min(120,480/big*1.7);x.textAlign='center';x.textBaseline='middle';x.font=`${f}px "Berkshire Swash",Georgia,serif`;const w=Math.max(...l.map(t=>x.measureText(t).width));if(w>310){f*=310/w;x.font=`${f}px "Berkshire Swash",Georgia,serif`}l.forEach((t,i)=>{x.fillStyle=['#ffd58a','#fff6e4','#ffb347'][i%3];x.fillText(t,160,80+(i-(l.length-1)/2)*f*1.02)})};
// skyWrite('Happy','New Year') sends them up, skyWrite() brings them home. Sized to fit the screen from where the viewer stands.
function skyWrite(...lines){flying=lines.length>0;if(!flying){for(let i=0;i<ND;i++){const a=i*2.4,q=R(3,9);dT.set([Math.cos(a)*q,-14,Math.sin(a)*q],i*3);dC.fill(0,i*3,i*3+3)}return}
 const e=document.createElement('canvas');e.width=320;e.height=160;const x=e.getContext('2d',{willReadFrequently:true});word(...lines)(x);const d=x.getImageData(0,0,320,160).data,px=[];for(let i=0;i<51200;i++)if(d[i*4+3]>130)px.push(i);if(!px.length)return;
 dg.visible=true;const far=Math.hypot(cam.position.x,cam.position.z,10),w=Math.min(17,Math.max(far,17)*Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.6),k=w/320,o=[...Array(ND).keys()].sort(()=>Math.random()-.5);
 o.forEach((n,j)=>{const i=px[(j+Math.random())*px.length/ND|0]??px[0],c=C().setRGB(d[i*4]/255,d[i*4+1]/255,d[i*4+2]/255,T.SRGBColorSpace);dT.set([(i%320-160)*k,(80-(i/320|0))*k,R(-.15,.15)],n*3);dC.set([c.r**1.8*2.4,c.g**1.8*2.4,c.b**1.8*2.4],n*3)})}
function droneStep(t,dt){if(!dg.visible)return;dg.rotation.y=Math.atan2(cam.position.x,cam.position.z);dg.position.set(Math.sin(dg.rotation.y)*3.2,16.6,Math.cos(dg.rotation.y)*3.2);const p=drones.geometry.attributes.position,c=drones.geometry.attributes.color,pa=p.array,ca=c.array;let lit=0;for(let i=0;i<ND;i++){const k=Math.min(1,dt*(1.5+i%7*.3)),j=i*3;for(let q=0;q<3;q++){pa[j+q]+=(dT[j+q]-pa[j+q])*k;ca[j+q]+=(dC[j+q]*(.85+.3*Math.sin(t*5+i))-ca[j+q])*Math.min(1,dt*2.2)}lit=Math.max(lit,ca[j])}p.needsUpdate=c.needsUpdate=true;if(!flying&&lit<.01)dg.visible=false}

/* ---------- each frame ---------- */
let slow;const fm=film(r),qa=C(),hemi=moonL.hemi,hemi0=hemi.color.clone();sc.add(moonL.target);let n=0,ta=0;
const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?56:46;cam.updateProjectionMatrix();fm.size()};size();new ResizeObserver(size).observe(el);
slow=pace(r,fm);const tidy=v=>Math.round(v*2)/2;
function draw(t,dt,raw,at){slow(raw);
 aur.material.uniforms.t.value=t;star3.rotation.y=t*.5;sg.scale.setScalar(4.6+Math.sin(t*2.4)*.4);warm.intensity=(36+Math.sin(t*3)*3)*Math.min(1,mood.tree*1.4);{const a=Math.atan2(at.x,at.z);warm.position.set(Math.sin(a)*4.4,3.4,Math.cos(a)*4.4)}bulbsM.color.setScalar(1.9);strings.forEach(g=>g.children[1].visible=mood.power(7.8)>.5);for(const[e,o,d]of glows)e.material.opacity=o*mood.power(d);
 const hc=halo.geometry.attributes.color;for(let i=0;i<NB;i++){const k=bp[i][1]>.9+mood.tree*7?0:calm?.8:.35+.65*(.5+.5*Math.sin(t*2.6+i*2.1));qa.copy(bc[i%5]).multiplyScalar(k*3.2);bulbM.setColorAt(i,qa);hc.setXYZ(i,qa.r*.24,qa.g*.24,qa.b*.24)}bulbM.instanceColor.needsUpdate=hc.needsUpdate=true;
 ta+=calm?0:dt*.22;cars.forEach((c,i)=>{const b=ta-i*.262;c.position.set(Math.sin(b)*4.45,.08,Math.cos(b)*4.45);c.rotation.y=b});for(const p of puffs){p.t+=dt*.55;if(p.t>1){p.t-=1;p.a=ta+.07}const b=p.a??ta;p.position.set(Math.sin(b)*4.45,1.35+p.t*1.3,Math.cos(b)*4.45);p.scale.setScalar(.25+p.t*.8);p.material.opacity=(1-p.t)*.6}
 skaters.forEach((o,i)=>{const s=i==3?-1:1,a=t*(.75+i*.06)*s+i*1.6,d=[2.2,1.5,2.4,.7][i];o.position.set(Math.sin(a)*d,.63,Math.cos(a)*d);o.rotation.y=a+s*Math.PI/2+(i==1?t*3:0);o.rotation.z=i==3?.12:-.14});
 sing.forEach((o,i)=>{o.position.y=Math.abs(Math.sin(t*2.2+i*.8))*.05;if(o.heads)o.heads[0].visible=!(o.heads[1].visible=Math.sin(t*4.4+i*.7)>.1);o.rotation.z=Math.sin(t*2.2+i)*.05});
 for(const e of smoke){e.t+=dt*.16;if(e.t>1)e.t-=1;e.position.copy(e.o);e.position.y+=e.t*3.2;e.position.x+=e.t*e.t*1.6;e.scale.setScalar(.5+e.t*2);e.material.opacity=.34*(1-e.t)*Math.min(1,e.t*6)}
 glit.forEach((o,i)=>o.material.opacity=Math.max(0,Math.sin(t*1.7+i*2.1)));
 droneStep(t,dt);const fl=mood.flash;hemi.color.copy(hemi0).lerp(mood.colour,Math.min(1,fl)*.6);hemi.intensity=.46+fl*1.5;for(const[m,c]of baked){m.color.copy(c);if(fl>.01){m.color.r*=1+fl*mood.colour.r*.9;m.color.g*=1+fl*mood.colour.g*.9;m.color.b*=1+fl*mood.colour.b*.9}}ballL.position.set(0,mood.ballY,0);ballL.color.copy(mood.ball);ballL.intensity=mood.ballOn/Math.max(.12,mood.dim);star3.material.emissiveIntensity=.75*mood.tree;sg.material.opacity=.75*mood.tree;sp.step(dt),glints.step(dt);if(!calm)snowStep(dt,t);
 // the moonlight's shadows follow whoever is watching
 const X=tidy(at.x),Z=tidy(at.z);moonL.target.position.set(X,0,Z);moonL.position.set(X+9,15,Z+11);
 r.toneMappingExposure=1.15*mood.dim;r.shadowMap.autoUpdate=false;if(n++%2==0)r.shadowMap.needsUpdate=true;fm.draw(sc,cam)}

// the ground under a point: snow, or the pond's ice
const ground=(x,z)=>{const d=Math.hypot(x-POND[0],z-POND[1]),k=Math.min(1,Math.max(0,(3.5-d)/.5)),y=gy(x,z)+.08;return y+(.63-y)*k};
const onIce=(x,z)=>Math.hypot(x-POND[0],z-POND[1])<POND[2];
const ready=Promise.all(castAll.slice(0,4));Promise.allSettled(castAll);
const fresh=()=>{slow=pace(r,fm)};
// a small picture of one thing on its own, for the shops
function snap(o,n=168){const halo=[];o.traverse(q=>{if(q.isSprite)halo.push([q,q.parent])});halo.forEach(([q])=>q.removeFromParent());const s=new T.Scene(),c=new T.PerspectiveCamera(28,1,.1,50),b=new T.Box3().setFromObject(o,true),m=b.getCenter(V()),k=b.getSize(V()),far=Math.max(k.x*.62,k.y*.56,k.z*.5,.1)/Math.tan(.244)+k.z*.4;halo.forEach(([q,p])=>p.add(q));s.environment=sc.environment;s.add(o,new T.HemisphereLight('#dfe8ff','#8a6a7a',1.6));const l=new T.DirectionalLight('#fff0d8',2.4);l.position.set(2,3,4);s.add(l);c.position.set(m.x+far*.38,m.y+far*.2,m.z+far*.92);c.lookAt(m);
 const q=r.getPixelRatio(),e=r.toneMappingExposure,sh=r.shadowMap.enabled,al=r.getClearAlpha(),cc=r.getClearColor(C()),w=Math.min(n,el.width,el.height);r.toneMappingExposure=1.1;r.setRenderTarget(null);r.setClearColor('#5472ba',1);r.setViewport(0,0,w/q,w/q);r.setScissor(0,0,w/q,w/q);r.setScissorTest(true);r.clear();r.render(s,c);
 const d=document.createElement('canvas');d.width=d.height=n;d.getContext('2d').drawImage(el,0,el.height-w,w,w,0,0,n,n);r.setScissorTest(false);r.setViewport(0,0,el.width/q,el.height/q);r.setClearColor(cc,al);r.toneMappingExposure=e;s.remove(o);return d.toDataURL('image/webp',.9)}
return{T,sc,cam,small,lo,strings,houses,inFilm,scale:()=>fm.lv>1&&fm.main?Math.min(fm.lv,r.getPixelRatio()):r.getPixelRatio(),figure,santa,sp,glow,merge,P,box3,cyl,mood,skyWrite,draw,makeElf,solid,ground,onIce,ready,elfArt,fresh,glints,snap,gifts,stalls,man,bellL,shiny,skin3:{matte,shiny,ball3,cone,tor,mesh,KNIT,CANDY,SNOW,polar}}}
