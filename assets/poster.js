/* The welcome poster: a pop-up card in 3D that opens once for each visitor.
 * Loaded by chatbot-widget.js only when it is needed, so other visits never download it.
 * Own small WebGL 2 stage, no library. Everything on it is a function of one number, the time.
 * Reduced motion, "Pause animations" or no WebGL: the same poster as a still picture. */
(function () {
"use strict";
if (window.RTPoster) return;
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  id() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  trs(p, rx, ry, rz, sx, sy, sz) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([(c * e + d * b * f) * sx, a * f * sx, (-d * e + c * b * f) * sx, 0, (-c * f + d * b * e) * sy, a * e * sy, (d * f + c * b * e) * sy, 0, d * a * sz, -b * sz, c * a * sz, 0, p[0], p[1], p[2], 1]);
  },
  look(e, t) { const z = nrm(sub(e, t)), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]); },
  persp(f, a, n, r) { const k = 1 / Math.tan(f * Math.PI / 360); return new Float32Array([k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); },
  ortho(s, n, r) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]); },
  at(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w, w]; }
};
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function nrm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
const mix = (a, b, k) => a + (b - a) * k;
const EASE = { in: u => u * u, io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out: k => 1 - Math.pow(1 - k, 3), lin: k => k, back: k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) };
const rgb = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

/* ---- shapes. Each gives a flat list: position 3, normal 3 ---- */
const G = {
  tri(o, a, b, c, na, nb, nc) { o.push(...a, ...na, ...b, ...(nb || na), ...c, ...(nc || na)); },
  quad(o, a, b, c, d, n) { G.tri(o, a, b, c, n); G.tri(o, a, c, d, n); },
  // a box with round edges, standing on the floor
  box(w, h, d, r = .06, s = 3) {
    const o = [], H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H) || 1e-4;
    const steps = L => { const a = []; for (let i = 0; i <= s; i++) a.push(-L + r * (1 - Math.cos(i / s * Math.PI / 2)) * 1); const b = a.map(v => -v).reverse(); return a.concat(b); };
    const put = p => { const q = p.map((v, i) => Math.max(-H[i] + r, Math.min(H[i] - r, v))), n = nrm(sub(p, q)); return [[q[0] + n[0] * r, q[1] + n[1] * r + H[1], q[2] + n[2] * r], n]; };
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, U = steps(H[u]), W = steps(H[v]);
      for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < W.length - 1; j++) {
        const f = (a, b) => { const p = [0, 0, 0]; p[ax] = sg * H[ax]; p[u] = a; p[v] = b; return put(p); };
        let A = f(U[i], W[j]), B = f(U[i + 1], W[j]), C = f(U[i + 1], W[j + 1]), D = f(U[i], W[j + 1]);
        if (sg < 0) [B, D] = [D, B];
        G.tri(o, A[0], B[0], C[0], A[1], B[1], C[1]); G.tri(o, A[0], C[0], D[0], A[1], C[1], D[1]);
      }
    }
    return o;
  },
  // a turned shape: a profile of [radius, height] spun round, smooth or with sharp rings
  turn(pr, n = 40, smooth = false) {
    const o = [], N = pr.slice(1).map((p, i) => nrm([p[1] - pr[i][1], -(p[0] - pr[i][0]), 0]));
    const V = pr.map((p, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i)]; return nrm([a[0] + b[0], a[1] + b[1], 0]); });
    for (let i = 0; i < pr.length - 1; i++) for (let k = 0; k < n; k++) {
      const a = k / n * 6.28318531, b = (k + 1) / n * 6.28318531, P = (p, t) => [p[0] * Math.cos(t), p[1], -p[0] * Math.sin(t)], Q = (m, t) => [m[0] * Math.cos(t), m[1], -m[0] * Math.sin(t)];
      const n0 = smooth ? V[i] : N[i], n1 = smooth ? V[i + 1] : N[i];
      if (pr[i][0] > 1e-5) G.tri(o, P(pr[i], a), P(pr[i], b), P(pr[i + 1], b), Q(n0, a), Q(n0, b), Q(n1, b));
      if (pr[i + 1][0] > 1e-5) G.tri(o, P(pr[i], a), P(pr[i + 1], b), P(pr[i + 1], a), Q(n0, a), Q(n1, b), Q(n1, a));
    }
    return o;
  },
  cyl(r, h, e = .04, n = 44) { return G.turn([[0, 0], [r - e, 0], [r, e], [r, h - e], [r - e, h], [0, h]], n); },
  ball(r, n = 28) { const p = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI; p.push([Math.max(0, Math.cos(a) * r), r + Math.sin(a) * r]); } return G.turn(p, n, true); },
  flat(w, d) { const o = []; G.quad(o, [-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [0, 1, 0]); return o; }
};

/* ---- things on the stage ---- */
class Node3 {
  constructor(o = {}) {
    this.kids = []; this.keys = {};
    this.b = Object.assign({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sx: 1, sy: 1, sz: 1, em: 0, a: 1, hop: 0, cr: 1, cg: 1, cb: 1 }, o);
    this.mesh = o.mesh || null; this.kind = o.kind || 0; this.dim = o.dim || 1;
    if (o.color) this.paint(o.color);
  }
  paint(h) { [this.b.cr, this.b.cg, this.b.cb] = rgb(h); return this; }
  add(...k) { for (const c of k) { c.up = this; this.kids.push(c); } return this; }
  /* change some values between two moments */
  to(v, t0, d = .6, e = "io") {
    if (v.color) { const c = rgb(v.color); v = Object.assign({}, v, { cr: c[0], cg: c[1], cb: c[2] }); delete v.color; }
    for (const k in v) { (this.keys[k] = this.keys[k] || []).push([t0, t0 + d, v[k], EASE[e]]); this.keys[k].sort((a, b) => a[0] - b[0]); }
    return this;
  }
  /* a jump in the air on the way */
  arc(h, t0, d) { (this.keys.hop = this.keys.hop || []).push([t0, t0 + d, h, null]); return this; }
  /* walk along points on the floor, a little bounce in each step, facing the way it goes */
  walk(pts, t0, speed = 2.4) {
    let t = t0, p = pts[0];
    for (const q of pts.slice(1)) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.max(.3, L / speed); this.to({ x: q[0], z: q[1] }, t, d, "io"); (this.keys.hop = this.keys.hop || []).push([t, t + d, -.07, Math.max(1, Math.round(L * 1.1))]); t += d; p = q; }
    return t;
  }
  get(k, t) {
    let v = this.b[k]; const L = this.keys[k]; if (!L) return v;
    if (k === "hop") { v = 0; for (const [a, b, h, n] of L) if (t > a && t < b) { const u = (t - a) / (b - a); v += h < 0 ? Math.abs(Math.sin(u * Math.PI * n)) * -h : Math.sin(u * Math.PI) * h; } return v; }
    for (const [a, b, w, e] of L) { if (t >= b) v = w; else { if (t > a) v = mix(v, w, e((t - a) / (b - a))); break; } }
    return v;
  }
  world(t) { const m = this.local(t); return this.up ? M4.mul(this.up.world(t), m) : m; }
  local(t) { const g = k => this.get(k, t), s = g("s"); return M4.trs([g("x"), g("y") + g("hop"), g("z")], g("rx"), g("ry"), g("rz"), s * g("sx"), s * g("sy"), s * g("sz")); }
}

const VS = `#version 300 es
in vec3 p; in vec3 n; uniform mat4 M, VP, L; out vec3 w; out vec3 o; out vec4 l; out vec3 q;
void main(){ vec4 a = M*vec4(p,1.); w=a.xyz; q=p; o=mat3(M)*n; l=L*vec4(w+normalize(o)*.03,1.); gl_Position=VP*a; }`;
const FS = `#version 300 es
#define R 3
precision highp float; in vec3 w; in vec3 o; in vec4 l; in vec3 q; out vec4 f;
uniform vec3 C, E, S, Sk, Gr, Su; uniform float em, al, dark; uniform int kind; uniform highp sampler2DShadow sh;
float lit(){ vec3 c=l.xyz/l.w*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.; float s=0.; for(int i=-R;i<=R;i++) for(int j=-R;j<=R;j++) s+=texture(sh, vec3(c.xy+vec2(i,j)*1.35/2048., c.z-.0012)); return s/float((2*R+1)*(2*R+1)); }
void main(){
  vec3 N=normalize(o), V=normalize(E-w); if(!gl_FrontFacing && kind!=0) N=-N;
  if(kind==3){ float r=length(q.xz)*2.; float k=pow(max(0.,1.-r),2.2)*al; f=vec4(C*0.+k*C,k*(1.-em)); return; }               // soft light or soft shade on the floor
  float s=lit(), d=max(dot(N,S),0.);
  if(kind==1){ float k=(1.-s*smoothstep(0.,.25,d))*dark*al; f=vec4(vec3(.05,.06,.16)*k,k); return; }                              // the floor: only the shadow
  vec3 H=normalize(S+V); float sp=pow(max(dot(N,H),0.),48.)*.22*s; float fr=pow(1.-max(dot(N,V),0.),3.);
  if(kind==2){ float k=clamp((.10+fr*.62)*al,0.,1.); f=vec4(pow(C*1.05+sp*2.,vec3(1./2.2))*k,k); return; }                      // glass
  vec3 amb=mix(Gr,Sk,N.y*.5+.5); float g=mix(.74,1.,smoothstep(0.,.55,w.y));
  vec3 c=C*(amb*g+Su*d*s)+sp*Su*.6+fr*Sk*.10; c=mix(c,C*1.25+.03,em);
  c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.6); f=vec4(pow(c,vec3(1./2.2))*al,al);
}`;
const VD = `#version 300 es
in vec3 p; uniform mat4 M, L; void main(){ gl_Position=L*M*vec4(p,1.); }`, FD = `#version 300 es
precision mediump float; out vec4 f; void main(){ f=vec4(1.); }`;

class Stage {
  constructor(cv, o) {
    this.cv = cv; this.o = Object.assign({ yaw: .5, pitch: .5, dist: 22, fov: 26, target: [0, .6, 0], fitW: 15, fitH: 8 }, o);
    this.gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.keep });
    this.root = new Node3(); this.cam = new Node3(); this.tags = []; this.dyaw = 0; this.dpitch = 0; this.cache = new Map();
    if (!this.gl) return;
    const gl = this.gl, mk = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "n"); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    this.A = mk(VS, o.light ? FS.replace("#define R 3", "#define R 1") : FS); this.D = mk(VD, FD);
    this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tx, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  vao(m) {
    let v = this.cache.get(m); if (v) return v; const gl = this.gl; v = { a: gl.createVertexArray(), n: m.length / 6 }; gl.bindVertexArray(v.a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); this.cache.set(m, v); return v;
  }
  camera(W, H, t = 0) {
    const k = n => this.cam.get(n, t);
    const o = this.o, a = W / H, tf = Math.tan(o.fov * Math.PI / 360), dist = Math.max(o.fitH / (2 * tf), o.fitW / (2 * tf * a)) + 3;
    const y = o.yaw + this.dyaw + k("ry"), p = Math.max(.12, Math.min(1.45, o.pitch + this.dpitch + k("rx"))), D = dist / k("s"), T = [o.target[0] + k("x"), o.target[1] + k("y"), o.target[2] + k("z")], e = [T[0] + Math.sin(y) * Math.cos(p) * D, T[1] + Math.sin(p) * D, T[2] + Math.cos(y) * Math.cos(p) * D];
    return { e, vp: M4.mul(M4.persp(o.fov, a, 1, 120), M4.look(e, T)) };
  }
  draw(t) {
    const gl = this.gl, cv = this.cv, W = cv.clientWidth, H = cv.clientHeight, r = Math.min(this.o.dpr || window.devicePixelRatio || 1, this.o.maxDpr || 2); if (!W || !H) return;
    const cam = this.camera(W, H, t);
    if (gl) {
      if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
      const night = this.o.night, S = nrm(night ? [-.55, .9, .5] : [-.5, 1, .62]), L = M4.mul(M4.ortho(this.o.reach || 11, 1, 60), M4.look([S[0] * 26, S[1] * 26, S[2] * 26], [0, 0, 0])), list = [], glass = [], floor = [];
      (function go(n, m, al) { const a = al * n.get("a", t); if (a < .004) return; const k = M4.mul(m, n.local(t)); if (n.mesh) (n.kind === 0 ? (a > .995 ? list : glass) : n.kind === 2 ? glass : floor).push([n, k, a]); for (const c of n.kids) go(c, k, a); })(this.root, M4.id(), 1);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.D.p); gl.uniformMatrix4fv(this.D.u.L, false, L); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      for (const [n, m, a] of list.concat(glass.filter(g => g[0].kind === 0 && g[2] > .5))) { const v = this.vao(n.mesh); gl.bindVertexArray(v.a); gl.uniformMatrix4fv(this.D.u.M, false, m); gl.drawArrays(gl.TRIANGLES, 0, v.n); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = this.A.u; gl.useProgram(this.A.p); gl.uniformMatrix4fv(u.VP, false, cam.vp); gl.uniformMatrix4fv(u.L, false, L); gl.uniform3fv(u.E, cam.e); gl.uniform3fv(u.S, S); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.uniform1i(u.sh, 0);
      gl.uniform3fv(u.Sk, night ? [.20, .24, .46] : [.60, .64, .74]); gl.uniform3fv(u.Gr, night ? [.07, .07, .16] : [.40, .39, .46]); gl.uniform3fv(u.Su, night ? [.30, .36, .62] : [.72, .69, .63]); gl.uniform1f(u.dark, night ? .55 : .30);
      const put = ([n, m, a]) => { const v = this.vao(n.mesh); gl.bindVertexArray(v.a); gl.uniformMatrix4fv(u.M, false, m); const q = night ? n.dim : 1; gl.uniform3f(u.C, n.get("cr", t) * q, n.get("cg", t) * q, n.get("cb", t) * q); gl.uniform1f(u.em, n.get("em", t)); gl.uniform1f(u.al, a); gl.uniform1i(u.kind, n.kind); gl.drawArrays(gl.TRIANGLES, 0, v.n); };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); floor.forEach(put); gl.depthMask(true);
      gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); list.forEach(put); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND); const far = g => { const p = M4.at(cam.vp, [g[1][12], g[1][13], g[1][14]]); return p[3]; }; glass.sort((a, b) => far(b) - far(a)); gl.depthMask(false); gl.enable(gl.CULL_FACE); glass.forEach(put); gl.disable(gl.CULL_FACE); gl.depthMask(true);
    }
  }
}
const INK = "#26305a", VIOLET = "#6b46e5", GREY = "#a9afc2", LIGHT = "#c9f5ff", DEAD = "#5a6078", N = o => new Node3(o);
const join = (...p) => { const o = []; for (const [m, x, y, z] of p) for (let i = 0; i < m.length; i += 6) o.push(m[i] + x, m[i + 1] + y, m[i + 2] + z, m[i + 3], m[i + 4], m[i + 5]); return o; };
const soft = (w, d, k, c, em) => N({ mesh: G.flat(1, 1), kind: 3, sx: w, sz: d, y: .015, a: k, em: em || 0, color: c || "#141a3c" });
const OFF = 2.1, FROM = 3.4, TO = 7.2, END = 9, REST = 8.8;
function scene(st) {
  const R = st.root, body = join([G.box(.74, .66, .6, .16), 0, .1, 0], [G.box(.82, .58, .66, .17), 0, .82, 0]), dark = join([G.cyl(.3, .1, .04, 24), 0, 0, 0], [G.box(.62, .3, .1, .05), 0, .94, .29], [G.cyl(.028, .22, .01, 8), 0, 1.38, 0]), lamp = join([G.ball(.062, 10), -.15, 1.025, .335], [G.ball(.062, 10), .15, 1.025, .335], [G.ball(.075, 12), 0, 1.58, 0]), shadow = G.flat(1, 1);
  const bot = p => { const r = N(p), q = N({}); r.a = N({ mesh: body, color: VIOLET }); r.c = N({ mesh: lamp, em: 1, color: LIGHT }); q.add(r.a, N({ mesh: dark, color: INK }), r.c); r.q = q; r.add(N({ mesh: shadow, kind: 3, sx: 1.5, sz: 1.4, y: .012, a: .34, color: "#141a3c" }), q); return r; };
  const pop = (n, t) => { n.b.s = .001; n.to({ s: 1.18 }, t, .22, "out").to({ s: 1 }, t + .22, .16); };
  R.add(N({ mesh: shadow, kind: 1, sx: 60, sz: 60 }));
  for (let r = 0; r < 5; r++) for (let c = -4; c <= 4; c++) {
    if (r < 2 && !c) continue;
    const b = bot({ x: c * 1.72, z: 1.1 - r * 1.85, ry: .02 * c }), t = OFF + (4 - r) * .15 + (c + 4) * .07; R.add(b); pop(b, .45 + r * .07 + Math.abs(c) * .05);
    b.a.to({ color: GREY }, t, .28); b.c.to({ color: DEAD, em: 0 }, t, .2); b.q.to({ rx: .13 }, t, .45);
  }
  // the one that kept working: it looks left, looks right, and carries on
  const a = bot({ x: 0, z: .9, ry: .04 }); pop(a, .9); const g = soft(2.9, 2.9, .55, "#ffffff", .8); g.to({ a: 0 }, 5.2, .9); a.add(g); R.add(a);
  a.to({ ry: -.62 }, 3.5, .4).to({ ry: .66 }, 4.2, .5).to({ ry: .06 }, 5, .35); a.walk([[0, .9], [.04, 3.9]], 5.2, 2.1); a.to({ s: 1.62 }, 5.2, 1.45, "lin"); a.q.to({ rz: -.05 }, 7, .3); a.arc(.4, 7.2, .42);
  a.c.to({ em: .2 }, 3.2, .1).to({ em: 1 }, 3.4, .15);
  const p = N({ x: .1, y: .1, z: .52, rx: -.3 }), s = .86; p.b.s = .001; p.to({ s: s * 1.2 }, 6.55, .2, "out").to({ s }, 6.75, .15);
  p.add(N({ mesh: G.box(.62, .74, .05, .03), color: "#ffffff" }), ...[.56, .44, .32].map((y, i) => N({ mesh: G.box(i ? .4 : .24, .045, .02, .008), x: i ? 0 : -.08, y, z: .035, color: i ? "#c2cbe2" : "#16a374" })), N({ mesh: G.box(.18, .09, .02, .008), x: .1, y: .1, z: .035, color: "#16a374" })); a.add(p);
}
const VIEW = { yaw: .12, pitch: .42, fov: 20, target: [0, 2.35, .7], fitW: 8.4, fitH: 8.1, reach: 12, light: 1 };
const calm = () => document.documentElement.classList.contains("motion-off") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const I = d => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const ICON = { x: I('<path d="M6 6l12 12M18 6L6 18"/>'), pause: I('<path d="M9 6v12M15 6v12"/>'), again: I('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>') };
let D = null, back = null;

function open(o) {
  if (D) return; o = o || {}; back = document.activeElement;
  if (!document.getElementById("po-css")) { const l = document.createElement("link"); l.id = "po-css"; l.rel = "stylesheet"; l.href = "/assets/poster.css?v=20261227b"; l.onload = l.onerror = () => show(o); document.head.appendChild(l); } else show(o);
}
function show(o) {
  if (D) return;
  D = document.createElement("div"); D.className = "po"; D.setAttribute("role", "dialog"); D.setAttribute("aria-modal", "true"); D.setAttribute("aria-labelledby", "po-t"); D.setAttribute("aria-describedby", "po-d");
  D.innerHTML = '<div class="po-stage"><div class="po-card"><div class="po-words"><p class="po-k">New: agent token lab</p><h2 id="po-t">The agent that kept working</h2>' +
    '<p class="po-s" aria-hidden="true">The admin window had closed. The agent was still admin <b><span class="po-n">290</span> seconds later.</b></p><p id="po-d" class="po-sr">The admin window had closed. The agent was still admin 290 seconds later. The picture shows rows of robots that are switched off. One violet robot at the front is still awake and holds an invoice.</p>' +
    '<p class="po-go"><a class="po-a" href="/agent-token-lab/">Watch it in 3D</a><a class="po-b" href="/agent-token-lab/book/">Free book</a></p></div>' +
    '<div class="po-pic" aria-hidden="true"><img src="/assets/poster-agent.webp" width="960" height="950" alt=""><canvas></canvas></div>' +
    '<div class="po-tools"><button type="button" class="po-play"></button><button type="button" class="po-x" aria-label="Close the poster">' + ICON.x + "</button></div></div></div>";
  document.body.appendChild(D); document.documentElement.classList.add("po-open");
  const q = s => D.querySelector(s), card = q(".po-card"), cv = q("canvas"), num = q(".po-n"), play = q(".po-play"), still = calm();
  let st = null, t = o.at != null ? o.at : still ? REST : 0, on = !still && o.at == null, last = 0, raf = 0, px = 0, py = 0, x = 0, y = 0, slow = 0, n = 0;
  try { st = new Stage(cv, VIEW); if (!st.gl) st = null; else scene(st); } catch (e) { st = null; }
  if (!st) { D.classList.add("po-flat"); on = false; t = REST; }
  const label = () => { const w = on ? "Pause the animation" : "Play the animation again"; play.innerHTML = on ? ICON.pause : ICON.again; play.setAttribute("aria-label", w); play.title = w; };
  play.hidden = !st; label();
  const paint = () => {
    num.textContent = Math.round(290 * Math.max(0, Math.min(1, (t - FROM) / (TO - FROM))));
    D.classList.toggle("po-late", t > OFF + .3);
    if (!still) card.style.setProperty("--ry", (x * 7).toFixed(2) + "deg"), card.style.setProperty("--rx", (-y * 5).toFixed(2) + "deg");
    if (st) { st.dyaw = x * .2; st.dpitch = y * .06; st.draw(t); }
  };
  const tick = now => {
    raf = 0; if (!D) return; const d = Math.min(.05, (now - last) / 1000 || .016), gap = now - last; last = now;
    if (on) { t += d; if (t >= END) { t = END; on = false; label(); } }
    if (n < 60 && gap > 0 && gap < 400) { n++; slow += gap; if (n === 24 && slow / n > 42 && st) st.o.maxDpr = 1; }
    const sway = on && !px && !py ? Math.sin(t * .9) * .55 : px; x += (sway - x) * .09; y += (py - y) * .09; paint();
    if (on || Math.abs(sway - x) > .004 || Math.abs(py - y) > .004) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && D) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const move = e => { if (e.pointerType === "touch" || still) return; px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; wake(); };
  play.onclick = () => { on = !on; if (on && t >= END) t = 1.3; else if (on && still) t = 1.3; label(); wake(); };
  const keys = e => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (/^(Arrow|Page|Home|End)/.test(e.key)) { e.preventDefault(); return; }
    if (e.key !== "Tab") return; const f = [...D.querySelectorAll("a,button:not([hidden])")], i = f.indexOf(document.activeElement);
    if (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  };
  for (const k of ["wheel", "touchmove"]) D.addEventListener(k, e => { if (e.cancelable && !(e.touches && e.touches.length > 1)) e.preventDefault(); }, { passive: false }); // the page behind stays where it is
  D.addEventListener("pointermove", move); D.addEventListener("click", e => { if (!e.target.closest(".po-card")) close(); }); q(".po-x").onclick = close;
  document.addEventListener("keydown", keys, true); addEventListener("resize", wake); D.bye = () => { document.removeEventListener("keydown", keys, true); removeEventListener("resize", wake); cancelAnimationFrame(raf); if (st) { const k = st.gl.getExtension("WEBGL_lose_context"); if (k) k.loseContext(); } };
  cv.addEventListener("webglcontextlost", () => { if (D) D.classList.add("po-flat"); });
  for (const k of document.body.children) if (k !== D && !k.inert && !/^(SCRIPT|STYLE|LINK)$/.test(k.tagName)) { k.inert = true; k.dataset.poInert = ""; }
  D.offsetWidth; D.classList.add("po-in"); paint(); wake(); q(".po-x").focus({ preventScroll: true });
}
function close() {
  if (!D) return; const d = D; D = null; d.bye(); d.classList.remove("po-in"); d.classList.add("po-out"); document.documentElement.classList.remove("po-open");
  document.querySelectorAll("[data-po-inert]").forEach(k => { k.inert = false; delete k.dataset.poInert; }); setTimeout(() => d.remove(), 320);
  if (back && back !== document.body && back.focus) back.focus({ preventScroll: true }); document.dispatchEvent(new Event("rt-poster-closed"));
}
window.RTPoster = { open, close };
})();
