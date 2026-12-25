// Dessin des bâtiments repris d'Axonométries 2.0 par portail/b5/outils/quartier/volumes.py. Ne pas modifier ici : la source est dans Axonometries/outil-axonometries/js/ (08a_maille.js, 08c_batiments.js).
// Triangulation : earcut (licence ISC, Mapbox).
const VOLUMES = (() => {
const earcut = (() => { const module = { exports: {} }, exports = module.exports; !function(e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define([],e):("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).earcut=e()}(function(){return function r(x,i,u){function f(n,e){if(!i[n]){if(!x[n]){var t="function"==typeof require&&require;if(!e&&t)return t(n,!0);if(o)return o(n,!0);throw(e=new Error("Cannot find module '"+n+"'")).code="MODULE_NOT_FOUND",e}t=i[n]={exports:{}},x[n][0].call(t.exports,function(e){return f(x[n][1][e]||e)},t,t.exports,r,x,i,u)}return i[n].exports}for(var o="function"==typeof require&&require,e=0;e<u.length;e++)f(u[e]);return f}({1:[function(e,n,t){"use strict";function r(e,n,t){t=t||2;var r,x,i,u,f,o=n&&n.length,v=o?n[0]*t:e.length,p=s(e,0,v,t,!0),y=[];if(p&&p.next!==p.prev){if(o&&(p=function(e,n,t,r){var x,i,u,f,o=[];for(x=0,i=n.length;x<i;x++)f=n[x]*r,u=x<i-1?n[x+1]*r:e.length,(f=s(e,f,u,r,!1))===f.next&&(f.steiner=!0),o.push(function(e){var n=e,t=e;for(;(n.x<t.x||n.x===t.x&&n.y<t.y)&&(t=n),n=n.next,n!==e;);return t}(f));for(o.sort(c),x=0;x<o.length;x++)t=function(e,n){var t=function(e,n){var t,r=n,x=e.x,i=e.y,u=-1/0;do{if(i<=r.y&&i>=r.next.y&&r.next.y!==r.y){var f=r.x+(i-r.y)*(r.next.x-r.x)/(r.next.y-r.y);if(f<=x&&u<f&&(u=f,t=r.x<r.next.x?r:r.next,f===x))return t}}while(r=r.next,r!==n);if(!t)return null;var o,v=t,p=t.x,y=t.y,a=1/0;r=t;for(;x>=r.x&&r.x>=p&&x!==r.x&&D(i<y?x:u,i,p,y,i<y?u:x,i,r.x,r.y)&&(o=Math.abs(i-r.y)/(x-r.x),_(r,e)&&(o<a||o===a&&(r.x>t.x||r.x===t.x&&function(e,n){return E(e.prev,e,n.prev)<0&&E(n.next,e,e.next)<0}(t,r)))&&(t=r,a=o)),r=r.next,r!==v;);return t}(e,n);if(!t)return n;n=j(t,e);return q(n,n.next),q(t,t.next)}(o[x],t);return t}(e,n,p,t)),e.length>80*t){for(var a=r=e[0],l=x=e[1],h=t;h<v;h+=t)(i=e[h])<a&&(a=i),(u=e[h+1])<l&&(l=u),r<i&&(r=i),x<u&&(x=u);f=0!==(f=Math.max(r-a,x-l))?32767/f:0}O(p,y,t,a,l,f,0)}return y}function s(e,n,t,r,x){var i,u;if(x===0<d(e,n,t,r))for(i=n;i<t;i+=r)u=f(i,e[i],e[i+1],u);else for(i=t-r;n<=i;i-=r)u=f(i,e[i],e[i+1],u);return u&&N(u,u.next)&&(C(u),u=u.next),u}function q(e,n){if(!e)return e;n=n||e;var t,r=e;do{if(t=!1,r.steiner||!N(r,r.next)&&0!==E(r.prev,r,r.next))r=r.next;else{if(C(r),(r=n=r.prev)===r.next)break;t=!0}}while(t||r!==n);return n}function O(e,n,t,r,x,i,u){if(e){if(!u&&i){for(var f=e,o=r,v=x,p=i,y=f;0===y.z&&(y.z=k(y.x,y.y,o,v,p)),y.prevZ=y.prev,y.nextZ=y.next,(y=y.next)!==f;);y.prevZ.nextZ=null,y.prevZ=null;var a,l,h,s,c,d,Z,g,w=y,M=1;do{for(l=w,c=w=null,d=0;l;){for(d++,h=l,a=Z=0;a<M&&(Z++,h=h.nextZ);a++);for(g=M;0<Z||0<g&&h;)0!==Z&&(0===g||!h||l.z<=h.z)?(l=(s=l).nextZ,Z--):(h=(s=h).nextZ,g--),c?c.nextZ=s:w=s,s.prevZ=c,c=s;l=h}}while(c.nextZ=null,M*=2,1<d)}for(var b,m,z=e;e.prev!==e.next;)if(b=e.prev,m=e.next,i?function(e,n,t,r){var x=e.prev,i=e,u=e.next;if(0<=E(x,i,u))return;var f=x.x,o=i.x,v=u.x,p=x.y,y=i.y,a=u.y,l=f<o?f<v?f:v:o<v?o:v,h=p<y?p<a?p:a:y<a?y:a,s=o<f?v<f?f:v:v<o?o:v,c=y<p?a<p?p:a:a<y?y:a,d=k(l,h,n,t,r),Z=k(s,c,n,t,r),g=e.prevZ,w=e.nextZ;for(;g&&g.z>=d&&w&&w.z<=Z;){if(g.x>=l&&g.x<=s&&g.y>=h&&g.y<=c&&g!==x&&g!==u&&D(f,p,o,y,v,a,g.x,g.y)&&0<=E(g.prev,g,g.next))return;if(g=g.prevZ,w.x>=l&&w.x<=s&&w.y>=h&&w.y<=c&&w!==x&&w!==u&&D(f,p,o,y,v,a,w.x,w.y)&&0<=E(w.prev,w,w.next))return;w=w.nextZ}for(;g&&g.z>=d;){if(g.x>=l&&g.x<=s&&g.y>=h&&g.y<=c&&g!==x&&g!==u&&D(f,p,o,y,v,a,g.x,g.y)&&0<=E(g.prev,g,g.next))return;g=g.prevZ}for(;w&&w.z<=Z;){if(w.x>=l&&w.x<=s&&w.y>=h&&w.y<=c&&w!==x&&w!==u&&D(f,p,o,y,v,a,w.x,w.y)&&0<=E(w.prev,w,w.next))return;w=w.nextZ}return 1}(e,r,x,i):function(e){var n=e.prev,t=e,e=e.next;if(0<=E(n,t,e))return;var r=n.x,x=t.x,i=e.x,u=n.y,f=t.y,o=e.y,v=r<x?r<i?r:i:x<i?x:i,p=u<f?u<o?u:o:f<o?f:o,y=x<r?i<r?r:i:i<x?x:i,a=f<u?o<u?u:o:o<f?f:o,l=e.next;for(;l!==n;){if(l.x>=v&&l.x<=y&&l.y>=p&&l.y<=a&&D(r,u,x,f,i,o,l.x,l.y)&&0<=E(l.prev,l,l.next))return;l=l.next}return 1}(e))n.push(b.i/t|0),n.push(e.i/t|0),n.push(m.i/t|0),C(e),e=m.next,z=m.next;else if((e=m)===z){u?1===u?O(e=function(e,n,t){var r=e;do{var x=r.prev,i=r.next.next}while(!N(x,i)&&U(x,r,r.next,i)&&_(x,i)&&_(i,x)&&(n.push(x.i/t|0),n.push(r.i/t|0),n.push(i.i/t|0),C(r),C(r.next),r=e=i),r=r.next,r!==e);return q(r)}(q(e),n,t),n,t,r,x,i,2):2===u&&function(e,n,t,r,x,i){var u=e;do{for(var f,o=u.next.next;o!==u.prev;){if(u.i!==o.i&&function(e,n){return e.next.i!==n.i&&e.prev.i!==n.i&&!function(e,n){var t=e;do{if(t.i!==e.i&&t.next.i!==e.i&&t.i!==n.i&&t.next.i!==n.i&&U(t,t.next,e,n))return 1}while(t=t.next,t!==e);return}(e,n)&&(_(e,n)&&_(n,e)&&function(e,n){var t=e,r=!1,x=(e.x+n.x)/2,i=(e.y+n.y)/2;for(;t.y>i!=t.next.y>i&&t.next.y!==t.y&&x<(t.next.x-t.x)*(i-t.y)/(t.next.y-t.y)+t.x&&(r=!r),t=t.next,t!==e;);return r}(e,n)&&(E(e.prev,e,n.prev)||E(e,n.prev,n))||N(e,n)&&0<E(e.prev,e,e.next)&&0<E(n.prev,n,n.next))}(u,o))return f=j(u,o),u=q(u,u.next),f=q(f,f.next),O(u,n,t,r,x,i,0),O(f,n,t,r,x,i,0);o=o.next}}while(u=u.next,u!==e)}(e,n,t,r,x,i):O(q(e),n,t,r,x,i,1);break}}}function c(e,n){return e.x-n.x}function k(e,n,t,r,x){return(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-t)*x|0)|e<<8))|e<<4))|e<<2))|e<<1))|(n=1431655765&((n=858993459&((n=252645135&((n=16711935&((n=(n-r)*x|0)|n<<8))|n<<4))|n<<2))|n<<1))<<1}function D(e,n,t,r,x,i,u,f){return(e-u)*(i-f)<=(x-u)*(n-f)&&(t-u)*(n-f)<=(e-u)*(r-f)&&(x-u)*(r-f)<=(t-u)*(i-f)}function E(e,n,t){return(n.y-e.y)*(t.x-n.x)-(n.x-e.x)*(t.y-n.y)}function N(e,n){return e.x===n.x&&e.y===n.y}function U(e,n,t,r){var x=v(E(e,n,t)),i=v(E(e,n,r)),u=v(E(t,r,e)),f=v(E(t,r,n));return x!==i&&u!==f||(0===x&&o(e,t,n)||(0===i&&o(e,r,n)||(0===u&&o(t,e,r)||!(0!==f||!o(t,n,r)))))}function o(e,n,t){return n.x<=Math.max(e.x,t.x)&&n.x>=Math.min(e.x,t.x)&&n.y<=Math.max(e.y,t.y)&&n.y>=Math.min(e.y,t.y)}function v(e){return 0<e?1:e<0?-1:0}function _(e,n){return E(e.prev,e,e.next)<0?0<=E(e,n,e.next)&&0<=E(e,e.prev,n):E(e,n,e.prev)<0||E(e,e.next,n)<0}function j(e,n){var t=new u(e.i,e.x,e.y),r=new u(n.i,n.x,n.y),x=e.next,i=n.prev;return(e.next=n).prev=e,(t.next=x).prev=t,(r.next=t).prev=r,(i.next=r).prev=i,r}function f(e,n,t,r){e=new u(e,n,t);return r?(e.next=r.next,(e.prev=r).next.prev=e,r.next=e):(e.prev=e).next=e,e}function C(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function u(e,n,t){this.i=e,this.x=n,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function d(e,n,t,r){for(var x=0,i=n,u=t-r;i<t;i+=r)x+=(e[u]-e[i])*(e[i+1]+e[u+1]),u=i;return x}n.exports=r,(n.exports.default=r).deviation=function(e,n,t,r){var x=n&&n.length,i=x?n[0]*t:e.length,u=Math.abs(d(e,0,i,t));if(x)for(var f=0,o=n.length;f<o;f++){var v=n[f]*t,p=f<o-1?n[f+1]*t:e.length;u-=Math.abs(d(e,v,p,t))}for(var y=0,f=0;f<r.length;f+=3){var a=r[f]*t,l=r[f+1]*t,h=r[f+2]*t;y+=Math.abs((e[a]-e[h])*(e[1+l]-e[1+a])-(e[a]-e[l])*(e[1+h]-e[1+a]))}return 0===u&&0===y?0:Math.abs((y-u)/u)},r.flatten=function(e){for(var n=e[0][0].length,t={vertices:[],holes:[],dimensions:n},r=0,x=0;x<e.length;x++){for(var i=0;i<e[x].length;i++)for(var u=0;u<n;u++)t.vertices.push(e[x][i][u]);0<x&&(r+=e[x-1].length,t.holes.push(r))}return t}},{}]},{},[1])(1)});
return module.exports.default || module.exports; })();
const aire = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const surface = p => Math.abs(aire(p));
const ccw = p => aire(p) > 0 ? p : p.slice().reverse();
function dansPoly(pt, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
const distSegment = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const codeCouleur = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const USAGES = { logements: 'Logements', bureaux: 'Bureaux', commerce: 'Commerce', equipement: 'Équipement', activites: 'Activités', hotel: 'Hôtel, résidence', parking: 'Parking', autre: 'Autre' };
const REGLAGES = { COULEURS: {                // [rouge, vert, bleu]
    violet: [110, 58, 160], rose: [222, 104, 156], bleu: [60, 120, 190],
    jaune: [255, 205, 0], rouge: [205, 35, 35], orange: [245, 150, 0],
    teal: [0, 140, 140], vert: [60, 150, 70], gris: [150, 150, 160], blanc: [255, 255, 255],
    // charte Altarea, pour donner une couleur à chaque îlot sans reprendre bleu, rouge, vert, jaune
    prune: [75, 11, 97], mauve: [155, 89, 182], lilas: [196, 160, 220], framboise: [176, 40, 100], ardoise: [85, 95, 120],
    asphalte: [88, 90, 96]     // parkings (v1.19)
  } };
// ---------------------------------------------------------------------
// 8 a. MAILLE : la géométrie de la vue 3D (triangles et traits), indépendante de la caméra
// Une maille est lue par le moteur (08b_moteur.js) et par le secours sans 3D (08e_secours.js).
// Coordonnées en mètres, relatives à ORIGINE_3D (08d_scene3d.js), x vers l'est, y vers le nord, z vers le haut.
// Matière : { c: [r, v, b] de 0 à 1, a: opacité, d: décalage du tirage d'opacité, k: code }. Trait : { c, w: épaisseur, a, t: pas des tirets, b: décalage }
// ---------------------------------------------------------------------
const MAT = { NORMALE: 0, FOND: 1, RAYEE: 2, PURE: 3, BOIS: 4, LAMPE: 5, FOND_HORS: 6, PLAN: 7, HACHURES: 8, CROISEES: 9 };
const melange = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const coul3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const versHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const plusClair = (h, t) => versHex(melange(coul3(h), [1, 1, 1], t)), plusFonce = (h, t) => versHex(melange(coul3(h), [0.12, 0.06, 0.2], t));
const matiere = (h, o = {}) => ({ c: coul3(h), a: 1, d: 0, k: 0, ...o }), traitDe = (h, w, o = {}) => ({ c: coul3(h), w, ...o });
const horaire = p => aire(p) < 0 ? p : p.slice().reverse();
const unite3 = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const vectoriel = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scalaire = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hasard = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };   // toujours le même tirage pour la même place

// Contour sans points confondus ni alignés sur place (un côté nul casserait le calcul des façades)
function contourPropre(p) {
  const r = p.filter((q, i) => { const a = p[(i + p.length - 1) % p.length]; return Math.hypot(q[0] - a[0], q[1] - a[1]) > 0.02; });
  return r.length >= 3 ? r : p;
}
// Contour (sens direct) décalé vers l'intérieur : d mètres partout, ou une distance par côté. Côtés qui se suivent : on recoupe leurs droites.
function decaler(p, d) {
  const n = p.length, ds = Array.isArray(d) ? d : p.map(() => d), s = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], u = unite3([b[0] - a[0], b[1] - a[1]]), v = unite3([c[0] - b[0], c[1] - b[1]]);
    const n1 = [-u[1], u[0]], n2 = [-v[1], v[0]], d1 = ds[(i + n - 1) % n], d2 = ds[i], det = n1[0] * n2[1] - n1[1] * n2[0];
    if (Math.abs(det) < 0.05) { const m = Math.max(d1, d2); s.push([b[0] + n2[0] * m, b[1] + n2[1] * m]); continue; }
    s.push([b[0] + (d1 * n2[1] - d2 * n1[1]) / det, b[1] + (n1[0] * d2 - n2[0] * d1) / det]);
  }
  return s;
}
// Le décalage tient-il dans la forme ? Sinon l'appelant s'en passe (bâtiment trop étroit, pointe)
const decalageValable = (p, q) => aire(q) > 0.5 && aire(q) < aire(p) + 1e-6 && q.every(x => dansPoly(x, p));

class Maille {
  constructor() { this.t = new Float32Array(1 << 12); this.n = 0; this.traits = []; }
  get sommets() { return this.t.subarray(0, this.n); }
  // un sommet : position (3), normale (3), couleur (3), opacité, décalage, matière
  sommet(p, n, c, m) {
    if (this.n + 12 > this.t.length) { const q = new Float32Array(this.t.length * 2); q.set(this.t); this.t = q; }
    const t = this.t; let k = this.n;
    t[k++] = p[0]; t[k++] = p[1]; t[k++] = p[2]; t[k++] = n[0]; t[k++] = n[1]; t[k++] = n[2]; t[k++] = c[0]; t[k++] = c[1]; t[k++] = c[2]; t[k++] = m.a ?? 1; t[k++] = m.d ?? 0; t[k++] = m.k ?? 0; this.n = k;
  }
  tri(a, b, c, n, m) { this.sommet(a, n, m.c, m); this.sommet(b, n, m.c, m); this.sommet(c, n, m.c, m); }
  quad(a, b, c, d, n, m, haut = m.c) {   // haut : couleur du bord supérieur (dégradé des vitres)
    this.sommet(a, n, m.c, m); this.sommet(b, n, m.c, m); this.sommet(c, n, haut, m); this.sommet(a, n, m.c, m); this.sommet(c, n, haut, m); this.sommet(d, n, haut, m);
  }
  trait(a, b, m) {
    if (!m) return;
    if (!m.t) { this.traits.push([a[0], a[1], a[2], b[0], b[1], b[2], m]); return; }
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / m.t)), P = t => a.map((v, k) => v + (b[k] - v) * t);
    for (let i = 0; i < n; i++) this.traits.push([...P(i / n), ...P((i + 0.58) / n), m]);
  }
  boucle(r, z, m) { r.forEach((p, i) => { const q = r[(i + 1) % r.length]; this.trait([p[0], p[1], z], [q[0], q[1], z], m); }); }
  // surface horizontale : premier anneau plein, les autres sont des trous
  plat(anneaux, z, m, dessous) {
    const P = anneaux.flat(), trous = []; let k = 0;
    anneaux.forEach((r, i) => { if (i) trous.push(k); k += r.length; });
    const t = earcut(P.flat(), trous), n = [0, 0, dessous ? -1 : 1];
    for (let i = 0; i < t.length; i += 3) this.tri([...P[t[i]], z], [...P[t[i + 1]], z], [...P[t[i + 2]], z], n, m);
  }
  mur(a, b, z0, z1, m) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-3 || z1 <= z0) return;
    this.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0], m);
  }
  // arêtes verticales : seulement aux vrais angles (un cercle n'a pas un trait par facette)
  aretes(r, z0, z1, tr) {
    r.forEach((p, i) => {
      const w = r[(i + r.length - 1) % r.length], q = r[(i + 1) % r.length], u = [p[0] - w[0], p[1] - w[1]], v = [q[0] - p[0], q[1] - p[1]];
      if (Math.abs(u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > 0.3 || u[0] * v[0] + u[1] * v[1] < 0) this.trait([...p, z0], [...p, z1], tr);
    });
  }
  prisme(anneaux, z0, z1, m, toit = m, tr = null) {
    const rs = anneaux.map((r, i) => i ? horaire(r) : ccw(r));
    for (const r of rs) { r.forEach((p, i) => this.mur(p, r[(i + 1) % r.length], z0, z1, m)); if (tr) { this.aretes(r, z0, z1, tr); this.boucle(r, z1, tr); } }
    this.plat(rs, z1, toit);
  }
  // boîte posée sur une façade : o origine, u le long du mur, n vers l'extérieur. f : faces utiles (t dessus, b dessous, f face, c côtés)
  boite(o, u, n, s0, s1, d0, d1, z0, z1, m, f = 'tfcb') {
    const P = (s, d, z) => [o[0] + u[0] * s + n[0] * d, o[1] + u[1] * s + n[1] * d, z], N = [n[0], n[1], 0], U = [u[0], u[1], 0], V = [-u[0], -u[1], 0];
    if (f.includes('t')) this.quad(P(s0, d0, z1), P(s1, d0, z1), P(s1, d1, z1), P(s0, d1, z1), [0, 0, 1], m);
    if (f.includes('b')) this.quad(P(s0, d0, z0), P(s1, d0, z0), P(s1, d1, z0), P(s0, d1, z0), [0, 0, -1], m);
    if (f.includes('f')) this.quad(P(s0, d1, z0), P(s1, d1, z0), P(s1, d1, z1), P(s0, d1, z1), N, m);
    if (f.includes('c')) { this.quad(P(s0, d0, z0), P(s0, d1, z0), P(s0, d1, z1), P(s0, d0, z1), V, m); this.quad(P(s1, d1, z0), P(s1, d0, z0), P(s1, d0, z1), P(s1, d1, z1), U, m); }
  }
}
// ---------------------------------------------------------------------
// 8 c. BÂTIMENTS : styles de dessin, matières, façades, balcons, toits, arbres
// La fiche d'un bâtiment (contour, niveaux, usage) suffit : fenêtres, balcons, garde-corps et vitrines se dessinent seuls.
// Ce sont des conventions graphiques. Elles n'ajoutent ni surface ni hauteur.
// ---------------------------------------------------------------------
// nv : niveau de détail (1 léger, 2 moyen, 3 fin). L : direction du soleil dans la vue. foyer : part du voile au loin.
const LUMIERE_3D = { L: [-0.60, -0.46, 0.78], teinteS: [1.05, 1, 0.94], teinteC: [0.985, 0.995, 1.02], raye: coul3('#f5dcd5') };
const STYLES_3D = {
  detail: { ...LUMIERE_3D, nom: 'Détaillée', aide: 'Pour tout', nv: 3, fond: '#e4dfd8', douceur: 0.045, soleil: 0.64, ciel: 0.50, rebond: 0.30, plat: 0.03, expo: 1.09, rue: '#c3bbb1', parcelle: '#e9e3db', bordP: '#bbb3a9', site: '#e7e0d9', ilot: '#efe9e2', pelouse: '#97bf86', eau: '#7fb4d6', chemin: '#efe8dd', ctx: '#faf7f2', ctxT: '#fdfbf8', ctxTr: traitDe('#aaa198', 0.7, { a: 0.5 }), teinte: 0.03, feuille: '#7fae70', tronc: '#8c7460', tr: 0.5, foyer: 0.45, texte: '#7d746b' },
  nuit: { ...LUMIERE_3D, nom: 'Heure bleue', aide: 'Ambiance de soir', nv: 3, fond: '#1d1030', douceur: 0.12, soleil: 0.10, ciel: 0.42, rebond: 0.10, plat: 0.03, expo: 1.12, teinteS: [1.25, 0.8, 0.62], teinteC: [0.80, 0.80, 1.22], L: [-0.72, -0.34, 0.42], rue: '#3a2c4c', parcelle: '#4a3b5e', bordP: '#30233f', site: '#574769', ilot: '#6d5b7e', pelouse: '#4c6b55', eau: '#3f5f86', chemin: '#8a7690', ctx: '#6a5a80', ctxT: '#76668c', ctxTr: traitDe('#241536', 0.7, { a: 0.6 }), teinte: 0.10, feuille: '#5a7a5f', tronc: '#4a3b4f', tr: 0.4, foyer: 0.55, allume: { fen: 0.55, pf: 0.62, log: 0.6, bur: 0.62, eco: 0.5, vit: 1 }, lampe: 1, sombre: true, texte: '#b7a6c9' },
  bois: { ...LUMIERE_3D, nom: 'Bois et laque', aide: 'Présentation, concours', nv: 3, fond: '#e9e3da', douceur: 0.055, soleil: 0.72, ciel: 0.44, rebond: 0.30, plat: 0.02, expo: 1.06, teinteS: [1.08, 1, 0.9], rue: '#b98f63', parcelle: '#d9b689', bordP: '#a77f55', site: '#e2c49b', ilot: '#efe6d8', pelouse: '#b9cba0', eau: '#a9cbd9', chemin: '#f4ecdf', ctx: '#e3c398', ctxT: '#ecd0a8', ctxTr: traitDe('#8f6a42', 0.6, { a: 0.45 }), bois: true, teinte: 0, feuille: '#e9e3d6', tronc: '#8c7460', tr: 0.5, foyer: 0.25, texte: '#6b4d2f' },
  sobre: { ...LUMIERE_3D, nom: 'Très sobre', aide: 'Vues lointaines', nv: 1, fond: '#efece7', douceur: 0.09, soleil: 0.50, ciel: 0.60, rebond: 0.28, plat: 0.04, expo: 1.10, rue: '#e3dfd9', parcelle: '#efece7', bordP: '#d6d1ca', site: '#f3f0ec', ilot: '#f3f0ec', pelouse: '#cfdcc6', eau: '#c3d8e6', chemin: null, ctx: '#fcfbf9', ctxT: '#fefdfc', ctxTr: traitDe('#b7b1a9', 0.8, { a: 0.5 }), teinte: 0, feuille: '#c2d2b8', tronc: '#d8d2ca', tr: 0.8, foyer: 0.55, texte: '#9a938a' }
};
// Un style à un niveau de détail donné. Au niveau moyen ou léger, les étages sont marqués par un trait.
const styleA = (nom, nv) => { const S = { ...(STYLES_3D[nom] || STYLES_3D.detail) }; S.nv = Math.min(S.nv, nv ?? S.nv); if (S.nv < 3) S.tr = Math.max(S.tr, 0.65); return S; };
const hexPalette = c => { const v = REGLAGES.COULEURS[c]; return v ? codeCouleur(v).toLowerCase() : '#808080'; };
// Couleur de chaque usage, prise dans la palette de l'outil : elle sert au rez-de-chaussée et aux nouveaux bâtiments
const COULEUR_USAGE = { logements: 'rose', bureaux: 'bleu', commerce: 'orange', equipement: 'jaune', activites: 'teal', hotel: 'mauve', parking: 'asphalte', autre: 'gris' };
const hexUsage = u => ({ equipement: '#f7c600', activites: '#5b93c9' })[u] || hexPalette(COULEUR_USAGE[u] || 'gris');

// Matières d'un bâtiment : façade claire, toit de la couleur du programme. o : { pale, a: opacité, uni: couleur dans la façade }
function matieresBatiment(S, col, o = {}) {
  const base = S.sombre ? '#d9cfe6' : S.bois ? '#fbf8f2' : '#fbf8f3', pale = o.pale || 0, a = o.a ?? 1, t = h => pale ? plusClair(h, pale) : h;
  const X = h => ({ c: coul3(h), a, d: 0, k: 0 }), meler = (c, k) => X(versHex(melange(coul3(base), coul3(c), k))), menuiserie = plusFonce(col, 0.52);
  const vitre = S.allume ? ['#2b3350', '#51608c'] : S.nv > 2 ? ['#6d8596', '#b9cbd6'] : ['#9fb2be', '#b7c7d1'], bande = {}, rdcMur = {};
  for (const u of Object.keys(USAGES)) { bande[u] = X(t(hexUsage(u))); rdcMur[u] = meler(hexUsage(u), o.uni || 0.11); }
  return {
    nv: S.nv, mur: meler(col, (o.uni || S.teinte) * (1 - pale)), murAtt: meler(col, 0.13), allege: meler(col, 0.30), socle: meler('#a89a8a', 0.28), toit: X(t(plusFonce(col, 0.05))), coupe: X(t(plusFonce(col, 0.05))), acro: X(S.sombre ? '#cfc4dd' : '#fffdfa'), acroInt: X(t(plusClair(col, 0.55))),
    verre: { ...X(pale ? plusClair(vitre[0], 0.4) : vitre[0]), h: coul3(pale ? plusClair(vitre[1], 0.4) : vitre[1]) }, men: X(pale ? plusClair(menuiserie, 0.5) : S.bois ? '#7a5b3c' : menuiserie), store: X('#f3eee7'), dalle: X('#fffdf9'), lame: X('#f7f4ef'), accent: X(t(col)), loggia: X(t(plusClair(col, 0.62))),
    gc: X(pale ? plusClair(menuiserie, 0.55) : S.bois ? '#7a5b3c' : plusFonce(col, 0.45)), gcVerre: { c: [1, 1, 1], a: 0.38 * a, d: 0.21, k: 0 }, barreaux: S.nv > 2, rdcMur, bande,
    tr: S.tr ? traitDe(plusFonce(col, 0.45), S.tr * 1.1, { a: (pale ? 0.35 : 0.55) * a }) : null, trToit: S.nv < 3 ? traitDe(plusFonce(col, 0.3), S.tr * 0.9, { a: 0.5 * a }) : null, trEtage: S.nv < 3 ? traitDe(S.nv === 1 ? plusFonce(col, 0.25) : '#8f7f8a', S.nv === 1 ? 0.9 : 0.6, { a: (pale ? 0.25 : S.nv === 1 ? 0.5 : 0.35) * a }) : null, trEtageUni: traitDe(plusFonce(col, 0.3), 0.8, { a: (pale ? 0.3 : 0.5) * a }),
    allume: S.allume && !pale ? S.allume : null, lum: { fen: coul3('#ffd08a'), pf: coul3('#ffd596'), log: coul3('#ffcb80'), bur: coul3('#e8efff'), eco: coul3('#ffe9a8'), vit: coul3('#ffc56b') }
  };
}

// Façade : ce que la fiche demande, ou ce que l'usage donne (« auto »). « simple » reste une façade sans fenêtre, étages marqués.
const FACADE_USAGE = { logements: 'logements', bureaux: 'bureaux', commerce: 'bureaux', equipement: 'ecole', activites: 'ecole', hotel: 'logements', parking: 'parking', autre: 'logements' };
const FACADE_3D = { simple: 'aveugle', logements: 'logements', balcons: 'balcons', filants: 'filants', loggias: 'loggias', bureaux: 'bureaux', ecole: 'ecole', commerce: 'logements' };
// De la fiche au modèle dessiné : { id, l, t, h0, niv, rh, hn, att, type, rdc, rdcU }, en coordonnées locales


class MailleBatiment extends Maille {
  gardeCorps(P, s0, s1, d0, d1, y, S, N, U) {
    const V = U.map(v => -v), G = S.gc;
    if (!S.barreaux) {
      const m = S.gcVerre; this.quad(P(s0, d1, y), P(s1, d1, y), P(s1, d1, y + 1.05), P(s0, d1, y + 1.05), N, m);
      if (d1 > d0) { this.quad(P(s0, d0, y), P(s0, d1, y), P(s0, d1, y + 1.05), P(s0, d0, y + 1.05), V, m); this.quad(P(s1, d1, y), P(s1, d0, y), P(s1, d0, y + 1.05), P(s1, d1, y + 1.05), U, m); }
    } else {
      const e = 0.015, pas = 0.115;
      for (let s = s0 + pas / 2; s < s1; s += pas) this.quad(P(s - e, d1, y), P(s + e, d1, y), P(s + e, d1, y + 1), P(s - e, d1, y + 1), N, G);
      if (d1 > d0) for (const [s, n] of [[s0, V], [s1, U]]) for (let d = d0 + pas / 2; d < d1; d += pas) this.quad(P(s, d - e, y), P(s, d + e, y), P(s, d + e, y + 1), P(s, d - e, y + 1), n, G);
    }
    const lisse = (a0, a1, b0, b1) => { const z0 = y + 1, z1 = y + 1.06; this.quad(P(a0, b0, z1), P(a1, b0, z1), P(a1, b1, z1), P(a0, b1, z1), [0, 0, 1], G); this.quad(P(a0, b1, z0), P(a1, b1, z0), P(a1, b1, z1), P(a0, b1, z1), N, G); this.quad(P(a1, b0, z0), P(a1, b1, z0), P(a1, b1, z1), P(a1, b0, z1), U, G); this.quad(P(a0, b0, z0), P(a0, b1, z0), P(a0, b1, z1), P(a0, b0, z1), V, G); };
    lisse(s0 - 0.03, s1 + 0.03, d1 - 0.03, d1 + 0.03); if (d1 > d0) { lisse(s0 - 0.03, s0 + 0.03, d0, d1); lisse(s1 - 0.03, s1 + 0.03, d0, d1); }
  }
  // Baies d'un niveau : [début, fin, bas, haut, genre, profondeur, balcon, allège pleine]
  baies(t, o, L, y, yh, k, rdc, nn, e, nv) {
    const B = [], serie = (pas, f) => { const m = Math.max(1, Math.round(L / pas)), w = L / m; for (let i = 0; i < m; i++) B.push(f(i * w, (i + 1) * w, i)); };
    if (t === 'vitrine') serie(4.6, (a, b) => [a + 0.28, b - 0.28, y + 0.12, yh - 0.62, 'vit', 0.3]);
    else if (t === 'bureaux') serie(2.7, (a, b) => [a + 0.2, b - 0.2, y + 0.32, yh - 0.42, 'bur', 0.34]);
    else if (t === 'parking') serie(5, (a, b) => [a + 0.25, b - 0.25, y + 1, yh - 0.45, 'pk', 0.5]);
    else if (t === 'ecole') serie(3.6, (a, b, i) => { const g = hasard(i, k, o.id) > 0.5; return [a + (g ? 0.35 : 0.75), b - (g ? 0.75 : 0.35), y + 0.62, yh - 0.5, 'eco', 0.28]; });
    else for (let i = 0; i < nn; i++) {
      const c = (i + 0.5) * e, g = i % 3, balcon = !rdc && (o.type === 'balcons' && g < 2 || o.type === 'filants'), pf = balcon || !rdc && i % 2 === 1;
      if (o.type === 'loggias' && !rdc && g === 1) { B.push([c - e / 2 + 0.2, c + e / 2 - 0.2, y + 0.02, yh - 0.32, 'log', 1.45]); continue; }
      const w = pf ? 1 : 0.82, continu = o.type === 'logements' && nv > 1; B.push([c - w, c + w, y + (continu && !rdc ? 0.08 : pf ? 0.05 : 0.55), Math.min(y + 2.42, yh - 0.2), pf ? 'pf' : 'fen', 0.28, balcon, continu && !pf && !rdc]);
    }
    return B;
  }
  // Une façade, niveau par niveau. ys : altitudes des planchers. o : { type, rdc, rdcU, id, face, pied, sansBalcon, simple }
  facade(a, b, ys, S, o) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) return;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [u[1], -u[0]], P = (s, d, z) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d, z], N = [n[0], n[1], 0], U = [u[0], u[1], 0], V = [-u[0], -u[1], 0], HAUT = [0, 0, 1], BAS = [0, 0, -1];
    const nn = Math.max(0, Math.floor((L - 0.8) / 3)), e = nn ? L / nn : L, nv = S.nv;
    for (let k = 0; k < ys.length - 1; k++) {
      const y = ys[k], yh = ys[k + 1], rdc = !!o.rdc && k === 0, t = rdc ? o.rdc : o.type, M = rdc && S.rdcMur[o.rdcU] || (k === 0 && o.pied && nv > 1 && ['logements', 'balcons', 'filants', 'loggias'].includes(t) ? S.socle : S.mur);
      const plein = (s0, s1, q0, q1) => { if (s1 - s0 > 1e-3 && q1 - q0 > 1e-3) this.quad(P(s0, 0, q0), P(s1, 0, q0), P(s1, 0, q1), P(s0, 0, q1), N, M); };
      if (k > 0) { if (nv > 2 && ['logements', 'balcons', 'filants', 'loggias', 'ecole'].includes(t) && L > 2) this.boite(a, u, n, 0, L, 0, 0.05, y - 0.13, y - 0.01, S.dalle, 'tf'); this.trait(P(0, 0, y), P(L, 0, y), o.simple ? S.trEtageUni : S.trEtage); }
      if (nv < 2 || L < 2.2 || t === 'aveugle' || yh - y < 1.9) { plein(0, L, y, yh); continue; }
      const B = this.baies(t, o, L, y, yh, k, rdc, nn, e, nv); if (!B.length) { plein(0, L, y, yh); continue; }
      const q0 = Math.min(...B.map(q => q[2])), q1 = Math.max(...B.map(q => q[3])); plein(0, L, y, q0); plein(0, L, q1, yh); let s = 0;
      B.forEach(([s0, s1, r0, r1, g, prof, , allege], i) => {
        plein(s, s0, q0, q1); if (r0 > q0) plein(s0, s1, q0, r0); if (r1 < q1) plein(s0, s1, r1, q1); s = s1;
        const D = -prof, R = hasard(i + o.face * 17, k, o.id), R2 = hasard(i * 3 + 1, k * 5 + o.face, o.id), T = g === 'log' ? S.loggia : M;
        this.quad(P(s0, 0, r0), P(s1, 0, r0), P(s1, D, r0), P(s0, D, r0), HAUT, T); this.quad(P(s0, D, r1), P(s1, D, r1), P(s1, 0, r1), P(s0, 0, r1), BAS, T); this.quad(P(s0, D, r0), P(s0, D, r1), P(s0, 0, r1), P(s0, 0, r0), U, T); this.quad(P(s1, 0, r0), P(s1, 0, r1), P(s1, D, r1), P(s1, D, r0), V, T);
        if (g === 'pk') { this.quad(P(s0, D, r0), P(s1, D, r0), P(s1, D, r1), P(s0, D, r1), N, { ...S.verre, c: S.allume ? S.verre.c : [0.36, 0.36, 0.40] }); return; }
        let a0 = s0, a1 = s1, b0 = r0, b1 = r1;
        if (g === 'log') { this.quad(P(s0, D, r0), P(s1, D, r0), P(s1, D, r1), P(s0, D, r1), N, T); const m = (s0 + s1) / 2; a0 = Math.max(s0, m - 1.1); a1 = Math.min(s1, m + 1.1); b0 = r0 + 0.03; b1 = Math.min(r1, r0 + 2.25); this.gardeCorps(P, s0, s1, -0.06, -0.06, y + 0.02, S, N, U); }
        const Dv = g === 'log' ? D + 0.03 : D, W = S.verre, on = S.allume && (g === 'vit' ? 1 : R < (S.allume[g] ?? 0.55)), v = on ? { ...W, c: melange(S.lum[g] || S.lum.fen, [1, 0.62, 0.3], R2 * 0.18).map(x => x * (0.72 + 0.28 * R2)), k: MAT.LAMPE } : { ...W, c: melange(W.c, W.h, nv > 2 ? R * 0.35 : 0) };
        this.quad(P(a0, Dv, b0), P(a1, Dv, b0), P(a1, Dv, b1), P(a0, Dv, b1), N, v, on ? v.c : melange(W.c, W.h, nv > 2 ? 0.45 + R * 0.4 : 0));
        if (allege) { const z = r0 + 0.62; this.quad(P(a0, Dv + 0.1, b0), P(a1, Dv + 0.1, b0), P(a1, Dv + 0.1, z), P(a0, Dv + 0.1, z), N, S.allege); this.quad(P(a0, Dv, z), P(a1, Dv, z), P(a1, Dv + 0.1, z), P(a0, Dv + 0.1, z), HAUT, S.dalle); b0 = z; }
        if (nv < 3) return;
        const cadre = (c0, c1, d0, d1, z = 0.03) => this.quad(P(c0, Dv + z, d0), P(c1, Dv + z, d0), P(c1, Dv + z, d1), P(c0, Dv + z, d1), N, S.men), w = g === 'vit' || g === 'bur' ? 0.05 : 0.065;
        if (['fen', 'pf', 'log'].includes(g) && R2 > 0.62 && !on) { const z = b1 - (b1 - b0) * (0.25 + 0.45 * R); this.quad(P(a0, Dv + 0.015, z), P(a1, Dv + 0.015, z), P(a1, Dv + 0.015, b1), P(a0, Dv + 0.015, b1), N, S.store); }   // store à moitié baissé
        cadre(a0, a0 + w, b0, b1); cadre(a1 - w, a1, b0, b1); cadre(a0, a1, b0, b0 + w); cadre(a0, a1, b1 - w, b1);
        const m = ['vit', 'eco', 'log'].includes(g) ? 3 : 2; for (let j = 1; j < m; j++) { const c = a0 + (a1 - a0) * j / m; cadre(c - w / 2, c + w / 2, b0, b1, 0.034); }
        if (g === 'vit') cadre(a0, a1, b1 - 0.5, b1 - 0.45, 0.034);
        if (g === 'fen' && !allege) this.boite(a, u, n, s0 - 0.06, s1 + 0.06, 0, 0.07, r0 - 0.06, r0, S.dalle, 'tf');
        if (g === 'pf') this.gardeCorps(P, s0, s1, 0.02, 0.02, y + 0.05, S, N, U);
        if (g === 'eco' && R2 > 0.45) { const C = S.accent, z = 0.16; this.boite(a, u, n, s0 - 0.12, s0, 0, z, r0 - 0.12, r1 + 0.12, C); this.boite(a, u, n, s1, s1 + 0.12, 0, z, r0 - 0.12, r1 + 0.12, C); this.boite(a, u, n, s0, s1, 0, z, r1, r1 + 0.12, C, 'tfb'); this.boite(a, u, n, s0, s1, 0, z, r0 - 0.12, r0, C, 'tfb'); }
      });
      plein(s, L, q0, q1);
      if (t === 'bureaux' && nv > 2) { const m = Math.max(1, Math.round(L / 2.7)) * 2, w = L / m; for (let i = 0; i <= m; i++) { const c = Math.min(L - 0.06, Math.max(0.06, i * w)); this.boite(a, u, n, c - 0.055, c + 0.055, 0, 0.28, y + 0.02, yh, S.lame, 'fc' + (k === ys.length - 2 ? 't' : '')); } this.boite(a, u, n, 0, L, 0, 0.3, yh - 0.16, yh, S.lame, 'tfb'); }
      if (t === 'vitrine') {   // bandeau de la couleur du rez-de-chaussée, et quelques stores
        const C = S.bande[o.rdcU] || S.bande.commerce, z = nv > 2 ? 0.22 : 0.12; this.boite(a, u, n, 0, L, 0, z, yh - 0.58, yh - 0.06, C);
        if (nv > 2 && o.rdcU === 'commerce') { const m = Math.max(1, Math.round(L / 4.6)), w = L / m; for (let i = 0; i < m; i++) if (hasard(i, o.face, o.id + 3) > 0.52) { const s0 = i * w + 0.4, s1 = (i + 1) * w - 0.4, z1 = yh - 0.62, z0 = z1 - 0.42, d = 1.25; this.quad(P(s0, 0.05, z1), P(s1, 0.05, z1), P(s1, d, z0), P(s0, d, z0), [n[0] * 0.32, n[1] * 0.32, 0.95], C); this.quad(P(s0, d, z0 - 0.2), P(s1, d, z0 - 0.2), P(s1, d, z0), P(s0, d, z0), N, S.dalle); } }
      }
      if ((o.type === 'balcons' || o.type === 'filants') && !rdc && nn && !o.sansBalcon && (k > 0 || !o.pied)) {
        const G = []; if (o.type === 'filants') G.push([0.25, L - 0.25]); else for (let i = 0; i < nn; i += 3) G.push([i * e + 0.3, Math.min(nn, i + 2) * e - 0.3]);
        for (const [s0, s1] of G) { this.boite(a, u, n, s0, s1, 0, 1.4, y - 0.17, y + 0.02, S.dalle); this.gardeCorps(P, s0 + 0.05, s1 - 0.05, 0, 1.34, y + 0.02, S, N, U); if (nv > 2 && s1 - s0 > 5) { const c = (s0 + s1) / 2; this.boite(a, u, n, c - 0.04, c + 0.04, 0, 1.3, y + 0.02, y + 1.7, S.store, 'tfc'); } }
      }
    }
  }
  // Toit-terrasse avec acrotère. Rien ne dépasse la hauteur du bâtiment : l'étanchéité est posée plus bas.
  toiture(re, ri, z, S, nu) {
    const e = 0.3, ie = decaler(re, e), ii = ri.map(r => horaire(decaler(ccw(r), -e)));
    if (S.nv < 2 || !decalageValable(re, ie) || ii.some(r => !r.every(q => dansPoly(q, ie)))) { this.plat([re, ...ri], z, S.toit); if (S.trToit) [re, ...ri].forEach(r => this.boucle(r, z, S.trToit)); return; }
    const zb = z - (S.nv > 2 ? 0.43 : 0.38); this.plat([re, horaire(ie)], z, S.acro); ri.forEach((r, i) => this.plat([ccw(ii[i]), r], z, S.acro)); this.plat([ie, ...ii], zb, S.toit);
    for (const r of [horaire(ie), ...ii.map(ccw)]) r.forEach((p, i) => this.mur(p, r[(i + 1) % r.length], zb, z, S.acroInt));
    if (S.trToit) { this.boucle(ie, z, S.trToit); ii.forEach(r => this.boucle(r, z, S.trToit)); }
    if (S.nv < 3 || nu) return;
    let i0 = 0, lm = 0; ie.forEach((p, i) => { const q = ie[(i + 1) % ie.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > lm) { lm = l; i0 = i; } });   // lanterneaux le long du plus grand côté
    const a = ie[i0], b = ie[(i0 + 1) % ie.length], u = [(b[0] - a[0]) / lm, (b[1] - a[1]) / lm], n = [-u[1], u[0]], N = Math.min(4, Math.max(1, Math.round(surface(ie) / 110)));
    for (let i = 0; i < N; i++) {
      const s = lm * (i + 0.5) / N, C = [a[0] + u[0] * s + n[0] * 3.4, a[1] + u[1] * s + n[1] * 3.4];
      if (![[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([x, y]) => { const p = [C[0] + u[0] * x + n[0] * y, C[1] + u[1] * x + n[1] * y]; return dansPoly(p, ie) && !ii.some(r => dansPoly(p, r)); })) continue;
      this.boite(C, u, n, -0.7, 0.7, -0.7, 0.7, zb, zb + 0.3, S.acro, 'tfc'); this.boite(C, u, [-n[0], -n[1]], -0.7, 0.7, -0.7, 0.7, zb, zb + 0.3, S.acro, 'f'); this.boite(C, u, n, -0.55, 0.55, -0.55, 0.55, zb + 0.3, zb + 0.34, S.verre, 't');
    }
  }
  // Bâtiment complet. lever : décalage vertical (vue éclatée). part : [premier niveau, dernier niveau exclu] pour n'en dessiner qu'une tranche
  batiment(B, S, lever = 0, part = null) {
    const re = B.l, ri = B.t.map(horaire), y0 = part ? part[0] : 0, yn = Math.min(B.ys.length - 1, part ? part[1] : Infinity); if (yn <= y0) return;
    const ys = B.ys.slice(y0, yn + 1).map(v => v + lever), haut = ys[ys.length - 1], sol = !B.h0 && y0 === 0;
    [re, ...ri].forEach((r, j) => {
      r.forEach((p, i) => this.facade(p, r[(i + 1) % r.length], ys, S, { type: j && B.type === 'balcons' ? 'logements' : B.type, rdc: sol && !j ? B.rdc : null, rdcU: B.rdcU, id: B.id, face: j * 20 + i, pied: sol && !lever, sansBalcon: j > 0, simple: B.simple }));
      if (S.tr) { this.aretes(r, ys[0], haut, S.tr); this.boucle(r, haut, S.tr); }
    });
    if (ys[0] > 0.4) this.plat([re, ...ri], ys[0], S.mur, true);
    if (yn < B.ys.length - 1) { this.plat([re, ...ri], haut, S.coupe); return; }
    if (!B.att) { this.toiture(re, ri, haut, S); return; }
    this.toiture(re, ri, haut, S, true);
    const at = B.att.c, ta = ri.filter(r => r.every(q => dansPoly(q, at))), zt = haut + B.att.h, Sa = B.matAtt || { ...S, mur: S.murAtt };
    if (S.nv > 1) re.forEach((p, i) => {   // garde-corps des terrasses, seulement où il reste au moins 1 m
      const q = re[(i + 1) % re.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.5) return; const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [u[1], -u[0]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (Math.min(...at.map((c, j) => distSegment(m, c, at[(j + 1) % at.length]))) < 0.95) return;
      this.gardeCorps((s, d, z) => [p[0] + u[0] * s + n[0] * d, p[1] + u[1] * s + n[1] * d, z], 0.15, L - 0.15, -0.15, -0.15, haut - 0.4, S, [n[0], n[1], 0], [u[0], u[1], 0]);
    });
    [at, ...ta].forEach((r, j) => { r.forEach((p, i) => { const q = r[(i + 1) % r.length]; this.facade(p, q, [haut, zt], Sa, { type: B.type === 'aveugle' ? 'aveugle' : 'attique', id: B.id + 9, face: j * 20 + i, simple: B.simple }); this.mur(p, q, haut - 0.45, haut, Sa.mur); }); if (S.tr) { this.aretes(r, haut - 0.4, zt, S.tr); this.boucle(r, zt, S.tr); } });
    this.toiture(at, ta, zt, Sa);
  }
  arbre(x, y, z, s, S, id = 1) {
    const R = 2.3 * s, boules = S.nv > 2 ? [[0, 0, 0, 1], [0.55, 0.15, -0.25, 0.72], [-0.45, 0.4, -0.3, 0.7], [-0.1, -0.6, -0.2, 0.7], [0.15, 0.25, 0.55, 0.66]] : [[0, 0, 0, 1]], ht = (S.nv > 2 ? 2.6 : 2.2) * s, M = matiere(S.feuille), nb = S.nv > 1 ? 8 : 5;
    this.prisme([Array.from({ length: nb }, (_, i) => [x + Math.cos(i / nb * 6.2832) * (0.13 * s + 0.03), y + Math.sin(i / nb * 6.2832) * (0.13 * s + 0.03)])], z, z + ht + R * 0.4, matiere(S.tronc));
    const I = S.nv > 2 ? 14 : S.nv > 1 ? 12 : 8, J = S.nv > 2 ? 9 : S.nv > 1 ? 7 : 5;
    boules.forEach(([a, b, c, q], j) => {
      const an = hasard(id, j) * 0.9, ca = Math.cos(an + id), sa = Math.sin(an + id), O = [x + (a * ca - b * sa) * R, y + (a * sa + b * ca) * R, z + ht + R * 0.8 + c * R], r = R * q, col = M.c.map(v => v * (0.93 + 0.14 * hasard(id, j + 4)));
      const pt = (i, k) => { const t = i / I * 6.2832, f = (k / J - 0.5) * Math.PI, w = 1 + 0.05 * Math.sin(t * 4 + id) * Math.cos(f * 5 + j); return [O[0] + r * w * Math.cos(f) * Math.cos(t), O[1] + r * w * Math.cos(f) * Math.sin(t), O[2] + r * 0.94 * w * Math.sin(f)]; };
      for (let k = 0; k < J; k++) for (let i = 0; i < I; i++) { const Q = [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)], N = Q.map(p => unite3([p[0] - O[0], p[1] - O[1], p[2] - O[2]])); for (const e of [0, 1, 2, 0, 2, 3]) this.sommet(Q[e], N[e], col, M); }
    });
  }
}
return { MailleBatiment, Maille, matieresBatiment, styleA, MAT, matiere, traitDe, ccw, horaire, contourPropre, earcut, coul3, hexUsage };
})();
