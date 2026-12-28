/* The 14 scenes of part two. Own 3D engine, no library, nothing loaded from elsewhere. Made by scripts/build-agent-part-two.py */
"use strict";
(() => {
window.LIVE = true;
/* A small 3D stage. WebGL 2, no library. Everything on it is a function of one number, the time,
 * so the same scene plays as an animation, stops at any step, and gives the still pictures for the book. */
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
  dome(r, h, n = 48) { const p = [[r, 0], [r, h - r]]; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; p.push([Math.max(0, Math.cos(a) * r), h - r + Math.sin(a) * r]); } return G.turn(p, n, true); },
  ring(R, r, n = 48, m = 14) {
    const o = []; const P = (i, j) => { const a = i / n * 6.28318531, b = j / m * 6.28318531, c = R + Math.cos(b) * r; return [[c * Math.cos(a), Math.sin(b) * r, -c * Math.sin(a)], [Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)]]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); G.tri(o, A[0], B[0], C[0], A[1], B[1], C[1]); G.tri(o, A[0], C[0], D[0], A[1], C[1], D[1]); }
    return o;
  },
  // a wall with a round-topped opening. The opening runs along x
  arch(w, h, d, ow, oh, n = 20) {
    const o = [], R = ow / 2, sp = oh - R, X = d / 2;
    const pt = []; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; pt.push([Math.cos(a) * R, sp + Math.sin(a) * R]); }
    for (const s of [1, -1]) {
      const q = (a, b, c, e) => s > 0 ? G.quad(o, a, b, c, e, [1, 0, 0]) : G.quad(o, e, c, b, a, [-1, 0, 0]);
      const P = (z, y) => [s * X, y, -z];
      q(P(-w / 2, 0), P(-R, 0), P(-R, h), P(-w / 2, h)); q(P(R, 0), P(w / 2, 0), P(w / 2, h), P(R, h));
      for (let i = 0; i < n; i++) q(P(...pt[i]), P(...pt[i + 1]), P(pt[i + 1][0], h), P(pt[i][0], h));
    }
    const In = (a, b) => { const nn = nrm([0, -(b[0] - a[0]), 0]), t = nrm([0, (a[0] - b[0]), -(b[1] - a[1])]); const m = [0, -Math.abs(b[0] - a[0]) || 0, 0]; const g = nrm([0, -((a[1] + b[1]) / 2 - sp), (a[0] + b[0]) / 2]); void nn; void t; void m; G.quad(o, [X, a[1], -a[0]], [-X, a[1], -a[0]], [-X, b[1], -b[0]], [X, b[1], -b[0]], g); };
    for (let i = 0; i < n; i++) In(pt[i], pt[i + 1]);
    G.quad(o, [X, 0, R], [-X, 0, R], [-X, sp, R], [X, sp, R], [0, 0, -1]); G.quad(o, [-X, 0, -R], [X, 0, -R], [X, sp, -R], [-X, sp, -R], [0, 0, 1]);
    G.quad(o, [-X, 0, w / 2], [X, 0, w / 2], [X, h, w / 2], [-X, h, w / 2], [0, 0, 1]); G.quad(o, [X, 0, -w / 2], [-X, 0, -w / 2], [-X, h, -w / 2], [X, h, -w / 2], [0, 0, -1]);
    G.quad(o, [-X, h, w / 2], [X, h, w / 2], [X, h, -w / 2], [-X, h, -w / 2], [0, 1, 0]);
    return o;
  },
  // the lit edge of that opening
  trim(ow, oh, t, d, n = 24) {
    const o = [], R = ow / 2, sp = oh - R, p = [[-R, 0]]; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; p.push([Math.cos(a) * R, sp + Math.sin(a) * R]); } p.push([R, 0]);
    const q = p.map(([z, y]) => y <= sp ? [z + Math.sign(z) * t, y] : [z * (R + t) / R, sp + (y - sp) * (R + t) / R]);
    for (const s of [1, -1]) for (let i = 0; i < p.length - 1; i++) { const f = a => [s * d / 2, a[1], -a[0]], Q = [f(p[i]), f(p[i + 1]), f(q[i + 1]), f(q[i])]; G.quad(o, ...(s > 0 ? Q : Q.reverse()), [s, 0, 0]); }
    return o;
  },
  flat(w, d) { const o = []; G.quad(o, [-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [0, 1, 0]); return o; },
  arrow(l, w) { const o = [], n = [0, 1, 0]; G.tri(o, [-l / 2, 0, w / 2], [l / 2, 0, 0], [0 - l / 6, 0, 0], n); G.tri(o, [-l / 2, 0, -w / 2], [-l / 6, 0, 0], [l / 2, 0, 0], n); return o; }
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
  /* words that follow a thing: text is real text on the page, never part of the picture */
  tag(node, el, up = 0) { this.tags.push({ node, el, up }); return el; }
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
    this.at = this.tags.map(({ node, el, up }) => { const m = node.world(t), p = M4.at(cam.vp, [m[12], m[13] + up, m[14]]), x = (p[0] * .5 + .5) * W, y = (.5 - p[1] * .5) * H; let a = 1; for (let q = node; q; q = q.up) a *= q.get("a", t); if (el) { if (x < 34 || x > W - 34 || y < 14 || y > H - 4) a = 0; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; el.style.opacity = a < .02 ? 0 : a; el.style.visibility = a < .02 ? "hidden" : ""; } return { x: x / W, y: y / H, a }; });
  }
}

/* The things that stand on the stage. One look for all seventeen cases:
 * white card for buildings, and colour only for who is acting.
 * violet = an agent, orange = a person, green = a service, blue = the sign-in server, red = refused */
const COL = { card: "#eef1f8", card2: "#dfe4f0", dark: "#26305a", agent: "#6b46e5", agentOff: "#a9afc2", person: "#f08a24", service: "#16a374", gate: "#2f6fed", bad: "#e03a55", ok: "#16a374", line: "#c9d1e4", glass: "#ffd3ea", skin: "#ffd9b0", store: "#e8479c", gateWall: "#d3e2ff", shopWall: "#cdf3e1", lane: "#ffffff" };
const N = o => new Node3(o);
const shade = (w, d, k = .34) => N({ mesh: SH.flat, kind: 3, sx: w, sz: d, y: .012, a: k, color: "#141a3c" });
const glow = (w, d, c, k = .5) => N({ mesh: SH.flat, kind: 3, sx: w, sz: d, y: .02, a: k, em: .8, color: c });
const SH = {
  flat: G.flat(1, 1), body: G.box(.74, .66, .6, .16), head: G.box(.82, .58, .66, .17), visor: G.box(.62, .3, .1, .05), eye: G.ball(.062, 16), stick: G.cyl(.028, .22, .01, 12), bulb: G.ball(.075, 18), foot: G.cyl(.3, .1, .04, 32),
  pawn: G.turn([[0, 0], [.4, 0], [.42, .04], [.4, .1], [.3, .16], [.24, .36], [.19, .74], [.2, .84], [0, .86]], 40), neck: G.cyl(.23, .07, .03, 32), face: G.ball(.27, 28),
  coin: G.cyl(.24, .07, .025, 36), slot: G.box(.24, .1, .02, .01), plate: G.box(1, .1, 1, .04)
};
/* an agent: a small robot. It knows how to wake, go grey, and be refused */
function robot(p = {}) {
  const r = N(p), look = N({ y: .02 }); r.look = look;
  r.foot = N({ mesh: SH.foot, color: COL.dark }); r.body = N({ mesh: SH.body, y: .1, color: COL.agent }); r.head = N({ mesh: SH.head, y: .82, color: COL.agent });
  r.visor = N({ mesh: SH.visor, y: .94, z: .29, color: "#161c3d" }); r.eyes = [-.15, .15].map(x => N({ mesh: SH.eye, x, y: 1.025, z: .335, em: 1, color: "#bff3ff" }));
  r.st = N({ mesh: SH.stick, y: 1.38, color: COL.dark }); r.bulb = N({ mesh: SH.bulb, y: 1.58, em: .9, color: "#bff3ff" });
  look.add(r.foot, r.body, r.head, r.visor, ...r.eyes, r.st, r.bulb); r.add(shade(1.5, 1.4), look);
  const paint = (c, e, t, d) => { for (const n of [r.body, r.head]) n.to({ color: c }, t, d); for (const n of [...r.eyes, r.bulb]) n.to({ color: e, em: e === "#5a6078" ? 0 : 1 }, t, d); };
  r.off = (t, d = .5) => { paint(COL.agentOff, "#5a6078", t, d); look.to({ rx: .13 }, t, d); return r; };
  r.wake = (t, d = .5) => { paint(COL.agent, "#bff3ff", t, d); look.to({ rx: 0 }, t, d); return r; };
  r.no = (t) => { for (const n of [r.body, r.head]) { n.to({ color: COL.bad }, t, .15); } look.to({ rz: .13 }, t, .1).to({ rz: -.13 }, t + .1, .14).to({ rz: 0 }, t + .24, .14); return r; };
  return r;
}
function person(p = {}, col = COL.person) { const r = N(p); r.add(shade(1.3, 1.3), N({ mesh: SH.pawn, color: col }), N({ mesh: SH.neck, y: .84, color: "#ffffff" }), N({ mesh: SH.face, y: .9, color: COL.skin })); return r; }
/* the sign-in server: a gate with a light over the opening. Things pass along x */
function gate(p = {}) {
  const r = N(p), w = 5.3; r.lamp = N({ mesh: G.trim(4.0, 2.4, .12, 1.36), em: 1, color: COL.gate }); r.wall = N({ mesh: G.arch(w, 3.0, 1.3, 4.0, 2.4), color: COL.gateWall }); r.cap = N({ mesh: G.box(1.62, .26, w + .34, .08), y: 3.0, color: COL.gate });
  r.sill = glow(3.6, 4.6, COL.gate, .22); r.add(shade(3.2, 6.8, .4), r.sill, r.wall, r.lamp, r.cap); return r;
}
/* the service the agents work for */
function shop(p = {}) {
  const r = N(p); r.add(shade(4.4, 4.8, .42), N({ mesh: G.box(2.5, 2.3, 3.2, .1), color: COL.shopWall }), N({ mesh: G.box(2.8, .28, 3.5, .08), y: 2.3, color: COL.service }), N({ mesh: G.box(.12, 1.25, .95, .05), x: -1.24, y: .02, color: COL.dark }),
    ...[-1, 1].map(s => N({ mesh: G.box(.1, .6, .62, .04), x: -1.24, y: 1.05, z: s * 1.02, em: .55, color: "#bfeedd" })), N({ mesh: G.box(.9, .06, 1.25, .03), x: -1.6, y: 1.42, rz: .16, color: COL.service }),
    // a paper invoice on the roof, so the building says what it is
    N({ x: .1, y: 2.58, ry: -.5 }).add(N({ mesh: G.box(1.06, 1.3, .09, .04), rx: -.12, color: "#ffffff" }), ...[1.0, .8, .6].map((y, i) => N({ mesh: G.box(i ? .7 : .42, .07, .03, .01), x: i ? 0 : -.14, y, z: .07 - y * .12, color: i ? COL.line : COL.service })), N({ mesh: G.box(.3, .13, .03, .01), x: .2, y: .22, z: .045, color: COL.service })));
  return r;
}
/* a glass case that holds a copy of how things were */
function dome(p = {}) {
  const r = N(p); r.base = N({ mesh: G.cyl(1.75, .34, .08, 64), color: COL.store }); r.floor = N({ mesh: G.cyl(1.5, .03, .01, 64), y: .34, color: "#ffe3f0" }); r.rim = N({ mesh: G.ring(1.6, .05, 72, 10), y: .36, em: .8, color: "#ffffff" }); r.glass = N({ mesh: G.dome(1.52, 2.0, 64), kind: 2, y: .34, color: COL.glass });
  r.inside = N({ y: .36 }); r.add(shade(4.8, 4.8, .4), r.base, r.floor, r.rim, r.inside, r.glass); return r;
}
/* a list on a stand */
function board(p = {}, rows = 4) {
  const r = N(p); r.rows = []; const page = N({ y: .62, rx: -.2 }); page.add(N({ mesh: G.box(1.9, 2.0, .12, .06), color: "#ffffff" }), N({ mesh: G.box(.7, .2, .2, .06), y: 1.9, color: COL.person }));
  const gap = rows > 4 ? .34 : .4; for (let i = 0; i < rows; i++) { const y = 1.5 - i * gap, mark = N({ x: -.62, y, z: .1, s: .001 }); mark.add(...[.785, -.785].map(a => N({ mesh: G.box(.28, .07, .05, .02), rz: a, y: .02, color: COL.bad }))); page.add(N({ mesh: G.box(.95, .11, .04, .02), x: .22, y, z: .07, color: COL.agentOff }), mark); r.rows.push(mark); }
  r.add(shade(2.8, 2, .36), ...[-.7, .7].map(x => N({ mesh: G.cyl(.05, .8, .02, 14), x, z: -.08, color: COL.dark })), page); return r;
}
/* a yes from a person, carried by an agent */
function yes(p = {}) { const r = N(p); r.add(N({ mesh: SH.coin, rx: 1.57, color: COL.person, em: .25 }), N({ mesh: SH.slot, y: -.05, z: .08, rz: .785, x: .035, color: "#ffffff" }), N({ mesh: G.box(.13, .1, .02, .01), x: -.075, y: -.075, z: .08, rz: -.785, color: "#ffffff" })); return r; }
/* wires that carry small lights */
const span = P => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function trip(n, P, t, speed) { let u = t; n.to({ x: P[0][0], z: P[0][1] }, u - .001, .001, "lin"); for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / speed; n.to({ x: P[i][0], z: P[i][1] }, u, d, "lin"); u += d; } return u; }
function pulses(R, P, o = {}) { const L = span(P), v = o.speed || 2.6, every = o.gap || 2.4, T = L / v, to = o.to || 30, k = Math.max(1, Math.ceil(T / every)); for (let j = 0; j < k; j++) { const q = N({ mesh: G.ball(o.r || .16, 14), x: P[0][0], z: P[0][1], y: o.y ?? .06, em: .9, color: o.c || "#ffffff", a: 0 }); R.add(q); for (let t = (o.from || 0) + j * every; t + T < to; t += k * every) { q.to({ a: 1 }, t, .05); trip(q, P, t, v); q.to({ a: 0 }, t + T - .05, .05); } } }
function lane(x0, x1, z, k = 5) { const r = N(); if (window.LIVE) pulses(r, [[x0, z], [x1, z]], { to: 32, gap: 1.9, speed: 1.9, c: "#ffd23f", y: .07, r: .1 }); r.add(N({ mesh: G.box(x1 - x0, .03, .5, .015), x: (x0 + x1) / 2, z, y: -.012, dim: .2, color: COL.lane })); for (let i = 0; i < k; i++) r.add(N({ mesh: ARROW, x: x0 + (i + .5) * (x1 - x0) / k, z, y: .028, dim: .3, color: "#8f7bea" })); return r; }
const ARROW = G.arrow(.34, .3);

/* ground that tells the places apart, and a little life around it */
function yard(x, z, w, d, c, p = {}) { return N({ mesh: G.box(w, .16, d, .075, 4), x, y: -.18, z, dim: .55, color: c, ...p }); }
function tree(x, z, s = 1, c = "#2fb36f") { const r = N({ x, z, s }); r.add(shade(1.5, 1.5, .34), N({ mesh: G.cyl(.09, .6, .02, 14), color: "#9a6a43" }), N({ mesh: G.ball(.46, 26), y: .42, color: c }), N({ mesh: G.ball(.32, 22), y: .98, color: c })); return r; }
function flag(x, z, c, h = 1.5) { const r = N({ x, z }); r.add(N({ mesh: G.cyl(.04, h, .01, 12), color: "#ffffff" }), N({ mesh: G.box(.62, .38, .04, .015), x: .33, y: h - .42, color: c })); return r; }
function book(p = {}, c = COL.store) { const r = N(p); r.add(N({ mesh: G.box(1.1, .1, .84, .03), color: c }), N({ mesh: G.box(1.02, .16, .76, .02), y: .1, color: "#ffffff" }), N({ mesh: G.box(1.1, .1, .84, .03), y: .26, color: c }), N({ mesh: G.box(.5, .03, .12, .01), y: .355, z: -.12, color: "#ffffff" })); return r; }
/* ---- more things for the other cases ---- */
function join(...p) { const o = []; for (const [m, x = 0, y = 0, z = 0] of p) for (let i = 0; i < m.length; i += 6) o.push(m[i] + x, m[i + 1] + y, m[i + 2] + z, m[i + 3], m[i + 4], m[i + 5]); return o; }
const MINI = { a: join([G.box(.74, .66, .6, .16, 2), 0, .1, 0], [G.box(.82, .58, .66, .17, 2), 0, .82, 0]), b: join([G.cyl(.3, .1, .04, 16)], [G.box(.62, .3, .1, .05, 1), 0, .94, .29], [G.cyl(.028, .22, .01, 6), 0, 1.38, 0]), c: join([G.ball(.062, 8), -.15, 1.025, .335], [G.ball(.062, 8), .15, 1.025, .335], [G.ball(.075, 8), 0, 1.58, 0]) };
/* the same robot in three pieces, for crowds */
function mini(p = {}) { const r = N(p); r.a = N({ mesh: MINI.a, color: COL.agent }); r.c = N({ mesh: MINI.c, em: 1, color: "#bff3ff" }); r.add(r.a, N({ mesh: MINI.b, color: COL.dark }), r.c); r.off = t => { r.a.to({ color: COL.agentOff }, t, .3); r.c.to({ color: "#5a6078", em: 0 }, t, .3); return r; }; return r; }
/* a gold key: an admin right */
function key(p = {}) { const r = N(p), k = N({ rx: 1.57, y: .1 }), c = "#ffc21a"; k.add(N({ mesh: G.ring(.2, .065, 30, 12), em: .3, color: c })); r.add(k, N({ mesh: G.box(.09, .52, .09, .03), y: -.62, em: .3, color: c }), N({ mesh: G.box(.2, .09, .08, .02), x: .12, y: -.6, em: .3, color: c }), N({ mesh: G.box(.15, .09, .08, .02), x: .1, y: -.42, em: .3, color: c })); return r; }
/* a clock on a stand. hand(from, to, t, d) turns the hand, in full turns */
function clock(p = {}) {
  const r = N(p), f = N({ y: 1.75, rx: 1.2 }); r.face = N({ mesh: G.cyl(1.12, .22, .06, 56), color: "#ffffff" }); r.rim = N({ mesh: G.ring(1.12, .1, 64, 12), y: .12, color: COL.person }); r.hand = N({ y: .26 });
  r.hand.add(N({ mesh: G.box(.1, .05, .86, .02), z: -.4, color: COL.dark }), N({ mesh: G.cyl(.12, .09, .02, 20), color: COL.dark })); f.add(r.face, r.rim, r.hand, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => N({ mesh: G.box(.07, .04, i % 2 ? .1 : .2, .01), y: .22, x: Math.sin(i * .7854) * .88, z: Math.cos(i * .7854) * .88, ry: i * .7854, color: COL.agentOff })));
  r.add(shade(2.6, 1.8, .36), N({ mesh: G.cyl(.09, .8, .03, 16), color: COL.dark }), N({ mesh: G.cyl(.55, .1, .04, 30), color: COL.dark }), f); r.turn = (k, t, d) => r.hand.to({ ry: -k * 6.28318 }, t, d, "lin"); return r;
}
function database(p = {}, c = COL.gate, h = 3, w = .8) { const r = N(p); r.discs = []; r.add(shade(w * 3.1, w * 3.1, .4)); for (let i = 0; i < h; i++) { const d = N({ mesh: G.cyl(w, .46, .1, 40), y: i * .52, color: "#ffffff" }), b = N({ mesh: G.cyl(w * 1.012, .14, .02, 40), y: i * .52 + .16, color: c }); r.discs.push(b); r.add(d, b); } r.tint = (col, t) => { r.discs.forEach(b => b.to({ color: col }, t, .25)); return r; }; return r; }
function factory(p = {}) {
  const r = N(p); r.body = N({ mesh: G.box(2.9, 1.9, 3.0, .1), color: "#ffe2a6" }); r.roof = [-1, 0, 1].map(i => N({ mesh: G.box(.9, .62, 3.04, .06), x: i * .95, y: 1.9, rz: .24, color: "#f08a24" })); r.chim = N({ mesh: G.cyl(.26, 1.5, .05, 24), x: -.95, y: 2.1, z: -.9, color: COL.dark }); r.mouth = N({ mesh: G.box(.1, 1.45, 1.5, .05), x: 1.44, y: .04, color: COL.dark }); r.lamp = N({ mesh: G.box(.12, .16, 1.3, .04), x: 1.48, y: 1.56, em: 1, color: "#58e08e" });
  r.puffs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => N({ mesh: G.ball(.3, 16), x: -.95, y: 3.4, z: -.9, s: .3, a: 0, color: "#ffffff" })); r.add(shade(5, 5.2, .42), r.body, ...r.roof, r.chim, r.mouth, r.lamp, ...r.puffs);
  r.smoke = (a, b) => { const n = r.puffs.length; let i = 0; for (let t = a; t < b; t += .7, i++) { const q = r.puffs[i % n]; q.to({ y: 3.4, x: -.95, s: .3, a: .9 }, t, .01).to({ y: 5.2, x: -.4, s: 1.15, a: 0 }, t + .02, 1.9, "out"); } };
  r.halt = t => { r.lamp.to({ color: COL.bad }, t, .1); r.body.to({ color: "#c9cddb" }, t, .5); r.roof.forEach(x => x.to({ color: "#8f97b2" }, t, .5)); }; return r;
}
function button(p = {}) { const r = N(p); r.cap = N({ mesh: G.turn([[0, 0], [.62, 0], [.66, .06], [.62, .26], [.42, .36], [0, .38]], 48, false), y: .92, color: COL.bad }); r.add(shade(2.4, 2.2, .4), N({ mesh: G.box(1.5, .84, 1.5, .12), color: "#ffd23f" }), N({ mesh: G.cyl(.74, .1, .03, 48), y: .84, color: COL.dark }), r.cap); r.press = t => { r.cap.to({ y: .72 }, t, .12).to({ y: .92 }, t + .3, .25); }; return r; }
function vault(p = {}, slots = 10) {
  const r = N(p); r.box = N({ mesh: G.box(6.6, 2.7, 1.7, .16), color: "#cdd6ea" }); r.slots = []; r.add(shade(8.4, 3.6, .42), r.box, N({ mesh: G.box(6.9, .24, 2.0, .08), y: 2.7, color: COL.store }));
  for (let i = 0; i < slots; i++) { const s = N({ mesh: G.box(.96, .8, .12, .06), x: -2.36 + (i % 5) * 1.18, y: i < 5 ? 1.42 : .4, z: .86, color: "#ffffff" }), k = N({ mesh: G.ball(.13, 14), x: -2.36 + (i % 5) * 1.18, y: (i < 5 ? 1.42 : .4) + .27, z: .95, color: COL.gate, em: .3 }); r.add(s, k); r.slots.push(k); } return r;
}
function house(p = {}, c = "#ff8fb8") { const r = N(p); r.add(shade(3.2, 3.2, .4), N({ mesh: G.box(1.9, 1.35, 1.7, .08), color: "#ffffff" }), N({ mesh: G.box(1.5, .16, 2.0, .05), x: -.5, y: 1.55, rz: .62, color: c }), N({ mesh: G.box(1.5, .16, 2.0, .05), x: .5, y: 1.55, rz: -.62, color: c }), N({ mesh: G.box(.5, .85, .08, .03), z: .85, color: COL.person }), N({ mesh: G.box(.34, .34, .06, .02), x: .62, y: .62, z: .85, em: .6, color: "#ffe79a" })); return r; }
/* a question on its way: a line of dots from one place to another, and the answer coming back */
function ask(R, a, b, t, ok, d = .7) { for (let i = 0; i < 5; i++) { const q = N({ mesh: G.ball(.13, 14), x: a[0], y: a[1], z: a[2], a: 0, em: .7, color: "#ffffff" }); R.add(q); const s = t + i * .09; q.to({ a: 1 }, s, .03).to({ x: b[0], y: b[1], z: b[2] }, s, d).arc(.9, s, d); q.to({ color: ok ? "#22c98a" : COL.bad }, s + d, .02).to({ x: a[0], y: a[1], z: a[2] }, s + d + .15, d).arc(.9, s + d + .15, d); q.to({ a: 0 }, s + 2 * d + .16, .08); } return t + 2 * d + .6; }
function halo(n, t, c = COL.bad, s = 1) { const w = N({ mesh: G.ring(.5, .05, 48, 10), y: .06, a: 0, em: .7, s, color: c }); n.add(w); w.to({ a: 1 }, t, .4); return w; }
/* the usual ground: outside, Keycloak, the service */
function ground(R, o = {}) { R.add(N({ mesh: SH.flat, kind: 1, sx: 60, sz: 60 }), yard(-5.1, .3, 5.0, 5.6, o.out || "#ffd76a"), yard(-1.2, 0, 2.6, 6.2, o.kc || "#9cc0ff"), yard(4.1, .2, 7.4, 5.4, o.serv || "#86e0ba"), tree(7.4, 2.6, 1.0), tree(-7.1, -2.0, .9), tree(.6, -3.9, 1.05, o.leaf || "#f7b62c")); (o.lanes || [-.8, .8]).forEach(v => R.add(lane(-5.4, -2.4, v, 4), lane(.1, o.to || 4.2, v, 4))); }
function pop(n, t) { n.b.s = n.b.s || 1; const s = n.b.s; n.b.s = .001; n.to({ s: s * 1.2 }, t, .2, "out").to({ s }, t + .2, .15); return n; }
/* a small counter for one job, with a light over the door */
function kiosk(p = {}, c = COL.service, wall = "#ffffff") { const r = N(p); r.lamp = N({ mesh: G.box(.1, .14, .8, .04), x: -.78, y: 1.2, em: .5, color: COL.agentOff }); r.add(shade(2.3, 2.2, .4), N({ mesh: G.box(1.5, 1.45, 1.4, .09), color: wall }), N({ mesh: G.box(1.7, .2, 1.6, .06), y: 1.45, color: c }), N({ mesh: G.box(.1, .95, .72, .04), x: -.74, y: .02, color: COL.dark }), r.lamp); r.say = (ok, t) => r.lamp.to({ color: ok ? "#22c98a" : COL.bad, em: 1 }, t, .15); return r; }
/* a sheet of paper. mark(ok, t) stamps it green or red */
function paper(p = {}, k = 3) { const r = N(p), q = N({ y: .02 }); r.sheet = q; r.stamp = N({ mesh: G.cyl(.24, .07, .025, 30), rx: 1.57, x: .2, y: .3, z: .09, s: .001, color: COL.ok }); q.add(N({ mesh: G.box(.98, 1.28, .08, .03), color: "#ffffff" }), ...Array.from({ length: k }, (_, i) => N({ mesh: G.box(i % 2 ? .5 : .68, .075, .03, .01), x: i % 2 ? -.09 : 0, y: 1.02 - i * .2, z: .05, color: i ? COL.line : COL.agentOff })), r.stamp); r.add(q); r.mark = (ok, t) => { r.stamp.to({ color: ok ? COL.ok : COL.bad }, t - .02, .01).to({ s: 1.35 }, t, .14, "out").to({ s: 1 }, t + .14, .12); return r; }; return r; }
/* good marks on a board: board(p, rows) and then tick(b, i, t) */
function tick(b, i, t, c = "#22c98a") { const m = b.rows[i], g = N({ mesh: G.cyl(.15, .05, .02, 26), rx: 1.57, x: m.b.x, y: m.b.y + .02, z: .1, s: .001, color: c, em: .3 }); m.up.add(g); g.to({ s: 1 }, t, .2, "out"); return g; }
function cross(b, i, t) { b.rows[i].to({ s: 1 }, t, .2, "out"); }
function base(R, ...k) { R.add(N({ mesh: SH.flat, kind: 1, sx: 60, sz: 60 }), ...k); }

const ICON = {
  closed: () => { const r = N({ s: .3 }); r.add(N({ mesh: G.arch(5.3, 3, 1.3, 4, 2.4), color: COL.gateWall }), N({ mesh: G.box(1.62, .26, 5.6, .08), y: 3, color: COL.agentOff }), N({ mesh: G.box(.2, 2.2, 3.8, .05), color: COL.dark })); r.b.ry = -.9; return r; },
  open: () => { const r = N({ s: .3, ry: -.9 }); r.add(N({ mesh: G.arch(5.3, 3, 1.3, 4, 2.4), color: COL.gateWall }), N({ mesh: G.box(1.62, .26, 5.6, .08), y: 3, color: COL.gate }), N({ mesh: G.trim(4, 2.4, .16, 1.36), em: 1, color: COL.gate })); return r; },
  list: () => { const b = board({ s: .42 }); b.rows.forEach(m => m.b.s = .001); return b; }, crossed: () => { const b = board({ s: .42 }); b.rows.forEach(m => m.b.s = 1); return b; },
  bot: () => { const b = robot({ s: .62, ry: .2 }); b.off(-2, .1); return b; }, person: () => person({ s: .78 }), lead: () => person({ s: .78 }, COL.store), book: () => book({ s: .8, ry: .35 }), phone: () => { const r = N({ s: .9, ry: .3 }); r.add(N({ mesh: G.box(.52, .92, .1, .05), rx: -.22, y: .03, color: COL.dark }), N({ mesh: G.box(.42, .68, .03, .02), rx: -.22, y: .15, z: .035, em: .6, color: "#ffd3ea" })); return r; }
};
const $ = i => document.getElementById(i), still = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:760px)").matches;
const I = { Play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>', Pause: '<svg viewBox="0 0 24 24"><path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/></svg>', "Play again": '<svg viewBox="0 0 24 24"><path d="M12 5V1.5L6.5 6 12 10.5V7a5.5 5.5 0 1 1-5.5 5.5H4A8 8 0 1 0 12 5z"/></svg>' };
/* one player for both kinds of workflow */
class Player {
  constructor(n, o) {
    Object.assign(this, o); this.n = n; this.t = 0; this.last = 0; this.raf = 0; this.box = $("s" + n); this.mode = Object.keys(o.modes)[0];
    $("p" + n).innerHTML = Object.entries(o.modes).map(([k, v]) => `<button id="m${n}-${k}">${v}</button>`).join("");
    $("p" + n).onclick = e => { const b = e.target.closest("button"); if (b) this.set(b.id.split("-")[1], this.keep || 0, !still); };
    $("b" + n).onclick = () => { if (this.t >= this.len) { this.t = 0; this.run = true; } else this.run = !this.run; this.wake(); };
    $("r" + n).onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i, B = this.beats; if (still) { this.t = (B[i + 1] ? B[i + 1][0] : this.len) - .3; this.run = false; } else { this.t = B[i][0] + .01; this.run = true; } this.wake(); };
    let g = null; const s = this.box; s.onpointerdown = e => { g = [e.clientX, e.clientY, this.st.dyaw, this.st.dpitch]; s.setPointerCapture(e.pointerId); };
    s.onpointermove = e => { if (!g) return; this.st.dyaw = Math.max(-1.1, Math.min(1.1, g[2] - (e.clientX - g[0]) * .006)); this.st.dpitch = Math.max(-.45, Math.min(.6, g[3] + (e.clientY - g[1]) * .004)); this.wake(); }; s.onpointerup = s.onpointercancel = () => { g = null; };
    this.ro = new ResizeObserver(() => this.wake()); this.ro.observe(s);
    this.io = new IntersectionObserver(e => { this.seen = e[0].isIntersecting; if (this.seen && !this.once && !still) { this.once = true; this.run = true; } this.wake(); }, { threshold: .35 }); this.io.observe(s);
    this.set(this.mode, still ? this.rest || 0 : 0, false);
  }
  end() { this.ro.disconnect(); this.io.disconnect(); cancelAnimationFrame(this.raf); this.dead = true; this.free(); }
  free() { const x = this.st && this.st.gl && this.st.gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
  set(m, t, run) {
    const o = this.st, cv = document.createElement("canvas"); this.free(); this.mode = m; this.box.innerHTML = ""; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", this.alt); this.box.append(cv);
    this.st = new Stage(cv, { ...this.view, maxDpr: small ? 1.75 : 2, light: small }); if (o) { this.st.dyaw = o.dyaw; this.st.dpitch = o.dpitch; }
    this.make(m, (n, x, up, k, l) => { const e = document.createElement("div"); e.className = "tag " + k; e.textContent = typeof x === "string" ? x : small ? x.id : (x.kind === "ask" ? "" : x.id + ". ") + x.label; if (l) e.style.color = l.ink; if (x.id) e.dataset.s = x.id; this.box.append(e); this.st.tag(n, e, up); });
    Object.keys(this.modes).forEach(k => $(`m${this.n}-${k}`).setAttribute("aria-pressed", k === m));
    $("r" + this.n).innerHTML = this.beats.map((b, i) => `<button data-i="${i}" aria-label="Step ${i + 1}: ${b[1]}. ${b[2]}"><u><em></em></u><span>${b[1]}</span></button>`).join(""); this.cur = -1; this.t = t; this.run = run; this.wake();
  }
  show() {
    const B = this.beats, L = this.len; let i = B.length - 1; while (i && this.t < B[i][0]) i--;
    [...$("r" + this.n).children].forEach((b, k) => { const a = B[k][0], z = B[k + 1] ? B[k + 1][0] : L; b.querySelector("em").style.width = Math.max(0, Math.min(1, (this.t - a) / (z - a))) * 100 + "%"; k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    if (i !== this.cur) { this.cur = i; const b = B[i]; $("c" + this.n).innerHTML = `<i${b[4] ? ` class="who" style="background:${b[4]}"` : ""}>${b[5] || b[1]}</i><b>${b[2]}</b><span>${b[3]}</span>`; this.box.querySelectorAll("[data-s]").forEach(e => e.classList.toggle("on", e.dataset.s === b[6])); }
    const w = this.t >= L ? "Play again" : this.run ? "Pause" : "Play", p = $("b" + this.n); if (this.word !== w) { this.word = w; p.innerHTML = I[w]; p.setAttribute("aria-label", w); } this.st.draw(this.t);
  }
  frame(now) { this.raf = 0; if (this.dead) return; if (this.run) { this.t = Math.min(this.len, this.t + Math.min(.05, (now - this.last) / 1000)); if (this.t >= this.len) this.run = false; } this.last = now; this.show(); if (this.run && this.seen !== false && !document.hidden) this.kick(); }
  kick() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(n => this.frame(n)); }
  wake() { this.last = performance.now(); this.kick(); }
}
/* The 14 scenes of part two. They use the 3D engine and the building blocks of assets/agent-lab.js.
 * scripts/build-agent-part-two.py joins the two into assets/agent-lab-two.js. Edit here, then run it.
 * mode "none" is the bad day, mode "fix" is what helped most. Every number shown is a measured one. */
const BLUE = "#a9c8ff", CORAL = "#ff9d8a", GOLD = "#ffd23f", GREY = "#8f97b2", THIEF = "#3b4263", NEW = "#0f9f97";
const FRONT = { yaw: .34, pitch: .62, fov: 22, target: [0, .7, .1], fitW: 16.2, fitH: 9.2, reach: 13 }, PHONE = { yaw: .5, pitch: .78, target: [0, .5, .1], fitW: 13.6, fitH: 10.4 };
/* a small gate that can close. The opening looks at the reader */
function door(p = {}, c = COL.gate) {
  const r = N({ ry: 1.57, ...p }); r.lamp = N({ mesh: G.trim(1.5, 1.35, .07, .56), em: 1, color: c }); r.cap = N({ mesh: G.box(.68, .18, 2.26, .05), y: 1.8, color: c }); r.slab = N({ mesh: G.box(.16, 1.32, 1.5, .03), sy: .01, a: 0, color: COL.dark });
  r.add(shade(1.6, 2.9, .36), N({ mesh: G.arch(2.1, 1.8, .5, 1.5, 1.35), color: COL.gateWall }), r.lamp, r.cap, r.slab);
  r.shut = t => { r.slab.to({ a: 1 }, t, .05).to({ sy: 1 }, t, .35, "out"); r.lamp.to({ color: GREY, em: .1 }, t, .25); r.cap.to({ color: GREY }, t, .25); return r; }; return r;
}
const coin = (p, c = COL.agent) => N({ mesh: SH.coin, rx: 1.57, em: .25, color: c, ...p });
const cube = (p, c = COL.store) => N({ mesh: G.box(.34, .26, .34, .06), color: c, ...p });
/* something small that flies from a to b, and either goes in or falls back red */
function throwIt(R, n, a, b, t, ok, d = .8, h = 1.1) {
  n.b.x = a[0]; n.b.y = a[1]; n.b.z = a[2]; n.b.a = 0; R.add(n); n.to({ a: 1 }, t, .04).to({ x: b[0], y: b[1], z: b[2] }, t, d, "lin").arc(h, t, d);
  if (ok) n.to({ a: 0 }, t + d, .08); else n.to({ color: COL.bad }, t + d, .05).to({ x: b[0] + (a[0] - b[0]) * .28, z: b[2] + (a[2] - b[2]) * .28 + .5, y: .02 }, t + d + .02, .5, "out").arc(.5, t + d + .02, .5).to({ a: 0 }, t + d + 1.5, .4); return n;
}
const say = (R, tag, x, y, z, text, t, k = "plain", off) => { const n = N({ x, y, z, a: 0 }); R.add(n); n.to({ a: 1 }, t, .25); if (off) n.to({ a: 0 }, off, .2); tag(n, text, .2, k); return n; };
const CASES = {};

CASES.nx20 = {
  modes: { none: "Revoke its token", fix: "Press all six" }, length: { none: 21, fix: 21 }, rest: 20, view: { ...FRONT, pitch: .74, target: [.2, .4, .3], fitW: 17, fitH: 11 }, phone: { ...PHONE, fitW: 15.6, fitH: 11, target: [.8, .4, .1] },
  steps: {
    none: [[0, "Before the stop", "Seven ways in. All of them are open.", "At every gate stands the agent, or something it left behind."], [4.4, "The stop", "I press \"Revoke its token\".", "Keycloak is told that this one token is no longer good."], [8, "After 10 seconds", "Six ways are still open.", "Only a service that asks Keycloak about the old token says no."], [13, "After 90 seconds", "Five ways are still open.", "The old token has run out by itself. The agent has asked for a new one."], [17.4, "What stays", "The helper, the session and the password.", "Revoking a token doesn't reach any of them."]],
    fix: [[0, "Before the stop", "Seven ways in. All of them are open.", "At every gate stands the agent, or something it left behind."], [4.4, "The stop", "I press all six buttons.", "Switch it off, delete it, new key, sign Asha out, revoke, panic."], [8, "After 10 seconds", "Four ways are still open.", "The old token still works where nobody asks Keycloak."], [13, "After 90 seconds", "Three ways are still open.", "The old token has run out by itself."], [17.4, "What stays", "The helper, the session and the password.", "The helper has its own key. Keycloak doesn't know about the database."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, all = mode === "fix"; base(R, yard(1.9, .1, 11.6, 8.6, "#ffffff"), yard(-6.2, 1.5, 3.3, 3.9, "#ffd76a"), tree(-6.9, -2.4, 1), tree(-5.0, -3.6, .8, "#f7b62c"));
    const bt = button({ x: -5.6, z: 1.7, s: .95 }), p = person({ x: -7.1, z: 1.2, ry: .5 }); R.add(bt, p); (all ? [4.8, 5.3, 5.8, 6.3, 6.8, 7.3] : [5.2]).forEach(t => bt.press(t)); p.to({ x: -6.8 }, 4.4, .4);
    const names = ["Its old token", "Old token, checked", "A new token", "Acting for Asha", "The helper", "Database session", "Saved password"], at = [[-2.5, -3.1], [.3, -3.1], [3.1, -3.1], [5.9, -3.1], [-1.4, 1.8], [1.9, 1.8], [5.2, 1.8]], shut = all ? [13.4, 7.9, 7.9, 7.9] : [13.4, 8.2];
    at.forEach(([x, z], i) => {
      const d = door({ x, z }, i > 3 ? COL.store : COL.gate), q = i === 4 ? mini({ x, z: z + 1.35, s: .42, ry: .2 }) : i === 5 ? database({ x, z: z + 1.35, s: .52 }, COL.service) : i === 6 ? key({ x, y: .75, z: z + 1.3, s: 1 }) : mini({ x, z: z + 1.35, s: .66, ry: .2 }); R.add(d, q);
      if (shut[i]) { d.shut(shut[i] + i * .12); q.off(shut[i] + .2 + i * .12); } if (i > 3) { const h = N({ mesh: G.ring(1.0, .07, 48, 10), x, y: .05, z: z + 1.35, a: 0, em: .7, color: COL.bad }); R.add(h); h.to({ a: 1 }, 17.6 + (i - 4) * .3, .4); }
      tag(d, short ? ["Old token", "Checked", "New token", "For Asha", "Helper", "Session", "Password"][i] : names[i], 2.05, i > 3 ? "store" : "gate");
    });
    if (!short) tag(bt, "Stop", 1.6, "person");
    st.cam.to({ s: 1.3, x: -3.6, z: .8 }, 4.0, 1).to({ s: 1.02, x: 0, z: 0 }, 7.4, 1.1).to({ s: 1.1, x: .8, z: .5, ry: .05 }, 16.8, 1.4);
  }
};

CASES.nx40 = {
  modes: { none: "Stop the agent", fix: "Stop a user account" }, length: { none: 21, fix: 17 }, rest: 19, view: { ...FRONT, fitW: 17, fitH: 9.4 }, phone: { ...PHONE, fitW: 14.4 },
  steps: {
    none: [[0, "Getting ready", "The payment service listens for signals.", "Keycloak 26.8 can tell other services when something important happens."], [3.6, "Five buttons", "Switch off, delete, new key, revoke, panic.", "Each one is done to the agent, or to its token."], [16.4, "What was heard", "Nothing at all.", "In Keycloak an agent is a client. These signals are about users."]],
    fix: [[0, "Getting ready", "The payment service listens for signals.", "Keycloak 26.8 can tell other services when something important happens."], [3.6, "Three buttons", "Sign Asha out. Asha's account off. The agent's own account off.", "Each one is done to a user account. Every agent has a hidden one."], [12.4, "What was heard", "All three.", "It's still experimental. Listen at the other end before you count on it."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", names = ok ? ["Sign Asha out", "Asha's account off", "The agent's account off"] : ["Switch off", "Delete", "New key", "Revoke", "Panic"]; base(R, yard(-5.4, 0, 4.0, 8.6, "#ffd76a"), yard(-.9, 0, 3.0, 7.0, "#9cc0ff"), yard(4.9, 0, 5.8, 6.2, "#86e0ba"), tree(7.4, -3.7, .9), tree(-2.6, -4.3, .9, "#f7b62c"));
    const g = gate({ x: -.9, s: .92 }), sh = shop({ x: 5.4, z: -.7, s: .95 }), bell = N({ x: 3.3, z: 2.0 }), dish = N({ mesh: G.ball(.42, 26), y: .7, color: ok ? GOLD : COL.agentOff, em: .2 }); bell.add(shade(1.4, 1.4, .34), N({ mesh: G.cyl(.09, .8, .02, 14), color: COL.dark }), dish); R.add(g, sh, bell, lane(.8, 3.2, 0, 3));
    names.forEach((n, i) => {
      const z = (i - (names.length - 1) / 2) * (ok ? 2.5 : 1.65), t = 4 + i * (ok ? 2.7 : 2.4), b = button({ x: -5.4, z, s: .62 }); R.add(b); b.press(t); tag(b, n, .95, "person");
      const q = N({ mesh: G.ball(.2, 18), x: -4.8, y: .5, z, a: 0, em: .9, color: ok ? "#ffb400" : COL.agentOff }); R.add(q); q.to({ a: 1 }, t + .2, .05).to({ x: -1.6, z: 0, y: .9 }, t + .2, .8);
      if (ok) { q.to({ x: 3.3, y: 1.0, z: 2.0 }, t + 1.1, .9).arc(.8, t + 1.1, .9).to({ a: 0 }, t + 2, .05); dish.to({ s: 1.35, em: 1 }, t + 2, .12, "out").to({ s: 1, em: .3 }, t + 2.15, .4); }
      else q.to({ s: .1, a: 0 }, t + 1.1, .4);
    });
    say(R, tag, 4.4, 2.0, 2.4, ok ? "3 of 3 heard" : "0 of 5 heard", ok ? 12.4 : 16.4, ok ? "service" : "store"); tag(g, "Keycloak", 3.4, "gate"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service");
    st.cam.to({ s: 1.1, x: -.6 }, 3.2, 1).to({ s: 1.1, x: .5, z: .2 }, ok ? 11.8 : 15.8, 1.2);
  }
};

CASES.nx28 = {
  modes: { none: "The right to manage it", fix: "A small stop service" }, length: { none: 21, fix: 16.5 }, rest: 20, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14 },
  steps: {
    none: [[0, "Tonight", "Ravi is on duty. He must be able to stop one agent.", "So he gets Keycloak's smallest right for it: manage this agent."], [4.6, "The stop", "He can switch it off.", "That's what we wanted."], [8.4, "And then", "He tries ten other things with the same right.", "Read its key. Sign in as the agent. Give it more rights. Make its tokens live a day."], [16, "The result", "Six of the ten work.", "The right to stop the agent is also the right to become it."]],
    fix: [[0, "Tonight", "Ravi is on duty. He must be able to stop one agent.", "This time he gets a button, not the right behind it."], [4.6, "The stop", "He presses it, and the agent is off.", "A small program holds the right. It knows one order: stop this agent."], [8.4, "And then", "He tries the same ten things.", "The program doesn't know any of them."], [12.8, "The result", "None of the ten work.", "But he can stop any agent by name. And the program needs protecting too."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.4, .6, 4.6, 5.0, "#ffd76a"), yard(-.2, .2, 4.6, 5.8, "#d9cfff"), yard(5.3, 0, 5.2, 5.8, "#ffffff"), tree(-7.2, -2.7, 1), tree(1.6, -3.9, .9, "#f7b62c"));
    const r = person({ x: -6.2, z: 1.2, ry: .5, s: 1.15 }), a = robot({ x: .4, z: -.3, ry: -.5, s: 1.15 }), b1 = board({ x: 4.3, z: .2, ry: -.25 }, 5), b2 = board({ x: 6.5, z: -.3, ry: -.25 }, 5); R.add(r, a, b1, b2); const rows = [...b1.rows.map((_, i) => [b1, i]), ...b2.rows.map((_, i) => [b2, i])];
    if (ok) { const k = kiosk({ x: -3.6, z: -.6, s: 1.1, ry: .2 }, COL.gate), bt = button({ x: -4.5, z: 1.5, s: .7 }); R.add(k, bt); tag(k, "Stop service", 2.0, "gate"); r.to({ x: -5.6 }, 4.4, .5); bt.press(5.2); ask(R, [-3.6, 1.2, .2], [.2, 1.4, -.2], 5.6, true, .5); a.off(6.6); rows.forEach(([b, i], n) => cross(b, i, 8.8 + n * .36)); }
    else {
      const k = key({ x: -3.6, y: 1.4, z: .4 }); R.add(k); k.to({ x: -5.7, y: 2.0, z: 1.2 }, 1.2, 1).arc(1, 1.2, 1); r.walk([[-6.2, 1.2], [-2.0, 1.2]], 4.8, 3); k.to({ x: -1.5 }, 4.8, 1.4); a.off(6.6); a.wake(8.6);
      rows.forEach(([b, i], n) => n < 6 ? tick(b, i, 8.8 + n * .62) : cross(b, i, 12.7 + (n - 6) * .4));
      const twin = robot({ x: -.9, z: 2.0, ry: .3, s: 1.0, a: 0 }); twin.body.paint("#f08a24"); twin.head.paint("#f08a24"); R.add(twin); twin.to({ a: 1 }, 10.2, .4); r.to({ x: -4.4 }, 9.6, .6); k.to({ x: -3.9 }, 9.6, .6); halo(twin, 16.2, COL.bad, 1.3); tag(twin, short ? "Ravi?" : "Ravi, as the agent", 1.85, "person");
    }
    tag(r, "Ravi", 1.8, "person"); tag(a, "The agent", 2.1, "agent"); say(R, tag, 5.4, 3.0, 0, ok ? "0 of 10 other things" : "6 of 10 other things", ok ? 12.6 : 15.8, ok ? "service" : "store");
    st.cam.to({ s: 1.18, x: -2.2 }, 4.2, 1).to({ s: 1.14, x: 1.8 }, 8.2, 1.2).to({ s: 1.04, x: .4 }, ok ? 12.4 : 15.6, 1.2);
  }
};

CASES.nx21 = {
  modes: { none: "A watcher every 30 seconds", fix: "The job card at the service" }, length: { none: 21.5, fix: 17 }, rest: 20, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "The job card", "A person approves five invoices and 30 seconds.", "The agent has a token for the payment service."], [3.4, "Seconds 0 to 4", "It pays the five invoices.", "So far it does what it was asked."], [7, "Second 5", "It doesn't stop.", "Invoice 6, 7, 8. Nobody approved those."], [11.4, "Second 30", "The watcher looks, and switches the agent off.", "But the payment service only checks the token, and the token is still good."], [17.6, "Second 59", "55 payments that nobody approved.", "It ended because the token ran out."]],
    fix: [[0, "The job card", "A person approves five invoices and 30 seconds.", "The payment service gets a copy of the job card."], [3.4, "Seconds 0 to 4", "It pays the five invoices.", "All five are on the card."], [7, "Second 5", "It doesn't stop.", "Invoice 6 isn't on the card. The service says no."], [13.4, "At the end", "Not one wrong payment.", "The agent tried 95 times."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.0, .2, 5.2, 5.4, "#ffd76a"), yard(4.5, .1, 6.2, 5.6, "#86e0ba"), yard(-1.4, 4.0, 5.0, 2.3, "#ffc9e2"), tree(-7.1, -2.5, .95), tree(7.4, 2.7, .9), lane(-3.4, 2.6, -.3, 7));
    const a = robot({ x: -4.4, z: -.3, ry: 1.3, s: 1.15 }), sh = shop({ x: 5.2, z: -.4 }), c = board({ x: ok ? 2.6 : -6.2, z: ok ? 2.1 : 1.6, ry: ok ? -.1 : .5, s: .92 }, 5), w = person({ x: -2.6, z: 4.0, ry: .4 }, COL.store), bt = button({ x: -.4, z: 4.0, s: .72 }); R.add(a, sh, c, w, bt);
    for (let i = 0; i < 5; i++) { throwIt(R, coin(), [-3.7, 1.0, -.3], [3.8, .9, -.3], 3.6 + i * .6, true, .9, .8); tick(c, i, 4.5 + i * .6); }
    const n = ok ? 11 : 38; for (let i = 0; i < n; i++) throwIt(R, coin({}, COL.bad), [-3.7, 1.0, -.3], [ok ? 2.7 : 3.8, .9, -.3], 7.2 + i * (ok ? .56 : .29), !ok, .9, .8);
    if (!ok) { bt.press(11.8); halo(a, 12.2, COL.bad, 1.4); const lab = N({ x: -4.4, y: 3.05, z: -.3, a: 0 }); R.add(lab); lab.to({ a: 1 }, 12.2, .2); tag(lab, short ? "Off" : "Switched off, token still good", 0, "store"); a.off(18.2); }
    tag(a, "The agent", 2.05, "agent"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service"); tag(c, "Job card", 2.8, "person"); if (!short) tag(w, "Watcher", 1.5, "store");
    say(R, tag, 5.4, .1, 3.1, ok ? "0 wrong payments" : "55 wrong payments", ok ? 13.4 : 17.8, ok ? "service" : "store");
    st.cam.to({ s: 1.16, x: -1.4 }, 3, 1).to({ s: 1.12, x: .6 }, 7, 1).to({ s: 1.06, x: .2, z: .5 }, ok ? 13 : 11.2, 1.2);
  }
};

CASES.nx25 = {
  modes: { none: "The name it writes itself", fix: "The name in its token" }, length: { none: 21, fix: 14 }, rest: 20, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14.2 },
  steps: {
    none: [[0, "The rule", "A watcher switches off any agent named in the error log.", "Ten honest agents are at work. One bad agent is outside."], [4, "The trick", "The bad agent asks for something forbidden, and signs with another name.", "The log believes it."], [8, "The watcher", "It switches off the honest agent. Then the next.", "It does exactly what it was built to do."], [16.6, "At the end", "All ten honest agents are off. The bad one never was.", "The stop button worked for the attacker."]],
    fix: [[0, "The rule", "A watcher switches off any agent named in the error log.", "This time the log takes the name from the token."], [4, "The trick", "The bad agent signs with another name again.", "The token says who it really is."], [7, "The watcher", "It switches off the bad agent.", "After its first try."], [10, "At the end", "All ten honest agents are still at work.", "Never trust a name that the agent writes itself."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(4.4, 0, 6.4, 6.0, "#86e0ba"), yard(-5.6, -.4, 3.8, 4.8, "#d5daea"), yard(-.8, .1, 3.8, 6.0, "#ffd76a"), tree(-7.2, -3.4, .95), tree(1.3, -4.0, .85));
    const bad = robot({ x: -5.6, z: -.3, ry: 1.2, s: 1.2 }); bad.body.paint(THIEF); bad.head.paint(THIEF); const log = board({ x: -1.4, z: -1.0, ry: -.1, s: 1.15 }, 5), w = person({ x: -1.9, z: 2.1, ry: .4 }, COL.store), bt = button({ x: 0, z: 2.1, s: .72 }); R.add(bad, log, w, bt);
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: 2.2 + (i % 5) * 1.12, z: i < 5 ? -1.3 : 1.0, s: .74, ry: -.3 })); R.add(...M);
    const n = ok ? 1 : 10; for (let i = 0; i < n; i++) { const t = 4.4 + (i ? 3.6 + (i - 1) * .95 : 0); throwIt(R, N({ mesh: G.box(.5, .62, .06, .02), color: "#ffffff" }), [-4.9, 1.4, -.3], [-1.6, 1.8, -.7], t, true, .8, .6); if (i < 5) cross(log, i, t + .9); bt.press(t + 1.5); if (ok) { bad.no(t + 2.2); } else { M[i].off(t + 1.9); } }
    if (ok) bad.off(7.4); else halo(bad, 16.8, COL.bad, 1.5);
    tag(bad, "The bad agent", 2.1, "plain"); tag(log, "Error log", 3.0, "person"); if (!short) tag(w, "Watcher", 1.5, "store"); say(R, tag, 4.6, .1, 3.0, ok ? "10 of 10 still at work" : "0 of 10 still at work", ok ? 10 : 16.8, ok ? "service" : "store");
    st.cam.to({ s: 1.2, x: -2.4 }, 3.6, 1).to({ s: 1.1, x: .6 }, 7.4, 1.2).to({ s: 1.02, x: 0 }, ok ? 10 : 16.2, 1.2);
  }
};

CASES.nx22 = {
  modes: { none: "HR switches her account off", fix: "Hand over, then clean up" }, length: { none: 16, fix: 23 }, rest: 15, view: { ...FRONT, fitW: 16.6, fitH: 9.6 }, phone: { ...PHONE, fitW: 14.4, fitH: 11 },
  steps: {
    none: [[0, "Before", "Asha has four agents and two database accounts.", "One agent made another agent. One is used by the whole team."], [4.4, "Her last day", "She leaves. HR switches her account off.", "Everybody thinks that's it."], [8, "What stops", "One of the six.", "The agent that works with her own yes."], [11.6, "What stays", "Five things still work, and nobody owns them.", "They don't need her account. They have keys of their own."]],
    fix: [[0, "Before", "Asha has four agents and two database accounts.", "One agent made another agent. One is used by the whole team."], [4.4, "Hand over", "A colleague takes the team's agent.", "So nobody loses anything they need."], [8.4, "The register", "Clean up everything on the list.", "It doesn't know the agent that another agent made."], [12.8, "Keycloak's log", "The log shows who made that one.", "It doesn't know the database accounts. You need both."], [17.6, "What stays", "One. A database account for a quick fix.", "Nobody ever wrote it down."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, -.2, 3.6, 5.8, "#ffc9e2"), yard(2.1, -.5, 11.2, 7.0, "#ffffff"), tree(-7.2, 2.9, .9), tree(7.6, -4.2, .9, "#f7b62c"));
    const h = house({ x: -5.9, z: -1.7 }), asha = person({ x: -4.8, z: 1.4, ry: .4, s: 1.1 }); R.add(h, asha); asha.walk([[-4.8, 1.4], [-6.9, 3.3]], 4.8, 1.6); asha.to({ a: 0 }, 6.1, .4);
    const T = [["Pays with her yes", robot({ x: -2.3, z: -2.6, ry: .3 }), 8.2, 6.6], ["Report agent", robot({ x: .7, z: -2.6, ry: .3 }), 0, 9.4], ["Made by an agent", mini({ x: 3.6, z: -2.4, ry: .3, s: .8 }), 0, 14.4], ["The team's agent", robot({ x: 6.4, z: -2.6, ry: .3 })], ["Nightly export", database({ x: -.4, z: 1.3, s: .85 }, COL.service), 0, 10.4], ["Quick fix", database({ x: 3.6, z: 1.3, s: .85 }, COL.service)]];
    T.forEach(([n, q, t0, t1], i) => { R.add(q); const t = ok ? t1 : t0; if (t) q.off ? q.off(t) : q.tint(COL.agentOff, t); if (!ok && i) halo(q, 11.8 + i * .25, COL.bad, 1.5); tag(q, short ? ["Her yes", "Report", "Made by it", "Team", "Export", "Quick fix"][i] : n, i > 3 ? 1.6 : i === 2 ? 1.45 : 1.75, i > 3 ? "service" : "agent"); });
    if (ok) {
      const c = person({ x: 7.7, z: .4, ry: -.8, a: 0 }, COL.gate); R.add(c); c.to({ a: 1 }, 4.8, .3); c.walk([[7.7, .4], [7.2, -1.4]], 5.0, 1.4); tag(c, "Colleague", 1.5, "gate"); halo(T[3][1], 6.4, "#22c98a", 1.5);
      const bk = book({ x: -3.6, y: .1, z: 4.0, s: 1.35, ry: .3, a: 0 }), lg = board({ x: .8, z: 4.0, s: .8, a: 0 }, 4); R.add(yard(-1.4, 4.0, 7.2, 2.3, "#ffd76a"), bk, lg); bk.to({ a: 1 }, 8.2, .3); lg.to({ a: 1 }, 12.6, .3); tag(bk, "Register", .9, "person"); tag(lg, "Keycloak's log", 2.5, "gate"); ask(R, [-3.4, .8, 3.8], [.7, 1.2, -2.4], 8.6, true, .5); ask(R, [-3.4, .8, 3.8], [-.4, 1.4, 1.3], 9.6, true, .5); ask(R, [.8, 1.6, 3.8], [3.6, 1.0, -2.4], 13.4, true, .5); halo(T[5][1], 17.8, COL.bad, 1.6);
    }
    say(R, tag, 5.9, .1, 2.6, ok ? "1 left" : "5 of 6 still work", ok ? 18 : 12.4, "store");
    st.cam.to({ s: 1.16, x: -2.2 }, 4, 1).to({ s: 1.04, x: .4, z: ok ? .5 : 0 }, 7.6, 1.2).to({ s: ok ? 1.12 : 1.06, x: ok ? 1.2 : .6, z: ok ? .3 : 0 }, ok ? 17.2 : 11.4, 1.2);
  }
};

CASES.nx24 = {
  modes: { none: "Switch the agent off", fix: "The server asks again" }, length: { none: 21, fix: 16 }, rest: 20, view: { ...FRONT, fitW: 17, fitH: 9.6 }, phone: { ...PHONE, fitW: 14.6 },
  steps: {
    none: [[0, "The export", "An agent asks an MCP server for invoices.", "The server takes them from the database, one row a second."], [4.6, "Second 12", "Somebody switches the agent off.", "In Keycloak it's off."], [8, "Behind the server", "The export goes on.", "Nobody told the server."], [12.4, "Second 41", "The agent starts another export.", "Its token is still good, and the server only reads the token."], [17, "Second 80", "67 rows left after the stop.", "The red ones."]],
    fix: [[0, "The export", "An agent asks an MCP server for invoices.", "The server takes them from the database, one row a second."], [4.6, "Second 12", "Somebody switches the agent off.", "In Keycloak it's off."], [7.4, "Behind the server", "The server asks Keycloak again while it works.", "Is this agent still allowed? No."], [10.4, "The export stops", "Two rows left after the stop.", "New requests are refused too."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, 1.6, 3.8, 4.6, "#ffd76a"), yard(-5.0, -3.1, 5.0, 3.0, "#9cc0ff"), yard(.3, .8, 4.6, 5.6, "#ffe2a6"), yard(5.9, .8, 4.4, 5.6, "#86e0ba"), tree(3.1, -3.4, .95), tree(7.6, 4.0, .85, "#f7b62c"));
    const a = robot({ x: -5.8, z: 1.6, ry: 1.1, s: 1.1 }), g = gate({ x: -5.0, z: -3.1, s: .62, ry: .5 }), f = factory({ x: .4, z: .3, s: .95 }), d = database({ x: 6.0, z: .6 }, COL.service, 4, 1.05), bt = button({ x: -2.7, z: -2.9, s: .66 }); R.add(a, g, f, d, bt, lane(-4.8, -1.4, 1.9, 4)); f.smoke(.2, ok ? 9.4 : 20); if (ok) f.halt(9.6); bt.press(5.0);
    const row = (t, c) => { const q = cube({ a: 0, z: .9, x: 5.0, y: .3 }, c); R.add(q); q.to({ a: 1 }, t, .05).to({ x: 1.6 }, t, .8, "lin").to({ x: -1.0, z: 1.9 }, t + .8, .5, "lin").to({ x: -4.9 }, t + 1.3, 1.1, "lin").to({ a: 0 }, t + 2.4, .05); };
    for (let t = .5; t < 4.9; t += .42) row(t, COL.service); if (ok) { row(5.4, COL.bad); row(6.0, COL.bad); } else for (let t = 5.1; t < 18.2; t += .42) { if (t > 10.9 && t < 12.3) continue; row(t, COL.bad); }
    if (ok) { ask(R, [.3, 2.4, .2], [-4.8, 1.9, -3.0], 7.6, false, .6); a.no(10.2); a.off(10.6); } else { halo(a, 5.6, COL.bad, 1.4); ask(R, [-5.4, 1.6, 1.6], [.2, 1.8, .5], 11.6, true, .5); }
    tag(a, "The agent", 2.0, "agent"); tag(g, "Keycloak", 2.2, "gate"); tag(f, "MCP server", 3.0, "person"); tag(d, short ? "Invoices" : "Invoice database", 2.8, "service"); if (!short) tag(bt, "Stop", 1.6, "store");
    say(R, tag, -2.6, 1.5, 3.2, ok ? "2 rows" : "67 rows", ok ? 10.8 : 17.2, ok ? "service" : "store");
    st.cam.to({ s: 1.12, x: -1.8, z: -.5 }, 4.2, 1).to({ s: 1.02, x: 0, z: 0 }, 7.4, 1.2);
  }
};

CASES.nx32 = {
  modes: { none: "Read their roles", fix: "Let every agent try" }, length: { none: 17, fix: 18.5 }, rest: 16, view: { ...FRONT, fitW: 16.8 }, phone: { ...PHONE, fitW: 14.4 },
  steps: {
    none: [[0, "Ten agents", "Who can read payroll?", "A reviewer reads each agent's roles."], [4, "The review", "One agent has the role. The review names two more.", "The two with yellow flags can't really get in."], [9, "In real life", "Six agents get in.", "Through another role, a group, a password reset, somebody's key, or by acting for Asha."], [13.4, "The result", "The review found one of six.", "Ask who can become somebody who has the right."]],
    fix: [[0, "Ten agents", "Who can read payroll?", "This time nobody reads a list. Every agent tries."], [4, "The test", "Each agent asks for a payroll token.", "In every way it knows."], [12.6, "The result", "Six get one, and all six are found.", "No false alarm."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", can = [0, 2, 3, 5, 6, 8]; base(R, yard(-1.9, .3, 9.8, 6.2, "#ffffff"), yard(5.6, .2, 4.4, 5.8, "#ffc9e2"), tree(-7.4, -2.8, .95), tree(3.6, -3.8, .85, "#f7b62c"));
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: -5.8 + (i % 5) * 1.85, z: i < 5 ? -1.4 : 1.4, s: .92, ry: .6 })), v = vault({ x: 5.7, z: -.2, s: .56, ry: -.5 }, 10); R.add(...M, v); const flags = (i, t, c) => { const f = flag(M[i].b.x + .45, M[i].b.z - .35, c, 1.9); f.b.a = 0; R.add(f); f.to({ a: 1 }, t, .15); };
    if (ok) { M.forEach((m, i) => { const t = 4.2 + i * .82, y = can.includes(i); ask(R, [m.b.x, 1.4, m.b.z], [4.9, 1.0, .3], t, y, .36); if (y) flags(i, t + 1.0, "#22c98a"); else m.off(t + 1.0); }); }
    else { const p = person({ x: -7.4, z: .1, ry: 1.2, s: 1.1 }), b = N({ mesh: G.box(.6, .8, .06, .02), x: .45, y: .7, z: .2, color: "#ffffff" }); p.add(b); R.add(p); p.walk([[-7.4, .1], [2.4, .1]], 1.4, 2.4); tag(p, "Reviewer", 1.6, "person"); flags(0, 4.6, "#22c98a"); flags(1, 5.0, GOLD); flags(7, 5.6, GOLD); can.forEach((i, k) => { halo(M[i], 9.4 + k * .35, COL.bad, 1.3); throwIt(R, key({ s: .8 }), [5.0, 1.2, .3], [M[i].b.x, 1.6, M[i].b.z], 9.2 + k * .5, true, .8, 1); }); }
    tag(v, "Payroll", 1.9, "store"); say(R, tag, -1.9, .1, 3.2, ok ? "6 of 6 found" : "1 of 6 found", ok ? 12.8 : 13.4, ok ? "service" : "store");
    st.cam.to({ s: 1.12, x: -1.2 }, 3.6, 1.1).to({ s: 1.04, x: .2 }, 9, 1.2);
  }
};

CASES.nx33 = {
  modes: { none: "A wide login", fix: "A narrow login" }, length: { none: 16, fix: 17.5 }, rest: 15, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "The job", "An agent may look at one supplier's invoices.", "It gets a temporary database login."], [3.6, "Ten harmful statements", "Read payroll. Change an invoice. Delete one.", "Its login has the rights of the whole finance app."], [11.4, "The result", "All ten work.", "The login was temporary. Its rights were too wide."]],
    fix: [[0, "The job", "An agent may look at one supplier's invoices.", "This login may only read invoices, and it's closed when the task is over."], [3.6, "Ten harmful statements", "Eight are refused.", "By the database itself. Nobody has to guess from the words."], [12.6, "The result", "Two still work.", "Every supplier's invoices, and a function that adds up all salaries."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.2, .1, 4.8, 5.2, "#ffd76a"), yard(4.2, .1, 7.0, 6.0, "#86e0ba"), tree(-7.1, -2.6, .95), tree(-1.2, -3.4, .9, "#f7b62c"), lane(-3.4, 1.0, 0, 5));
    const a = robot({ x: -4.9, z: 0, ry: 1.3, s: 1.2 }), g = gate({ x: 1.5, s: ok ? .72 : .95 }), d1 = database({ x: 4.6, z: -1.3 }, COL.service, 4, .95), d2 = database({ x: 6.5, z: 1.0 }, COL.store, 3, .85); R.add(a, g, d1, d2); g.cap.paint(ok ? COL.service : COL.bad); g.lamp.paint(ok ? COL.service : COL.bad);
    if (ok) { const w = N({ mesh: G.box(.5, 1.5, 3.0, .06), x: 1.5, color: COL.gateWall }), hatch = N({ mesh: G.box(.6, .62, .8, .04), x: 1.5, y: .3, z: .1, color: COL.dark }); R.add(w, hatch); }
    const pass = [2, 7]; for (let i = 0; i < 10; i++) { const y = !ok || pass.includes(i), t = 3.8 + i * (ok ? .82 : .72); throwIt(R, N({ mesh: G.box(.52, .66, .06, .02), color: "#ffd0d6" }), [-4.1, 1.2, 0], y ? [i % 2 ? 6.2 : 4.3, 1.6, i % 2 ? .9 : -1.1] : [1.0, .9, .1], t, y, y ? 1.2 : .75, 1.0); if (y) (i % 2 ? d2 : d1).tint(COL.bad, t + 1.2); }
    tag(a, "The agent", 2.1, "agent"); tag(d1, "Invoices", 2.8, "service"); tag(d2, "Payroll", 2.3, "store"); tag(g, ok ? "Narrow login" : "Wide login", 3.4, ok ? "service" : "store");
    say(R, tag, 4.0, .1, 3.2, ok ? "2 of 10 worked" : "10 of 10 worked", ok ? 12.8 : 11.6, ok ? "service" : "store"); st.cam.to({ s: 1.16, x: -1.4 }, 3.2, 1).to({ s: 1.08, x: .6 }, ok ? 11.8 : 10.8, 1.2);
  }
};

CASES.nx35 = {
  modes: { none: "With a ticket", fix: "A ticket and rules" }, length: { none: 18, fix: 18.5 }, rest: 17, view: { ...FRONT, fitW: 16.6 }, phone: { ...PHONE, fitW: 14.2 },
  steps: {
    none: [[0, "A stranger", "An unknown agent wants to register itself.", "An admin gave it a ticket. That sounds careful."], [4.4, "At the gate", "The ticket opens it.", "Keycloak asks less of a newcomer who brings one."], [7.4, "Nine wishes", "It gets eight of the nine.", "Our agent's name. Its own return address. No page where people say yes."], [14.4, "The result", "Only the payroll scope was refused.", "A ticket says who may come in. It doesn't say what they may do."]],
    fix: [[0, "A stranger", "An unknown agent wants to register itself.", "It has the same ticket. This time there are rules for newcomers."], [4.4, "At the gate", "The ticket opens it.", "The rules decide the rest."], [7.4, "Nine wishes", "Five are refused.", "No foreign address, no twenty more, no changes a day later."], [14.4, "The result", "It gets four.", "It still calls itself Pay agent, like ours. Never trust an agent by its name."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.6, .2, 4.0, 5.2, "#ffd76a"), yard(-1.0, 0, 3.4, 6.4, "#ffffff"), yard(4.7, .1, 6.4, 5.8, "#86e0ba"), tree(-7.3, -2.8, .95), tree(1.5, -4.0, .85, "#f7b62c"), lane(-3.9, -1.9, .4, 3));
    const n = robot({ x: -5.8, z: .4, ry: 1.2, s: 1.1 }), g = gate({ x: -1.0 }), ours = robot({ x: 6.6, z: 2.0, ry: -.5, s: .95 }), b1 = board({ x: 3.4, z: -.8, ry: -.1, s: 1.1 }, 5), b2 = board({ x: 5.7, z: -1.1, ry: -.1, s: 1.1 }, 4); n.body.paint(NEW); n.head.paint(NEW); const tk = yes({ x: .5, y: 1.5, z: .45, s: 1.3 }); n.add(tk); R.add(n, g, ours, b1, b2);
    n.walk([[-5.8, .4], [-3.2, .4]], 1.6, 2); ask(R, [-2.9, 1.6, .5], [-1.0, 2.0, .3], 3.6, true, .35); n.walk([[-3.2, .4], [2.6, 2.0]], 5.0, 3); n.to({ ry: -.2 }, 7.0, .4); tk.to({ a: 0 }, 6.2, .3);
    const no = ok ? [2, 5, 6, 7, 8] : [5], rows = [...b1.rows.map((_, i) => [b1, i]), ...b2.rows.map((_, i) => [b2, i])]; rows.forEach(([b, i], k) => no.includes(k) ? cross(b, i, 7.8 + k * .7) : tick(b, i, 7.8 + k * .7));
    tag(n, "Pay agent?", 2.0, "plain"); tag(ours, "Our Pay agent", 1.8, "agent"); tag(g, "Keycloak", 3.4, "gate"); say(R, tag, 4.6, 3.2, -.8, ok ? "4 of 9 wishes" : "8 of 9 wishes", 14.4, ok ? "service" : "store");
    halo(n, 14.6, ok ? GOLD : COL.bad, 1.4); st.cam.to({ s: 1.16, x: -3 }, 3, 1).to({ s: 1.16, x: 2.2 }, 7, 1.3).to({ s: 1.04, x: .6 }, 14, 1.2);
  }
};

CASES.nx36 = {
  modes: { none: "The yes only makes a token", fix: "The service checks the yes" }, length: { none: 18.5, fix: 18.5 }, rest: 18, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 14 },
  steps: {
    none: [[0, "On her phone", "\"Pay 40,000 to Nandi Paper?\"", "Asha reads it."], [3.4, "Her yes", "She says yes, and the agent gets a token.", "One yes, for one payment. That's what she thinks."], [7, "The payment", "It goes out.", "Everything is as it should be."], [9.6, "And then", "The agent makes fifteen more.", "The token doesn't say what she said yes to, and nobody checks."], [15.6, "The result", "One yes, sixteen payments.", "A yes that only makes a token opens the door for all of it."]],
    fix: [[0, "On her phone", "\"Pay 40,000 to Nandi Paper?\"", "Asha reads it."], [3.4, "Her yes", "She says yes, and the agent gets a token.", "Keycloak also remembers what she said yes to."], [7, "The payment", "It goes out.", "The amount and the name are the ones she saw."], [9.6, "And then", "The agent tries fifteen more.", "The service compares each one with her yes."], [15.6, "The result", "One yes, one payment.", "Fifteen of fifteen refused."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-5.8, 0, 3.8, 5.8, "#ffc9e2"), yard(-.8, .2, 4.6, 5.4, "#d9cfff"), yard(5.1, .1, 5.4, 5.6, "#86e0ba"), tree(-7.3, -3.3, .9), tree(2.2, -3.8, .9, "#f7b62c"), lane(.4, 3.2, 0, 3));
    const p = person({ x: -6.4, z: -.6, ry: .6, s: 1.25 }), ph = ICON.phone(); ph.b.x = -5.0; ph.b.z = 1.0; ph.b.s = 2.1; const a = robot({ x: -1.0, z: 0, ry: 1.2, s: 1.15 }), sh = shop({ x: 5.4, z: -.4 }), c = yes({ x: -5.0, y: 1.5, z: 1.1, s: 1.5, a: 0 }), pap = paper({ x: 3.1, z: 2.2, s: .95, ry: -.1 }); R.add(p, ph, a, sh, c); if (ok) { R.add(pap); pap.b.a = 0; pap.to({ a: 1 }, 5.4, .3); tag(pap, "Her yes", 1.5, "person"); }
    c.to({ a: 1 }, 3.8, .15).to({ x: -1.0, y: 2.4, z: 0 }, 4.2, 1.2).arc(1.1, 4.2, 1.2).to({ a: 0 }, 6.6, .3); throwIt(R, coin({ s: 1.4 }, COL.service), [-.3, 1.1, 0], [4.0, .9, -.2], 7.4, true, 1, .8); if (ok) pap.mark(true, 8.3);
    for (let i = 0; i < 15; i++) throwIt(R, coin({}, COL.bad), [-.3, 1.1, 0], [ok ? 2.9 : 4.0, .9, -.2], 10 + i * .33, !ok, .85, .8); halo(a, 15.6, ok ? "#22c98a" : COL.bad, 1.4);
    tag(p, "Asha", 1.8, "person"); tag(a, "Her agent", 2.05, "agent"); tag(sh, short ? "Payments" : "Payment service", 3.9, "service"); say(R, tag, 5.6, .1, 3.1, ok ? "0 other payments" : "15 other payments", 15.8, ok ? "service" : "store");
    st.cam.to({ s: 1.34, x: -3.4 }, .2, .8).to({ s: 1.14, x: .6 }, 6.6, 1.3).to({ s: 1.06, x: .4 }, 15, 1);
  }
};

CASES.nx38 = {
  modes: { none: "They read the key once", fix: "Read it fresh, try again" }, length: { none: 17, fix: 20 }, rest: 16, view: { ...FRONT, fitW: 16.8, fitH: 9.8 }, phone: { ...PHONE, fitW: 14.6, fitH: 11 },
  steps: {
    none: [[0, "At work", "Ten jobs run with one key.", "Each job read the key from the vault when it started."], [4.2, "Somebody has a copy", "So the key gets changed.", "The old one stops working at once."], [8, "The next token", "Every job asks with the old key.", "Keycloak says no, ten times."], [13, "The result", "Ten of ten jobs broke.", "The thief is out too. But so is everybody else."]],
    fix: [[0, "At work", "Ten jobs run with one key.", "Each job reads the key from the vault every time it needs it."], [4.2, "Somebody has a copy", "So the key gets changed.", "The old one stops working at once."], [8, "The next token", "The jobs read the new key.", "If one is refused, it waits four seconds and tries again."], [14.6, "The result", "No job broke, and the thief got nothing.", "No need to keep the old key alive for a while."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(0, 1.3, 11.4, 4.6, "#ffffff"), yard(-3.6, -3.1, 6.0, 3.0, "#ffc9e2"), yard(4.2, -3.1, 5.6, 3.0, "#9cc0ff"), yard(-7.0, 2.0, 1.9, 2.6, "#d5daea"), tree(7.3, 1.4, .9), tree(-7.5, -2.9, .85, "#f7b62c"));
    const v = vault({ x: -3.6, z: -3.2, s: .72 }, 10), g = gate({ x: 4.2, z: -3.1, s: .72, ry: 1.2 }), th = mini({ x: -7.0, z: 2.0, s: .95, ry: 1.0 }); th.a.paint(THIEF); R.add(v, g, th); const old = key({ x: .3, y: 1.8, z: -3.0, s: 1.3 }), nw = key({ x: .3, y: 1.8, z: -3.0, s: 1.3, a: 0 }); R.add(old, nw); old.to({ y: 4.0, a: 0 }, 4.8, .8); nw.to({ a: 1 }, 5.8, .3); nw.to({ ry: 6.28 }, 5.8, 1.2);
    const M = Array.from({ length: 10 }, (_, i) => mini({ x: -4.4 + (i % 5) * 2.2, z: i < 5 ? .3 : 2.4, s: .82, ry: .3 })); R.add(...M);
    M.forEach((m, i) => { const t = 8.2 + i * (ok ? .56 : .42), k = key({ y: 2.0, s: .62 }); m.add(k); if (ok) { k.to({ a: 0 }, 5.0, .3); ask(R, [m.b.x, 1.4, m.b.z], [-3.6 + (i % 5) * .6, 1.6, -2.4], t, true, .3); k.to({ a: 1 }, t + .8, .15); } else { ask(R, [m.b.x, 1.4, m.b.z], [4.0, 1.5, -2.8], t, false, .3); k.to({ a: 0 }, t + .6, .2); m.off(t + .75); } });
    const tk = key({ y: 2.0, s: .62 }); th.add(tk); const t2 = ok ? 14.0 : 12.4; ask(R, [-7.0, 1.4, 2.0], [4.0, 1.5, -2.8], t2, false, .5); tk.to({ a: 0 }, t2 + .9, .2); th.off(t2 + 1.0);
    tag(v, "Vault", 2.35, "store"); tag(g, "Keycloak", 2.5, "gate"); tag(th, "Thief", 2.3, "plain"); say(R, tag, 0, .1, 3.9, ok ? "0 of 10 broke" : "10 of 10 broke", ok ? 15 : 13.2, ok ? "service" : "store");
    st.cam.to({ s: 1.2, x: -.6, z: -1.2 }, 4, 1).to({ s: 1.04, x: 0, z: 0 }, 7.6, 1.2);
  }
};

CASES.nx34 = {
  modes: { none: "The name in the token", fix: "All three checks" }, length: { none: 18.5, fix: 18.5 }, rest: 17.6, view: { ...FRONT, fitW: 16.4 }, phone: { ...PHONE, fitW: 13.8 },
  steps: {
    none: [[0, "Twelve payments", "Six from Asha, six from her agent.", "Orange is Asha. Violet is the agent."], [3.6, "In the books", "The service writes down the name in the token.", "Most of the agent's tokens carry her name."], [13.6, "The result", "Five of the agent's six are booked as hers.", "Only the payment with the agent's own login is right."]],
    fix: [[0, "Twelve payments", "Six from Asha, six from her agent.", "Orange is Asha. Violet is the agent."], [3.6, "In the books", "The service looks for the agent's name, a list of apps, and a key in her device.", "All three together."], [13.6, "The result", "One of the agent's six is booked as hers.", "It signed in with her password. And one of hers went to the agent: her new app wasn't on the list."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix"; base(R, yard(-4.0, 2.1, 6.6, 4.0, "#ffe0ba"), yard(4.0, 2.1, 6.6, 4.0, "#d9cfff"), yard(0, -2.5, 6.4, 3.8, "#86e0ba"), tree(-6.6, -2.4, 1), tree(6.6, -2.6, .9));
    const sh = kiosk({ x: 0, z: -2.6, s: 1.7, ry: 1.57 }, COL.service), p = person({ x: -4.6, z: -2.6, ry: .8, s: 1.15 }), a = robot({ x: 4.6, z: -2.6, ry: -.8, s: 1.05 }); R.add(sh, p, a);
    const wrongA = ok ? [4] : [0, 1, 2, 3, 4], wrongP = ok ? [5] : [], L = [], Q = []; for (let i = 0; i < 6; i++) { L.push(["p", i], ["a", i]); }
    L.forEach(([w, i], k) => { const hers = w === "p", bad = (hers ? wrongP : wrongA).includes(i), left = hers !== bad, pile = Q.filter(q => q === left).length; Q.push(left); const t = 3.8 + k * .78, c = coin({ s: 1.5, x: hers ? -4.1 : 4.1, y: 1.0, z: -2.4, a: 0 }, hers ? COL.person : COL.agent); R.add(c);
      const x = (left ? -6.3 : 1.7) + (pile % 6) * .92, z = 1.4 + Math.floor(pile / 6) * 1.5; c.to({ a: 1 }, t, .05).to({ x: 0, y: 1.4, z: -1.6 }, t, .5).arc(.7, t, .5).to({ x, y: .38, z }, t + .6, .8).arc(1.2, t + .6, .8); if (bad) { const h = N({ mesh: G.ring(.5, .06, 40, 10), x, y: .05, z, a: 0, em: .7, color: COL.bad }); R.add(h); h.to({ a: 1 }, 13.8, .3); } });
    tag(p, "Asha", 1.7, "person"); tag(a, "Her agent", 1.9, "agent"); tag(sh, short ? "Payments" : "Payment service", 2.0, "service"); say(R, tag, -4.0, .2, 4.3, "Booked as Asha", .3, "person"); say(R, tag, 4.0, .2, 4.3, "Booked as her agent", .3, "agent");
    st.cam.to({ s: 1.08, z: -.3 }, 3.2, 1).to({ s: 1.12, x: ok ? 0 : -.8, z: .5 }, 13.2, 1.2);
  }
};

CASES.nx37 = {
  modes: { none: "Anybody writes any name", fix: "Own keys, and a note" }, length: { none: 18, fix: 18 }, rest: 17, view: { ...FRONT, fitW: 17, fitH: 9 }, phone: { ...PHONE, fitW: 15, fitH: 10 },
  steps: {
    none: [[0, "Eight changes", "People, an agent and a stranger change a program.", "Orange is a person, violet the agent, dark the stranger. The auditor can't see these colours."], [4, "The audit", "He reads the name on each change.", "Git lets anybody write any name."], [13, "The result", "Six of eight are wrong.", "The agent wrote people's names. So did the stranger."]],
    fix: [[0, "Eight changes", "People, an agent and a stranger change a program.", "Orange is a person, violet the agent, dark the stranger. The auditor can't see these colours."], [4, "The audit", "He reads the key and the note.", "Everybody signs with a key of their own. The agent writes down who asked."], [13, "The result", "One of eight is wrong.", "Ravi made it on a web page that can't sign."]]
  },
  build(st, mode, tag, short) {
    const R = st.root, ok = mode === "fix", who = ["p", "p", "a", "a", "a", "a", "s", "s"], bad = ok ? [1] : [2, 3, 4, 5, 6, 7]; base(R, yard(0, -.4, 15.4, 3.2, "#ffffff"), yard(0, 2.6, 15.4, 1.9, "#a9c8ff"), tree(-6.9, -3.4, .95), tree(6.6, -3.5, 1), tree(1.2, -3.7, .8, "#f7b62c"));
    for (let i = 0; i < 7; i++) R.add(N({ mesh: G.box(.8, .16, .2, .04), x: -5.4 + i * 1.8, y: .45, z: -.4, color: GREY }));
    who.forEach((w, i) => { const x = -6.3 + i * 1.8, c = w === "p" ? COL.person : w === "a" ? COL.agent : THIEF, b = N({ x, z: -.4 }); b.add(shade(1.9, 1.9, .36), N({ mesh: G.box(1.2, 1.1, 1.2, .1), color: "#ffffff" }), N({ mesh: G.box(1.24, .3, 1.24, .08), y: .84, color: c }), N({ mesh: G.box(.6, .08, .04, .01), y: .5, z: .61, color: COL.line }), N({ mesh: G.box(.42, .08, .04, .01), y: .32, z: .61, x: -.09, color: COL.line })); R.add(b);
      if (ok && w !== "s" && i !== 1) { const k = key({ y: 1.95, s: .6 }); b.add(k); } if (ok && w === "a") b.add(N({ mesh: G.box(.44, .5, .05, .02), x: .36, y: 1.18, z: .2, rx: -.2, color: "#fff2b3" }));
      const t = 4.6 + i * 1.02, m = N({ mesh: G.cyl(.3, .1, .03, 30), rx: 1.57, y: .98, z: .66, s: .001, em: .2, color: bad.includes(i) ? COL.bad : "#22c98a" }); b.add(m); m.b.y = 1.3; m.to({ s: 1 }, t, .2, "out"); if (bad.includes(i)) halo(b, 13.2, COL.bad, 1.9); });
    const p = person({ x: -7.0, z: 2.6, ry: .2, s: 1.1 }, COL.store); R.add(p); p.walk([[-7.0, 2.6], [6.6, 2.6]], 4.2, 1.65); tag(p, "Auditor", 1.7, "store"); say(R, tag, 0, 2.6, -.4, ok ? "1 of 8 wrong" : "6 of 8 wrong", 13.2, ok ? "service" : "store");
    if (short) st.cam.to({ s: 1.5, x: -3.4 }, 3.6, 1).to({ x: 3.4 }, 6.0, 6).to({ s: 1, x: 0 }, 12.6, 1); else st.cam.to({ s: 1.12, x: -.8 }, 3.6, 1).to({ s: 1.04, x: .2 }, 12.6, 1.2);
  }
};
/* ---- the page: one stage at a time, and "guess first" ---- */
let P = [];
const main = document.getElementById("main"), mem = {};
const load = k => { try { return JSON.parse(localStorage.getItem("agent-lab-" + k)) || mem[k]; } catch (e) { return mem[k]; } }, save = (k, v) => { mem[k] = v; try { v ? localStorage.setItem("agent-lab-" + k, JSON.stringify(v)) : localStorage.removeItem("agent-lab-" + k); } catch (e) { } };
main.classList.add("js");

function shut() { P.forEach(p => { p.end(); p.host.innerHTML = p.was; p.host.classList.remove("on"); wire3(p.host); }); P = []; }
function play(host) {
  shut(); const k = host.dataset.case, Q = CASES[k], was = host.innerHTML; host.classList.add("on");
  host.innerHTML = `<div class="atl"><section class="story"><div class="wrap"><div class="pick" id="p1" role="group" aria-label="Choose what happens"></div></div><div class="stage wide" id="s1"></div><div class="wrap"><div class="now"><button class="play" id="b1"></button><div class="cap" id="c1" aria-live="polite"></div></div><div class="rail" id="r1"></div><p class="hint">Drag the model to turn it. Press a step to go straight there.</p></div></section></div>`;
  const p = new Player(1, { modes: Q.modes, rest: Q.rest, alt: "A 3D model. " + Q.steps.none.map(s => s[2]).join(" "), view: { ...Q.view, ...(small ? Q.phone : {}) }, make(m, tag) { Q.build(this.st, m, tag, small); this.beats = Q.steps[m]; this.len = Q.length[m]; } });
  p.host = host; p.was = was; P = [p]; if (!still) { p.once = true; p.run = true; p.wake(); } document.getElementById("b1").focus({ preventScroll: true });
  window.__seek = (m, x) => { if (m !== p.mode) p.set(m, 0, false); p.once = true; p.t = x < 0 ? p.len + x : x; p.run = false; p.show(); };
}
function wire3(host) { const b = host.querySelector(".go3"); if (b) b.onclick = () => play(host); }
document.querySelectorAll(".pt3").forEach(wire3);
document.addEventListener("visibilitychange", () => P.forEach(p => p.wake()));

/* guess first: my numbers and the results stay hidden until yours are locked */
async function code(k, g) { try { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k + " " + JSON.stringify(g))))].map(b => b.toString(16).padStart(2, "0")).join(""); } catch (e) { return ""; } }
const arts = [...document.querySelectorAll(".ptc")], num = c => +c.textContent, box = document.getElementById("gf");
function draw(a) {
  const k = a.id, on = main.classList.contains("gf"), me = load(k), wait = on && !me, T = [...a.querySelectorAll(".ptb")], end = a.querySelector(".pth"), old = a.querySelector(".ptme");
  a.classList.toggle("hid", wait); a.querySelector(".ptf").open = wait; if (old) old.remove(); T.forEach(t => t.querySelectorAll(".u").forEach(e => e.remove()));
  if (!wait && !me) return;
  T.forEach((t, m) => { t.tHead.rows[0].insertAdjacentHTML("beforeend", `<th scope="col" class="u">${wait ? "Your guess" : "You"}</th>`); [...t.tBodies[0].rows].forEach((r, i) => r.insertAdjacentHTML("beforeend", `<td class="u">${wait ? `<input type="number" inputmode="numeric" min="0" max="999" value="0" aria-label="Your guess: ${r.cells[0].textContent}">` : me.g[m][i]}</td>`)); });
  const d = document.createElement("div"); d.className = "ptme"; end.before(d);
  if (wait) {
    d.innerHTML = `<button class="lock">Lock my guesses</button><button class="skip">Just show me</button>`;
    d.querySelector(".lock").onclick = async () => { const g = T.map(t => [...t.querySelectorAll("input")].map(i => Math.max(0, Math.round(+i.value || 0)))); save(k, { g, c: await code(k, g) }); draw(a); a.scrollIntoView({ block: "start" }); };
    d.querySelector(".skip").onclick = () => { a.classList.remove("hid"); a.querySelector(".ptf").open = false; T.forEach(t => t.querySelectorAll(".u").forEach(e => e.remove())); d.remove(); };
  } else {
    let y = 0, r = 0, n = 0; T.forEach((t, m) => { const near = +t.dataset.near || 0; [...t.tBodies[0].rows].forEach((x, i) => { const got = num(x.querySelector(".got b")); n++; y += Math.abs(me.g[m][i] - got) <= near; r += Math.abs(num(x.cells[1]) - got) <= near; }); });
    d.innerHTML = `<p><b>You: ${y} of ${n}. Me: ${r} of ${n}.</b> Your lock code: <code>${me.c}</code></p><button class="again">Guess again</button>`; d.querySelector(".again").onclick = () => { save(k, null); draw(a); };
  }
}
function mode(on) { main.classList.toggle("gf", on); box.setAttribute("aria-pressed", on); box.textContent = on ? "Show me everything" : "Hide the results, I want to guess"; save("two", on ? 1 : null); if (on) shut(); arts.forEach(draw); }
if (box) { box.onclick = () => { mode(!main.classList.contains("gf")); }; mode(!!load("two")); }
})();
