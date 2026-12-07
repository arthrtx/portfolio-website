// barra de abas líquida (porte vanilla de "Meniscus", 21st.dev/@codeandchill): a aba escolhida sobe numa bolha e a barra cede por baixo
(() => {
    const ITENS = [
        { chave: "nav.home", label: "Home", accent: "#2f3d56", alvo: "home", icon: '<path d="M3.5 10.6 12 3.9l8.5 6.7"/><path d="M5.7 9.2v9.1a1.6 1.6 0 0 0 1.6 1.6h9.4a1.6 1.6 0 0 0 1.6-1.6V9.2"/><path d="M9.9 19.9v-4.8a1.2 1.2 0 0 1 1.2-1.2h1.8a1.2 1.2 0 0 1 1.2 1.2v4.8"/>' },
        { chave: "nav.about", label: "About", accent: "#2f3d56", alvo: "about", icon: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.9 20.1a7.35 7.35 0 0 1 14.2 0"/>' },
        { chave: "nav.projects", label: "Projects", accent: "#2f3d56", alvo: "projects", icon: '<rect x="3.2" y="4.3" width="17.6" height="12" rx="2"/><path d="M8.5 20h7M12 16.3V20"/>' },
        { chave: "", label: "PinSpace", accent: "#2f3d56", alvo: "pin", icon: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>' },
        { chave: "contact.tab", label: "Contact", accent: "#2f3d56", alvo: "contact", icon: '<path d="M20.3 11.9a7.7 7.7 0 0 1-11.1 6.9l-5 1.4 1.4-4.7A7.7 7.7 0 1 1 20.3 11.9Z"/>' }
    ];
    const T = { plateHi: "#1a211e", plateLo: "#0e1311", rim: "#ffffff", rimHi: .6, rimLo: .06, iconOff: "#a9b4ae", iconOn: "#e9edea", shadow: "rgba(0,0,0,.5)", cast: "rgba(0,0,0,.74)" };
    const STIFF = 140, LIQUID = 1;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const smooth = (t) => t * t * (3 - 2 * t);
    const reach = (a, b, c) => Math.sqrt(Math.max((a + b) ** 2 - (a - c) ** 2, 1));
    const hexRgb = (h) => { h = h.replace("#", ""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const mixRgb = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ");
    const cores = ITENS.map(i => hexRgb(i.accent));
    const f2 = (n) => n.toFixed(2);

    // caminho da placa com a cova sob a bolha (duas asas que se esticam com a velocidade)
    const socket = (g, x, rb, wl, wr) => {
        const { W, H, R } = g;
        const asa = (n, lado) => { const j = n + rb, k = x + lado * reach(n, rb, 0); return { sx: k, tx: k + (x - k) / j * n, ty: n / j * n }; };
        const v = asa(wl, -1), b = asa(wr, 1);
        const A = Math.atan2(v.ty, v.tx - x), M = Math.atan2(b.ty, b.tx - x);
        let O = (A - M) * 180 / Math.PI; while (O < 0) O += 360;
        const B = O > 180 ? 1 : 0;
        return `M0 ${f2(R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(R)} 0L${f2(clamp(v.sx, R, W - R))} 0A${f2(wl)} ${f2(wl)} 0 0 1 ${f2(v.tx)} ${f2(v.ty)}A${f2(rb)} ${f2(rb)} 0 ${B} 0 ${f2(b.tx)} ${f2(b.ty)}A${f2(wr)} ${f2(wr)} 0 0 1 ${f2(clamp(b.sx, R, W - R))} 0L${f2(W - R)} 0A${f2(R)} ${f2(R)} 0 0 1 ${f2(W)} ${f2(R)}L${f2(W)} ${f2(H - R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(W - R)} ${f2(H)}L${f2(R)} ${f2(H)}A${f2(R)} ${f2(R)} 0 0 1 0 ${f2(H - R)}Z`;
    };

    const id = "mn" + Math.random().toString(36).slice(2, 7);
    const pt = () => document.documentElement.lang === "pt" && typeof PT !== "undefined";
    const dock = document.createElement("div");
    dock.className = "mn-dock";
    dock.innerHTML =
        `<span class="mn-cast" aria-hidden="true"></span>` +
        `<svg class="mn-svg" aria-hidden="true" focusable="false" preserveAspectRatio="none"><defs>` +
        `<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.plateHi}" stop-opacity=".55"/><stop offset="1" stop-color="${T.plateLo}" stop-opacity=".45"/></linearGradient>` +
        `<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.rim}" stop-opacity="${T.rimHi}"/><stop offset="1" stop-color="${T.rim}" stop-opacity="${T.rimLo}"/></linearGradient></defs>` +
        `<path fill="url(#${id}p)" stroke="url(#${id}r)" stroke-width="1"/></svg>` +
        `<span class="mn-bead" aria-hidden="true"></span>` +
        `<div class="mn-tabs" role="tablist" aria-label="Sections">` +
        ITENS.map(i => `<button type="button" class="mn-tab" role="tab" aria-selected="false" tabindex="-1" style="--ring:${i.accent}"><svg class="mn-icon" aria-hidden="true" viewBox="0 0 24 24">${i.icon}</svg><span class="mn-label" data-i18n="${i.chave}" >${pt() && PT[i.chave] ? PT[i.chave] : i.label}</span></button>`).join("") +
        `</div>`;
    document.body.appendChild(dock);

    const path = dock.querySelector("path"), svg = dock.querySelector(".mn-svg"), bead = dock.querySelector(".mn-bead");
    const tabs = [...dock.querySelectorAll(".mn-tab")];
    const G = { W: 0, H: 0, R: 17, D: 56, RB: 34, S: 12, slots: [], span: 80 };
    const Y = { x: 0, v: 0, target: 0, dragging: false, raf: 0, last: 0 };
    const P = { pid: -1, startX: 0, suppress: false };
    let sel = 0;
    const parado = matchMedia("(prefers-reduced-motion: reduce)");

    const pintar = () => {
        if (!G.slots.length) return;
        const rt = clamp(Y.v / 1100, -1, 1) * (Y.dragging ? .5 : 1) * LIQUID, bt = Math.abs(rt);
        const wl = clamp(G.S * (1 + .06 * bt + .4 * rt), G.S * .55, G.S * 2.1), wr = clamp(G.S * (1 + .06 * bt - .4 * rt), G.S * .55, G.S * 2.1);
        path.setAttribute("d", socket(G, Y.x, G.RB, wl, wr));
        const e = 1 + .06 * Math.min(bt, 1);
        bead.style.transform = `translate3d(${Y.x.toFixed(2)}px,0,0) scale(${e.toFixed(3)},${(1 / e).toFixed(3)})`;
        let perto = 0, dmin = Infinity;
        G.slots.forEach((s, i) => { const d = Math.abs(Y.x - s); if (d < dmin) { dmin = d; perto = i; } tabs[i].style.setProperty("--mn-t", smooth(clamp(1 - d / (G.span * .55), 0, 1)).toFixed(3)); });
        const lado = Y.x >= G.slots[perto] ? 1 : -1, outro = clamp(perto + lado, 0, G.slots.length - 1);
        const m = outro === perto ? 0 : clamp(Math.abs(Y.x - G.slots[perto]) / G.span, 0, 1);
        dock.style.setProperty("--mn-glow", mixRgb(cores[perto], cores[outro], m));
    };
    const passo = (agora) => {
        Y.raf = 0;
        const dt = Math.min((agora - Y.last) / 1000, 1 / 30); Y.last = agora;
        const k = Y.dragging ? 900 : STIFF, c = 2 * Math.sqrt(k);
        let r = dt;
        while (r > 0) { const s = Math.min(r, 1 / 240); Y.v += (-k * (Y.x - Y.target) - c * Y.v) * s; Y.x += Y.v * s; r -= s; }
        if (Math.abs(Y.x - Y.target) > .05 || Math.abs(Y.v) > .6 || Y.dragging) { pintar(); Y.raf = requestAnimationFrame(passo); }
        else { Y.x = Y.target; Y.v = 0; pintar(); }
    };
    const acordar = () => { if (!Y.raf) { Y.last = performance.now(); Y.raf = requestAnimationFrame(passo); } };
    const irPara = (alvo, anim) => { Y.target = alvo; if (!anim || (parado.matches && !Y.dragging)) { Y.x = alvo; Y.v = 0; pintar(); return; } acordar(); };

    const medir = () => {
        const r = dock.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
        if (w < 40 || h < 30) return false;
        G.slots = tabs.map(t => { const b = t.getBoundingClientRect(); return b.left - r.left + b.width / 2; });
        G.span = G.slots.length > 1 ? G.slots[1] - G.slots[0] : w;
        G.W = w; G.H = h; G.R = clamp(h * .2, 13, 20);
        let d = Math.min(h * .68, G.span * .78);
        const lim = G.slots[0] - G.R - 6;
        for (let i = 0; i < 3; i++) { const v = reach(d * .22, d / 2 + 6, 0); if (v <= lim) break; d *= lim / v; }
        G.D = Math.max(Math.round(d), 30); G.S = G.D * .22; G.RB = G.D / 2 + 6;
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        dock.style.setProperty("--mn-bead", G.D + "px");
        dock.style.setProperty("--mn-rise", (h / 2).toFixed(1) + "px");
        dock.style.setProperty("--mn-r", G.R.toFixed(1) + "px");
        return true;
    };
    new ResizeObserver(() => {
        if (!medir()) return;
        if (Y.raf) cancelAnimationFrame(Y.raf); Y.raf = 0;
        Y.x = Y.target = G.slots[sel]; Y.v = 0; pintar(); dock.classList.add("pronto");
    }).observe(dock);

    // ligação ao site: cada aba aciona o botão que já existe no menu de topo
    const agir = (alvo) => {
        if (alvo === "home") document.querySelector('.side-item[data-target="inicio"]').click();
        else if (alvo === "about") document.querySelector(".side-item[data-open-panel]").click();
        else if (alvo === "pin") document.getElementById("comunidade").scrollIntoView({ behavior: "smooth", block: "start" });
        else if (alvo === "projects") document.querySelector('.side-item[data-target="portfolio"]').click();
        else document.getElementById("contactTab").click();
    };
    const marcar = (i) => { sel = i; tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; }); };
    const escolher = (idx, foco, silencioso) => {
        const i = (idx + ITENS.length) % ITENS.length;
        marcar(i);
        if (G.slots.length) irPara(G.slots[i], true);
        if (foco) tabs[i].focus();
        if (!silencioso) agir(ITENS[i].alvo);
    };
    marcar(0);

    dock.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        let n = null;
        if (d) n = sel + d; else if (e.key === "Home") n = 0; else if (e.key === "End") n = ITENS.length - 1;
        if (n !== null) { e.preventDefault(); escolher(n, true); }
    });
    tabs.forEach((t, i) => t.addEventListener("click", () => { if (!P.suppress) escolher(i); }));
    dock.addEventListener("pointerdown", (e) => { if (e.button !== 0 && e.pointerType === "mouse") return; P.pid = e.pointerId; P.startX = e.clientX; P.suppress = false; });
    dock.addEventListener("pointermove", (e) => {
        if (e.pointerId !== P.pid || (!Y.dragging && Math.abs(e.clientX - P.startX) < 7)) return;
        if (!Y.dragging) { Y.dragging = true; P.suppress = true; dock.dataset.dragging = ""; dock.setPointerCapture(P.pid); }
        e.preventDefault();
        Y.target = clamp(e.clientX - dock.getBoundingClientRect().left, G.slots[0], G.slots[G.slots.length - 1]); acordar();
    });
    const soltar = (e) => {
        if (e.pointerId !== P.pid) return; P.pid = -1;
        if (!Y.dragging) return;
        Y.dragging = false; delete dock.dataset.dragging;
        let n = 0, m = Infinity; G.slots.forEach((s, i) => { const d = Math.abs(Y.target - s); if (d < m) { m = d; n = i; } });
        escolher(n); setTimeout(() => { P.suppress = false; }, 0);
    };
    dock.addEventListener("pointerup", soltar); dock.addEventListener("pointercancel", soltar);

    // a aba acompanha a secção visível (Home/Projects) e volta a ela quando um painel fecha
    const naPin = () => { const r = document.getElementById("comunidade")?.getBoundingClientRect(); return !!r && r.top < innerHeight * .5 && r.bottom > innerHeight * .5; };
    const ativoNoTopo = () => { if (naPin()) return 3; const a = document.querySelector(".side-item.active"); return a ? (a.dataset.target === "portfolio" ? 2 : 0) : 0; };
    const painelAberto = () => document.documentElement.classList.contains("contact-open") || document.body.classList.contains("contact-open") || document.querySelector('#aboutPaper[aria-hidden="false"]');
    const sincronizar = () => { if (painelAberto() || P.pid !== -1 || Y.dragging) return; const i = ativoNoTopo(); if (i !== sel) escolher(i, false, true); };
    addEventListener("scroll", sincronizar, { passive: true });
    const nav = document.getElementById("sideNav");
    if (nav) new MutationObserver(sincronizar).observe(nav, { attributes: true, subtree: true, attributeFilter: ["class"] });
    new MutationObserver(() => setTimeout(sincronizar, 60)).observe(document.getElementById("aboutPaper") || document.body, { attributes: true, attributeFilter: ["aria-hidden"] });
    new MutationObserver(() => setTimeout(sincronizar, 60)).observe(document.getElementById("contactPanel") || document.body, { attributes: true, attributeFilter: ["aria-hidden"] });
})();
