import{h as e}from"./site.BFp0AkJq.js";import{C as t,D as n,E as r,M as i,S as a,r as o,s,t as c,w as l}from"./stage.D8-WfhsE.js";var u=()=>({uFloor:{value:0},uMirror:{value:0},uFade:{value:200},uTime:{value:0},uUnit:{value:1}});function d(e,n,r,i={}){let a=new t({envMap:n,...r});a.onBeforeCompile=t=>{Object.assign(t.uniforms,e,i.uniforms),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uUnit;
attribute float aOpen;
varying float vOpen;
varying vec3 vLocal;
varying float vHeight, vAcross;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vOpen = aOpen;
vLocal = transformed * length(modelMatrix[0].xyz) / uUnit;
vec4 placed = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
placed = instanceMatrix * placed;
#endif
placed = modelMatrix * placed;
vHeight = placed.y;
vAcross = placed.x / uUnit;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        varying float vOpen; varying vec3 vLocal; varying float vHeight, vAcross;
        uniform float uFloor, uMirror, uFade, uTime;
        ${i.declare??``}
        float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = roughness * (1.0 + ${(i.grain??.16).toFixed(3)} * (n3(vLocal * 9.0) + 0.5 * n3(vLocal * 41.0) - 0.75) * 2.0);`).replace(`#include <emissivemap_fragment>`,`vec3 glow = vec3(0.0);
${i.glow??``}
totalEmissiveRadiance += glow;`).replace(`#include <aomap_fragment>`,`
        float open = vOpen * vOpen;
        reflectedLight.indirectDiffuse *= open;
        reflectedLight.indirectSpecular *= mix(open, 1.0, 0.12);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= mix(open, 1.0, 0.2);
        #endif`).replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
        if (uMirror > 0.5) {
          float below = uFloor - vHeight;
          if (below < -1.0) discard;
          gl_FragColor *= exp(-max(below, 0.0) / uFade) ;
        }`)};let o=(i.glow??``)+(i.declare??``)+(i.grain??``);return a.customProgramCacheKey=()=>o,a}var f=e=>`vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)}) * ${e.toFixed(2)}`,p=class{name;around;height;width;root=new l;marks=[];mark=null;spot=new i;scale=1;floor=0;visible=!1;shadow=h();constructor(e,t,n,r=0){this.name=e,this.around=t,this.height=n,this.width=r}setMarks(e){this.marks=e,this.mark=null,this.visible=!1}present(e){this.visible=this.root.visible=this.shadow.visible=e}ground(e,t){let n=this.scale*(t?.2:.62)*(1-.94*s((this.floor/e+.24)/.28));for(let e of this.around)e.uFloor.value=this.floor,e.uFade.value=n,e.uUnit.value=this.scale}get turned(){return this.root}reflect(e){let t=this.turned;t.scale.y*=-1,t.position.y=2*this.floor-t.position.y,t.rotation.x*=-1,t.rotation.z*=-1,this.shadow.visible=this.visible&&!e;for(let t of this.around)t.uMirror.value=+!!e}},m=class extends p{entered=!1;room=new o(1,1.6,1);place={w:1,h:1};fit(e){return this.width}get ask(){return{...this.mark?.ask,...e(this.name,this.mark?.section)}}setMarks(e){super.setMarks(e),this.entered=!1}update(e){let{W:t,H:n}=e,r=e=>{let t=e.el.getBoundingClientRect();return t.height>0&&t.bottom>-n*.12&&t.top<n*1.12?t:null},i=this.mark&&r(this.mark);if(!i){let e=null,t=1/0;for(let a of this.marks){let o=r(a);if(!o)continue;let s=Math.abs(o.top+o.height/2-n/2);s<t&&(t=s,e=a,i=o)}e!==this.mark&&(this.mark=e,this.entered=!1)}if(this.present(!!i),!i||!this.mark)return;let a=e.narrow?this.fit(this.ask):this.width;this.entered||this.room.set(a);let o=this.room.to(a,e.dt);if(this.place.w=i.width,this.place.h=i.height,this.scale=Math.min(i.height/this.height,o?i.width/o:1/0)*Number(this.mark.el.dataset.size??1),this.floor=n/2-i.bottom,this.spot.set(i.left+i.width/2-t/2,this.floor,0),!this.entered){let t=(i.top<n*.82||i.bottom<=n)&&i.bottom>n*.1;if(this.enter(t?e.quick?`here`:this.mark.enter:`wait`,e),t)this.entered=!0;else if(this.mark.enter!==`here`){this.present(!1);return}}this.perform(this.ask,e),this.ground(n,this.mark.section.dataset.ground===`light`)}};function h(){let e=new a(new r(2,2),new n({transparent:!0,depthWrite:!1,premultipliedAlpha:!0,uniforms:{uPower:{value:.6}},vertexShader:`varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec2 vP; uniform float uPower; void main() { float d = length(vP); gl_FragColor = vec4(0.0, 0.0, 0.0, uPower * exp(-d * d * 3.6) * smoothstep(1.0, 0.6, d)); }`}));return e.frustumCulled=!1,e.renderOrder=-1,e}export{d as a,u as i,m as n,f as r,p as t};