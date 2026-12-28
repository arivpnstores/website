/* Interaksi halaman. Tanpa library; dipakai di halaman utama dan Payment. */
(() => {
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const nav = $('.nav'), menu = $('.menu'), burger = $('.burger');

    /* Menu HP */
    const setMenu = open => {
        if (!burger) return;
        document.documentElement.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open);
        burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    };
    burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    $$('a', menu || document.createElement('i')).forEach((a, i) => a.style.setProperty('--i', i));

    /* Gulir ke bagian. Panel layanan menempel (sticky), jadi posisinya dihitung dari urutannya. */
    const panels = $$('.panel'), stack = $('.stack');
    const topOf = el => {
        const i = panels.indexOf(el);
        if (i < 0) return el.getBoundingClientRect().top + scrollY;
        return stack.getBoundingClientRect().top + scrollY + panels.slice(0, i).reduce((s, p) => s + p.offsetHeight, 0);
    };
    const go = (el, smooth) => scrollTo({ top: el.id === 'home' ? 0 : topOf(el) - nav.offsetHeight + 1, behavior: smooth && !calm ? 'smooth' : 'instant' });
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
        const el = document.getElementById(a.hash.slice(1));
        if (!el) return;
        e.preventDefault();
        setMenu(false);
        go(el, true);
        history.replaceState(null, '', a.hash);
    }));

    /* Efek yang mengikuti posisi gulir */
    const bar = $('.progress'), art = $('.hero-art');
    const links = $$('.menu a[href^="#"]').map(a => [a, $(a.hash)]);
    let queued = false;
    const onScroll = () => {
        queued = false;
        const max = document.documentElement.scrollHeight - innerHeight, h = innerHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        let now = null;
        for (const [a, s] of links) if (s.getBoundingClientRect().top < h * .45) now = a;
        if (links.length && scrollY >= max - 4) now = links[links.length - 1][0];
        for (const [a] of links) a.classList.toggle('on', a === now);
        if (calm) return;
        if (art && scrollY < h) art.style.setProperty('--s', scrollY / h);
        // panel yang tertutup panel berikutnya mengecil sedikit
        panels.forEach((p, i) => {
            const next = panels[i + 1];
            if (!next) return;
            const cover = 1 - (next.getBoundingClientRect().top - nav.offsetHeight) / p.offsetHeight;
            p.firstElementChild.style.setProperty('--c', Math.max(0, Math.min(1, cover)).toFixed(3));
        });
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();

    /* Panel hanya menempel bila seluruh isinya muat di layar */
    if (stack) {
        const parts = $$('.panel-text, .art', stack);
        const fit = () => stack.classList.toggle('sticky', innerWidth > 900 && parts.every(p => p.offsetHeight + 56 <= innerHeight - nav.offsetHeight));
        const size = new ResizeObserver(fit);
        parts.forEach(p => size.observe(p));
        addEventListener('resize', fit);
    }

    /* Elemen muncul sekali saat terlihat */
    const seen = new IntersectionObserver(list => list.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { threshold: .2 });
    $$('.up, .blade, .panel-text, .art, [data-roll]').forEach(el => seen.observe(el));

    /* Ilustrasi berhenti bergerak saat di luar layar supaya hemat baterai */
    const active = new IntersectionObserver(list => list.forEach(e => {
        e.target.classList.toggle('off', !e.isIntersecting);
        $$('svg', e.target).forEach(s => { if (!s.ownerSVGElement) s[e.isIntersecting && !calm ? 'unpauseAnimations' : 'pauseAnimations'](); });
    }));
    $$('.hero, .panel, .why, .wa').forEach(el => active.observe(el));

    /* Lampu di bilah server */
    $$('.leds').forEach(l => {
        for (let i = 0; i < 6; i++) {
            const b = document.createElement('b');
            b.style.animationDelay = `${-Math.random() * 2}s`;
            b.style.animationDuration = `${.7 + Math.random() * 1.6}s`;
            l.append(b);
        }
    });

    /* Nama besar di footer: huruf melebar saat didekati */
    $$('.wordmark').forEach(w => {
        w.innerHTML = [...w.textContent].map(c => c === ' ' ? '<i></i>' : `<span>${c}</span>`).join('');
    });

    if (calm) return;

    /* Angka berputar seperti odometer */
    $$('[data-roll]').forEach(el => {
        const text = el.textContent;
        el.setAttribute('role', 'text');
        el.setAttribute('aria-label', text);
        el.innerHTML = [...text].map((c, i) => /\d/.test(c)
            ? `<span class="reel" aria-hidden="true"><span style="--n:${c};--i:${i}">${'0123456789'.split('').map(d => `<i>${d}</i>`).join('')}</span></span>`
            : `<span aria-hidden="true">${c}</span>`).join('');
    });

    /* Istana mengikuti mouse, dan menara melompat saat diklik */
    if (mouse && art) {
        $('.hero').addEventListener('pointermove', e => {
            art.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
            art.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
        }, { passive: true });
    }
    $$('.hop').forEach(t => t.addEventListener('click', () =>
        t.animate([{ translate: '0 0' }, { translate: '0 -46px', easing: 'ease-in' }, { translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 650, easing: 'ease-out' })));

    /* Tombol sedikit tertarik ke arah mouse */
    if (mouse) $$('.btn').forEach(b => {
        b.addEventListener('pointermove', e => {
            const r = b.getBoundingClientRect();
            b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 12}px ${((e.clientY - r.top) / r.height - .5) * 10}px`;
        });
        b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });

    /* Terminal: mengetik proses instalasi berulang-ulang */
    const pre = $('.term pre');
    if (pre) {
        const lines = [['$ ', 'bash install.sh'], ['', 'Cek sistem VPS', 1], ['', 'Pasang paket', 1], ['', 'Atur tunnel', 1], ['', 'Jalankan layanan', 1], ['', 'Selesai. Tunnel aktif!']];
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const visible = async () => { while (pre.closest('.off')) await wait(400); };
        (async () => {
            for (;;) {
                pre.textContent = '';
                for (const [prefix, text, ok] of lines) {
                    await visible();
                    const row = document.createElement('div');
                    row.textContent = prefix;
                    pre.append(row);
                    if (prefix) { await wait(500); for (const c of text) { row.append(c); await wait(65); } await wait(350); }
                    else {
                        row.append(text);
                        if (ok) {
                            const m = document.createElement('span');
                            row.append(' ', m);
                            for (let i = 1; i <= 10; i++) { m.textContent = '\u2588'.repeat(i) + '\u2591'.repeat(10 - i); await wait(55 + Math.random() * 60); }
                            m.textContent = 'OK'; m.className = 'ok';
                        } else row.className = 'done';
                        await wait(220);
                    }
                }
                await wait(3500);
            }
        })();
    }
})();
