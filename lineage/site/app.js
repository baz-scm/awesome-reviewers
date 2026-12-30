{
const $ = id => document.getElementById(id)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const still = matchMedia('(prefers-reduced-motion: reduce)')
const EPOCH = Date.UTC(2011, 0, 1)
const date = d => new Date(EPOCH + d * 864e5)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = d => MON[date(d).getUTCMonth()] + ' ' + date(d).getUTCFullYear()
const full = d => date(d).getUTCDate() + ' ' + month(d)
const num = n => n.toLocaleString('en')
const plural = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's')
const slug = s => s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')

const FILES = ['meta', 'discussions', 'files', 'repos', 'people', 'lessons', 'links', 'slices']
const got = {}
async function load(name) {
  const r = await fetch(name + '.json')
  if (!r.ok) throw new Error(name)
  const rd = r.body.getReader(), parts = []
  for (;;) {
    const { done, value } = await rd.read()
    if (done) break
    parts.push(value); got[name] = (got[name] || 0) + value.length
    const sum = Object.values(got).reduce((a, b) => a + b, 0)
    $('loadmsg').textContent = `Loading the corpus: ${(sum / 1e6).toFixed(1)} MB`
    $('loadbar').style.width = Math.min(100, sum / TOTAL * 100) + '%'
  }
  return JSON.parse(await new Blob(parts).text())
}
const TOTAL = 6.05e6

Promise.all(FILES.map(load)).then(start).catch(e => { $('loadmsg').textContent = 'The corpus files did not load. Reload the page to try again.'; console.error(e) })

function start([M, D, F, R, U, S, K, Z]) {
  const N = D.length, P = M.prims, L = M.langs
  const X = new Float64Array(N), Y = new Float64Array(N), T = new Int32Array(N), G = new Uint8Array(N), REPO = new Int32Array(N), LIT = new Uint8Array(N), SHOW = new Uint8Array(N).fill(1), HUMAN = new Uint8Array(N)
  const byRepo = R.map(() => []), byFile = F.map(() => []), byUser = U.map(() => []), byPrim = P.map(() => []), byLesson = new Map(), idIx = new Map(), back = D.map(() => [])
  D.forEach((d, i) => {
    X[i] = d[11]; Y[i] = d[12]; T[i] = d[3]; G[i] = L[d[4]][1]; REPO[i] = F[d[2]][0]
    byRepo[REPO[i]].push(i); byFile[d[2]].push(i); d[8].forEach(u => byUser[u].push(i)); d[5].forEach(p => byPrim[p].push(i))
    d[7].forEach(l => byLesson.has(l) ? byLesson.get(l).push(i) : byLesson.set(l, [i]))
    HUMAN[i] = d[8].some(u => !U[u][1]) && !U[d[8][0]][1] ? 1 : 0; idIx.set(d[0], i)
    d[6].forEach(j => back[j].push(i))
  })
  const title = i => S[D[i][7][0]][1]
  const path = i => F[D[i][2]][1]
  const base = p => p.slice(p.lastIndexOf('/') + 1)
  const repoName = i => R[REPO[i]][0]
  const linksOf = P.map(() => []); K.forEach((k, i) => { linksOf[k[0]].push(i); linksOf[k[1]].push(i) })
  const slicesOf = P.map(() => []); Z.forEach(z => slicesOf[z[0]].push(z))
  const langCount = new Map(Z.map(z => [z[1] * 1000 + z[0], z[4]]))
  const RP = M.r0 - 34, pAng = p => (p[4] + p[5]) / 2
  const pXY = p => [Math.cos(pAng(P[p])) * RP, Math.sin(pAng(P[p])) * RP]
  const OWN = { target: 'Platform', function: 'Extraction', record: 'Struct', handle: 'File handle', option: 'Config option', version: 'Dependency', build: 'Build', env: 'Env variable', type: 'Type', statecell: 'State', result: 'Error value', cleanup: 'Cleanup', memo: 'Memoisation', eventloop: 'Event loop', auth: 'Auth', permission: 'Permission', regex: 'Parser', visibility: 'Visibility', component: 'Component' }
  const short = P.map(p => OWN[p[0]] || p[1].split(/,| and | or /)[0])
  const FAM = ['Names', 'Values', 'Types', 'Flow', 'Failure', 'Concurrency', 'Memory', 'State', 'Boundaries', 'Trust', 'Config', 'Evidence']
  const GH = 'https://github.com/'
  const enc = p => p.split('/').map(encodeURIComponent).join('/')

  // Roots: each language leans toward the primitives it uses more than the others do.
  const roots = L.map((l, i) => {
    let x = 0, y = 0
    P.forEach((p, j) => { const c = langCount.get(i * 1000 + j) || 0; if (!c) return; const lift = c / l[2] / (p[6] / N); const w = c / l[2] * Math.max(0, lift - .7); x += Math.cos(pAng(p)) * w; y += Math.sin(pAng(p)) * w })
    const a = Math.atan2(y, x), r = 18 + Math.sqrt(l[2]) * 1.15
    return { x: Math.cos(a) * 170, y: Math.sin(a) * 170, r, n: l[2] }
  })
  for (let it = 0; it < 500; it++) {
    for (const a of roots) { a.x *= .996; a.y *= .996 }
    for (let i = 0; i < roots.length; i++) for (let j = i + 1; j < roots.length; j++) {
      const a = roots[i], b = roots[j]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || .01, o = a.r + b.r + 9 - d
      if (o > 0) { dx /= d; dy /= d; const w = b.r / (a.r + b.r); a.x -= dx * o * w; a.y -= dy * o * w; b.x += dx * o * (1 - w); b.y += dy * o * (1 - w) }
    }
  }

  // ---- camera
  const cv = $('map'), cx = cv.getContext('2d')
  let W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, k: .4 }, dirty = true, anim = 0, C = {}
  const KMIN = .16, KMAX = 110, CARD = 34
  const theme = () => { const cs = getComputedStyle(document.documentElement), probe = document.createElement('i'); document.body.append(probe); const get = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color }; C = { bg: get('--bg'), ink: get('--ink'), soft: get('--soft'), rule: get('--rule'), hot: get('--hot'), g: [0, 1, 2, 3, 4, 5, 6, 7].map(i => get('--g' + i)) }; probe.remove(); dirty = true }
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme)
  const fitK = () => Math.max(120, Math.min(W, H) / 2 - (W < 560 ? 14 : 90)) / (M.r1 + 10)
  const home = () => ({ x: 0, y: 0, k: fitK() })
  const sx = x => (x - cam.x) * cam.k + W / 2, sy = y => (y - cam.y) * cam.k + H / 2
  let sized = false
  const size = new ResizeObserver(() => {
    const atHome = !sized || Math.abs(cam.k - fitK()) < 1e-6
    W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr
    if (atHome && W) { cam = home(); sized = true }
    dirty = true
  })
  size.observe(cv)
  function fly(to, ms) {
    cancelAnimationFrame(anim)
    to.k = Math.max(KMIN, Math.min(KMAX, to.k))
    if (still.matches) { cam = to; dirty = true; return }
    const a = { ...cam }, dx = to.x - a.x, dy = to.y - a.y, dist = Math.hypot(dx, dy)
    const w0 = W / a.k, w1 = W / to.k, rho = 1.3, r2 = rho * rho
    let S0, at
    if (dist < w0 * 1e-4) { S0 = Math.abs(Math.log(w1 / w0)) / rho; const sg = w1 < w0 ? -1 : 1; at = s => [0, w0 * Math.exp(sg * rho * s)] }
    else {
      const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * dist * dist) / (2 * w0 * r2 * dist), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * dist * dist) / (2 * w1 * r2 * dist)
      const ra = Math.log(Math.sqrt(b0 * b0 + 1) - b0), rb = Math.log(Math.sqrt(b1 * b1 + 1) - b1)
      S0 = (rb - ra) / rho
      at = s => { const c = Math.cosh(ra); return [w0 / (r2 * dist) * (c * Math.tanh(rho * s + ra) - Math.sinh(ra)), w0 * c / Math.cosh(rho * s + ra)] }
    }
    ms = ms || Math.max(350, Math.min(2200, S0 * 330)); const t0 = performance.now()
    const step = now => {
      const u = Math.min(1, (now - t0) / ms), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)
      if (u === 1) { cam = to; dirty = true; return }
      const [f, w] = at(e * S0); cam = { x: a.x + dx * f, y: a.y + dy * f, k: W / w }; dirty = true
      anim = requestAnimationFrame(step)
    }
    anim = requestAnimationFrame(step)
  }
  const zoomAt = (px, py, f) => { cancelAnimationFrame(anim); const k = Math.max(KMIN, Math.min(KMAX, cam.k * f)), wx = (px - W / 2) / cam.k + cam.x, wy = (py - H / 2) / cam.k + cam.y; cam = { k, x: wx - (px - W / 2) / k, y: wy - (py - H / 2) / k }; dirty = true }

  // ---- spatial index
  const CELL = 24, grid = new Map()
  for (let i = 0; i < N; i++) { const k = Math.floor(X[i] / CELL) * 4096 + Math.floor(Y[i] / CELL); grid.has(k) ? grid.get(k).push(i) : grid.set(k, [i]) }
  function inBox(x0, y0, x1, y1, fn) { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(y0 / CELL); b <= Math.floor(y1 / CELL); b++) { const c = grid.get(a * 4096 + b); if (c) for (const i of c) fn(i) } }

  // ---- filters
  const on = M.groups.map(() => true)
  let until = M.last, humans = false, shown = N
  function filter() { shown = 0; for (let i = 0; i < N; i++) shown += SHOW[i] = T[i] <= until && on[G[i]] && (!humans || HUMAN[i]) ? 1 : 0; dirty = true }

  // ---- selection: kinds are d(iscussion) p(rimitive) l(anguage) r(epo) f(ile) u(ser) k(link) t(race)
  let sel = null, hover = null, thread = [], trace = null, from = null
  const past = []
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1]
  function members(s) {
    if (!s) return []
    const [k, i] = s
    return k === 'p' ? byPrim[i] : k === 'r' ? byRepo[i] : k === 'f' ? byFile[i] : k === 'u' ? byUser[i] : k === 'd' ? [i, ...D[i][6], ...back[i], ...byFile[D[i][2]]] : k === 'k' ? byPrim[K[i][0]].filter(j => D[j][5].includes(K[i][1])) : k === 't' ? trace.stops.filter(s => s[0] === 'd').map(s => s[1]) : []
  }
  function light() {
    LIT.fill(0)
    if (sel?.[0] === 'l') { for (let i = 0; i < N; i++) if (D[i][4] === sel[1]) LIT[i] = 1 }
    else for (const i of members(sel)) LIT[i] = 1
    thread = sel && 'rfu'.includes(sel[0]) ? members(sel).slice().sort((a, b) => T[a] - T[b]) : []
    dirty = true
  }
  const wedge = p => { const [a, b] = [P[p][4], P[p][5]], c = (a + b) / 2, half = Math.max(.02, (b - a) / 2), w = Math.max(M.r1 * half * 2, 0), r = M.r1 - RP + 40; const need = Math.max(Math.abs(Math.cos(c)) * r + Math.abs(Math.sin(c)) * w, (Math.abs(Math.sin(c)) * r + Math.abs(Math.cos(c)) * w) * W / Math.max(200, H - 200)); const m = (RP + M.r1) / 2; return { x: Math.cos(c) * m, y: Math.sin(c) * m, k: W / need * .82 } }
  const spot = s => s[0] === 'd' ? [X[s[1]], Y[s[1]]] : s[0] === 'p' ? pXY(s[1]) : s[0] === 'l' ? [roots[s[1]].x, roots[s[1]].y] : null
  function frame(s) {
    if (!s) return home()
    if (s[0] === 'd') { const k = Math.min(62, W / 7.6); return { x: X[s[1]] + (W > 640 ? 2.6 : 3), y: Y[s[1]] + 2.2, k } }
    if (s[0] === 'p') return wedge(s[1])
    return home()
  }
  const hashOf = s => !s ? '' : s[0] === 'd' ? 'c-' + D[s[1]][0] : s[0] === 'p' ? 'primitive-' + P[s[1]][0] : s[0] === 'l' ? 'language-' + slug(L[s[1]][0]) : s[0] === 'r' ? 'repo-' + slug(R[s[1]][0]) : s[0] === 'k' ? 'link-' + P[K[s[1]][0]][0] + '-' + P[K[s[1]][1]][0] : s[0] === 'f' ? 'file-' + D[byFile[s[1]][0]][0] : s[0] === 'u' ? 'person-' + slug(U[s[1]][0]) : ''
  function unhash(h) {
    const m = h.replace(/^#/, '').match(/^(\w+)-(.+)$/); if (!m) return null
    const [, k, v] = m, ix = (k2, i) => i >= 0 ? [k2, i] : null
    if (k === 'c') return idIx.has(v) ? ['d', idIx.get(v)] : null
    if (k === 'file') return idIx.has(v) ? ['f', D[idIx.get(v)][2]] : null
    if (k === 'primitive') return ix('p', P.findIndex(p => p[0] === v))
    if (k === 'language') return ix('l', L.findIndex(l => slug(l[0]) === v))
    if (k === 'repo') return ix('r', R.findIndex(r => slug(r[0]) === v || slug(r[2]) === v))
    if (k === 'person') return ix('u', U.findIndex(r => slug(r[0]) === v))
    if (k === 'link') return ix('k', K.findIndex(l => P[l[0]][0] + '-' + P[l[1]][0] === v))
    return null
  }
  let mine = ''
  function select(s, { move = true, push = true } = {}) {
    if (from && s && s[0] !== 't' && s[0] !== 'k' && !same(s, from)) { const a = from; from = null; return route(a, s) }
    if (push && !same(s, sel)) past.push([sel, { ...cam }, trace])
    if (past.length > 80) past.shift()
    sel = s; light(); draw(); panel()
    if (move) fly(frame(s))
    mine = hashOf(s); try { if (location.hash.slice(1) !== mine) history.replaceState(null, '', mine ? '#' + mine : location.pathname + location.search) } catch { }
    if (s && document.body.classList.contains('shut')) shut(false)
  }
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== mine) select(unhash(h)) })
  $('back').onclick = () => { const p = past.pop(); if (!p) return; trace = p[2]; from = null; select(p[0], { move: false, push: false }); fly(p[1]) }

  // ---- drawing
  const arc = (x0, y0, x1, y1, pull) => { const mx = (x0 + x1) / 2 * pull, my = (y0 + y1) / 2 * pull; cx.moveTo(sx(x0), sy(y0)); cx.quadraticCurveTo(sx(mx), sy(my), sx(x1), sy(y1)) }
  const boxes = []
  const clear = (x, y, w, h) => { for (const b of boxes) if (x < b[2] && x + w > b[0] && y < b[3] && y + h > b[1]) return false; boxes.push([x, y, x + w, y + h]); return true }
  const font = (px, w = 500) => `${w} ${px}px "Hanken Grotesk",system-ui,sans-serif`
  function text(s, x, y, px, col, w = 500, align = 'left') { cx.font = font(px, w); cx.textAlign = align; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.strokeStyle = C.bg; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y) }
  let vis = []

  function draw() {
    if (!W) return
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); boxes.length = 0
    const k = cam.k, ox = sx(0), oy = sy(0), act = sel, hp = hover?.[0] === 'p' ? hover[1] : act?.[0] === 'p' ? act[1] : -1, hl = hover?.[0] === 'l' ? hover[1] : act?.[0] === 'l' ? act[1] : -1
    const vx0 = cam.x - W / 2 / k, vx1 = cam.x + W / 2 / k, vy0 = cam.y - H / 2 / k, vy1 = cam.y + H / 2 / k

    // annual rings
    if (k < 14) { cx.strokeStyle = C.rule; cx.lineWidth = 1; for (const y of M.years) if (y[2] > M.r0 + 2 && y[2] < M.r1) { cx.beginPath(); cx.arc(ox, oy, y[2] * k, 0, 7); cx.stroke() } cx.beginPath(); cx.arc(ox, oy, M.r1 * k, 0, 7); cx.stroke() }

    // threads from roots to primitives
    if (k < 8) {
      const strong = hp >= 0 || hl >= 0, quiet = act && !strong
      if (!quiet) for (const z of Z) {
        const pick = strong ? (z[0] === hp || z[1] === hl) : z[4] > 26
        if (!pick || !on[L[z[1]][1]] || z[5] > until) continue
        const r = roots[z[1]], a = (z[2] + z[3]) / 2
        cx.globalAlpha = strong ? Math.min(.9, .25 + z[4] / 90) : Math.min(.5, .08 + z[4] / 420); cx.lineWidth = Math.max(.7, Math.min(9, Math.sqrt(z[4]) * .5) * Math.min(1.6, k * 1.6))
        cx.strokeStyle = C.g[L[z[1]][1]]; cx.beginPath(); cx.moveTo(sx(r.x), sy(r.y)); cx.quadraticCurveTo(sx(Math.cos(a) * RP * .62), sy(Math.sin(a) * RP * .62), sx(Math.cos(a) * RP), sy(Math.sin(a) * RP)); cx.stroke()
      }
      cx.globalAlpha = 1
    }

    // primitive ring, sliced by language
    if (k < 40) {
      cx.lineWidth = 20 * k
      for (const z of Z) { if (!on[L[z[1]][1]]) continue; cx.globalAlpha = hp >= 0 && z[0] !== hp && !linksOf[hp].some(i => K[i][0] === z[0] || K[i][1] === z[0]) ? .25 : act && 'dt'.includes(act[0]) ? .4 : 1; cx.strokeStyle = C.g[L[z[1]][1]]; cx.beginPath(); cx.arc(ox, oy, (RP + 14) * k, z[2], z[3] + .0006); cx.stroke() }
      cx.globalAlpha = 1
    }

    const kin = act?.[0] === 'k' ? [act[1]] : hp >= 0 ? linksOf[hp] : []
    // leaves
    const m = 8; vis = []
    const dim = !!act && act[0] !== undefined, rr = Math.max(.8, Math.min(6.5, 1.75 * Math.pow(k / .45, .62)))
    const whole = k < 1.2, buckets = [[], [], [], [], [], [], [], []], lits = [[], [], [], [], [], [], [], []]
    const put = i => { if (!SHOW[i]) return; const x = X[i], y = Y[i]; if (x < vx0 - m || x > vx1 + m || y < vy0 - m || y > vy1 + m) return; (dim && LIT[i] ? lits : buckets)[G[i]].push(i); if (k > 6) vis.push(i) }
    if (whole) for (let i = 0; i < N; i++) put(i); else inBox(vx0 - m, vy0 - m, vx1 + m, vy1 + m, put)

    // echoes between leaves in view
    if (k > 5 && vis.length < 1500) {
      cx.lineWidth = 1; cx.globalAlpha = Math.min(.3, (k - 5) / 20) * (act?.[0] === 'd' ? .5 : 1)
      for (let g = 0; g < 8; g++) { cx.strokeStyle = C.g[g]; cx.beginPath(); for (const i of vis) if (G[i] === g) for (const j of D[i][6].slice(0, 3)) if (SHOW[j]) arc(X[i], Y[i], X[j], Y[j], .8); cx.stroke() }
      cx.globalAlpha = 1
    }
    const dots = (bs, r, al) => { cx.globalAlpha = al; for (let g = 0; g < 8; g++) { if (!bs[g].length) continue; cx.fillStyle = C.g[g]; if (r < 1.7) for (const i of bs[g]) cx.fillRect(sx(X[i]) - r, sy(Y[i]) - r, r * 2, r * 2); else { cx.beginPath(); for (const i of bs[g]) { const x = sx(X[i]), y = sy(Y[i]); cx.moveTo(x + r, y); cx.arc(x, y, r, 0, 6.3) } cx.fill() } } cx.globalAlpha = 1 }
    dots(buckets, rr, dim ? (k > 6 ? .45 : .16) : 1)
    if (dim) {
      if (thread.length > 1) { cx.strokeStyle = C.hot; cx.globalAlpha = Math.max(.18, Math.min(.8, 14 / thread.length)); cx.lineWidth = 1.2; cx.beginPath(); for (let i = 1; i < thread.length; i++) if (SHOW[thread[i]] && SHOW[thread[i - 1]]) arc(X[thread[i - 1]], Y[thread[i - 1]], X[thread[i]], Y[thread[i]], .6); cx.stroke(); cx.globalAlpha = 1 }
      dots(lits, Math.max(1.8, rr * 1.35), 1)
    }

    // the selected leaf and everything it touches
    if (act?.[0] === 'd') {
      const i = act[1], d = D[i]
      cx.lineWidth = 1.6; cx.strokeStyle = C.soft; cx.setLineDash([2, 4]); cx.beginPath(); for (const j of byFile[d[2]]) if (j !== i && SHOW[j]) arc(X[i], Y[i], X[j], Y[j], .9); cx.stroke(); cx.setLineDash([])
      cx.strokeStyle = C.g[G[i]]; cx.lineWidth = 2; cx.beginPath(); const r = roots[d[4]]; for (const p of d[5]) { const q = pXY(p); arc(X[i], Y[i], ...q, .85); arc(...q, r.x, r.y, .8) } cx.stroke()
      cx.strokeStyle = C.hot; cx.lineWidth = 1.8; cx.beginPath(); for (const j of d[6]) if (SHOW[j]) arc(X[i], Y[i], X[j], Y[j], .7); cx.stroke()
      cx.lineWidth = 1; cx.globalAlpha = .6; cx.beginPath(); for (const j of back[i].slice(0, 30)) if (SHOW[j]) arc(X[i], Y[i], X[j], Y[j], .7); cx.stroke(); cx.globalAlpha = 1
      cx.beginPath(); cx.arc(sx(X[i]), sy(Y[i]), rr + 5, 0, 7); cx.lineWidth = 2.5; cx.stroke()
    }
    if (act?.[0] === 't') { cx.strokeStyle = C.hot; cx.lineWidth = 3; cx.beginPath(); let a = null; for (const s of trace.stops) { const b = spot(s); if (b && a) arc(...a, ...b, .7); if (b) a = b } cx.stroke(); for (const s of trace.stops) { const b = spot(s); if (b) { cx.fillStyle = C.hot; cx.beginPath(); cx.arc(sx(b[0]), sy(b[1]), 6, 0, 7); cx.fill() } } }

    // roots
    if (k < 20) roots.forEach((r, i) => {
      if (!on[L[i][1]]) return
      const x = sx(r.x), y = sy(r.y), R2 = r.r * k; cx.globalAlpha = act && 'pdkt'.includes(act[0]) && !(act[0] === 'd' && D[act[1]][4] === i) && hp < 0 ? .35 : hl >= 0 && hl !== i ? .3 : 1
      cx.fillStyle = C.g[L[i][1]]; cx.beginPath(); cx.arc(x, y, R2, 0, 7); cx.fill(); cx.strokeStyle = C.bg; cx.lineWidth = 2; cx.stroke(); cx.globalAlpha = 1
    })
    if (k < 20) roots.map((r, i) => i).sort((a, b) => (b === hl) - (a === hl) || roots[b].r - roots[a].r).forEach(i => {
      const r = roots[i], px = Math.max(13, Math.min(22, r.r * k * .36)); cx.font = font(px, 600); const w = cx.measureText(L[i][0]).width, x = sx(r.x), y = sy(r.y)
      if (on[L[i][1]] && (i === hl || w < r.r * k * 2 + 36) && clear(x - w / 2, y - px / 2, w, px)) text(L[i][0], x, y + px * .35, px, C.ink, 600, 'center')
    })

    // kinship between primitives
    for (const i of kin) { const l = K[i], a = pXY(l[0]), b = pXY(l[1]); cx.strokeStyle = l[2] === 'found' ? C.soft : C.hot; cx.setLineDash(l[2] === 'found' ? [3, 5] : []); cx.globalAlpha = l[2] === 'found' ? .7 : .9; cx.lineWidth = Math.min(4, 1 + Math.log10(l[4]) * .9); cx.beginPath(); arc(...a, ...b, .5); cx.stroke() }
    cx.setLineDash([]); cx.globalAlpha = 1

    // family names on the inside of the ring, primitive names on the outside
    if (k < 9) {
      const kinSet = new Set(kin.flatMap(i => [K[i][0], K[i][1]])); if (act?.[0] === 'd') D[act[1]][5].forEach(p => kinSet.add(p)); if (act?.[0] === 't') trace.stops.forEach(s => s[0] === 'p' && kinSet.add(s[1]))
      const px = Math.max(13, Math.min(20, 9 * k + 9)), LR = k > 2.2 ? RP - 6 : M.r1 + 10, inner = k > 2.2, order = P.map((_, i) => i).sort((a, b) => kinSet.has(b) - kinSet.has(a) || P[b][6] - P[a][6]), taken = []
      for (const i of order) {
        const a = pAng(P[i]), lead = kinSet.has(i), need = (px + 1) / (LR * k)
        if (taken.some(t => Math.abs(Math.atan2(Math.sin(t - a), Math.cos(t - a))) < need)) continue
        const x = sx(Math.cos(a) * LR), y = sy(Math.sin(a) * LR); if (x < -140 || x > W + 140 || y < -140 || y > H + 140) { taken.push(a); continue }
        if (W < 560 && !inner && !lead) continue
        taken.push(a); const flip = Math.cos(a) < 0; cx.save(); cx.translate(x, y); cx.rotate(flip ? a + Math.PI : a)
        cx.globalAlpha = kinSet.size && !lead ? .4 : 1; text(short[i], 0, px * .35, px, lead ? C.hot : C.ink, lead ? 700 : 500, flip !== inner ? 'right' : 'left'); cx.restore()
      }
      cx.globalAlpha = 1
      if (k > .55 && k < 6) for (const y of M.years) if (y[2] > M.r0 + 2 && y[2] < M.r1) { const px2 = 13; for (const a of [-Math.PI / 2 - .008]) { const X2 = sx(Math.cos(a) * y[2]), Y2 = sy(Math.sin(a) * y[2]); if (clear(X2 - 34, Y2 - 7, 34, 14)) text(String(y[0]), X2, Y2 + 4, px2, C.soft, 600, 'right') } }
      M.families.forEach((f, i) => { const ps = P.filter(p => p[3] === i), a0 = ps[0][4], a1 = ps[ps.length - 1][5], a = (a0 + a1) / 2; if (k > 1.1) return; curved(FAM[i], a, (RP - 12) * k, ox, oy, 14, (a1 - a0) * RP * k) })
    }

    // leaf names, then readable cards
    if (k > 11 && k < CARD + 8) { vis.sort((a, b) => LIT[b] - LIT[a] || D[b][9] - D[a][9]); for (const i of vis) { const t = title(i), px = 14; cx.font = font(px); const w = Math.min(260, cx.measureText(t).width), x = sx(X[i]) + rr + 5, y = sy(Y[i]); if (x < 0 || x > W || y < 60 || y > H - 40) continue; if (clear(x - rr - 8, y - 9, w + rr + 12, k > 20 ? 34 : 18)) { text(t, x, y + 5, px, C.ink, 600); if (k > 20) text(repoName(i) + ' · ' + base(path(i)), x, y + 22, 13, C.soft) } } }
    cards()
    if (act?.[0] === 'd') for (const j of D[act[1]][6]) edgeLabel(act[1], j)
  }
  function curved(s, a, r, ox, oy, px, room) {
    cx.font = font(px, 700); const w = cx.measureText(s).width; if (w > room - 4) return
    const flip = Math.sin(a) > 0, dir = flip ? -1 : 1; let t = a - dir * w / 2 / r
    cx.textAlign = 'center'; cx.fillStyle = C.ink; cx.strokeStyle = C.bg; cx.lineWidth = 5
    for (const ch of s) { const cw = cx.measureText(ch).width; t += dir * cw / 2 / r; cx.save(); cx.translate(ox + Math.cos(t) * r, oy + Math.sin(t) * r); cx.rotate(t + dir * Math.PI / 2); cx.strokeText(ch, 0, flip ? px * .1 : px * .7); cx.fillText(ch, 0, flip ? px * .1 : px * .7); cx.restore(); t += dir * cw / 2 / r }
  }
  function edgeLabel(i, j) {
    if (cam.k < 8) return
    const x0 = sx(X[i]), y0 = sy(Y[i]), x1 = sx(X[j]), y1 = sy(Y[j]); if (x1 > 0 && x1 < W && y1 > 0 && y1 < H) return
    const mx = sx((X[i] + X[j]) / 2 * .7), my = sy((Y[i] + Y[j]) / 2 * .7), a = Math.atan2(my - y0, mx - x0); let t = 1e9
    if (Math.cos(a) > 0) t = Math.min(t, (W - 170 - x0) / Math.cos(a)); else t = Math.min(t, (16 - x0) / Math.cos(a)); if (Math.sin(a) > 0) t = Math.min(t, (H - 120 - y0) / Math.sin(a)); else t = Math.min(t, (84 - y0) / Math.sin(a))
    const x = x0 + Math.cos(a) * t, y = y0 + Math.sin(a) * t, s = repoName(j) + ', ' + L[D[j][4]][0]; cx.font = font(13, 600); const w = cx.measureText(s).width
    if (t > 40 && clear(x, y - 9, w, 18)) text(s, x, y + 4, 13, C.hot, 600)
  }

  // ---- text shards
  const shards = new Map(), texts = new Map()
  const fetchShard = s => { if (!shards.has(s)) shards.set(s, fetch(`t/${s}.json`).then(r => { if (!r.ok) throw new Error('shard ' + s); return r.json() }).then(rows => { rows.forEach(r => texts.set(r[0], r)); dirty = true }).catch(e => { shards.delete(s); throw e })); return shards.get(s) }
  const words = async i => { if (!texts.has(i)) await fetchShard(D[i][10]); return texts.get(i) }

  const inline = s => esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|[\s(])(https:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
  function md(s) {
    return s.replace(/<\/?(details|summary|sub|sup|br|img|p|div|a|picture|source|table|tr|td|th|b|i|strong|em|h\d|code|pre|ul|li|ol|blockquote)\b[^>]*>/gi, ' ').split(/(```[\s\S]*?(?:```|$))/).map(p => p.startsWith('```') ? '<pre>' + p.replace(/^```[^\n]*\n?/, '').replace(/```$/, '').replace(/\n$/, '').split('\n').map(l => `<div>${esc(l) || ' '}</div>`).join('') + '</pre>' : p.split(/\n\s*\n/).filter(x => x.trim()).map(x => '<p>' + inline(x.trim()).replace(/\n/g, '<br>') + '</p>').join('')).join('')
  }
  function diff(start, code, last) {
    let ls = code.split('\n'), n = start
    const rows = ls.map(l => { const k = l[0] === '+' ? 'a' : l[0] === '-' ? 'd' : '', no = start && k !== 'd' ? n : ''; if (k !== 'd') n++; return `<div class="${k}"><i>${no}</i>${esc(l) || ' '}</div>` })
    return '<pre>' + (last ? rows.slice(-last) : rows).join('') + '</pre>'
  }

  // ---- cards on the map
  const live = new Map()
  function cards() {
    const box = $('cards'), want = new Set(), s = Math.min(1.7, cam.k / 62), taken = []
    if (cam.k > CARD) {
      const near = vis.filter(i => { const x = sx(X[i]), y = sy(Y[i]); return x > -470 * s && x < W && y > -420 * s && y < H }).sort((a, b) => (sel?.[0] === 'd' && b === sel[1]) - (sel?.[0] === 'd' && a === sel[1]) || Math.hypot(sx(X[a]) - W / 2, sy(Y[a]) - H / 2) - Math.hypot(sx(X[b]) - W / 2, sy(Y[b]) - H / 2))
      for (const i of near) {
        if (want.size >= 14) break
        const x = sx(X[i]) + 10, y = sy(Y[i]) + 10, el = live.get(i), h = (el?.h || 560) * s, w = 470 * s
        if (taken.some(b => x - 20 < b[2] && x + 180 > b[0] && y - 18 < b[3] && y > b[1])) continue
        if (taken.some(b => x < b[2] + 8 && x + w > b[0] - 8 && y < b[3] + 8 && y + h > b[1] - 8)) { if (clear(x - 20, y - 18, 200, 18)) text(title(i).slice(0, 34), x - 2, y - 5, 13, C.ink, 600); continue }
        taken.push([x, y, x + w, y + h]); want.add(i)
        let c = el
        if (!c) { const e = document.createElement('div'); e.className = 'card'; e.dataset.i = i; box.append(e); c = { e, h: 0, full: false }; live.set(i, c) }
        if (!c.full) {
          const t = texts.get(i), head = `<h4>${esc(title(i))}</h4><small>${esc(repoName(i))} · ${esc(path(i))} · ${full(T[i])}</small>`
          if (t) { c.e.innerHTML = head + diff(t[1], t[2], 9) + t[3].slice(0, 4).map(m => `<div class="msg"><b>${esc(U[m[0]][0])}</b> ${md(m[2].slice(0, 700))}</div>`).join(''); c.full = true; c.h = c.e.offsetHeight; dirty = true }
          else if (!c.asked) { c.asked = true; c.e.innerHTML = head; fetchShard(D[i][10]).catch(() => { c.asked = false }) }
        }
        c.e.classList.toggle('sel', sel?.[0] === 'd' && sel[1] === i)
        c.e.style.transform = `translate(${x}px,${y}px) scale(${s})`
      }
    }
    for (const [i, c] of live) if (!want.has(i)) { c.e.remove(); live.delete(i) }
  }
  $('cards').addEventListener('click', e => { if (moved) return; const a = e.target.closest('a'); if (a) return; const c = e.target.closest('.card'); if (c) select(['d', +c.dataset.i], { move: true }) })

  // ---- pointer
  const pts = new Map(); let moved = false, pinch = 0
  function hit(px, py, slop = 10) {
    const wx = (px - W / 2) / cam.k + cam.x, wy = (py - H / 2) / cam.k + cam.y, r = Math.hypot(wx, wy)
    if (cam.k < 20) for (let i = 0; i < roots.length; i++) if (on[L[i][1]] && Math.hypot(roots[i].x - wx, roots[i].y - wy) < roots[i].r) return ['l', i]
    let best = null, bd = slop / cam.k
    inBox(wx - bd, wy - bd, wx + bd, wy + bd, i => { if (!SHOW[i]) return; const d = Math.hypot(X[i] - wx, Y[i] - wy); if (d < bd) { bd = d; best = i } })
    if (best !== null) return ['d', best]
    if (cam.k < 9 && (r > RP - 26 && r < M.r0 || r > M.r1 && r < M.r1 + 170 / cam.k)) { let a = Math.atan2(wy, wx); if (a < -Math.PI / 2) a += Math.PI * 2; const i = P.findIndex(p => a >= p[4] - .002 && a <= p[5] + .002); if (i >= 0) return ['p', i] }
    return null
  }
  const say = s => s[0] === 'l' ? `<b>${esc(L[s[1]][0])}</b><br>${plural(L[s[1]][2], 'discussion')}` : s[0] === 'p' ? `<b>${esc(P[s[1]][1])}</b><br>${esc(P[s[1]][2])}` : `<b>${esc(title(s[1]))}</b><br>${esc(repoName(s[1]))} · ${esc(base(path(s[1])))}<br>${P[D[s[1]][5][0]][1]}, ${L[D[s[1]][4]][0]}, ${month(T[s[1]])}`
  const stage = $('stage'), at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const over = e => e.target === cv || e.target.closest?.('.card')
  stage.addEventListener('pointerdown', e => { if (!over(e)) return; if (e.target === cv) cv.focus({ preventScroll: true }); cancelAnimationFrame(anim); pts.set(e.pointerId, at(e)); moved = false; $('hits').hidden = true })
  addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId)
    if (!p) { if (e.target === cv && e.pointerType === 'mouse') { const [x, y] = at(e), h = hit(x, y); if (!same(h, hover) && (h || hover)) { hover = h; dirty = true; cv.classList.toggle('hit', !!h) } tip(h, x, y) } else if (hover) { hover = null; dirty = true; tip(null) } return }
    const q = at(e)
    if (pts.size === 1) { if (!moved && Math.hypot(q[0] - p[0], q[1] - p[1]) < 4) return; moved = true; cv.classList.add('drag'); tip(null); cam.x -= (q[0] - p[0]) / cam.k; cam.y -= (q[1] - p[1]) / cam.k; dirty = true }
    pts.set(e.pointerId, q)
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = true; if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch); pinch = d }
  })
  const up = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); pinch = 0; cv.classList.remove('drag'); if (p && !moved && e.type === 'pointerup' && e.target === cv) { const h = hit(...p, e.pointerType === 'mouse' ? 10 : 20); if (h) select(h, { move: h[0] !== 'l' }) } }
  addEventListener('pointerup', up); addEventListener('pointercancel', up)
  stage.addEventListener('wheel', e => { if (!over(e)) return; e.preventDefault(); tip(null); const [x, y] = at(e); zoomAt(x, y, Math.exp(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .012 : .0022))) }, { passive: false })
  cv.addEventListener('dblclick', e => { const [x, y] = at(e); if (hit(x, y)) return; const wx = (x - W / 2) / cam.k + cam.x, wy = (y - H / 2) / cam.k + cam.y; fly({ x: wx, y: wy, k: cam.k * 3 }) })
  cv.addEventListener('keydown', e => { const s = 90 / cam.k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { cam.x += m[0]; cam.y += m[1]; dirty = true; e.preventDefault() } else if (e.key === '+' || e.key === '=') zoomAt(W / 2, H / 2, 1.4); else if (e.key === '-') zoomAt(W / 2, H / 2, 1 / 1.4); else if (e.key === '0') fly(home()); else if (e.key === 'Escape') { from = null; select(null) } })
  function tip(h, x, y) { const t = $('tip'); if (!h) { t.style.opacity = 0; return } t.innerHTML = say(h); t.style.opacity = 1; t.style.transform = `translate(${Math.min(W - 330, x + 16)}px,${y + 120 > H ? y - 90 : y + 16}px)` }
  $('zin').onclick = () => fly({ ...cam, k: cam.k * 2.2 }, 350); $('zout').onclick = () => fly({ ...cam, k: cam.k / 2.2 }, 350); $('zfit').onclick = () => fly(home()); $('home').onclick = () => { from = null; select(null) }
  const shut = v => { document.body.classList.toggle('shut', v); $('grip').textContent = v ? 'Show panel' : 'Hide panel'; $('grip').setAttribute('aria-expanded', !v) }
  $('grip').onclick = () => shut(!document.body.classList.contains('shut'))

  // ---- controls
  $('groups').innerHTML = M.groups.map((g, i) => `<button type="button" aria-pressed="true" data-g="${i}"><i style="background:var(--g${i})"></i>${esc(g)}</button>`).join('')
  $('groups').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.g; on[i] = !on[i]; b.setAttribute('aria-pressed', on[i]); filter() }
  const range = $('t'); range.max = M.last; range.value = M.last
  const setT = v => { until = v; range.value = v; $('tout').textContent = month(v); filter() }
  let playing = 0
  const stop = () => { cancelAnimationFrame(playing); playing = 0; $('play').textContent = 'Play' }
  range.oninput = () => { stop(); setT(+range.value) }
  $('play').onclick = () => {
    if (playing) return stop()
    $('play').textContent = 'Stop'; let y = until >= M.last ? 0 : until, t0 = performance.now()
    const tick = now => { y += (now - t0) * M.last / 22000; t0 = now; if (y >= M.last) { setT(M.last); return stop() } setT(Math.floor(y)); playing = requestAnimationFrame(tick) }
    playing = requestAnimationFrame(tick)
  }
  $('humans').onchange = e => { humans = e.target.checked; filter() }

  // ---- search
  const q = $('q'), hits = $('hits'); let found = [], cur = -1
  const index = [...P.map((p, i) => [p[1], 'Primitive', ['p', i], 5]), ...L.map((l, i) => [l[0], 'Language', ['l', i], 4]), ...R.map((r, i) => [r[0] + (r[2] ? ` (${r[2]})` : ''), 'Repository', ['r', i], 3]), ...U.map((u, i) => [u[0], u[1] ? 'Bot' : 'Person', ['u', i], 1 + Math.min(.9, byUser[i].length / 100)]), ...[...byLesson].map(([l, ds]) => [S[l][1], 'Lesson', ['d', ds[0]], 1.5]), ...F.map((f, i) => [f[1], 'File in ' + R[f[0]][0], ['f', i], .5])].map(x => [...x, x[0].toLowerCase()])
  const defs = P.map(p => p[2].toLowerCase())
  function search() {
    const s = q.value.trim().toLowerCase(); cur = -1; if (!s) { hits.hidden = true; return }
    const ws = s.split(/\s+/), out = []
    for (const x of index) { const t = x[4]; let v = 0; if (t === s) v = 10; else if (t.startsWith(s)) v = 6; else if (ws.every(w => t.includes(w))) v = 3; else if (x[2][0] === 'p' && ws.every(w => defs[x[2][1]].includes(w))) v = 2.5; if (v) out.push([v + x[3] - t.length / 400, x]) }
    out.sort((a, b) => b[0] - a[0]); found = out.slice(0, 14).map(o => o[1])
    hits.innerHTML = found.length ? found.map((x, i) => `<li><button type="button" data-n="${i}"><span>${esc(x[0])}</span><small>${esc(x[1])}</small></button></li>`).join('') : '<li class="soft" style="padding:10px">Nothing in the corpus matches that</li>'; hits.hidden = false
  }
  q.oninput = search; q.onfocus = search
  const pick = i => { const x = found[i]; if (x) { hits.hidden = true; q.blur(); select(x[2]) } }
  hits.onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.n) }
  q.onkeydown = e => { if (e.key === 'Enter') pick(Math.max(0, cur)); else if (e.key === 'Escape') { hits.hidden = true; q.blur() } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = Math.max(0, Math.min(found.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1)));[...hits.querySelectorAll('button')].forEach((b, i) => { b.classList.toggle('on', i === cur); if (i === cur) b.scrollIntoView({ block: 'nearest' }) }) } }
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT/.test(document.activeElement?.tagName)) { e.preventDefault(); q.focus() } })

  // ---- tracing a path through the graph
  const O = { d: 0, p: N, l: N + P.length, r: N + P.length + L.length, u: N + P.length + L.length + R.length }, V = O.u + U.length
  const nid = s => O[s[0]] + s[1], unid = v => { const k = v >= O.u ? 'u' : v >= O.r ? 'r' : v >= O.l ? 'l' : v >= O.p ? 'p' : 'd'; return [k, v - O[k]] }
  function around(s, fn) {
    const [k, i] = s
    if (k === 'd') { const d = D[i]; d[6].forEach(j => fn(j, 1, 'echo')); back[i].forEach(j => fn(j, 1, 'echo')); d[5].forEach((p, n) => fn(O.p + p, 1.5 + n * .15, 'is')); d[8].forEach(u => { if (!U[u][1]) fn(O.u + u, 1.3, 'spoke') }); fn(O.r + REPO[i], 1.9, 'in'); fn(O.l + d[4], 3, 'lang') }
    else if (k === 'p') { linksOf[i].forEach(l => { const e = K[l]; fn(O.p + (e[0] === i ? e[1] : e[0]), e[2] === 'found' ? 2.2 : 1.5, 'kin', l) }); byPrim[i].forEach(j => fn(j, 1.5, 'is')) }
    else if (k === 'r') byRepo[i].forEach(j => fn(j, 1.9, 'in')); else if (k === 'u') byUser[i].forEach(j => fn(j, 1.3, 'spoke')); else if (k === 'l') for (let j = 0; j < N; j++) if (D[j][4] === i) fn(j, 3, 'lang')
  }
  function route(a, b) {
    if (a[0] === 'f') a = ['d', byFile[a[1]][0]]; if (b[0] === 'f') b = ['d', byFile[b[1]][0]]
    const dist = new Float64Array(V).fill(1e9), prev = new Int32Array(V).fill(-1), why = new Array(V), heap = [], s = nid(a), t = nid(b)
    const ideas = a[0] === 'p' && b[0] === 'p'
    const push = (d, v) => { let i = heap.push([d, v]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
    const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c } } return r }
    dist[s] = 0; push(0, s)
    while (heap.length) { const [d, v] = pop(); if (v === t) break; if (d > dist[v]) continue; around(unid(v), (w, c, kind, l) => { if (ideas && (kind !== 'kin' || K[l][2] === 'found')) return; if (d + c < dist[w]) { dist[w] = d + c; prev[w] = v; why[w] = [kind, l]; push(d + c, w) } }) }
    if (dist[t] > 1e8) { trace = { stops: [a, b], why: [], none: true } }
    else { const stops = [], ws = []; for (let v = t; v !== -1; v = prev[v]) { stops.unshift(unid(v)); if (prev[v] !== -1) ws.unshift(why[v]) } trace = { stops, why: ws } }
    trace.id = (trace.id || 0) + Math.random(); select(['t', trace.id])
  }

  // ---- panel
  const body = $('body')
  const B = (s, html, cls = 'link') => `<button type="button" class="${cls}" data-go="${s[0]}:${s[1]}">${html}</button>`
  const dot = g => `<i class="dot" style="background:var(--g${g})"></i>`
  const name = s => s[0] === 'p' ? P[s[1]][1] : s[0] === 'l' ? L[s[1]][0] : s[0] === 'r' ? R[s[1]][0] : s[0] === 'u' ? U[s[1]][0] : s[0] === 'f' ? F[s[1]][1] : s[0] === 'd' ? title(s[1]) : ''
  const dRow = (i, note) => B(['d', i], `${dot(G[i])} <b>${esc(title(i))}</b><small>${esc(repoName(i))} · ${esc(base(path(i)))} · ${L[D[i][4]][0]} · ${month(T[i])}${note ? '<br>' + note : ''}</small>`, 'row')
  const ext = (u, t, c = '') => `<a href="${esc(u)}" target="_blank" rel="noopener" class="${c}">${t}</a>`
  const traceBtn = '<button type="button" data-trace>Trace a path from here</button>'
  const count = (xs, f) => { const m = new Map(); xs.forEach(x => { for (const k of [f(x)].flat()) m.set(k, (m.get(k) || 0) + 1) }); return [...m].sort((a, b) => b[1] - a[1]) }
  const KIND = { grows: 'grew from', guards: 'guards', mirrors: 'mirrors', trades: 'trades against', found: 'appears with' }
  const relation = (l, me) => { const [a, b, k] = l, other = a === me ? b : a; return k === 'grows' ? (a === me ? 'gave rise to' : 'grew from') : k === 'guards' ? (a === me ? 'guards' : 'is guarded by') : KIND[k] }
  function yearGrid(ids, rowKey, label, go) {
    const m = new Map(); ids.forEach(i => { const k = rowKey(i), y = Math.max(0, date(T[i]).getUTCFullYear() - 2011); if (!m.has(k)) m.set(k, { n: 0, first: 1e9, c: new Array(16).fill(0) }); const r = m.get(k); r.n++; r.c[Math.min(15, y)]++; r.first = Math.min(r.first, T[i]) })
    const rows = [...m].sort((a, b) => a[1].first - b[1].first), top = new Set([...m].sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(r => r[0]))
    return `<div class="years"><span></span><u>2011</u><u>2015</u><u>2019</u><u>2023</u><s></s>${rows.filter(r => top.has(r[0])).map(([k, r]) => { const mx = Math.max(...r.c); return `<button type="button" data-go="${go(k)}" title="First seen ${month(r.first)}">${esc(label(k))}</button>${r.c.map((v, y) => `<i title="${2011 + y}: ${v}" ${v ? `style="background:var(--g${L[k]?.[1] ?? 7});opacity:${(.28 + .72 * Math.sqrt(v / mx)).toFixed(2)}"` : ''}></i>`).join('')}<s>${r.n}</s>` }).join('')}</div>`
  }

  const views = {
    null() {
      const pi = id => P.findIndex(p => p[0] === id)
      return `<h2>${P.length} primitives, argued over in ${num(R.length)} repositories</h2>
      <p>Languages are the roots at the centre. The first ring holds the primitives. Each dot is one real code review discussion, placed further out the later it happened, coloured by its language.</p>
      <div class="figs"><div><strong>${num(N)}</strong>discussions</div><div><strong>${num(D.reduce((a, d) => a + d[9], 0))}</strong>comments</div><div><strong>${num(R.length)}</strong>repositories</div><div><strong>${num(K.length)}</strong>links between primitives</div><div><strong>${num(D.reduce((a, d) => a + d[6].length, 0))}</strong>links across repositories</div></div>
      <h3>Places to start</h3>
      ${B(['p', pi('mutex')], '<b>Mutex and lock</b><small>What grew once threads shared memory, and what guards it</small>', 'row')}
      <button type="button" class="row" data-route="null,prompt"><b>From null to prompt</b><small>Trace a chain of ideas from a missing value to a language model</small></button>
      <button type="button" class="row" data-route="ownership,effect"><b>From ownership to effects</b><small>What Rust lifetimes and React effects have in common</small></button>
      ${B(['r', R.findIndex(r => r[0] === 'react/react')], '<b>react/react</b><small>Open a repository and walk its folders</small>', 'row')}
      <button type="button" class="row" data-lucky><b>Land on a random comment</b><small>Drop straight into one discussion</small></button>
      <h3>Families</h3>${M.families.map((f, i) => `<details><summary><b>${esc(f[1])}</b></summary><p class="soft">${esc(f[2])}</p><p>${P.map((p, j) => p[3] === i ? B(['p', j], esc(p[1])) : '').filter(Boolean).join(', ')}</p></details>`).join('')}
      <h3>How the links were made</h3>
      <p class="soft">All evidence comes from the Awesome Reviewers corpus. Discussions were assigned to primitives by their wording and by a sentence-embedding model, so some are misplaced. The ${K.filter(k => k[2] !== 'found').length} solid links between primitives are reasoned: each states a claim and was kept only if discussions touch both ends. The ${K.filter(k => k[2] === 'found').length} dashed ones are pairs the corpus joins more often than chance. "First seen" means first in this corpus, which holds mostly 2024 to 2026, not first in history.</p>`
    },
    p(i) {
      const p = P[i], ds = byPrim[i], own = ds.filter(d => D[d][5][0] === i), ls = linksOf[i].slice().sort((a, b) => (K[a][2] === 'found') - (K[b][2] === 'found') || K[b][4] - K[a][4]), first = ds[0]
      const reasoned = ls.filter(l => K[l][2] !== 'found'), other = ls.filter(l => K[l][2] === 'found')
      const row = l => { const k = K[l], o = k[0] === i ? k[1] : k[0]; return `<button type="button" class="row" data-go="k:${l}"><b>${relation(k, i)} ${esc(P[o][1])}</b><em>${num(k[4])} shared</em>${k[3] ? `<small>${esc(k[3])}</small>` : ''}</button>` }
      return `<div class="crumb">${esc(M.families[p[3]][1])}</div><h2>${esc(p[1])}</h2><p>${esc(p[2])}.</p>
      <div class="figs"><div><strong>${num(own.length)}</strong>rooted here</div><div><strong>${num(ds.length - own.length)}</strong>reach in from elsewhere</div><div><strong>${num(new Set(ds.map(d => REPO[d])).size)}</strong>repositories</div></div>
      <div class="act">${traceBtn}</div>
      <h3>Where it appeared, in order of first sighting</h3>${yearGrid(ds, d => D[d][4], k => L[k][0], k => `s:${i}.${k}`)}
      <h3>Lineage</h3>${reasoned.map(row).join('')}
      ${other.length ? `<h3>Often discussed together</h3>${other.map(row).join('')}` : ''}
      <h3>Earliest</h3>${ds.slice(0, 3).map(d => dRow(d)).join('')}
      <h3>Most echoed across repositories</h3>${own.slice().sort((a, b) => back[b].length - back[a].length).slice(0, 8).map(d => dRow(d, plural(back[d].length, 'other discussion') + ' point here')).join('')}
      <h3>Repositories</h3><p>${count(ds, d => REPO[d]).slice(0, 14).map(([r, n]) => B(['r', r], esc(R[r][0])) + ` <span class="soft">${n}</span>`).join(', ')}</p>`
    },
    s([i, l]) {
      const ds = byPrim[i].filter(d => D[d][4] === l), z = slicesOf[i].find(z => z[1] === l)
      return `<div class="crumb">${B(['p', i], esc(P[i][1]))}<span>/</span>${B(['l', l], esc(L[l][0]))}</div><h2>${esc(P[i][1])} in ${esc(L[l][0])}</h2><p class="soft">${plural(ds.length, 'discussion')}, first seen ${month(T[ds[0]])}</p>${ds.slice(0, 60).map(d => dRow(d)).join('')}${ds.length > 60 ? `<p class="soft">Showing the earliest 60. The rest are lit on the map.</p>` : ''}`
    },
    l(i) {
      const ds = []; for (let j = 0; j < N; j++) if (D[j][4] === i) ds.push(j)
      const lift = P.map((p, j) => { const c = langCount.get(i * 1000 + j) || 0; return [j, c, c / L[i][2] / (p[6] / N)] }).filter(x => x[1] >= Math.min(5, L[i][2] / 40)).sort((a, b) => b[2] - a[2]).slice(0, 12), mx = lift[0]?.[2] || 1
      return `<div class="crumb">Root language</div><h2>${esc(L[i][0])}</h2><div class="figs"><div><strong>${num(ds.length)}</strong>discussions</div><div><strong>${num(new Set(ds.map(d => REPO[d])).size)}</strong>repositories</div><div><strong>${month(T[ds[0]])}</strong>first seen</div></div><div class="act">${traceBtn}</div>
      <h3>What it talks about more than others do</h3>${lift.map(([j, c, v]) => `<button type="button" class="bar" data-go="s:${j}.${i}"><span>${esc(P[j][1])}</span><i style="width:${v / mx * 100}%;background:var(--g${L[i][1]})"></i><s>${v.toFixed(1)}×</s></button>`).join('')}<p class="soft">Compared with the share across all languages.</p>
      <h3>Repositories</h3>${count(ds, d => REPO[d]).slice(0, 12).map(([r, n]) => B(['r', r], `<b>${esc(R[r][0])}</b><em>${n}</em>`, 'row')).join('')}
      <h3>Earliest</h3>${ds.slice(0, 5).map(d => dRow(d)).join('')}`
    },
    r(i) {
      const ds = byRepo[i], root = {}
      F.forEach((f, j) => { if (f[0] !== i) return; const ps = f[1].split('/'); let n = root; ps.slice(0, -1).forEach(p => { n.d = n.d || {}; n = n.d[p] = n.d[p] || {} }); (n.f = n.f || []).push(j) })
      const total = n => (n.f || []).reduce((a, f) => a + byFile[f].length, 0) + Object.values(n.d || {}).reduce((a, d) => a + total(d), 0)
      const url = GH + R[i][0]
      const branch = (n, p, lvl) => Object.entries(n.d || {}).sort((a, b) => total(b[1]) - total(a[1])).map(([k, c]) => { let nm = k, node = c, pp = p + k; while (!node.f && Object.keys(node.d || {}).length === 1) { const [kk, cc] = Object.entries(node.d)[0]; nm += '/' + kk; pp += '/' + kk; node = cc } return `<details ${lvl < 1 && total(node) > ds.length * .4 ? 'open' : ''}><summary>${esc(nm)}/<em>${total(node)}</em>${ext(`${url}/tree/HEAD/${enc(pp)}`, 'GitHub')}</summary>${branch(node, pp + '/', lvl + 1)}</details>` }).join('') + (n.f || []).sort((a, b) => byFile[b].length - byFile[a].length).map(f => `<div class="leaf">${B(['f', f], esc(base(F[f][1])))}<em>${byFile[f].length}</em></div>`).join('')
      return `<div class="crumb">Repository</div><h2 class="small">${esc(R[i][0])}</h2><p class="soft">${R[i][2] ? 'Listed as ' + esc(R[i][2]) + '. ' : ''}${R[i][1] ? num(R[i][1]) + ' stars. ' : ''}${plural(ds.length, 'discussion')} from ${month(T[ds[0]])} to ${month(T[ds[ds.length - 1]])}</p>
      <div class="act">${ext(url, 'Open on GitHub', 'go')}${traceBtn}</div>
      <h3>Folders and files discussed</h3><div id="tree">${branch(root, '', 0)}</div>
      <h3>Primitives</h3><p>${count(ds, d => D[d][5][0]).slice(0, 16).map(([p, n]) => B(['p', p], esc(P[p][1])) + ` <span class="soft">${n}</span>`).join(', ')}</p>
      <h3>Repositories thinking alike</h3>${count(ds.flatMap(d => D[d][6]), d => REPO[d]).slice(0, 8).map(([r, n]) => B(['r', r], `<b>${esc(R[r][0])}</b><em>${n} matching discussions</em>`, 'row')).join('')}
      <h3>People</h3><p>${count(ds.flatMap(d => D[d][8]), u => u).slice(0, 14).map(([u, n]) => B(['u', u], esc(U[u][0])) + ` <span class="soft">${n}</span>`).join(', ')}</p>`
    },
    f(i) {
      const [r, p] = F[i], ds = byFile[i].slice().sort((a, b) => T[a] - T[b]), url = GH + R[r][0], dir = p.split('/').slice(0, -1).join('/')
      return `<div class="crumb">${B(['r', r], esc(R[r][0]))}${dir ? `<span>/</span><span style="opacity:1">${esc(dir)}</span>` : ''}</div><h2 class="small">${esc(base(p))}</h2><p class="soft">${plural(ds.length, 'fragment')} of this file in the corpus, oldest first</p>
      <div class="act">${ext(`${url}/blob/HEAD/${enc(p)}`, 'File today', 'go')}${ext(`${url}/commits/HEAD/${enc(p)}`, 'History')}${dir ? ext(`${url}/tree/HEAD/${enc(dir)}`, 'Folder') : ''}${traceBtn}</div><p class="soft">Files move. If GitHub cannot find it today, open a fragment and use its pull request link.</p>
      ${ds.slice(0, 25).map(d => `<div class="frag" data-frag="${d}">${dRow(d)}<div class="soft">Loading code</div></div>`).join('')}`
    },
    u(i) {
      const ds = byUser[i]
      return `<div class="crumb">${U[i][1] ? 'Automated reviewer' : 'Reviewer or author'}</div><h2 class="small">${esc(U[i][0])}</h2><p class="soft">${plural(ds.length, 'discussion')} in ${plural(new Set(ds.map(d => REPO[d])).size, 'repo').replace('repos', 'repositories')}</p><div class="act">${U[i][1] || U[i][0] === 'ghost' ? '' : ext(GH + encodeURIComponent(U[i][0]), 'GitHub profile', 'go')}${traceBtn}</div>
      <h3>Primitives they touch</h3><p>${count(ds, d => D[d][5][0]).slice(0, 14).map(([p, n]) => B(['p', p], esc(P[p][1])) + ` <span class="soft">${n}</span>`).join(', ')}</p>
      <h3>Discussions</h3>${ds.slice(-60).reverse().map(d => dRow(d)).join('')}`
    },
    k(i) {
      const [a, b, k, why, n, w] = K[i]
      return `<div class="crumb">${k === 'found' ? 'Found in the corpus' : 'Reasoned link'}</div><h2>${esc(P[a][1])} ${k === 'grows' ? 'gave rise to' : KIND[k]} ${esc(P[b][1].toLowerCase().replace(/\bci\b/, 'CI').replace('url', 'URL').replace('http', 'HTTP'))}</h2>${why ? `<p>${esc(why)}</p>` : '<p>These two turn up in the same discussions more often than chance. No claim about lineage is made.</p>'}
      <p class="soft">${plural(n, 'discussion')} touch both ideas.</p><div class="act">${B(['p', a], esc(P[a][1]), '')}${B(['p', b], esc(P[b][1]), '')}</div>
      <h3>Clearest examples</h3>${w.map(d => `<div data-quote="${d}">${dRow(d)}</div>`).join('')}`
    },
    d(i) {
      const d = D[i], r = REPO[i], p = path(i), dir = p.split('/').slice(0, -1).join('/'), url = GH + R[r][0], mates = byFile[d[2]].filter(j => j !== i), ls = S[d[7][0]]
      const later = d[6].filter(j => T[j] > T[i]).length
      return `<div class="crumb">${B(['l', d[4]], esc(L[d[4]][0]))}<span>/</span>${B(['p', d[5][0]], esc(P[d[5][0]][1]))}<span>/</span>${B(['r', r], esc(R[r][0]))}<span>/</span>${B(['f', d[2]], esc(p))}</div>
      <h2 class="small">${esc(ls[1])}</h2>
      <div class="act">${ext(`${url}/pull/${d[1]}#discussion_r${d[0]}`, 'Comment on GitHub', 'go')}${ext(`${url}/blob/HEAD/${enc(p)}${d[13] ? '#L' + d[13] : ''}`, 'File today')}${dir ? ext(`${url}/tree/HEAD/${enc(dir)}`, 'Folder') : ''}${traceBtn}</div>
      <div id="talk"><p class="soft">Loading the thread</p></div>
      <h3>The same idea elsewhere</h3>${d[6].map(j => dRow(j, T[j] < T[i] ? 'Earlier' : 'Later')).join('')}
      ${back[i].length ? `<h3>Discussions that lead back here</h3>${back[i].filter(j => !d[6].includes(j)).slice(0, 8).map(j => dRow(j)).join('') || '<p class="soft">Only the ones above.</p>'}` : ''}
      <h3>Primitives in play</h3><p>${d[5].map(q => B(['p', q], esc(P[q][1]))).join(', ')}</p>
      ${mates.length ? `<h3>Same file</h3>${mates.slice(0, 8).map(j => dRow(j)).join('')}` : ''}
      <h3>The lesson drawn from it</h3>${d[7].map(l => `<p>${esc(S[l][2])} ${ext(`${GH}baz-scm/awesome-reviewers/blob/main/_reviewers/${S[l][0]}.md`, 'Read the lesson')}</p>`).join('')}`
    },
    t() {
      if (trace.none) return `<h2>No path found</h2>`
      const say = (w, a, b) => { const l = w[0] === 'kin' ? K[w[1]] : 0; return w[0] === 'kin' ? `<button type="button" class="link" data-go="k:${w[1]}">${relation(l, a[1])}</button>${l[3] ? '<small>' + esc(l[3]) + '</small>' : ''}` : { echo: 'the same idea, in another repository', is: a[0] === 'd' ? 'is an instance of' : 'shows up in', spoke: a[0] === 'd' ? 'includes a comment by' : 'also commented on', in: a[0] === 'd' ? 'happened in' : 'also discussed', lang: a[0] === 'd' ? 'is written in' : 'is the language of' }[w[0]] }
      const st = trace.stops
      return `<div class="crumb">${plural(st.length - 1, 'step')}</div><h2 class="small">${esc(name(st[0]))} to ${esc(name(st[st.length - 1]))}</h2><p class="soft">${st.every(s => s[0] === 'p') ? 'The shortest chain of reasoned links, with a discussion that touches both ends of each.' : 'The shortest chain of shared ideas, people and repositories.'}</p>${st.map((s, n) => `<div class="stop"><i class="dot"></i><span>${B(s, esc(name(s)))}${s[0] === 'd' ? `<small class="soft"> ${esc(repoName(s[1]))}</small>` : ''}</span></div>${trace.why[n] ? `<div class="step">${say(trace.why[n], s, st[n + 1])}${trace.why[n][0] === 'kin' ? dRow(K[trace.why[n][1]][5][0]) : ''}</div>` : ''}`).join('')}<div class="act"><button type="button" data-swap>Trace another path from ${esc(name(st[0]))}</button></div>`
    },
  }
  const bot = u => U[u][1] ? ' <span>automated</span>' : ''
  const thread2 = (i, t) => { const u0 = `${GH}${repoName(i)}/pull/${D[i][1]}#discussion_r`; return diff(t[1], t[2]) + t[3].map(m => `<div class="msg"><header><span>${B(['u', m[0]], esc(U[m[0]][0]), '')}${bot(m[0])}</span>${ext(u0 + encodeURIComponent(m[3]), full(m[1]))}</header>${md(m[2])}</div>`).join('') + (D[i][9] > t[3].length ? `<p class="soft">${D[i][9] - t[3].length} more on GitHub.</p>` : '') }
  let slice = null
  async function panel() {
    const key = sel ? sel[0] : 'null', s = sel; $('back').disabled = !past.length
    body.innerHTML = (from ? `<p class="note">Pick the far end of the path: search, or select anything. <button type="button" class="link" data-cancel>Cancel</button></p>` : '') + (slice ? views.s(slice) : views[key](sel?.[1]))
    $('panel').scrollTop = 0
    const fail = '<p class="soft">This text did not load. Select it again to retry.</p>'
    if (key === 'd') { let h; try { h = thread2(s[1], await words(s[1])) } catch { h = fail } if (same(s, sel) && $('talk')) $('talk').innerHTML = h }
    for (const el of body.querySelectorAll('[data-frag]')) words(+el.dataset.frag).then(t => { el.lastElementChild.outerHTML = diff(t[1], t[2]) + `<p>${inline((t[3][0]?.[2] || '').slice(0, 260))}</p>` }, () => { el.lastElementChild.textContent = 'This fragment did not load.' })
    for (const el of body.querySelectorAll('[data-quote]')) words(+el.dataset.quote).then(t => { const c = t[3].find(m => !U[m[0]][1]) || t[3][0]; el.insertAdjacentHTML('beforeend', `<p>${inline(c[2].replace(/```[\s\S]*?(```|$)/g, ' ').replace(/<[^>]+>/g, ' ').trim().slice(0, 280))}</p>`) }, () => { })
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const ds = b.dataset
    if (ds.go) {
      const [k, v] = ds.go.split(':')
      if (k === 's') { const [p, l] = v.split('.').map(Number); past.push([sel, { ...cam }, trace]); sel = ['p', p]; slice = [p, l]; light(); for (const i of byPrim[p]) LIT[i] = D[i][4] === l ? 1 : 0; panel(); slice = null; const z = slicesOf[p].find(z => z[1] === l); if (z) { const a = (z[2] + z[3]) / 2, m = (M.r0 + M.r1) / 2; fly({ x: Math.cos(a) * m, y: Math.sin(a) * m, k: wedge(p).k }) } else fly(home()); return }
      select([k, k === 't' ? v : +v])
    }
    else if ('trace' in ds) { from = sel; panel(); q.value = ''; q.focus() } else if ('cancel' in ds) { from = null; panel() }
    else if ('swap' in ds) { from = trace.stops[0]; panel(); q.value = ''; q.focus() }
    else if (ds.route) { const [a, c] = ds.route.split(',').map(x => ['p', P.findIndex(p => p[0] === x)]); route(a, c) }
    else if ('lucky' in ds) { let i; do i = Math.floor(Math.random() * N); while (!HUMAN[i] || D[i][9] < 2); select(['d', i]) }
  })

  const loop = () => { if (dirty) { dirty = false; draw() } requestAnimationFrame(loop) }
  theme(); setT(M.last)
  const boot = s => {
    s = s && s.v === 1 ? s : null; const h = unhash(location.hash)
    if (h) select(h, { push: false }); else { light(); panel() }
    if (s) { if (s.cam) { cancelAnimationFrame(anim); cam = s.cam; sized = true } if (s.t) setT(s.t); if (s.q) q.value = s.q; if (s.humans) { humans = true; $('humans').checked = true; filter() } }
    $('load').remove(); loop(); document.fonts?.ready.then(() => { dirty = true })
  }
  const hot = window.claude?.hot
  hot?.snapshot?.(() => ({ v: 1, cam, t: until, q: q.value, humans }))
  hot?.ready ? hot.ready(boot) : boot(hot?.data)
  window.lineage = { select, route, get cam() { return cam }, set cam(c) { cam = c; dirty = true }, N, P, D, K, draw }
}
}
