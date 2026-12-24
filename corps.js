/* Le personnage 3D de Fitness Green : corps, tenue de sport, carte des muscles, mouvements et scène.
   Le corps vient de human.js (HumanForge, MIT) et des données MakeHuman (CC0). */
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {loadHumanPackage,HumanAvatar,evaluateShape,DEFAULT_HUMAN,HUMAN_SKIN_TONES,skinFor} from './human.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const eul=(x=0,y=0,z=0)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ'));
export const MUSCLES=[['pec','Pectoraux'],['dos','Dos'],['epa','Épaules'],['bic','Biceps'],['tri','Triceps'],['abs','Abdominaux'],['fes','Fessiers'],['qua','Quadriceps'],['isc','Ischio-jambiers'],['mol','Mollets']];
export {HUMAN_SKIN_TONES as TONS};

/* ---------- découpe des vêtements, dans la pose de repos ---------- */
const GLSL_V='attribute vec3 aR;attribute vec2 aF;varying vec3 vR;varying vec2 vF;\n';
const GLSL_CUT=`uniform vec3 uN,uS;uniform vec2 uL;uniform float uW;
float elip(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
float haut(int t,vec3 r,vec2 f){if(t==0)return -1.;float d=(.055-f.y)*.85;d=min(d,uN.y+.045-r.y);vec3 n=r-uN;bool deb=t==2||t==3;
 d=min(d,elip(n-vec3(0.,deb?.0:.035,.035),deb?vec3(.09,.115,.13):vec3(.083,.075,.105)));
 if(deb){vec3 s=vec3(abs(r.x),r.y,r.z)-uS;d=min(d,elip(s-vec3(.055,-.02,0.),vec3(.085,.125,.3)));if(f.x>.03)d=min(d,(.03-f.x)*.5);if(t==3)d=min(d,r.y-(uS.y-.235));}
 else d=min(d,((t==4?.93:.36)-f.x)*.5);
 return d;}
float bas(int t,vec3 r,vec2 f){if(t==0)return -1.;float d=((t==1?.4:t==3?.92:.95)-f.y)*.85;d=min(d,uW-r.y);if(f.x>0.)d=-1.;return d;}\n`;
const inject=(m,key,vert,frag,un)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=GLSL_V+vert.head+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;vF=aF;\n'+vert.body);s.fragmentShader='varying vec3 vR;varying vec2 vF;\n'+GLSL_CUT+frag.head+'\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+frag.body).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(frag.em||''))};m.customProgramCacheKey=()=>key;return m};
const HAUT={tee:1,deb:2,bra:3,long:4},BAS={short:1,legging:2,jogging:3};

export class Corps extends HumanAvatar{
 constructor(pkg,ten){super(pkg);this.ten=ten;const P0=evaluateShape(pkg,{...DEFAULT_HUMAN}),B=pkg.manifest.bones,at=n=>{const b=B.find(b=>b.name.endsWith(':'+n)),o=V();for(const i of b.head)o.add(V(P0[i*3],P0[i*3+1],P0[i*3+2]));return o.divideScalar(b.head.length)};
  const S=at('LeftArm'),W=at('LeftHand'),HJ=at('LeftUpLeg'),A=at('LeftFoot'),N=at('Neck'),armB=new Set(),dir=W.clone().sub(S),al=dir.length();dir.divideScalar(al);B.forEach((b,i)=>{if(/Arm$|Hand/.test(b.name))armB.add(i)});
  this.ref={S,HJ,A,N};this.un={uN:{value:N},uS:{value:S},uL:{value:new T.Vector2(HJ.x,A.x)},uW:{value:HJ.y+.115},uT:{value:1},uB:{value:1}};
  const champs=(ids,si,sw,geo)=>{const n=ids.length,R=new Float32Array(n*3),F=new Float32Array(n*2);for(let i=0;i<n;i++){const v=ids[i]*3,x=P0[v],y=P0[v+1],z=P0[v+2];let w=0;for(let k=0;k<4;k++)if(armB.has(si[i*4+k]))w+=sw[i*4+k];const a=(Math.abs(x)-S.x)*dir.x+(y-S.y)*dir.y+(z-S.z)*dir.z;R[i*3]=x;R[i*3+1]=y;R[i*3+2]=z;F[i*2]=w>.5?a/al:Math.min(0,(Math.abs(x)-S.x)/al);F[i*2+1]=w>.5?-1:(HJ.y-y)/(HJ.y-A.y)}geo.setAttribute('aR',new T.BufferAttribute(R,3));geo.setAttribute('aF',new T.BufferAttribute(F,2))};
  const g=this.body.geometry;champs(this.mh,g.attributes.skinIndex.array,g.attributes.skinWeight.array,g);
  /* le tissu : un maillage lisse, distinct de la peau */
  const n=ten.ids.length,G=this.tg=new T.BufferGeometry(),sw=Float32Array.from(ten.sw,x=>x/1000);G.setIndex(ten.index);G.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));G.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(ten.si),4));G.setAttribute('skinWeight',new T.BufferAttribute(sw,4));champs(ten.ids,ten.si,sw,G);
  G.setAttribute('aH',new T.BufferAttribute(new Float32Array(n).fill(0),1));this.masques(P0);
  inject(this.skinMat,'fg-peau',{head:'',body:''},{head:'uniform int uT,uB;uniform float uSuit;',body:`if(haut(uT,vR,vF)>.014||bas(uB,vR,vF)>.014)discard;if(uSuit>.5&&min(min(.87-vF.y,.93-vF.x),min(uN.y+.03-vR.y,elip(vR-uN-vec3(0.,.05,.03),vec3(.085,.075,.1))*4.))>.02)discard;
#ifdef USE_MAP
vec3 doux=texture2D(map,vMapUv,3.5).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,doux*diffuse,.62);float gr=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(gr),diffuseColor.rgb,1.16)*1.04;
#endif
`},{...this.un,uSuit:this.un.uSuit={value:0}});this.skinMat.roughness=.5;this.skinMat.normalScale?.set(.35,.35);
  const tissu=(quoi,off,flare)=>{const u={...this.un,uO:{value:off},uFl:{value:flare},uC2:{value:new T.Color('#fff')},uA:{value:0}},m=new T.MeshStandardMaterial({roughness:.86,side:T.DoubleSide});m.userData.u=u;
   inject(m,'fg-'+quoi,{head:'uniform float uO,uFl;\n',body:quoi==='bas'?'transformed+=normal*(uO+uFl*smoothstep(.05,.42,aF.y)+.006*smoothstep(.72,.88,aF.y));':'transformed+=normal*(uO+uFl*(smoothstep(.02,.4,aF.x)+.7*smoothstep(-.42,.0,aF.y)*step(aF.x,.01)));'},{head:'uniform int uT,uB;uniform vec3 uC2;uniform float uA;',body:`float dd=${quoi}(${quoi==='bas'?'uB':'uT'},vR,vF);if(dd<0.)discard;float knit=.97+.03*sin(vR.y*1400.)*sin((vR.x+vR.z)*1400.);diffuseColor.rgb*=knit*(1.-.22*(smoothstep(.016,.0135,dd)-smoothstep(.0135,.011,dd))-.1*step(dd,.0135));${quoi==='bas'?'float sd=smoothstep(.0,.002,.011-abs(vR.z-uS.z-.012+vF.y*.02))*step(mix(uL.x,uL.y,clamp(vF.y,0.,1.)),abs(vR.x));diffuseColor.rgb=mix(diffuseColor.rgb,uC2,sd*uA);':''}`},u);const s=new T.SkinnedMesh(G,m);s.frustumCulled=false;s.castShadow=s.receiveShadow=true;this.group.add(s);return s};
  this.bas=tissu('bas',.002,0);this.haut=tissu('haut',.006,0);
  const hm=new T.MeshStandardMaterial({roughness:.6,color:'#39424a'});inject(hm,'fg-muscles',{head:'attribute float aH;varying float vH;uniform float uO;\n',body:'vH=aH;transformed+=normal*uO;'},{head:'varying float vH;',body:`if(min(min(.87-vF.y,.93-vF.x),elip(vR-uN-vec3(0.,.05,.03),vec3(.085,.075,.1))*4.)<0.)discard;vec3 c1=vec3(1.,.5,.08),c2=vec3(.95,.07,.05);float h=clamp(vH,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,h<.5?mix(diffuseColor.rgb,c1,h*2.):mix(c1,c2,h*2.-1.),smoothstep(.02,.35,h));`,em:`totalEmissiveRadiance+=diffuseColor.rgb*smoothstep(.1,.7,clamp(vH,0.,1.))*.28;`},{...this.un,uO:{value:.001}});
  this.suit=new T.SkinnedMesh(G,hm);this.suit.frustumCulled=false;this.suit.castShadow=true;this.suit.visible=false;this.group.add(this.suit)}
 /* zones musculaires, repérées sur la pose de repos */
 masques(P0){const {S,HJ}=this.ref,t=this.ten,n=t.ids.length,g=this.tg,R=g.attributes.aR.array,F=g.attributes.aF.array;g.attributes.position.array.set(R);g.computeVertexNormals();const N=g.attributes.normal.array,G=(d,r)=>Math.exp(-((d/r)**2)),st=(a,b,x)=>ease(clamp((x-a)/(b-a))),M=this.mq={};for(const [k] of MUSCLES)M[k]=new Float32Array(n);
  for(let i=0;i<n;i++){const x=Math.abs(R[i*3]),y=R[i*3+1],nz=N[i*3+2],a=F[i*2],l=F[i*2+1],av=st(-.1,.35,nz),ar=st(-.1,.35,-nz),tr=a<=.02&&l<.15?1:0;
   M.pec[i]=tr*av*G(x-.085,.075)*G(y-(S.y-.085),.07);M.abs[i]=tr*av*st(.105,.06,x)*st(HJ.y+.01,HJ.y+.07,y)*st(S.y-.14,S.y-.2,y);M.dos[i]=tr*ar*st(HJ.y+.12,HJ.y+.2,y)*st(.19,.13,x);
   M.epa[i]=a>-.12&&l<0?G(a-.06,.13)*st(-.12,-.02,a):0;M.bic[i]=a>.1?av*st(.14,.24,a)*st(.52,.42,a):0;M.tri[i]=a>.1?ar*st(.14,.24,a)*st(.52,.42,a):0;
   const leg=a<=0&&l>-.2;M.fes[i]=leg?ar*st(-.16,-.06,l)*st(.2,.1,l):0;M.qua[i]=leg?av*st(.06,.16,l)*st(.5,.4,l):0;M.isc[i]=leg?ar*st(.17,.24,l)*st(.5,.42,l):0;M.mol[i]=leg?ar*st(.53,.6,l)*st(.84,.72,l):0}
  for(const k in M){let x=0;for(const v of M[k])x=Math.max(x,v);for(let i=0;i<n;i++)M[k][i]=Math.pow(M[k][i]/x,.6)}}
 chaleur(o){const h=this.tg.attributes.aH.array.fill(0);for(const k in o)if(this.mq[k])for(let i=0;i<h.length;i++)h[i]=Math.max(h[i],this.mq[k][i]*clamp(o[k]));this.tg.attributes.aH.needsUpdate=true}
 mode(m){const s=m==='muscles';this.suit.visible=s;this.haut.visible=this.bas.visible=!s;this.un.uSuit.value=s?1:0;this.un.uT.value=s?0:this._t;this.un.uB.value=s?0:this._b}
 tenue({tp,tc,bt,bc,ac}){this._t=HAUT[tp]||1;this._b=BAS[bt]||1;const hu=this.haut.material.userData.u,bu=this.bas.material.userData.u;this.haut.material.color.set(tc);this.bas.material.color.set(bc);bu.uC2.value.set(ac);bu.uA.value=tc===bc?0:1;hu.uO.value=tp==='bra'?.003:tp==='deb'?.006:.008;hu.uFl.value=tp==='tee'?.009:tp==='long'?.008:tp==='deb'?.006:0;bu.uO.value=bt==='legging'?.0035:.005;bu.uFl.value=bt==='short'?.016:bt==='jogging'?.012:0;if(!this.suit.visible){this.un.uT.value=this._t;this.un.uB.value=this._b}}
 reshape(){super.reshape();const P=this.positions,G=this.tg,p=G.attributes.position.array,id=this.ten.ids;for(let i=0;i<id.length;i++)for(let k=0;k<3;k++)p[i*3+k]=P[id[i]*3+k];G.attributes.position.needsUpdate=true;G.computeVertexNormals();for(const m of [this.haut,this.bas,this.suit])m.bind(this.skeleton,this.body.bindMatrix);
  this.body.castShadow=true;for(const q of this.proxies.values())if(q.meta.kind==='hair'||q.meta.kind==='clothes')q.mesh.castShadow=true;
  /* repères du corps pour les mouvements */
  const b=this.bones,I=this.I={};this.R=b.map((x,i)=>{I[x.name.replace('mixamorig:','')]=i;const q=Q(),v=V(),s=V();x.matrixWorld.decompose(v,q,s);return {p:v,q}});this.par=this.pkg.manifest.bones.map(x=>x.parent);const at=n=>this.R[I[n]].p,D=(a,c)=>at(a).distanceTo(at(c));
  this.m={hy:at('Hips').y,ay:at('LeftFoot').y,leg:D('LeftUpLeg','LeftLeg')+D('LeftLeg','LeftFoot'),arm:D('LeftArm','LeftForeArm')+D('LeftForeArm','LeftHand'),fore:D('LeftForeArm','LeftHand'),up:D('LeftArm','LeftForeArm'),hx:at('LeftUpLeg').x,sx:at('LeftArm').x,sy:at('LeftArm').y,jy:at('LeftUpLeg').y,H:0,bas:Math.min(...[...this.proxies.values()].filter(q=>q.meta.id?.startsWith('shoes')).flatMap(q=>{q.mesh.geometry.computeBoundingBox();return q.mesh.geometry.boundingBox.min.y}),0)};this.m.H=at('Head').y+.2*(this.m.hy/1);let ep=0;for(let i=0;i<this.mh.length;i++)ep=Math.max(ep,P[this.mh[i]*3+1]);this.m.H=ep;
  /* épaisseurs : ce qui touche le sol quand on est allongé */
  let dz=0;for(let i=0;i<id.length;i++){const y=p[i*3+1],x=Math.abs(p[i*3]);if(x<.12&&y>this.m.hy&&y<this.m.sy)dz=Math.min(dz,p[i*3+2]-at('Spine1').z)}this.m.dos=-dz;this.last=null}
 /* ---------- pose : cinématique inverse pour bras et jambes ---------- */
 pose(o,poids=1){const {R,I,par,bones,m}=this,n=bones.length,W=new Array(n),X=new Array(n),ch=(i)=>{const p=par[i];W[i]??=W[p].clone();X[i]=X[p].clone().add(R[i].p.clone().sub(R[p].p).applyQuaternion(W[p]))};
  W[0]=eul(...(o.rot||[]));X[0]=V(...o.hip);const sp=o.sp||[0,0,0],nk=o.nk||[0,0,0];
  ['Spine','Spine1','Spine2'].forEach(k=>{const i=I[k];X[i]=X[par[i]].clone().add(R[i].p.clone().sub(R[par[i]].p).applyQuaternion(W[par[i]]));W[i]=W[par[i]].clone().multiply(eul(sp[0]/3,sp[1]/3,sp[2]/3))});
  ['Neck','Head'].forEach(k=>{const i=I[k];ch(i);W[i]=W[par[i]].clone().multiply(eul(nk[0]/2,nk[1]/2,nk[2]/2))});
  const fr=(d,p)=>{const x=V().crossVectors(d,p).normalize(),z=V().crossVectors(x,d).normalize();return new T.Matrix4().makeBasis(x,d,z)},rot=(d0,p0,d1,p1)=>Q().setFromRotationMatrix(fr(d1,p1).multiply(fr(d0,p0).transpose()));
  const membre=(a,b,c,T1,pole,p0)=>{const A=X[a],l1=R[a].p.distanceTo(R[b].p),l2=R[b].p.distanceTo(R[c].p),u=T1.clone().sub(A);let d=u.length();u.divideScalar(d||1);d=Math.min(d,(l1+l2)*.9985);d=Math.max(d,Math.abs(l1-l2)+.02);const pp=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),K=A.clone().addScaledVector(u,x).addScaledVector(pp,h),E=A.clone().addScaledVector(u,d),d1=K.clone().sub(A).normalize(),d2=E.clone().sub(K).normalize(),r1=R[b].p.clone().sub(R[a].p).normalize(),r2=R[c].p.clone().sub(R[b].p).normalize();
   W[a]=rot(r1,p0,d1,pp);W[b]=rot(r2,p0,d2,pp);X[b]=K;X[c]=E;return {d2,pp}};
  for(const [s,g] of [['Left',1],['Right',-1]]){const L=g>0,f=o[L?'ll':'rl'],h=o[L?'la':'ra'],a=I[s+'UpLeg'];ch(a);const yaw=f.f?.[1]||0;membre(a,I[s+'Leg'],I[s+'Foot'],V(...f.t),f.p?V(...f.p):V(Math.sin(yaw),0,Math.cos(yaw)),V(0,0,1));W[I[s+'Foot']]=eul(f.f?.[0]||0,yaw,f.f?.[2]||0);const to=I[s+'ToeBase'];ch(to);W[to]=eul(f.toe??(f.f?.[0]||0),yaw,0);
   const cl=I[s+'Shoulder'];ch(cl);if(h.cl)W[cl]=W[par[cl]].clone().multiply(eul(0,0,g*h.cl));const A=I[s+'Arm'];ch(A);let t;if(h.t)t=V(...h.t);else if(h.r)t=X[A].clone().add(V(...h.r));else if(h.c)t=X[A].clone().add(V(...h.c).applyQuaternion(W[I.Spine2]));else t=X[0].clone().add(V(...h.b).applyQuaternion(W[0]));let P=V(...(h.p||[0,0,-1]));if(h.pc)P=V(...h.pc).applyQuaternion(W[I.Spine2]);
   const {d2}=membre(A,I[s+'ForeArm'],I[s+'Hand'],t,P,V(0,0,-1)),H=I[s+'Hand'];W[H]=W[I[s+'ForeArm']].clone();
   const i1=R[I[s+'HandIndex1']].p,p1=R[I[s+'HandPinky1']].p,m1=R[I[s+'HandMiddle1']].p,h0=R[H].p,df=m1.clone().sub(h0).normalize(),ac=i1.clone().sub(p1).normalize();/* paume au repos */const pa=V().crossVectors(df,ac).multiplyScalar(g).normalize();
   if(h.w){const D=V(...h.w[0]).normalize(),N=V(...h.w[1]).normalize();W[H]=Q().setFromRotationMatrix(fr(D,N).multiply(fr(df,pa).transpose()))}else if(h.tw)W[H]=Q().setFromAxisAngle(d2,h.tw*g).multiply(W[H]);
   const cu=h.w?.05:h.f??.35,ax=V().crossVectors(df,pa).normalize();
   for(const F of ['Index','Middle','Ring','Pinky'])for(let k=1;k<4;k++){const i=I[s+'Hand'+F+k];ch(i);W[i]=W[par[i]].clone().multiply(Q().setFromAxisAngle(ax,cu*(k===1?.8:1.1)))}
   for(let k=1;k<4;k++){const i=I[s+'HandThumb'+k];ch(i);W[i]=W[par[i]].clone().multiply(Q().setFromAxisAngle(ax,cu*.35))}}
  const N=[];for(let i=0;i<n;i++){if(!W[i])ch(i);const w=W[i].clone().multiply(R[i].q);N[i]=w}
  for(let i=0;i<n;i++){const p=par[i],q=p<0?N[i]:N[p].clone().invert().multiply(N[i]);poids<1?bones[i].quaternion.slerp(q,poids):bones[i].quaternion.copy(q)}
  bones[I.Head].scale.setScalar(this.tete||1.2);
  poids<1?bones[0].position.lerp(X[0],poids):bones[0].position.copy(X[0])}
}

/* ---------- mouvements : chacun rend une pose pour un temps donné ---------- */
const debout=(m,x=.11)=>({hip:[0,m.hy-.006,0],ll:{t:[x,m.ay,-.01],f:[0,.16]},rl:{t:[-x,m.ay,-.01],f:[0,-.16]},la:{r:[.13,-m.arm*.975,.05]},ra:{r:[-.13,-m.arm*.975,.05]}});
const onde=(t,d)=>.5-.5*Math.cos(t/d*Math.PI*2);
const planche=(m,ys)=>{const D=m.sy-m.ay,ya=.13,a=Math.asin(clamp((ys-ya)/D,-.9,.9)),z0=-.8;return {a,z0,ya,hip:[0,ya+Math.sin(a)*(m.hy-m.ay),z0+Math.cos(a)*(m.hy-m.ay)],rot:[Math.PI/2-a,0,0],pied:x=>({t:[x,ya,z0],p:[0,-1,0],f:[1.15,0],toe:0})}};
const dosSol=(m,mont=0)=>{const y0=m.dos+.0,T=m.sy-m.hy,a=mont*.55;return {hip:[0,y0+Math.sin(a)*T,T*Math.cos(a)-.45],rot:[-Math.PI/2-a,0,0]}};
export const MOVES={
 repos:(t,m)=>{const b=Math.sin(t*1.7),s=Math.sin(t*.55),o=debout(m);o.hip=[s*.018,m.hy-.008,0];o.rot=[0,s*.03,s*.012];o.sp=[.012*b,0,-s*.03];o.nk=[.01*b,Math.sin(t*.37)*.16,0];return o},
 fier:(t,m)=>{const o=debout(m,.16),b=Math.sin(t*1.7);o.sp=[-.05+.012*b,0,0];o.nk=[.02,Math.sin(t*.4)*.18,0];for(const [k,g] of [['la',1],['ra',-1]])o[k]={b:[g*(m.hx+.115),.075,.055],p:[g,0,-.55],w:[[-g*.75,-.45,.5],[-g*.4,-.2,-.9]]};return o},
 salut:(t,m)=>{const o=debout(m),w=Math.sin(t*6.5);o.sp=[0,0,.05];o.nk=[0,-.08,.06];o.ra={r:[-.27-w*.05,.2,.16],p:[-.6,-1,-.1],w:[[-.12-w*.28,1,.05],[0,-.05,1]]};return o},
 force:(t,m)=>{const o=debout(m,.16),b=Math.sin(t*2)*.012;o.sp=[-.06,0,0];for(const [k,g] of [['la',1],['ra',-1]])o[k]={r:[g*(m.up*.86-.045),.2+b,.05],p:[g,-.12,-.05],f:1.35,cl:.12};return o},
 squat:(t,m,d=3.2)=>{const s=onde(t,d),x=.17;return {hip:[0,m.hy-s*m.leg*.5,-s*.24],rot:[s*.72,0,0],sp:[s*.1,0,0],nk:[-s*.62,0,0],ll:{t:[x,m.ay,0],f:[0,.35],p:[.42,0,1]},rl:{t:[-x,m.ay,0],f:[0,-.35],p:[-.42,0,1]},la:{r:[-.1,mix(-m.arm*.9,.0,s),mix(.12,m.arm*.86,s)],p:[.5,-1,-.2],f:.2},ra:{r:[.1,mix(-m.arm*.9,.0,s),mix(.12,m.arm*.86,s)],p:[-.5,-1,-.2],f:.2}}},
 fente:(t,m,d=3.4)=>{const cy=Math.floor(t/d)%2,s=ease(onde(t,d)),g=cy?-1:1,av={t:[g*.09,m.ay,s*.36],f:[0,g*.05]},ar={t:[-g*.09,m.ay+s*.09,-s*.42],f:[s*.85,0],toe:0};return {hip:[0,m.hy-.01-s*m.leg*.4,-s*.03],rot:[s*.06,0,0],sp:[-.02,0,0],ll:g>0?av:ar,rl:g>0?ar:av,la:{b:[m.hx+.115,.075,.055],p:[1,0,-.55],w:[[-.75,-.45,.5],[-.4,-.2,-.9]]},ra:{b:[-m.hx-.115,.075,.055],p:[-1,0,-.55],w:[[.75,-.45,.5],[.4,-.2,-.9]]}}},
 jack:(t,m,d=1.15)=>{const s=ease(onde(t,d)),h=Math.abs(Math.sin(t/d*Math.PI*2))*.07,a=mix(.2,2.85,s),A=m.arm*.97,x=mix(.07,.4,s);return {hip:[0,m.hy-s*.07+h-.01,0],ll:{t:[x,m.ay+h,0],f:[h*3,.25]},rl:{t:[-x,m.ay+h,0],f:[h*3,-.25]},la:{r:[Math.sin(a)*A,-Math.cos(a)*A,.05],p:[0,0,-1],f:.1,cl:s*.45},ra:{r:[-Math.sin(a)*A,-Math.cos(a)*A,.05],p:[0,0,-1],f:.1,cl:s*.45}}},
 genoux:(t,m,d=1.0)=>{const p=t/d*Math.PI*2,u=Math.max(0,Math.sin(p)),v=Math.max(0,-Math.sin(p)),h=.03*Math.abs(Math.cos(p)),j=(g,k)=>({t:[g*.1,m.ay+h+k*m.leg*.46,k*.14],f:[k*.35,0]}),b=(g,k)=>({r:[-g*.02,mix(-m.up*.98,-.1,k),mix(.05,m.fore*1.05,k)],p:[g*.25,-1,-.7],f:1.1});return {hip:[0,m.hy-.012+h,0],rot:[.04,(u-v)*.1,0],sp:[.03,-(u-v)*.2,0],ll:j(1,u),rl:j(-1,v),la:b(1,v),ra:b(-1,u)}},
 pompes:(t,m,d=3)=>{const s=onde(t,d),h=m.arm*.985+.035,o=planche(m,mix(h,.2,s)),zs=planche(m,h),z=zs.z0+Math.cos(zs.a)*(m.sy-m.ay)+.02,b=g=>({t:[g*(m.sx+.1),.045,z],p:[g*.8,.25,-.75],w:[[g*.12,0,1],[0,-1,0]]});return {...o,nk:[-.35,0,0],ll:o.pied(.08),rl:o.pied(-.08),la:b(1),ra:b(-1)}},
 gainage:(t,m)=>{const o=planche(m,m.up+.055+Math.sin(t*1.6)*.006),z=o.z0+Math.cos(o.a)*(m.sy-m.ay),b=g=>({t:[g*m.sx*.8,.05,z+m.fore*.97],p:[g*.12,-1,-.1],w:[[-g*.1,0,1],[-g*.9,-.35,0]],f:1.2});return {...o,nk:[-.25,0,0],ll:o.pied(.08),rl:o.pied(-.08),la:b(1),ra:b(-1)}},
 grimpeur:(t,m,d=1.3)=>{const h=m.arm*.985+.035,o=planche(m,h),z=o.z0+Math.cos(o.a)*(m.sy-m.ay)+.02,p=t/d*Math.PI*2,j=(g,k)=>k<.02?o.pied(g*.08):{t:[g*.09,mix(o.ya,.24,k),mix(o.z0,o.hip[2]+.02,k)],p:[g*.1,-.6,1],f:[mix(1.15,.9,k),0],toe:mix(0,.9,k)},b=g=>({t:[g*(m.sx+.04),.045,z],p:[g*.6,.1,-.9],w:[[g*.1,0,1],[0,-1,0]]});o.hip[1]+=.03;return {...o,nk:[-.35,0,0],ll:j(1,ease(Math.max(0,Math.sin(p)))),rl:j(-1,ease(Math.max(0,-Math.sin(p)))),la:b(1),ra:b(-1)}},
 pont:(t,m,d=3.2)=>{const s=ease(onde(t,d)),o=dosSol(m,s),z=(m.sy-m.hy)-.45+m.leg*.52,j=g=>({t:[g*.12,m.ay,z],p:[g*.06,1,.25],f:[0,g*.08]}),b=g=>({t:[g*(m.sx+.11),.05,-.45+m.arm*.95],p:[g,.1,0],w:[[0,0,1],[0,-1,0]]});return {...o,nk:[.12+s*.4,0,0],ll:j(1),rl:j(-1),la:b(1),ra:b(-1)}},
 crunch:(t,m,d=2.8)=>{const s=ease(onde(t,d)),o=dosSol(m,0),z=o.hip[2]+m.leg*.5,j=g=>({t:[g*.12,m.ay,z],p:[g*.06,1,.25],f:[0,0]}),b=g=>({c:[-g*.09,.17,-.0],pc:[g,.05,.18],f:.5});return {...o,sp:[s*.85,0,0],nk:[.1+s*.25,0,0],ll:j(1),rl:j(-1),la:b(1),ra:b(-1)}},
 superman:(t,m,d=3.4)=>{const s=ease(onde(t,d)),y=.13,j=g=>({t:[g*.09,y+.02+s*.17,-m.leg*.97],p:[0,-1,.1],f:[2.5,0],toe:2.6}),b=g=>({t:[g*.16,.07+s*.24,(m.sy-m.hy)+m.arm*.9],p:[g,.4,0],w:[[0,s*.2,1],[0,-1,0]]});return {hip:[0,y,0],rot:[Math.PI/2,0,0],sp:[-.1-s*.5,0,0],nk:[-.3-s*.15,0,0],ll:j(1),rl:j(-1),la:b(1),ra:b(-1)}},
 mollets:(t,m,d=2.2)=>{const s=ease(onde(t,d)),j=g=>({t:[g*.09,m.ay+s*.085,s*.03],f:[s*.62,g*.08],toe:0}),b=g=>({b:[g*(m.hx+.115),.075,.055],p:[g,0,-.55],w:[[-g*.75,-.45,.5],[-g*.4,-.2,-.9]]});return {hip:[0,m.hy-.006+s*.085,s*.035],ll:j(1),rl:j(-1),la:b(1),ra:b(-1)}},
 etire:(t,m)=>{const s=Math.sin(t*.9),o=debout(m,.17),A=m.arm*.98;o.hip=[-s*.05,m.hy-.012,0];o.rot=[0,0,s*.05];o.sp=[0,0,-s*.42];o.nk=[0,0,-s*.12];o.la={c:[-.07,A,.03],pc:[.3,0,-1],f:.1,cl:.5};o.ra={c:[.07,A,.03],pc:[-.3,0,-1],f:.1,cl:.5};return o}
};
export const AU_SOL=new Set(['pompes','gainage','grimpeur','pont','crunch','superman']);

/* ---------- la scène : un seul canevas, déplacé d'un écran à l'autre ---------- */
export class Scene3D{
 static async charger(base,suivi=()=>{}){let n=0;const total=9.2e6,f=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);if(!r.body)return r.arrayBuffer();const rd=r.body.getReader(),L=[];let k=0;for(;;){const {done,value}=await rd.read();if(done)break;L.push(value);k+=value.length;n+=value.length;suivi(Math.min(.98,n/total))}const o=new Uint8Array(k);let i=0;for(const p of L){o.set(p,i);i+=p.length}return o.buffer};
  const [pkg,ten]=await Promise.all([loadHumanPackage(base,{fetch:f}),f(base+'/tenue.json').then(b=>JSON.parse(new TextDecoder().decode(b)))]);return new Scene3D(pkg,ten)}
 constructor(pkg,ten){const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;this.el=r.domElement;Object.assign(this.el.style,{display:'block',width:'100%',height:'100%',touchAction:'pan-y'});
  const s=this.s=new T.Scene(),pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.68;const k=new T.DirectionalLight('#fff3e6',2.05);k.position.set(1.6,3.2,2.6);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-1.5,right:1.5,top:1.9,bottom:-1.5,near:.5,far:8});k.shadow.bias=-.0006;k.shadow.normalBias=.02;k.shadow.radius=5;const c=new T.DirectionalLight('#e6efff',1.5);c.position.set(-2.4,2.2,-2.2);s.add(k,c,new T.HemisphereLight('#ffffff','#9a8f86',.35));
  const sol=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.28}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;s.add(sol);
  this.cam=new T.PerspectiveCamera(24,1,.1,40);this.piv=new T.Group();s.add(this.piv);const a=this.a=new Corps(pkg,ten);a.textureSize=Math.min(innerWidth,innerHeight)<500?'2k':'2k';this.piv.add(a.group);this.move='repos';this.t0=0;this.yaw=this.yaw0=-.32;this.vue='corps';this.cz=null;this.on=false;this.calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let d=null;this.el.addEventListener('pointerdown',e=>{d=[e.clientX,this.yaw];this.el.setPointerCapture(e.pointerId)});this.el.addEventListener('pointermove',e=>{if(d){this.yaw=d[1]+(e.clientX-d[0])*.011;this.demande()}});for(const n of ['pointerup','pointercancel'])this.el.addEventListener(n,()=>d=null);
  this.ro=new ResizeObserver(()=>this.taille());this.ro.observe(this.el);document.addEventListener('visibilitychange',()=>this.demande())}
 dans(h){if(h&&this.el.parentNode!==h)h.append(this.el);this.on=!!h;this.taille();this.demande()}
 taille(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h||this.lw===w&&this.lh===h)return this.demande();this.lw=w;this.lh=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.cz=null;this.demande()}
 joue(m,{vue,yaw,force}={}){if(vue)this.vue=vue;if(this.move!==m||force){this.move=m;this.t0=performance.now()/1000;this.tr=this.t0;if(AU_SOL.has(m)!==this.auSol){this.tr=this.t0;}this.auSol=AU_SOL.has(m)}this.yaw=this.yaw0=yaw??(AU_SOL.has(m)?-1.12:m==='squat'||m==='fente'?-.85:-.32);this.demande()}
 async habille(c,t){await this.a.setConfig(c);this.a.tenue(t);this.pret=true;this.cz=null;this.demande()}
 humeur(o){for(const n of this.a.expressionNames)this.a.setExpression(n,o[n]||0);this.hum=o;this.demande()}
 photo(){this.image(performance.now()/1000);return this.el.toDataURL('image/webp',.82)}
 demande(){if(!this.raf&&this.on&&this.pret&&!document.hidden)this.raf=requestAnimationFrame(()=>{this.raf=0;const n=performance.now();if(this.guide||n-(this.ti||0)>30){this.ti=n;this.image(n/1000)}if(!this.calme||this.guide)this.demande()})}
 image(now){const a=this.a,t=this.temps??(this.calme&&!this.guide?0:now-this.t0),m=a.m;if(!m)return;const po=MOVES[this.move](t,m);const fixe=this.temps!=null||this.calme&&!this.guide;if(fixe)this.cz=null;const k=fixe?1:clamp((now-(this.tr||0))/.55);a.pose(po,k<1?ease(clamp(k*.55+.06)):1);a.group.position.y=-m.bas;
  const bl=t%4.3,b=bl<.16?Math.sin(bl/.16*Math.PI):0,h=this.hum||{};for(const n of ['eyeBlinkLeft','eyeBlinkRight'])a.setExpression(n,Math.max(b,h[n]||0));
  this.piv.rotation.y=0;const H=m.H,f=Math.tan(this.cam.fov*Math.PI/360),as=this.cam.aspect;let c,d;
  if(this.vue==='visage'){c=V(0,H*.925,0);d=.46/2/f/Math.min(1,as)+.1}else if(this.vue==='buste'){c=V(0,H*.74,0);d=H*.62/2/f/Math.min(1,as*1.15)}
  else if(this.auSol){const su=this.move==='superman',w=H*(su?1.42:1.12);c=V(0,.3,su?.05:.1);d=Math.max(w/2/f/as,.95/2/f)*1.02}
  else{const w=this.move==='jack'?H*.98:.86,hh=(this.move==='jack'||this.move==='etire')?H*1.36:H*1.17;c=V(0,(this.move==='jack'||this.move==='etire')?H*.62:H*.525,0);d=Math.max(hh/2/f,w/2/f/as)}
  const T1=[c.x,c.y,c.z,d];this.cz=this.cz&&this.temps==null?this.cz.map((v,i)=>v+(T1[i]-v)*.12):T1;const [x,y,z,D]=this.cz,ly=this.vue==='visage'?0:this.auSol?.2:.05;this.cam.position.set(x-Math.sin(this.yaw)*D*Math.cos(ly),y+Math.sin(ly)*D,z+Math.cos(this.yaw)*D*Math.cos(ly));this.cam.lookAt(x,y,z);this.r.render(this.s,this.cam)}
}
