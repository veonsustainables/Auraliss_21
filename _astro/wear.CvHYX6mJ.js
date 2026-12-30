import{d as e,f as t,s as n}from"./site.BFp0AkJq.js";import{i as r,n as i,r as a,t as o}from"./moment.DcvdFK85.js";import{C as s,D as c,E as l,M as u,N as d,S as f,a as p,d as m,f as h,i as g,j as _,k as v,m as y,n as b,o as x,p as S,u as C,v as w,y as T}from"./stage.D8-WfhsE.js";import{i as E,t as D}from"./actor.DZOyGwgr.js";function O(...e){return Object.fromEntries(e.map((e,t)=>[e,t]))}var k=[`sx`,`sy`,`up`,`square`,`top`,`slant`,`low`,`bulge`,`arc`,`dir`,`thick`,`line`,`white`,`spiral`,`star`,`tear`],A={sx:.208,sy:.258,up:0,square:0,top:.42,slant:0,low:-.42,bulge:0,arc:0,dir:1,thick:.05,line:0,white:0,spiral:0,star:0,tear:0},j=(e,t,n={})=>({eyes:[{...A,...e},{...A,...e}],blush:t,side:0,ridge:0,...n}),M={calm:j({},.5),happy:j({arc:1,dir:1,sx:.176,sy:.15,thick:.074},1),focused:j({sx:.218,square:1,top:.062,slant:.1,low:-.172},.12,{ridge:1}),surprised:j({sx:.222,sy:.278,up:.012},.25),puzzled:{eyes:[{...A,sx:.214,square:.6,top:.062,slant:-.18,low:-.2,bulge:.025},{...A,sx:.19,sy:.254,up:.05}],blush:.62,side:0,ridge:.8},serious:j({sx:.212,sy:.246,top:.052,slant:.37},.5,{ridge:1}),sleepy:j({arc:1,dir:-1,sx:.186,sy:.1,thick:.038,up:-.125},.75),excited:j({sx:.214,sy:.262,low:-.196,bulge:.055,star:1},1.05),winking:{eyes:[{...A,arc:1,dir:1,sx:.182,sy:.092,thick:.045,up:-.005},{...A,sx:.19,sy:.25}],blush:.9,side:0,ridge:0},sad:j({sx:.212,sy:.27,top:.125,slant:-.42,low:-.2,bulge:.035,tear:1},.62,{ridge:.9}),skeptical:j({sx:.232,square:1,top:.034,slant:.03,low:-.178,bulge:.012,line:1,white:1},.55,{side:.1,ridge:.35}),dizzy:j({sx:.215,sy:.215,spiral:1},.4),proud:j({sx:.214,sy:.212,top:.05,line:1},.6,{ridge:.15})},N=[`open`,`lift`,`slant`,`curve`,`arc`,`size`],P={open:.11,lift:0,slant:.018,curve:.026,arc:0,size:1.05},F={wide:.084,smile:.025,side:.006,tilt:.004,open:0},I=(e,t={})=>({eyes:[{...P,...e},{...P,...e}],mouth:{...F,...t}}),ee={smirk:I({}),focused:I({open:.082,lift:-.012,slant:.075,curve:.01},{wide:.056,smile:.004,tilt:0}),pleased:I({arc:1,lift:.01,slant:.02,curve:.05},{wide:.092,smile:.04,tilt:0}),surprised:I({open:.17,lift:.085,slant:-.05,curve:.05,size:1.08},{wide:.03,smile:0,side:.01,tilt:0,open:1}),serious:I({open:.094,lift:-.004,slant:.1,curve:.004},{wide:.06,smile:-.01,side:0,tilt:0}),thinking:{eyes:[{...P,open:.08,lift:-.012,slant:.06},{...P,open:.12,lift:.05,slant:.01,curve:.04}],mouth:{...F,wide:.046,smile:.004,side:.055,tilt:.012}},proud:I({open:.07,lift:.012,slant:.035,curve:.03},{wide:.094,smile:.034,tilt:.012}),wink:{eyes:[{...P,open:.115,lift:.014,slant:.04},{...P,arc:1,lift:-.004,slant:.035,curve:.012}],mouth:{...F,wide:.088,smile:.034,tilt:.014,side:.04}}},te=({eyes:e,blush:t,side:n,ridge:r})=>[...e.flatMap(e=>k.map(t=>e[t])),t,n,r],ne=({eyes:e,mouth:t})=>[...e.flatMap(e=>N.map(t=>e[t])),t.wide,t.smile,t.side,t.tilt,t.open],L=`vec3(0.0252, 0.7231, 0.5972)`,re=e=>new y(e),ie=e=>{let t=new y(e);return`vec3(${t.r.toFixed(4)}, ${t.g.toFixed(4)}, ${t.b.toFixed(4)})`},ae=()=>({...E(),uKey:{value:1},uRim:{value:1},uFrom:{value:new u(.86,.26,-.42)},uDay:{value:0},uNear:{value:Array.from({length:8},()=>new d(0,-1e6,0,.001))},uPixels:{value:1}}),R=`
  uniform float uUnit, uFloor, uMirror, uFade, uTime, uKey, uRim, uDay; uniform vec3 uFrom;
  float hash1(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float soft3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash1(i), hash1(i + vec3(1,0,0)), f.x), mix(hash1(i + vec3(0,1,0)), hash1(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash1(i + vec3(0,0,1)), hash1(i + vec3(1,0,1)), f.x), mix(hash1(i + vec3(0,1,1)), hash1(i + vec3(1,1,1)), f.x), f.y), f.z); }
  /** A painted colour that comes out of the picture's tone curve as it went in. */
  vec3 exact(vec3 c) {
    float m = max(min(c.r, min(c.g, c.b)), 0.0), off = m < 0.04 ? sqrt(m / 6.25) - m : 0.04, peak = max(c.r, max(c.g, c.b)), top = mix(0.868, 0.94, smoothstep(0.3, 0.9, m / max(peak, 0.001)));
    if (peak > 0.76) c *= (0.0576 / (1.0 - min(peak, top)) + 0.52) / peak;
    return c + off;
  }
  /** 1 on the body itself. In the reflection it gets less with the distance to the floor. */
  float remains(vec3 world) {
    if (uMirror < 0.5) return 1.0;
    float below = uFloor - world.y; if (below < -1.0) discard;
    return exp(-max(below, 0.0) / uFade);
  }`,z=[.991,-.1201,.0885,.1502,-.1336,-.0283,.0246],B=e=>z.reduce((t,n,r)=>t+n*e**r,0),oe=B(1),se=B(-1),ce=()=>({uEye:{value:Array.from({length:8},()=>new d)},uRoam:{value:[new _,new _]},uSide:{value:0},uBlush:{value:.5},uRidge:{value:0},uShut:{value:new _},uSway:{value:new _},uRipple:{value:0},uRipplePhase:{value:0},uPress:{value:0},uHeld:{value:0}}),V=`
  float sq(float x) { return x * x; }
  uniform vec4 uEye[8]; uniform vec2 uRoam[2], uSway, uShut; uniform float uRipple, uRipplePhase, uPress, uHeld;
  /** A point as one eye sees it: to the side, up, and in front of it or not. i is 0 for the eye on the left of the picture. The eye slides over the skin, so the skin is turned back under it. */
  vec3 toEye(vec3 p, int i) {
    vec2 a = uRoam[i], c = cos(a), s = sin(a); p = vec3(p.x * c.x - p.z * s.x, p.y, p.x * s.x + p.z * c.x); p = vec3(p.x, p.y * c.y - p.z * s.y, p.y * s.y + p.z * c.y);
    float side = i == 0 ? -1.0 : 1.0; vec3 e = vec3(side * 0.433, 0.0, 0.888); return vec3(dot(p, vec3(e.z, 0.0, -e.x)) * 0.91 , p.y, dot(p, e));
  }
  /** Shallow sockets, and the glossy dome of the eye inside them. */
  vec3 dent(vec3 p) {
    vec3 out1 = normalize(p);
    for (int i = 0; i < 2; i++) {
      vec3 q = toEye(p, i); vec4 a = uEye[i * 4], c = uEye[i * 4 + 2];
      if (q.z > 0.3) { q.xy -= vec2(0.0, a.z); float r = length(q.xy / a.xy), much = (1.0 - c.x * 0.75) * (1.0 - uShut[i]) * (1.0 - uEye[i * 4 + 3].y); p += out1 * much * (0.007 * exp(-sq((r - 1.26) / 0.12)) - 0.012 * (1.0 - smoothstep(0.7, 1.2, r)) + 0.016 * max(0.0, 1.0 - r * r)); }
    }
    return p;
  }
  /** Everything that moves the whole drop. */
  vec3 jelly(vec3 p) {
    p.xz *= 1.0 - 0.03 * uHeld * smoothstep(0.12, 0.6, p.y);
    float h = clamp(p.y * 0.5 + 0.5, 0.0, 1.0), turn = atan(p.z, p.x);
    p.xz *= 1.0 + uRipple * 0.07 * sin(p.y * 3.4 + uRipplePhase);
    p.y += uRipple * 0.035 * sin(turn * 2.0 + uRipplePhase * 0.8) * (1.0 - abs(p.y));
    // Pressed on the floor the base spreads and becomes flat.
    float low = smoothstep(-0.25, -0.95, p.y); p.xz *= 1.0 + 0.1 * uPress * low; p.y = mix(p.y, max(p.y, -0.86 + 0.06 * length(p.xz)), uPress * 0.85);
    p.xz += uSway * h * h;
    return p;
  }
  vec3 shape(vec3 p) { return jelly(dent(p)); }`,le=`
  varying vec3 vRest, vPlace, vNormal1, vSkin;
  ${V}
  void main() {
    vRest = position;
    vec3 n = normalize(position), a = normalize(cross(n, abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), b = cross(n, a);
    vec3 p = shape(position), pa = position + normal1a(a, n) , pb = position + normal1a(b, n);
    vNormal1 = normalize(mat3(modelMatrix) * cross(shape(pa) - p, shape(pb) - p));
    vec3 j = jelly(position); vSkin = normalize(mat3(modelMatrix) * cross(jelly(pa) - j, jelly(pb) - j));
    vec4 world = modelMatrix * vec4(p, 1.0);
    vPlace = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`.replace(`void main`,`
  float reach(float s) { return ${z.map(e=>e.toFixed(4)).reduceRight((e,t)=>`(${t} + s * ${e})`)}; }
  /** A small step along the skin of the drop at rest. */
  vec3 normal1a(vec3 way, vec3 n) { vec3 d = normalize(n + way * 0.012); return d * reach(d.y) - position; }
  void main`),ue=`
  precision highp float;
  varying vec3 vRest, vPlace, vNormal1, vSkin;
  uniform float uSide, uBlush, uRidge, uPixels;
  ${R}
  ${V}
  vec3 s(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
  float most(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }
  mat2 rot(float a) { float c = cos(a), d = sin(a); return mat2(c, -d, d, c); }
  /** A soft box of light in a mirror. */
  float pane(vec2 p, vec2 c, vec2 half1, float a, float edge) { vec2 q = abs(rot(a) * (p - c)) - half1 + 0.05; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.05; return 1.0 - smoothstep(-edge, edge, d); }
  /** A star with four points. */
  float star(vec2 p, float r) { p = abs(p) / r; float d = pow(p.x, 0.52) + pow(p.y, 0.52); return smoothstep(1.0, 0.82, d) + 0.22 * exp(-dot(p, p) * 5.0); }

  /** Distance to a soft arc from one corner of the eye to the other, thick in the middle. */
  float bow(vec2 q, float w, float h, float t) {
    float best = 9.0; vec2 a = vec2(-w, -0.5 * h);
    for (int i = 1; i <= 10; i++) { float k = float(i) / 5.0 - 1.0; vec2 b = vec2(k * w, h * (0.5 - pow(abs(k), 2.5))), v = b - a, u = q - a; float f = clamp(dot(u, v) / dot(v, v), 0.0, 1.0), m = k - 0.2 + 0.2 * f; best = min(best, length(u - v * f) - t * (1.0 - 0.56 * m * m)); a = b; }
    return best;
  }

  void main() {
    vec3 n = normalize(vNormal1), eyeWay = normalize(cameraPosition - vPlace);
    float facing = clamp(dot(n, eyeWay), 0.0, 1.0);
    // The window lights stay where the room is. n.xy is where they are seen in the skin.
    vec2 m = normalize(vSkin).xy;

    /* The gel: light yellow where it is thick and lit, amber toward the edge, bright where light gathers at the bottom. */
    vec3 gold = mix(s(240.0, 176.0, 0.0), s(251.0, 207.0, 0.0), smoothstep(-0.6, 0.1, m.y + m.x * 0.06));
    vec3 amber = mix(s(202.0, 122.0, 10.0), s(214.0, 140.0, 18.0), smoothstep(-0.4, 0.7, m.y));
    facing = clamp(dot(normalize(vSkin), eyeWay), 0.0, 1.0); float thin = 1.0 - smoothstep(0.44, 1.0, facing);
    vec3 c = mix(gold, amber, thin * mix(0.95, 0.66, smoothstep(0.1, 0.85, m.y)));
    c = mix(c, s(200.0, 131.0, 44.0), (1.0 - smoothstep(0.1, 0.56, facing)) * 0.9);
    float cloudy = soft3(vRest * 2.3 + 7.0) - 0.5;
    c *= 1.0 + cloudy * 0.16 + (soft3(vRest * vec3(9.0, 3.5, 9.0) + 3.0) - 0.5) * 0.09 * thin;
    // Light that has travelled through him and gathers low down.
    vec2 k1 = rot(0.12) * (m - vec2(0.24, -0.7)) / vec2(0.42, 0.1), k2 = rot(0.86) * (m - vec2(0.69, -0.6)) / vec2(0.2, 0.026), k3 = (m - vec2(0.0, -0.95)) / vec2(0.5, 0.05);
    c = mix(c, s(255.0, 218.0, 50.0), clamp(exp(-dot(k1, k1)) * 0.66 + exp(-dot(k2, k2)) * 0.95 + exp(-dot(k3, k3)) * 0.75, 0.0, 1.0));
    // A thin bright line right at the edge.
    c += s(255.0, 214.0, 150.0) * exp(-sq((facing - 0.12) / 0.07)) * 0.12;

    /* Blush, under the skin. */
    for (int i = 0; i < 2; i++) { float side = i == 0 ? -1.0 : 1.0; vec2 q = (vRest.xy - vec2(side * 0.6, -0.25)) / vec2(0.19, 0.15); if (vRest.z > 0.0) c = mix(c, s(247.0, 132.0, 88.0), min(1.0, exp(-dot(q, q) * 1.2) * 1.05 * uBlush)); }

    /* Windows and lamps in the clear skin. */
    vec2 o1 = vec2(length(m), atan(m.y, m.x)); if (o1.y < -1.6) o1.y += 6.2832; o1.y *= 0.72;
    float wide = pane(o1, vec2(0.71, 1.97), vec2(0.155, 0.36), 0.0, 0.022 + 0.05 * smoothstep(1.8, 2.3, o1.y)), narrow1 = pane(o1, vec2(0.8, 0.12), vec2(0.055, 0.36), 0.0, 0.03), above = pane(o1, vec2(0.665, 1.1), vec2(0.13, 0.27), 0.0, 0.02), crown = pane(o1, vec2(0.92, 1.14), vec2(0.03, 0.5), 0.0, 0.03);
    vec3 cream = s(255.0, 241.0, 214.0);
    float gloss = wide * mix(0.07, 0.55, smoothstep(2.35, 1.66, o1.y) * smoothstep(0.52, 0.72, o1.x + 0.08)) * (0.86 + 0.5 * cloudy) + narrow1 * mix(0.14, 0.46, smoothstep(-0.25, 0.2, o1.y)) + above * mix(0.05, 0.3, smoothstep(0.52, 0.76, o1.x)) + crown * 0.86 * smoothstep(0.6, 0.3, abs(o1.y - 1.14));

    /* Eyes. */
    float eye = 0.0, lights = 0.0, dew = 0.0; vec3 dark = vec3(0.0);
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? -1.0 : 1.0; vec3 e = toEye(vRest, i);
      if (e.z < 0.2) continue;
      vec4 a = uEye[i * 4], b = uEye[i * 4 + 1], d1 = uEye[i * 4 + 2], x = uEye[i * 4 + 3];
      vec2 q = e.xy - vec2(0.0, a.z);
      // On the way to a closed eye the open one shuts first, and the arc bends out of the line that is left. So there is always an eye.
      float shut = max(uShut[i], 0.95 * smoothstep(0.0, 0.5, d1.x)), bent = smoothstep(0.5, 1.0, d1.x), o = q.x * side, px = 1.5 / (uUnit * uPixels * 0.5);
      vec2 size = vec2(a.x * (1.0 + shut * 0.1), a.y * (1.0 - 0.93 * shut));
      // The open eye: round, or a rounded box, cut by the two lids.
      float n1 = mix(2.0, 3.1, a.w); vec2 r2 = abs(q) / size; float r = pow(pow(r2.x, n1) + pow(r2.y, n1), 1.0 / n1), open = (r - 1.0) * min(size.x, size.y);
      float lid = q.y - (b.x + b.y * o), cheek = b.z + b.w * (1.0 - sq(q.x / a.x)) - q.y;
      // Closed, the lids meet in a dark line that is still clearly seen.
      float met = smoothstep(0.5, 0.95, shut) * 0.3;
      open = most(open, lid * (1.0 - 0.7 * shut) - met, 0.035);
      open = most(open, cheek * (1.0 - 0.7 * shut) - met, mix(0.03, 0.075, a.w));
      // The closed eye: a soft arc, thick in the middle.
      float k = clamp(q.x / a.x, -1.0, 1.0), high = d1.y * a.y * bent, mid = high * (0.5 - pow(abs(k), 2.5)), arc = d1.x > 0.5 ? bow(q, a.x, high, mix(0.024, d1.z, bent)) : 0.0;
      float d = d1.x > 0.5 ? arc : open, in1 = 1.0 - smoothstep(-px * 0.7, px * 0.7, d);
      // The spiral of a dizzy head.
      float turn = atan(q.y, q.x * side) / 6.2832, rr = length(q), coil = abs(fract(rr / 0.088 - turn - uTime * 0.55) - 0.5) * 0.088;
      float swirl = (1.0 - smoothstep(0.0195 - px, 0.0195 + px, coil)) * (1.0 - smoothstep(0.215, 0.242, rr + 0.03 * sin(turn * 6.28 + uTime * 3.4)));
      in1 = mix(in1, swirl, x.y);

      // Fold of gel above a lowered lid, and the lit rim of the socket.
      float ridge = uRidge * (1.0 - smoothstep(0.16, 0.28, b.x)) * (1.0 - d1.x) * (1.0 - smoothstep(a.x * 0.9, a.x * 1.35, abs(q.x))) * (1.0 - shut);
      c = mix(c, s(255.0, 226.0, 90.0), ridge * exp(-sq((lid - 0.042) / 0.019)) * 0.75);
      c = mix(c, s(196.0, 124.0, 0.0), ridge * exp(-sq((lid - 0.008) / 0.013)) * 0.65 * step(-0.02, lid));
      float around1 = (1.0 - x.y) * (1.0 - 0.9 * shut * step(d1.x, 0.5)) * smoothstep(0.0, 0.012, d);
      c = mix(c, s(188.0, 112.0, 0.0), around1 * exp(-d * 62.0) * 0.6);
      c = mix(c, s(255.0, 224.0, 120.0), around1 * exp(-sq((d - 0.034) / 0.012)) * smoothstep(-0.4, -0.95, q.y / a.y - q.x * 1.6) * 0.62);

      // Black with a warm glow low down, one large light, one small one and a faint one opposite.
      vec2 t = q / a.xy; vec3 ink1 = mix(s(17.0, 16.0, 17.0), s(48.0, 32.0, 31.0), smoothstep(0.1, -1.0, t.y + 0.25 * t.x * t.x) * smoothstep(1.15, 0.5, length(t)) * 0.9 + 0.2 * smoothstep(0.75, 1.0, length(t)));
      ink1 += s(62.0, 70.0, 68.0) * pane(t, vec2(0.28, 0.42), vec2(0.34, 0.2), -0.25, 0.22) * 0.32;
      vec2 iris = q - vec2(uSide, b.x - 0.1); float round1 = length(iris / vec2(0.118, 0.135)) - 1.0;
      ink1 = mix(ink1, mix(s(206.0, 203.0, 202.0), s(238.0, 236.0, 235.0), smoothstep(b.x, b.x - 0.08, q.y)), x.x * smoothstep(-0.03, 0.03, round1));
      vec2 hq = mix(q, iris, x.x); float hy = min(0.126, b.x - 0.062 + 0.02 * a.w), flat1 = mix(clamp((b.x + 0.02) / 0.2, 0.45, 1.0), 1.0, x.x);
      vec2 g0 = hq - mix(vec2(-0.083, hy), vec2(-0.042, 0.052), x.x); g0.y /= flat1; vec2 g1 = rot(1.02 * smoothstep(0.4, 1.0, flat1) + 0.12) * g0 / vec2(0.068, 0.045) / mix(1.0, 0.5, x.x);
      float open1 = (1.0 - d1.x) * (1.0 - x.y) * (1.0 - shut), l = (1.0 - smoothstep(0.9, 1.06, length(g1))) * (1.0 - x.z);
      l += (1.0 - smoothstep(0.014, 0.018, length(hq - vec2(-0.136, min(0.03, hy - 0.085)) * mix(1.0, 0.6, x.x)))) * mix(1.0, 0.0, x.x);
      l += (1.0 - smoothstep(0.012, 0.017, length(q - vec2(0.108, max(-0.142, b.z + 0.05))))) * 0.16;
      // On an arc the light is a short streak.
      l = l * open1 + d1.x * (1.0 - smoothstep(0.6, 1.0, length((q - vec2(-0.07, mid + d1.z * 0.42)) / vec2(0.062, 0.017)))) * 0.75 * step(0.5, d1.y * d1.x);
      float shine = star(q - vec2(-0.046, 0.075), 0.128 * (0.9 + 0.1 * sin(uTime * 3.1 + side))) + star(q - vec2(0.088, -0.072), 0.084 * (0.88 + 0.12 * sin(uTime * 4.3 + side * 2.0)));
      ink1 = mix(ink1, vec3(1.0), clamp(l, 0.0, 1.0) * 0.95);
      ink1 += s(255.0, 236.0, 150.0) * shine * x.z * 1.35;
      ink1 = mix(ink1, s(58.0, 42.0, 14.0), x.y);
      c = mix(c, ink1, in1); gloss *= 1.0 - in1; eye = max(eye, in1 * (1.0 - x.y));
      // A dark line along the lid.
      float stroke = b.w * 0.0 + d1.w * (1.0 - smoothstep(0.0125 - px, 0.0125 + px, abs(lid - 0.006))) * (1.0 - smoothstep(a.x * 1.04, a.x * 1.1, abs(q.x))) * (1.0 - shut);
      c = mix(c, s(24.0, 17.0, 14.0), stroke);
      // A tear at the outer corner.
      vec2 w = (vec2(o, q.y) - vec2(a.x * 0.86, b.z - 0.004)) / vec2(0.1, 0.057); float drop = length(w + vec2(0.0, 0.25 * w.x * w.x));
      float body1 = 1.0 - smoothstep(0.94, 1.02, drop);
      c = mix(c, mix(c * 1.25 + 0.05, vec3(0.95, 0.97, 1.0), 0.3 * smoothstep(0.5, 1.0, drop) + 0.12), body1 * x.w);
      c = mix(c, vec3(1.0), x.w * body1 * (exp(-sq((drop - 0.9) / 0.07)) * 0.55 + (1.0 - smoothstep(0.16, 0.24, length(w - vec2(-0.35, 0.3)))) * 0.95));
      // Two sparks beside the face.
      lights += x.z * 0.5 * (star(vRest.xy - vec2(-0.755, 0.225), 0.072 * (0.8 + 0.2 * sin(uTime * 2.6))) + star(vRest.xy - vec2(0.71, 0.25), 0.108 * (0.85 + 0.15 * sin(uTime * 3.4 + 1.0))) + star(vRest.xy - vec2(0.51, 0.465), 0.064 * (0.8 + 0.2 * sin(uTime * 2.1 + 2.0))));
    }
    c = mix(c, cream, clamp(gloss, 0.0, 1.0));
    c = mix(c, s(255.0, 250.0, 214.0), clamp(lights * 1.9 * step(0.0, vRest.z), 0.0, 1.0));
    c *= mix(0.82, 1.06, clamp(uKey, 0.0, 1.0));
    // The room is turquoise at night: a trace of it on the far edge.
    c += ${L} * pow(1.0 - facing, 3.0) * smoothstep(0.1, 0.9, dot(n, normalize(uFrom))) * uRim * 0.3 * (1.0 - eye);
    c = exact(c);
    float a = mix(0.84, 1.0, smoothstep(0.0, 0.36, facing));
    gl_FragColor = vec4(c, 1.0) * a * remains(vPlace);
  }`;function de(e,t,n){let r=new m,i=new Float32Array(n*12),a=new Float32Array(n*16),o=[],s=7,l=()=>(s=s*16807%0x7fffffff)/0x7fffffff,u=[[-.51,-.68,.058,.55],[.115,.445,.024,.2],[.165,.43,.029,.8],[.585,-.375,.037,.4],[.32,-.755,.027,.7],[-.785,-.305,.031,.1],[.52,-.48,.027,.9],[.105,-.505,.02,.3],[-.35,-.75,.014,.6],[-.085,-.71,.018,.5],[.77,-.375,.03,.75],[-.62,-.575,.016,.25]];for(let e=0;e<n;e++){let t=u[e],n=t?0:l()*Math.PI*2,r=t?t[0]:0,s=t?t[1]:0,c=t?t[2]:.005+.016*l()**2.2,d=t?Math.atan2(r,Math.sqrt(Math.max(.02,.98-r*r-s*s))):n,f=t?g(s/B(s),-.96,.96):l()*1.9-.95,p=t?-1-t[3]:l();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([t,n],r)=>{i.set([t,n,0],e*12+r*3),a.set([d,f,c,p],e*16+r*4)}),o.push(e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3)}r.setAttribute(`position`,new C(i,3)),r.setAttribute(`aSeed`,new C(a,4)),r.setIndex(o);let d=new f(r,new c({transparent:!0,premultipliedAlpha:!0,depthWrite:!1,uniforms:{...e,...t},vertexShader:`
      attribute vec4 aSeed; varying vec2 vP; varying float vA, vTone; varying vec3 vPlace;
      ${V}
      uniform float uTime;
      float reach(float s) { return ${z.map(e=>e.toFixed(4)).reduceRight((e,t)=>`(${t} + s * ${e})`)}; }
      void main() {
        bool big = aSeed.w < 0.0; float rise = big ? 0.0 : fract((aSeed.y + 0.95) / 1.9 + uTime * (0.0022 + 0.004 * aSeed.w)), h = big ? aSeed.y + 0.012 * sin(uTime * 0.21 + aSeed.w * 30.0) : rise * 1.9 - 0.95, turn = aSeed.x + 0.02 * sin(uTime * 0.17 + aSeed.w * 40.0);
        float flat1 = sqrt(1.0 - h * h); vec3 d = vec3(sin(turn) * flat1, h, cos(turn) * flat1), rest = d * reach(h), side = normalize(vec3(d.z, 0.0, -d.x)), up = cross(d, side);
        vec3 p = shape(rest + (side * position.x + up * position.y) * aSeed.z) + d * 0.011;
        vP = position.xy; vTone = fract(abs(aSeed.w));
        vA = big ? 1.0 : smoothstep(0.0, 0.08, rise) * smoothstep(1.0, 0.92, rise);
        for (int i = 0; i < 2; i++) { vec3 q = toEye(rest, i); vA *= q.z > 0.2 ? smoothstep(1.12, 1.3, length((q.xy - vec2(0.0, uEye[i * 4].z)) / vec2(0.21, 0.26))) : 1.0; }
        vA *= smoothstep(0.02, 0.2, dot(normalize(mat3(modelMatrix) * d), vec3(0.0, 0.0, 1.0)));
        vec4 world = modelMatrix * vec4(p, 1.0); vPlace = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,fragmentShader:`
      precision highp float; varying vec2 vP; varying float vA, vTone; varying vec3 vPlace;
      ${R}
      void main() {
        float r = length(vP), in1 = 1.0 - smoothstep(0.9, 1.0, r); if (in1 < 0.01) discard;
        float ring = smoothstep(0.62, 0.94, r), lit = 0.5 + 0.5 * dot(normalize(vP + 1e-4), vec2(0.6, -0.8));
        vec3 light = vec3(0.96, 0.7, 0.16), shade = vec3(0.34, 0.12, 0.0);
        float a = ring * mix(0.6, 0.95, lit) + 0.12, spot = 1.0 - smoothstep(0.1, 0.24, length(vP - vec2(-0.34, 0.4)));
        vec3 c = mix(shade, light, smoothstep(0.3, 0.75, lit)) ; c = mix(mix(light, c, ring), vec3(1.0, 0.96, 0.82), spot); a = max(a, spot * 0.9);
        a *= in1 * vA * remains(vPlace); gl_FragColor = vec4(c * a, a);
      }`}));return d.frustumCulled=!1,d.renderOrder=2,d}var et=class{group=new w;own=ce();constructor(e,t){let n=new v(1,t?96:176,t?72:128),r=n.attributes.position;for(let e=0;e<r.count;e++){let t=B(r.getY(e));r.setXYZ(e,r.getX(e)*t,r.getY(e)*t,r.getZ(e)*t)}let i=new f(n,new c({vertexShader:le,fragmentShader:ue,uniforms:{...e,...this.own},side:0}));i.frustumCulled=!1,this.group.add(i,de(e,this.own,t?80:190))}face(e,t){let n=this.own,r=k.length;for(let i=0;i<2;i++)for(let a=0;a<4;a++){let o=t+i*r+a*4;n.uEye.value[i*4+a].set(e[o],e[o+1],e[o+2],e[o+3])}n.uBlush.value=e[t+r*2],n.uSide.value=e[t+r*2+1],n.uRidge.value=e[t+r*2+2]}point(e,t){let n=this.own,r=B(e.y);t.copy(e).multiplyScalar(r);let i=1-.03*n.uHeld.value*g((t.y-.12)/.48),a=g(t.y*.5+.5),o=i*(1+n.uRipple.value*.07*Math.sin(t.y*3.4+n.uRipplePhase.value));return t.x=t.x*o+n.uSway.value.x*a*a,t.z=t.z*o+n.uSway.value.y*a*a,t}};function tt(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,H(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>H(e,c,l));return h.setIndex(u),h}function H(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var nt=(e,t,n,r,i=r,a=r)=>(o,s,c)=>{let l=(o-e)/r,u=(s-t)/i,d=(c-n)/a,f=Math.hypot(l,u,d),p=Math.hypot(l/r,u/i,d/a);return p<1e-9?-Math.min(r,i,a):f*(f-1)/p},rt=(e,t,n,r=n)=>(i,a,o)=>{let s=t[0]-e[0],c=t[1]-e[1],l=t[2]-e[2],u=g(((i-e[0])*s+(a-e[1])*c+(o-e[2])*l)/(s*s+c*c+l*l));return Math.hypot(i-e[0]-s*u,a-e[1]-c*u,o-e[2]-l*u)-(n+(r-n)*u)},it=(e,...t)=>(n,r,i)=>{let a=t[0](n,r,i);for(let o=1;o<t.length;o++){let s=t[o](n,r,i),c=Math.max(e-Math.abs(a-s),0)/e;a=Math.min(a,s)-c*c*e*.25}return a};function U(e,t=()=>1,n){let r=e.attributes.position,i=new Float32Array(r.count),a=new Float32Array(r.count*2);for(let e=0;e<r.count;e++){let o=r.getX(e),s=r.getY(e),c=r.getZ(e);i[e]=t(o,s,c,e),n&&a.set(n(o,s,c,e),e*2)}return e.setAttribute(`aOpen`,new C(i,1)),(n||!e.attributes.aAt)&&e.setAttribute(`aAt`,new C(a,2)),e}function at(e,t,n,r){let i=new T(1,n);i.deleteAttribute(`uv`),i.deleteAttribute(`normal`);let a=tt(i,1e-5),o=a.attributes.position,s=o.count,c=new Float32Array(s*3);for(let n=0;n<s;n++){let i=o.getX(n),a=o.getY(n),s=o.getZ(n),l=0;for(let n=0;n<80;n++){let n=e(t[0]+i*l,t[1]+a*l,t[2]+s*l);if(n>-2e-4)break;l+=Math.max(4e-4,-n*.9)}r&&(l+=r(t[0]+i*l,t[1]+a*l,t[2]+s*l)),c.set([t[0]+i*l,t[1]+a*l,t[2]+s*l],n*3)}return a.setAttribute(`position`,new C(c,3)),a.computeVertexNormals(),U(a)}function W(e,t,n,r,i,a){let o=new S(e.map(e=>new u(...e)),t,`centripetal`),s=[],c=[],l=[],d=new u,f=new u,p=new u,m=new u;for(let e=0;e<=n;e++){let c=e/n;o.getPointAt(c%(t?1:1.0001),f),o.getTangentAt(c%(t?1:1.0001),d),p.copy(a(c,d)).addScaledVector(d,-p.dot(d)).normalize(),m.crossVectors(p,d);let[u,h]=i(c);for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,n=Math.cos(t)*u,i=Math.sin(t)*h;s.push(f.x+m.x*n+p.x*i,f.y+m.y*n+p.y*i,f.z+m.z*n+p.z*i),l.push(c,e/r)}}for(let e=0;e<n;e++)for(let t=0;t<r;t++){let n=e*(r+1)+t,i=n+r+1;c.push(n,n+1,i,n+1,i+1,i)}return K(s,c,l)}function G(e,t,n,r=!1,i=5e-4){let a=[],o=[],s=[],c=[],l=new u,d=new u,f=new u;for(let u=0;u<=t;u++)for(let p=0;p<=n;p++){let m=u/t,h=p/n,g=Math.min(1-i*4,h),_=r?m-i:Math.max(0,m-i),v=r?m+i:Math.min(1,m+i),y=Math.max(0,g-i),b=Math.min(1,g+i);if(l.set(...e(v,g)).sub(f.set(...e(_,g))),d.set(...e(m,b)).sub(f.set(...e(m,y))),l.cross(d).normalize(),a.push(...e(m,h)),o.push(l.x,l.y,l.z),c.push(m,h),u<t&&p<n){let e=u*(n+1)+p,t=e+n+1;s.push(e,t,e+1,e+1,t,t+1)}}let p=new m;return p.setAttribute(`position`,new C(new Float32Array(a),3)),p.setAttribute(`normal`,new C(new Float32Array(o),3)),p.setAttribute(`aAt`,new C(new Float32Array(c),2)),p.setIndex(s),U(p)}function K(e,t,n){let r=new m;r.setAttribute(`position`,new C(new Float32Array(e),3)),r.setIndex(t),r.computeVertexNormals();let i=r.attributes.position,a=r.attributes.normal,o=new Map;for(let e=0;e<i.count;e++){let t=`${Math.round(i.getX(e)*2e4)},${Math.round(i.getY(e)*2e4)},${Math.round(i.getZ(e)*2e4)}`,n=o.get(t);n?n.push(e):o.set(t,[e])}for(let e of o.values())if(e.length>1){let t=0,n=0,r=0;for(let i of e)t+=a.getX(i),n+=a.getY(i),r+=a.getZ(i);let i=Math.hypot(t,n,r)||1;for(let o of e)a.setXYZ(o,t/i,n/i,r/i)}return r.setAttribute(`aAt`,new C(new Float32Array(n),2)),U(r)}function q(e,t,n,r){let i=[],a=[],o=[],s=new u,c=new u,l=new u,d=.001,f=typeof r==`number`?()=>r:r,p=(t,n)=>{let r=Math.max(0,t-d),i=Math.min(1,t+d),a=Math.max(0,n-d),o=Math.min(1,n+d);return s.set(...e(i,n)).sub(l.set(...e(r,n))),c.set(...e(t,o)).sub(l.set(...e(t,a))),s.cross(c).normalize().clone()},m=[];for(let e=0;e<=n;e++)m.push([e/n,1,e/n]);for(let e=1;e<4;e++)m.push([1,Math.cos(e/4*Math.PI),1.5]);for(let e=n;e>=0;e--)m.push([e/n,-1,2+e/n]);for(let n=-1;n<=t+1;n++){let r=g(n/t),a=n<0||n>t;for(let[t,n,c]of m){let l=p(r,t),u=e(r,t),d=f(r,t)/2,m=Math.sqrt(Math.max(0,1-n*n)),h=e(r,.99),g=e(r,1),_=m?s.set(g[0]-h[0],g[1]-h[1],g[2]-h[2]).normalize():s.set(0,0,0),v=a?0:n;i.push(u[0]+l.x*v*d+_.x*m*d,u[1]+l.y*v*d+_.y*m*d,u[2]+l.z*v*d+_.z*m*d),o.push(r,c)}}let h=m.length;for(let e=0;e<t+2;e++)for(let t=0;t<h;t++){let n=e*h+t,r=e*h+(t+1)%h,i=n+h,o=r+h;a.push(n,i,r,r,i,o)}return K(i,a,o)}var ot=(e,t,n=7)=>{let r=new h(1,1,n,e,t);return r.translate(0,.5,0),r.deleteAttribute(`uv`),U(r)};function J(e,t,n,r={}){let i=new s({envMap:t,...n});i.onBeforeCompile=t=>{Object.assign(t.uniforms,e,r.uniforms),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aOpen; attribute vec2 aAt; varying float vOpen; varying vec2 vAt; varying vec3 vRest, vPlace;
${r.shape??`vec3 shape(vec3 p) { return p; }`}`).replace(`#include <beginnormal_vertex>`,r.shape?`
        vec3 shaped = shape(position), side1 = normalize(abs(normal.y) < 0.9 ? cross(normal, vec3(0.0, 1.0, 0.0)) : cross(normal, vec3(1.0, 0.0, 0.0))), side2 = cross(normal, side1);
        vec3 objectNormal = normalize(cross(shape(position + side1 * 0.004) - shaped, shape(position + side2 * 0.004) - shaped));`:`vec3 shaped = position; vec3 objectNormal = normal;`).replace(`#include <begin_vertex>`,`vec3 transformed = shaped; vOpen = aOpen; vAt = aAt; vRest = position;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        varying float vOpen; varying vec2 vAt; varying vec3 vRest, vPlace; uniform vec4 uNear[8];
        #define OWN ${(r.own??0).toFixed(2)}
        #define GREY vec3(0.4, 0.38, 0.22)
        ${R}
        ${r.declare??``}
        /** How much light one round neighbour takes away. */
        float hide(vec4 s, vec3 n) { vec3 d = s.xyz - vPlace; float l = length(d), h = max(l / s.w, 1.0); return clamp(dot(n, d / l) * 0.75 + 0.25, 0.0, 1.0) / (h * h); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
vec3 tint = diffuseColor.rgb;
${r.tint??``}
diffuseColor.rgb = tint;`).replace(`#include <emissivemap_fragment>`,`
        vec3 glow = vec3(0.0); vec3 eyeWay = normalize(vViewPosition); float facing = clamp(dot(normal, eyeWay), 0.0, 1.0), edge = pow(1.0 - facing, 2.2);
        float clear = vOpen; ${(r.near??[]).map(e=>`clear *= 1.0 - 0.85 * hide(uNear[${e}], normal)${r.inside?` * step(1.9, vAt.y)`:``};`).join(` `)}
        glow += ${r.rim??`vec3(0.0252, 0.7231, 0.5972)`} * (0.16 + tint * 0.75) * edge * smoothstep(-0.15, 0.75, dot(normal, normalize(uFrom))) * uRim * ${(r.edge??1).toFixed(2)} * mix(clear, 1.0, 0.2);
        glow += vec3(1.0, 0.6, 0.4) * (0.05 + tint * 0.4) * edge * smoothstep(0.05, 0.85, -normal.x) * uKey * ${(.5*(r.warm??1)).toFixed(2)} * clear;
        ${r.broad?`glow += (${r.rim??`vec3(0.0252, 0.7231, 0.5972)`} * (0.05 + min(tint, vec3(0.08)) * 3.4) * pow(smoothstep(0.0, 1.0, dot(normal, vec3(0.93, 0.28, -0.1))), 1.6) * uRim + vec3(1.0, 0.72, 0.58) * (0.012 + min(tint, vec3(0.08)) * 1.9) * pow(smoothstep(0.1, 1.0, dot(normal, vec3(-0.92, 0.32, 0.1))), 1.6) * uKey + tint * 0.42 * uKey * facing * (0.75 + 0.25 * normal.y)) * clear * ${r.broad.toFixed(2)};`:``}
        // Dark clothes stand out from the dark by a soft light around their edge, and white clothes from the light by a soft shade.
        float light1 = dot(tint, vec3(0.3, 0.59, 0.11)), dim = 1.0 - smoothstep(0.02, 0.16, light1), turned = 1.0 - facing;
        glow += vec3(0.055, 0.17, 0.158) * dim * (turned * turned * 0.8 + 0.018) * (1.0 - uDay) * uRim * (0.35 + 0.65 * vOpen);
        float outline = uDay * smoothstep(0.3, 0.6, light1) * (0.1 + 0.9 * smoothstep(0.12, 0.85, turned));
        ${r.glow??``}
        totalEmissiveRadiance += glow * (1.0 - 0.6 * outline);`).replace(`#include <aomap_fragment>`,`
        float open = clear * clear; vec3 shade = mix(vec3(1.0), vec3(0.3, 0.44, 0.46), outline);
        reflectedLight.directDiffuse *= shade; reflectedLight.indirectDiffuse *= shade;
        reflectedLight.directDiffuse *= mix(clear, 1.0, 0.3); reflectedLight.directSpecular *= mix(open, 1.0, 0.2);
        reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= mix(open, 1.0, 0.08);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= mix(open, 1.0, 0.15);
          clearcoatSpecularIndirect = mix(clearcoatSpecularIndirect, vec3(dot(clearcoatSpecularIndirect, GREY)), OWN);
          clearcoatSpecularDirect = mix(clearcoatSpecularDirect, vec3(dot(clearcoatSpecularDirect, GREY)), OWN);
        #endif
        reflectedLight.directSpecular = mix(reflectedLight.directSpecular, vec3(dot(reflectedLight.directSpecular, GREY)), OWN);
        reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, vec3(dot(reflectedLight.indirectSpecular, GREY)), OWN);
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, tint * dot(reflectedLight.indirectDiffuse, GREY) / max(dot(tint, GREY), 0.001), OWN);
        reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, tint * dot(reflectedLight.directDiffuse, GREY) / max(dot(tint, GREY), 0.001), OWN);`).replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
gl_FragColor *= remains(vPlace);`)};let a=[r.shape,r.tint,r.glow,r.declare,(r.near??[]).join(),r.edge,r.warm,r.own,r.rim,r.broad,r.inside].join(`|`);return i.customProgramCacheKey=()=>a,i}function Y(e,t){let n=new f(e,t);return n.frustumCulled=!1,n}var X=(e,t,n)=>{let r=g((n-e)/(t-e));return r*r*(3-2*r)},st=e=>e<0?0:e<.075?X(0,.075,e):e<.11?1:1-X(.11,.29,e),Z=new WeakMap;function ct(e){let t=Z.get(e);if(!t){let n={at:0,yaw:0,look:[0,0],pose:`rest`,face:`smirk`,tilt:0,nod:0,up:0,x:0,z:0};t=e.keys.map(e=>n={...n,...e}),Z.set(e,t)}return t}function lt(e,t){let n=ct(e),r=Math.max(0,n.findLastIndex(e=>e.at<=t)),i=n[r],a=n[Math.min(r+1,n.length-1)],o=a.at>i.at?X(i.at,a.at,t):0,s=e=>x(i[e],a[e],o);return{yaw:s(`yaw`),look:[x(i.look[0],a.look[0],o),x(i.look[1],a.look[1],o)],tilt:s(`tilt`),nod:s(`nod`),up:s(`up`),x:s(`x`),z:s(`z`),a:i,b:a,k:o}}var ut=class{at;quick;speed;constructor(e,t){this.at=e,this.quick=t,this.speed=new Float32Array(e.length)}to(e,t,n){let{at:r,speed:a,quick:o}=this;if(n)r.set(e),a.fill(0);else if(!(t<=0))for(let n=0;n<r.length;n++){let[s,c]=i(r[n],a[n],e[n],typeof o==`number`?o:o[n],t);r[n]=s,a[n]=c}}},dt=class{left=1.6;since=9;seed;constructor(e){this.seed=e}now(){this.since>.3&&(this.since=0)}step(e){return this.since+=e,this.left-=e,this.left<0&&(this.seed=this.seed*16807%0x7fffffff,this.left=2.2+this.seed/0x7fffffff*3.6,this.since=0),st(this.since)}},en=8.2*Math.PI/180,tn=5*Math.PI/180,Q={x:4.4,z:4},nn=78,rn=58,$=[.42,1.6],an=class extends D{look;body3=new w;pool;shown={moment:null,block:null,far:0};at={x:0,z:0,vx:0,vz:0,edge:0,deep:0,left:0,walks:!1};came=!1;size={W:0,H:0};first=!0;live={still:!0,dt:0,time:0,jump:!0,gust:0,on:0,eyeX:0,eyeY:0,headX:0,headY:0,shut:0};blink;constructor(e,t,n,r,i){super(e,[t],n,r),this.look=t,this.pool=on(i),this.root.add(this.body3,this.pool),this.blink=new dt(e.length*7919)}setMarks(e){super.setMarks(e),this.first=!0,this.shown.block=null,this.unwatch.forEach(e=>e()),this.unwatch=this.blocks.map(e=>n({name:`${this.name} ${e.el.dataset.act??e.el.closest(`section`)?.dataset.act??``}`,el:e.el,top:()=>t(e.unit,`enter`)+e.span[0]+.5,progress:()=>this.passed(e)}))}unwatch=[];away({el:t,unit:n,span:[r,i]},a){let s=i-r<1,c=(s?n.pin??t:t).getBoundingClientRect(),l=a*o,u=Math.max(0,c.top-l,l-c.bottom);if(!s)return u;let d=e(n);return u+Math.max(0,r-d,d-i)*a*2+(d>=r&&d<=i?0:1)}passed({unit:t,moment:n,span:[r,i]}){return n.walks?a(t.el):g((e(t)-r)/(i-r))}get blocks(){return this.marks.flatMap(e=>e.blocks)}spotOf(e){let t=e.el.getBoundingClientRect();return{x:t.left+t.width/2,y:t.bottom,scale:t.height/this.height}}next(e,t,n){let r=this.marks[this.marks.indexOf(e)+n];return!t&&r&&(n>0?r:e).after?r:void 0}standing(e,t){let n=this.spotOf(e),r=(e,t)=>e.hold?t.y-e.hold.pin.getBoundingClientRect().top+e.hold.stick:t.y-e.section.getBoundingClientRect().top,i=(e,t,n,i)=>{let a=r(e,t),o=n.hold?r(n,i):a,s=g((a-t.y)/Math.max(1,i.y-t.y+a-o)),c=X(.06,.94,s);return{x:x(t.x,i.x,c),y:s>=1?i.y:s<=0?t.y:x(a,o,s),scale:x(t.scale,i.scale,c)}},a=this.next(e,t,1),o=this.next(e,t,-1);if(a&&n.y<r(e,n)-.5)return i(e,n,a,this.spotOf(a));if(o){let t=this.spotOf(o);if(!e.hold||n.y>r(e,n)+.5)return i(o,t,e,n)}return n}update(e){let{W:t,H:n,narrow:a}=e,o=this.live,s=this.shown,c=e.dt,l=e.still||this.marks.some(e=>e.at!==void 0),u=Math.abs(e.flow)>n*3*Math.max(c,.004)||Math.abs(e.flow)>n*.5,d=e=>{let t=e.el.getBoundingClientRect();return t.height>0&&t.bottom>(a?rn:nn)&&t.top<n*.99},f=e=>[this.next(e,a,-1),e,this.next(e,a,1)].filter(e=>!!e),m=this.mark&&f(this.mark).some(d)?f(this.mark):null,h=m??this.marks.filter(d),_=null,v=1/0;for(let e of h)for(let t of e.blocks){let e=this.away(t,n)+(t===s.block?-.06*n:0);e<v&&(v=e,_=t)}let y=_&&h.find(e=>e.blocks.includes(_));if(!y||!_){this.mark=null,s.block=null,this.came=!1,this.first=!1,this.present(!1);return}let b=this.standing(y,a),x=!m,S=l||this.first||u,C=b.y>n*$[0]&&b.y<n*$[1],w=y.from!==`back`&&!a;if(x&&(this.came=S,w&&!this.came&&!C)){this.mark=null,s.block=null,this.present(!1);return}(S||C)&&(this.came=!0),this.mark=y,this.present(!0);let T=_.moment,E=y.at??this.passed(_),D=lt(T,E),O=this.at,k=T.walks?y.el.getBoundingClientRect():null,A=k?.left??0;o.still=l,_!==s.block&&!x&&!l&&this.blink.now(),Object.assign(s,{moment:T,block:_,far:E}),l||(o.jump=x,o.dt=c,o.time=e.time,o.gust+=(g(Math.abs(e.flow)/Math.max(c,.004)/(n*3.2))-o.gust)*p(o.gust>.02?5:9,c),o.shut=this.blink.step(c)),this.scale=b.scale;let j=b.scale,M=a?.4:1,N=(k?r(E)*k.width:b.x)+D.x*M*j,P=D.z*M-(this.came?0:.6),F=this.size.W!==t||this.size.H!==n;if(this.size={W:t,H:n},l||x){let e=this.width*j/2+30;O.x=l||S||!w?N:y.from===`left`?-e:t+e,O.z=P,O.vx=O.vz=0}else if(F)O.x=N,O.vx=0;else if(c>0){let[e,t]=i(O.x,O.vx*j,N,k?30:17,c,Q.x*j*(k?2:1)),[n,r]=i(O.z,O.vz,P,17,c,Q.z);O.x=e,O.vx=t/j,O.z=n,O.vz=r}O.edge=N-O.x,O.deep=P-O.z,O.left=A,O.walks=!!k,this.floor=n/2-b.y,this.spot.set(A+O.x-t/2,this.floor,0),this.act(D,E,c,l||x),this.light(e,e.time),this.show(T,e),this.first=!1,this.ground(n,y.section.dataset.ground===`light`)}watch(e,t,n,r){let i=this.live,{aim:a,dt:o}=e;if(i.still)return;let s=e.H*.6,c=Math.atan2(a.x-e.W/2-(this.spot.x+t*this.scale),s),l=Math.atan2(e.H/2-a.y-(this.floor+n*this.scale),s),u=Math.atan2(Math.sin(c-r),Math.cos(c-r)),d=Math.abs(u)>1.7?u:c-Math.atan2(Math.sin(r),Math.cos(r))*.5,f=1-X(1.7,2.3,Math.abs(u)),m=i.jump&&i.on<.02?1:p(11,o),h=i.jump&&i.on<.02?1:p(5,o),g=(e,t)=>e/Math.sqrt(e*e+t*t);i.on+=(a.on*f-i.on)*p(a.on?7:3.4,o),i.eyeX+=(g(d,.42)-i.eyeX)*m,i.eyeY+=(g(l,.26)-i.eyeY)*m,i.headX+=(en*g(u,.6)*a.on*f-i.headX)*h,i.headY+=(tn*g(l,.4)*a.on*f-i.headY)*h}light({air:e,day:t,W:n,H:r,ratio:i},a){let o=this.look;o.uTime.value=a,o.uPixels.value=i,o.uDay.value=t,o.uKey.value=g(.5+e.key*.5,.7,1.15),o.uRim.value=g(e.rim,.75,1.15);let s=e.auraY*r-(this.floor+this.height*this.scale*.6),c=g((e.auraX*n*.5-this.spot.x)/(n*.5),-1,1);o.uFrom.value.set(.86+c*.12,.26+g(s/r)*.2,-.42).normalize()}lean(e){return Math.atan2(this.floor+this.height*this.scale*.6,e.H*2.083)*.85}grounding(e){return X(.02,.2,-this.floor/e.H)}get turned(){return this.body3}reflect(e){super.reflect(e),this.pool.visible=!e}};function on(e){let t=new f(new l(2,2).rotateX(-Math.PI/2),new c({transparent:!0,depthWrite:!1,premultipliedAlpha:!0,blending:2,uniforms:{uPower:{value:0}},vertexShader:`varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec2 vP; uniform float uPower; void main() { float d = length(vP); gl_FragColor = vec4(${e} * uPower * smoothstep(1.0, 0.5, d), 0.0); }`}));return t.frustumCulled=!1,t.renderOrder=-1,t}function sn(e,t,n,r){let i=new w,a={value:-9},o=r?40:72,s=n.dark?`#0b0b0d`:`#23272b`,c=J(e,t,{color:new y(s),roughness:n.dark?.22:.34,clearcoat:1,clearcoatRoughness:.08,metalness:n.dark?0:.35},{own:.75,edge:.7,warm:.4});for(let t of[-1,1]){let r=new w,s=(e,r=0)=>{let i=Math.cos(e),a=Math.sin(e),o=2/n.square,s=Math.sign(a)*Math.abs(a)**o*(n.ry+r),c=Math.sign(i)*Math.abs(i)**o*(n.rx+r)*(1-(n.narrow??0)*Math.max(0,-s/n.ry));return[c*t,s+(.5+.5*c/n.rx)*Math.max(0,s/n.ry)*(n.lift??0),c*c*-.35*Math.sin(n.wrap)]},l=Array.from({length:48},(e,t)=>s(t/48*Math.PI*2));r.add(Y(W(l,!0,o,10,()=>n.thick,()=>new u(0,0,1)),c));let d=G((e,r)=>{let[i,a,o]=s(e*Math.PI*2*t);return[i*r,a*r,o*r*r+n.thick[1]*.35*(1-r*r)]},o,6,!0);r.add(Y(d,cn(e,a,n,t))),r.position.set(n.x*t,n.y,n.z),r.rotation.y=n.wrap*t,i.add(r);let f=s(.42,n.thick[0]*.6),p=Math.cos(n.wrap*t),m=Math.sin(n.wrap*t),h=[n.x*t+f[0]*p+f[2]*m,n.y+f[1],n.z-f[0]*m+f[2]*p],g=[n.arm[0]*t,n.arm[1],n.arm[2]],_=[Math.max(Math.abs(h[0]),n.arm[0])*t*1.03,h[1],h[2]*.62+g[2]*.38];i.add(Y(W([h,_,g],!1,18,8,()=>[n.thick[0]*(n.dark?1.25:.8),n.thick[1]*.7],()=>new u(0,1,0)),c))}let l=n.x-n.rx*Math.cos(n.wrap)-n.thick[0]*.2,d=n.z+n.rx*Math.sin(n.wrap),f=n.y+n.ry*(n.dark?.42:.22);return i.add(Y(W([[-l,f,d],[-l*.4,f+n.ry*.14,d+n.thick[1]*.9],[l*.4,f+n.ry*.14,d+n.thick[1]*.9],[l,f,d]],!1,14,8,()=>[n.thick[0]*(n.dark?1.2:.8),n.thick[1]*.8],()=>new u(0,0,1)),c)),i.visible=!1,{group:b(i),glint:a}}function cn(e,t,n,r){return new c({transparent:!0,premultipliedAlpha:!0,depthWrite:!!n.dark,side:2,uniforms:{...e,uGlint:t},vertexShader:`varying vec3 vRest, vPlace, vN, vV; void main() { vRest = position; vec4 w = modelMatrix * vec4(position, 1.0), v = viewMatrix * w; vPlace = w.xyz; vN = normalMatrix * normal; vV = -v.xyz; gl_Position = projectionMatrix * v; }`,fragmentShader:`
      precision highp float; varying vec3 vRest, vPlace, vN, vV; uniform float uGlint; ${R}
      void main() {
        vec2 p = vRest.xy / vec2(${n.rx.toFixed(4)}, ${n.ry.toFixed(4)}); float lean = p.x + p.y * 0.55 + ${(r*.12).toFixed(2)};
        float turned = dot(normalize(vN), normalize(vV)); float edge = pow(1.0 - abs(turned), 2.0);
        // Two window streaks that stay where the room is, so they slide when the head turns.
        float s = lean - normalize(vN).x * 2.4, streak = smoothstep(0.1, 0.16, s) * smoothstep(0.52, 0.46, s) + 0.6 * smoothstep(0.62, 0.66, s) * smoothstep(0.76, 0.72, s);
        float g = lean * 0.5 - uGlint, run = exp(-g * g * 40.0) * step(-0.99, uGlint);
        ${n.dark?`vec3 c = mix(vec3(0.012, 0.013, 0.016), vec3(0.055, 0.062, 0.07), smoothstep(0.2, -1.0, p.y)) + vec3(0.16, 0.18, 0.2) * streak * smoothstep(-0.7, 0.6, p.y) + vec3(0.9, 0.97, 1.0) * run * 0.9 + vec3(0.1, 0.35, 0.33) * edge * uRim * 0.4; float a = mix(1.0, 0.985, smoothstep(-0.2, -1.0, p.y));`:`vec3 c = vec3(0.92, 0.98, 1.0) * (streak * 0.12 + 0.03 + edge * 0.2 + run * 0.5); float a = streak * 0.05 + 0.02;`}
        gl_FragColor = vec4(c * clamp(uKey, 0.4, 1.1), a) * remains(vPlace);
      }`})}function ln(e,t,n){let r=new w,i=n?72:128,a=J(e,t,{color:new y(`#d9dcdb`),roughness:.72,side:2},{edge:.18,warm:.3,own:.86,glow:`glow += tint * (0.06 + 0.1 * pow(1.0 - facing, 3.0));`}),o=-.84,s=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},c=e=>.045+.52*s(.3,1,e)**1.25,l=e=>-.34+.5*s(.55,2.4,e),d=(e,t,n)=>{let r=t/.95;for(let e=0;e<6;e++)r=t/B(r);let i=B(r)*Math.sqrt(Math.max(0,1-r*r))+n;return[Math.sin(e)*i,t,Math.cos(e)*i]},f=(e,t,n)=>{let r=Math.min(e,Math.PI*2-e),i=o+(l(r)-o)*t,a=.013*Math.sin(r*7+1)*Math.max(0,1-t)**1.5;return d(e,i,n+.085*Math.max(0,1-t)**2.2+a)};r.add(Y(q((e,t)=>{let n=c(t);return f(n+e*(Math.PI*2-2*n),t,.03)},i,n?14:24,.02),a));let p=e=>(t,n)=>{let r=.2+t*.76,i=.05+.4*(s(0,.72,t)-.62*s(.72,1,t)),a=c(r)-.012+(e<0?1-n:n)*i,o=e<0?1-n:n;return f(e<0?Math.PI*2-a:a,r+.05*o*s(.4,.8,t),.055+.02*Math.sin(o*Math.PI))};for(let e of[1,-1])r.add(Y(q(p(e),26,8,.016),a));r.add(Y(q((e,t)=>{let n=.6,r=n+e*(Math.PI*2-2*n),i=s(0,.12,Math.min(e,1-e)),a=.035+.045*i,o=t*Math.PI,c=t<.35?t/.35*a:a-(t-.35)/.65*(a+.05+.1*i),u=t<.35?.034:.036+.034*Math.sin(Math.min(1,(t-.35)/.3)*Math.PI*.5)+.012*Math.sin(o),f=Math.min(r,Math.PI*2-r);return d(r,l(f)+c,u)},i,14,.014),a)),r.add(Y(q((e,t)=>f(1.02+(e-.5)*.36,.3+t*.42-.03*Math.sin(e*Math.PI)*(1-t),.056-.012*Math.abs(e-.5)*2),12,6,.014),a));let m=J(e,t,{color:new y(`#2cddcb`),roughness:.3,clearcoat:1},{own:.7}),h=e=>d(.96,e,.083);r.add(Y(W([h(-.56),h(-.48),h(-.41)],!1,8,8,e=>[.017*(e>.93?.6:1),.017*(e>.93?.6:1)],()=>new u(1,0,0)),m));let g=J(e,t,{color:new y(`#3a4146`),roughness:.4,clearcoat:1},{own:.8});for(let e of[-.62,-.74]){let t=d(.17,e,e<-.7?.085:.062);r.add(Y(G((e,n)=>{let r=e*Math.PI*2,i=.024*Math.sin(n*Math.PI*.5);return[t[0]+Math.cos(r)*i,t[1]+Math.sin(r)*i,t[2]+.012*Math.cos(n*Math.PI*.5)]},16,5,!0),g))}return r.visible=!1,{group:b(r),glint:{value:-9}}}export{ee as A,ae as C,M as D,N as E,te as O,ie as S,k as T,se as _,X as a,B as b,rt as c,at as d,q as f,J as g,W as h,an as i,O as j,ne as k,it as l,ot as m,ln as n,nt as o,G as p,ut as r,U as s,sn as t,Y as u,et as v,re as w,L as x,oe as y};