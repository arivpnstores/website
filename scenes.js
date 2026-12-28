/* Ilustrasi isometrik (istana server, terowongan VPN, rak VPS), digambar sebagai SVG. */
(() => {
    const U = 26, C = .866;
    const P = (x, y, z = 0) => [(x - y) * C * U, (x + y) / 2 * U - z * U];
    const n = v => +v.toFixed(1);
    const poly = (pts, f) => `<polygon points="${pts.map(p => p.map(n)).join(' ')}" fill="${f}" stroke="${f}" stroke-width=".7" stroke-linejoin="round"/>`;
    const L = (x, y, z, s) => `<g transform="matrix(${C} .5 0 1 ${P(x, y, z).map(n).join(' ')})">${s}</g>`;   // bidang depan-kiri
    const R = (x, y, z, s) => `<g transform="matrix(${C} -.5 0 1 ${P(x, y, z).map(n).join(' ')})">${s}</g>`;  // bidang depan-kanan

    // balok: warna = [atas, kiri, kanan], dl/dr = hiasan pada bidang kiri/kanan
    const box = (x, y, z, w, d, h, [t, l, r], dl = '', dr = '') =>
        poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], t) +
        poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], l) +
        poly([P(x + w, y + d, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x + w, y + d, z)], r) +
        (dl && L(x, y + d, z + h, dl)) + (dr && R(x + w, y + d, z + h, dr));

    const WHITE = ['#fff', '#e3eeff', '#a5c8ff'], INK = ['#3a3a37', '#1b1b1a', '#0d0d0c'];
    const GOLD = ['#ffe183', '#ffc81e', '#dc9c00'], BLUE = ['#4c9bff', '#0b4fc0', '#083d97'], CORAL = ['#ff9a80', '#ff6a45', '#d1431f'];

    // muka server: baris unit dengan lampu dan ventilasi
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const units = (w, h, rows, face, slit, led) => {
        w *= U; h *= U;
        const rh = h / rows;
        let s = '';
        for (let i = 0; i < rows; i++) {
            const y = i * rh + 2, m = y + rh / 2 - 2;
            s += `<rect x="3" y="${n(y)}" width="${n(w - 6)}" height="${n(rh - 4)}" rx="1.5" fill="${face}"/>` +
                `<path d="M24 ${n(m)}H${n(w - 8)}" stroke="${slit}" stroke-width="${n(Math.max(3, rh - 13))}" stroke-dasharray="3 3"/>`;
            for (const k of [0, 1]) s += `<rect class="led" style="animation-delay:${-n(rnd() * 3)}s;animation-duration:${n(.8 + rnd() * 2)}s" x="${8 + k * 7}" y="${n(m - 2)}" width="4" height="4" fill="${led[k]}"/>`;
        }
        return s;
    };
    const paint = {
        white: [WHITE, '#fff', '#0d0d0c', ['#0a5fe0', '#ff6a45'], '#c6dcff'],
        ink: [INK, '#2c2c2a', '#0a0a09', ['#ffc81e', '#38b6ff'], '#1b1b1a'],
        gold: [GOLD, '#ffd85c', '#7a5600', ['#0d0d0c', '#fff'], '#efb200']
    };
    const server = (x, y, z, w, d, h, rows, key) => {
        const [c, a, slit, led, b] = paint[key];
        return box(x, y, z, w, d, h, c, units(w, h, rows, a, slit, led), units(d, h, rows, b, slit, led));
    };
    const merlons = (x, y, z, s, k, c) => {
        const m = s / (k * 2 - 1), out = [];
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++)
            if (!i || !j || i === k - 1 || j === k - 1) out.push([i + j, box(x + i * 2 * m, y + j * 2 * m, z, m, m, m, c)]);
        return out.sort((a, b) => a[0] - b[0]).map(o => o[1]).join('');
    };
    const flag = (x, y, z, d) => {
        const [a, b] = P(x, y, z);
        return `<g transform="translate(${n(a)} ${n(b)})"><path d="M0 0V-52" stroke="#0d0d0c" stroke-width="3" stroke-linecap="round"/><path class="flag" style="animation-delay:${d}s" d="M1-51q10-7 19 0t18 0v20q-9 7-18 0t-19 0z" fill="#ff6a45"/></g>`;
    };
    const part = (d, s, cls = '') => `<g class="part ${cls}" style="--d:${d}s">${s}</g>`;
    const path = pts => 'M' + pts.map(p => P(...p).map(n).join(' ')).join('L');
    // kabel dengan paket data yang berjalan
    const cable = (d, color, packets, dur, back) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` +
        packets.map((c, i) => `<g>${cube(c)}<animateMotion dur="${dur}s" begin="${n(-i * dur / packets.length)}s" repeatCount="indefinite" path="${d}" ${back ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/></g>`).join('');
    const cube = c => `<path d="M0-13l9 5-9 5-9-5z" fill="${c[0]}"/><path d="M-9-8l9 5V7l-9-5z" fill="${c[1]}"/><path d="M9-8L0-3V7l9-5z" fill="${c[2]}"/>`;
    const node = (x, y, z) => {
        const [a, b] = P(x, y, z).map(n);
        return `<ellipse class="ring" cx="${a}" cy="${b}" rx="24" ry="14" fill="none" stroke="#ffc81e" stroke-width="3"/><ellipse cx="${a}" cy="${b + 5}" rx="22" ry="13" fill="#dc9c00"/><ellipse cx="${a}" cy="${b}" rx="22" ry="13" fill="#ffc81e"/><ellipse cx="${a}" cy="${b}" rx="9" ry="5" fill="#0d0d0c"/>`;
    };
    const svg = (vb, s) => `<svg viewBox="${vb}">${s}</svg>`;

    const scenes = {
        palace() {
            const tower = (x, y, d, f = true) => part(d, server(x, y, 0, 2.2, 2.2, 5.2, 6, 'white') + merlons(x, y, 5.2, 2.2, 3, WHITE) + (f ? flag(x + 1.1, y + 1.1, 5.2, -d) : ''), 'hop');
            const wall = (x, y, w, d, t) => part(t, server(x, y, 0, w, d, 2.4, 3, 'gold'));
            const gate = `<path d="M0 62V26a22 22 0 0 1 44 0v36z" fill="#0d0d0c"/><path class="door" d="M8 62V14M17 62V7M27 62V7M36 62V14M3 24h38M2 42h40" stroke="#ffc81e" stroke-width="2.5"/>`;
            const z = -.8;
            const [kx, ky] = P(6, 6, 9);
            return svg('-345 -232 690 672',
                part(0, `<g>${node(1.5, 16, z)}${node(16, 1.5, z)}${node(15.6, 15.6, z)}</g>`) +
                part(.1, box(0, 0, z, 12, 12, .8, BLUE)) +
                part(.35, cable(path([[6, 11, 0], [6, 12, 0], [6, 12, z], [6, 16, z], [2.4, 16, z]]), '#0d0d0c', [GOLD, WHITE, GOLD], 5) +
                    cable(path([[11, 6, 0], [12, 6, 0], [12, 6, z], [16, 6, z], [16, 2.4, z]]), '#0d0d0c', [WHITE, CORAL, WHITE], 5.5, true) +
                    cable(path([[11.6, 11.6, 0], [12, 12, 0], [12, 12, z], [15, 15, z]]), '#0d0d0c', [GOLD], 2.4)) +
                tower(.6, .6, .5, false) + wall(2.8, 1.2, 6.4, 1, .6) + wall(1.2, 2.8, 1, 6.4, .6) +
                tower(9.2, .6, .75) + tower(.6, 9.2, .85) +
                part(1.05, server(4.1, 4.1, 0, 3.8, 3.8, 9, 9, 'ink') + merlons(4.1, 4.1, 9, 3.8, 4, INK), 'hop') +
                wall(2.8, 9.8, 6.4, 1, 1.25).replace(/<\/g>$/, L(5.15, 10.8, 2.4, gate) + '</g>') +
                wall(9.8, 2.8, 1, 6.4, 1.35).replace(/<\/g>$/, R(10.8, 6.85, 2.4, gate) + '</g>') +
                tower(9.2, 9.2, 1.5) +
                part(1.85, `<svg class="big-crown" x="${n(kx - 76)}" y="${n(ky - 132)}" width="152" height="142"><use href="#crown"/></svg>`, 'king') +
                `<g fill="#fff"><path class="cloud" d="M-330-70a22 22 0 0 1 20-31 32 32 0 0 1 60-4 24 24 0 0 1 32 35z"/><path class="cloud two" d="M190-120a18 18 0 0 1 17-26 27 27 0 0 1 50-3 20 20 0 0 1 27 29z"/><path class="cloud three" d="M170 330a26 26 0 0 1 24-37 38 38 0 0 1 72-5 29 29 0 0 1 38 42z"/></g>`);
        },
        tunnel() {
            const shield = `<path d="M65 0c22 16 42 20 65 20 0 66-14 108-65 136C14 128 0 86 0 20 23 20 43 16 65 0z" fill="#ffc81e" stroke="#0d0d0c" stroke-width="7" stroke-linejoin="round"/><path class="tick" pathLength="1" d="M34 76l23 24 42-50" fill="none" stroke="#0d0d0c" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
            const ring = x => `<path d="${path([[x, 3.6, 0], [x, 3.6, 1.7], [x, 1.4, 1.7]])}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
            const phone = `<rect x="4" y="4" width="50" height="96" rx="5" fill="#38b6ff"/><circle cx="29" cy="46" r="13" fill="#ffc81e"/><rect x="14" y="74" width="30" height="6" rx="3" fill="#fff"/>`;
            return svg('-125 -120 470 420',
                box(-1, 0, -.6, 15, 5, .6, ['#0a5fe0', '#0848ad', '#06388a']) +
                server(11, 1.2, 0, 2.4, 2.6, 6, 7, 'ink') + merlons(11, 1.2, 6, 2.4, 3, INK) +
                cable(path([[1.8, 2.5, .5], [11, 2.5, .5]]), '#0d0d0c', [GOLD, WHITE, GOLD, WHITE], 4) +
                poly([P(2.6, 1.4, 1.7), P(10.4, 1.4, 1.7), P(10.4, 3.6, 1.7), P(2.6, 3.6, 1.7)], '#ffffff59') +
                poly([P(2.6, 3.6, 1.7), P(10.4, 3.6, 1.7), P(10.4, 3.6, 0), P(2.6, 3.6, 0)], '#ffffff33') +
                [2.6, 5.2, 7.8, 10.4].map(ring).join('') +
                box(.2, 1.4, 0, 2.2, .45, 4, ['#3a3a37', '#1b1b1a', '#0d0d0c'], phone) +
                `<g class="shield">${L(6, 4.2, 5.9, shield)}</g>` +
                [[40, 70, 0], [92, 165, .9], [58, 118, 1.8]].map(([x, y, d]) => `<g transform="translate(${x} ${y})"><g class="bad" style="animation-delay:${-d}s"><g transform="scale(1.7)">${cube(CORAL)}</g></g></g>`).join(''));
        },
        rack() {
            let s = box(-1, -1, -.6, 7, 7, .6, ['#0a5fe0', '#0848ad', '#06388a']);
            const keys = ['white', 'gold', 'white', 'white', 'gold', 'white', 'white'];
            keys.forEach((k, i) => { s += part(.15 * i, `<g class="slide s${i}">${server(0, 0, i * 1.32, 5, 5, 1.2, 1, k)}</g>`); });
            return svg('-215 -265 430 460', s + `<svg class="big-crown" x="-62" y="-262" width="124" height="116"><use href="#crown"/></svg>`);
        }
    };
    document.querySelectorAll('[data-scene]').forEach(el => { el.innerHTML = scenes[el.dataset.scene](); });
})();
