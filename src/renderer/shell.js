// The glass shell. A logarithmic spiral, lit in a shader; the light fills it from the lip to the heart.
const SHELL = { x: 420, y: 300, r: 214, w: 0.585, lip: 1.62, turns: 3 };
SHELL.b = -Math.log(SHELL.w) / TAU;
// Centre line of the spiral at u (0 = lip, 1 = heart).
const onShell = (u) => { const f = u * SHELL.turns * TAU, r = SHELL.r * Math.exp(-SHELL.b * f) * (1 + SHELL.w) / 2, a = SHELL.lip - f; return [SHELL.x + Math.cos(a) * r, SHELL.y + Math.sin(a) * r]; };
const SHADER = `
precision highp float; varying vec2 q; uniform float T, HEAD, BLOOM, SLEEP; uniform vec2 SPARK;
const float PI2 = 6.2831853, B = ${SHELL.b.toFixed(6)}, W = ${SHELL.w.toFixed(4)}, LIP = ${SHELL.lip.toFixed(4)};
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
vec3 opal(float x){ return .5 + .5 * cos(PI2 * (x + vec3(.0, .33, .62))); }
float stars(vec2 p, float d){ vec2 i = floor(p * d), f = fract(p * d) - .5; float k = h(i); vec2 o = (vec2(h(i + 3.), h(i + 9.)) - .5) * .6; float r = length(f - o); return step(.80, k) * smoothstep(.13, .0, r) * (.55 + .45 * sin(T * (1. + k * 2.) + k * 60.)); }
void main(){
  vec2 p = q * 1.08; float r = length(p) + 1e-5, th = atan(p.y, p.x), ph = mod(LIP - th, PI2), x = -log(r) / B, k = floor((x - ph) / PI2);
  if (k < 0.) { gl_FragColor = vec4(0.); return; }
  float f = ph + PI2 * k, ro = exp(-B * f), ri = ro * W, v = clamp((r - ri) / (ro - ri) * 2. - 1., -1., 1.);
  vec2 rad = p / r, tan_ = vec2(-rad.y, rad.x); float ridge = sin(f * 13. + v * v * 1.6) * .07 * (1. - v * v);
  vec3 N = normalize(vec3(rad * (v * .92 + r * .22) + tan_ * ridge, sqrt(max(1. - v * v * .9, .02))));
  float fres = pow(1. - N.z, 2.2), seam = smoothstep(1., .72, abs(v));
  float lit = smoothstep(HEAD + .35, HEAD - .35, f); lit = max(lit, BLOOM);
  // inside: a slow nebula, pushed back by the glass so it seems deep
  vec2 deep = p * 2.1 - N.xy * .13; float c = cos(T * .03), s = sin(T * .03); vec2 sw = mat2(c, -s, s, c) * deep;
  float cl = fbm(sw * 1.9 + fbm(sw * 2.4 + T * .035) * 1.7), cl2 = fbm(sw * 3.1 - T * .02 + 4.);
  float hue = f * .085 + cl * .55;
  vec3 neb = mix(vec3(.36, .12, .55), vec3(1., .36, .58), smoothstep(.25, .62, cl)); neb = mix(neb, vec3(1., .74, .46), smoothstep(.5, .82, cl2) * .85); neb = mix(neb, vec3(.35, .72, 1.), smoothstep(.35, .7, .5 + .5 * sin(hue * 6.)) * .42);
  neb *= .55 + cl * 1.05; neb += vec3(1., .95, .85) * (stars(sw + 3., 9.) + stars(sw * 1.3, 17.) * .7) * 1.5;
  vec3 dark = mix(vec3(.10, .06, .22), vec3(.24, .15, .42), cl * .8 + .2 * N.z) + vec3(.8, .8, 1.) * stars(sw + 3., 9.) * .16;
  vec3 col = mix(dark, neb, lit * (1. - SLEEP * .55)); col *= mix(.42, 1., seam);
  // glass: opal rim, window highlight, soft top light
  vec3 L = normalize(vec3(-.45, -.75, .55)), H = normalize(L + vec3(0., 0., 1.));
  col += opal(hue * .9 + fres * .8 + N.y * .25) * (fres * .75 + .07) * (.4 + .6 * lit) * seam;
  col += vec3(1., .93, .96) * (pow(max(dot(N, H), 0.), 46.) * .85 + pow(max(dot(N, L), 0.), 5.) * .16);
  col += vec3(1., .55, .7) * pow(max(dot(N, normalize(vec3(.6, .7, .3))), 0.), 4.) * .22;
  // the travelling light
  float d = length(p - SPARK); float sp = 1. - BLOOM; col += vec3(1., .82, .5) * exp(-d * 6.) * .26 * sp;
  col += vec3(1., .8, .6) * BLOOM * .12 * (1. + sin(T * 2. - f));
  float edge = smoothstep(0., .1, x - ph) , a = mix(.90, 1., max(lit, fres)) * edge;
  gl_FragColor = vec4(min(col, 1.25) * a, a);
}`;
function createShell(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const gl = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  const make = () => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 q; void main(){ q = vec2(a.x, -a.y); gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, SHADER]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) return null; gl.attachShader(p, o); } gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, size, size); const u = {}; for (const n of ['T', 'HEAD', 'BLOOM', 'SLEEP', 'SPARK']) u[n] = gl.getUniformLocation(p, n); return u; };
  let u = gl && make(); if (gl) { c.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); u = null; }); c.addEventListener?.('webglcontextrestored', () => { u = make(); }); }
  const half = SHELL.r * 1.08;
  return (g, t, at, bloom, sleep) => {
    if (u) { const [x, y] = onShell(at); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.T, t); gl.uniform1f(u.HEAD, at * SHELL.turns * TAU); gl.uniform1f(u.BLOOM, bloom); gl.uniform1f(u.SLEEP, sleep); gl.uniform2f(u.SPARK, (x - SHELL.x) / SHELL.r, (y - SHELL.y) / SHELL.r); gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(c, SHELL.x - half, SHELL.y - half, half * 2, half * 2); return; }
    // no graphics card: the same spiral, drawn plainly
    g.lineCap = 'round'; const coil = (to, w, col) => { g.strokeStyle = col; for (let i = 0; i < to * 150; i++) { const a = onShell(i / 150), b = onShell((i + 1.3) / 150); g.lineWidth = w * SHELL.r * 0.41 * Math.exp(-SHELL.b * i / 150 * SHELL.turns * TAU); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }; coil(1, 1, '#33205c'); coil(1, 0.8, '#4a2f7a'); coil(at, 0.8, '#f286a8'); coil(at, 0.35, '#ffd2a8'); const s = onShell(at); glow(g, s[0], s[1], 60, '#ffe0a0', 0.9);
  };
}
