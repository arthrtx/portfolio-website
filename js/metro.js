// página do projeto com tema de metro: placa suspensa em cima e carruagem de inox em baixo.
// Constrói-se a partir do HTML que já existe em cada .pv (textos já traduzidos pelo project.js),
// por isso tem de carregar depois do project.js.
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("projModal");
    if (!modal) return;
    const artigos = [...modal.querySelectorAll(".pv")];
    const pt = document.documentElement.lang === "pt";
    const T = pt
        ? { proj: "Projeto", prev: "Anterior", next: "Próximo", play: "Reproduzir", demo: "Ver demonstração", site: "Site", over: "Visão geral", prob: "Problema", sol: "Solução", shots: "Capturas", close: "Fechar", porta: "PORTA", abrir: "ABRIR", codigo: "CÓDIGO" }
        : { proj: "Project", prev: "Previous", next: "Next", play: "Play", demo: "Watch demo", site: "Website", over: "Overview", prob: "Problem", sol: "Solution", shots: "Screenshots", close: "Close", porta: "DOOR", abrir: "OPEN", codigo: "CODE" };
    // cor e letra da linha de cada projeto
    const LINHA = {
        pinspace: { c: "#e2263f", l: "P" },
        fitcontrol: { c: "#0d9562", l: "F" },
        gamecollection: { c: "#2f6fe0", l: "G" },
        huroh: { c: "#8a4fd8", l: "H" }
    };
    const seta = (r) => `<svg class="mt-ar" viewBox="0 0 24 24" style="transform:rotate(${r}deg)" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
    const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
    const folha = (txt) => `<div class="mt-leaf"><span class="mt-stk">${txt}</span><span class="mt-dw"><b></b></span><span class="mt-sq"></span><span class="mt-tg"></span><span class="mt-gold"></span></div>`;
    const luzes = [[190, 150], [380, 170], [620, 130], [860, 190], [1140, 160], [1390, 180], [1640, 150]]
        .map(([x, w]) => `<i style="left:${x}px;width:${w}px"></i>`).join("");
    const rodas = [150, 250, 700, 800, 1300, 1400, 1750, 1850].map((x) => `<i class="mt-roda" style="left:${x}px"></i>`).join("");
    const bogies = [130, 680, 1280, 1730].map((x) => `<i class="mt-bogie" style="left:${x}px"></i>`).join("");
    const n2 = (i) => String(i + 1).padStart(2, "0");
    // carruagens engatadas antes e depois da atual: quando o comboio chega, passam primeiro e o ecrã nunca fica vazio
    const VW = 1920, GAP = 26;
    const portaVazia = (x) => `<div class="mt-door" style="left:${x}px"><div class="mt-in">${folha("")}${folha("")}</div></div>`;
    const vagao = (x) => `<div class="mt-car mt-ext" style="left:${x}px;right:auto;width:${VW}px"><div class="mt-band">${luzes}</div>${portaVazia(30)}<div class="mt-glass" style="left:350px;width:640px"></div>${portaVazia(1010)}<div class="mt-glass" style="left:1330px;width:570px"></div><div class="mt-skirt"></div></div>`
        + [130, 680, 1280, 1730].map((b) => `<i class="mt-bogie" style="left:${x + b}px"></i>`).join("")
        + [150, 250, 700, 800, 1300, 1400, 1750, 1850].map((r) => `<i class="mt-roda" style="left:${x + r}px"></i>`).join("")
        + `<i class="mt-fole" style="left:${x + VW}px"></i>`;
    const vizinhos = [-3, -2, -1, 1].map((k) => vagao(k * (VW + GAP))).join("") + `<i class="mt-fole" style="left:${-GAP}px"></i>`;

    artigos.forEach((a, i) => {
        const id = a.dataset.project;
        const L = LINHA[id] || LINHA.fitcontrol;
        const ant = artigos[(i - 1 + artigos.length) % artigos.length];
        const seg = artigos[(i + 1) % artigos.length];
        const nome = (el) => el.querySelector(".pv-title").textContent.trim();
        const titulo = nome(a);
        const tipo = a.querySelector(".pv-meta [data-i18n]")?.textContent.trim() || "";
        const tag = a.querySelector(".pv-tag")?.textContent.trim() || "";
        const textos = a.querySelectorAll(".pv-text");
        const visao = textos[0] ? [...textos[0].querySelectorAll("p")].map((p) => p.innerHTML).join(" ") : "";
        const desafio = textos[1] ? [...textos[1].querySelectorAll("p")].map((p) => p.innerHTML.replace(/<strong>[^<]*<\/strong>\s*/, "")) : [];
        const chips = [...a.querySelectorAll(".lang-legend span")].map((s) => `<span>${s.innerHTML}</span>`).join("");
        const git = a.querySelector(".repo-btn")?.href;
        const site = a.querySelector(".pv-site")?.href;
        const Lant = LINHA[ant.dataset.project] || L;

        const mt = document.createElement("div");
        mt.className = "mt";
        mt.style.setProperty("--linha", L.c);
        mt.innerHTML = `
<div class="mt-stage">
  <i class="mt-wire" style="left:300px"></i><i class="mt-wire" style="right:300px"></i>
  <header class="mt-sign"><div class="mt-face">
    <div class="mt-brand">${seta(-135)}<div><h2>${titulo}</h2><small>${tag} · ${tipo}</small></div></div>
    <div class="mt-pos"><span class="mt-sep"></span><div class="mt-pn"><b>${T.proj} ${n2(i)} / ${n2(artigos.length - 1)}</b><small>${T.shots}</small></div><div class="mt-shots" data-gallery aria-label="${T.shots}"></div></div>
    <div class="mt-dst">
      <button type="button" class="mt-d" data-mt-step="-1"><span>${nome(ant)}<small>${T.prev}</small></span><i class="mt-n" style="background:${Lant.c}">${Lant.l}</i>${seta(180)}</button>
      <button type="button" class="mt-d" data-mt-step="1"><span>${nome(seg)}<small>${T.next}</small></span><span class="mt-led">${n2(artigos.indexOf(seg))}</span>${seta(0)}</button>
    </div>
    <button type="button" class="mt-x" aria-label="${T.close}">✕</button>
  </div></header>
  <div class="mt-train">
    <div class="mt-car">
      <div class="mt-band">${luzes}<span class="mt-num">${L.l} · ${n2(i)}</span></div><span class="mt-red"></span>
      <div class="mt-door" style="left:30px"><div class="mt-in">${folha(`${T.abrir} · ${T.porta} 1`)}${folha(`${T.abrir} · ${T.porta} 1`)}</div>
        <button type="button" class="mt-btn mt-b1">${play}${T.play}</button></div>
      <div class="mt-glass mt-gv"><div class="mt-sheen"></div></div>
      <div class="mt-door" style="left:1010px"><div class="mt-in">${folha(`${T.codigo} · ${T.porta} 2`)}${folha(`${T.codigo} · ${T.porta} 2`)}</div>
        <div class="mt-btns">${git ? `<a class="mt-btn mt-b2" href="${git}" target="_blank" rel="noopener">GitHub</a>` : ""}${site ? `<a class="mt-btn mt-b3" href="${site}" target="_blank" rel="noopener">${T.site}</a>` : ""}</div></div>
      <div class="mt-glass mt-gt"><div class="mt-sheen"></div>
        <div class="mt-txt">
          <span class="mt-lbl">${T.over}</span><p>${visao}</p><div class="mt-chips">${chips}</div>
          <div class="mt-two"><div><span class="mt-lbl mt-lbl-r">${T.prob}</span><p>${desafio[0] || ""}</p></div><div><span class="mt-lbl">${T.sol}</span><p>${desafio[1] || ""}</p></div></div>
        </div></div>
      <span class="mt-serif">${titulo}</span>
      <div class="mt-skirt"></div>
    </div>
    ${vizinhos}
    <div class="mt-via"></div>${bogies}${rodas}<div class="mt-rail"></div><div class="mt-rail2"></div>
  </div>
</div>`;
        a.appendChild(mt);

        // o vídeo e as capturas passam para dentro da carruagem (o project.js continua a encontrá-los)
        const v = a.querySelector(".pv-bg");
        if (v) mt.querySelector(".mt-gv").prepend(v);
        const tira = mt.querySelector(".mt-shots");
        a.querySelectorAll(".pv-shot").forEach((f) => tira.appendChild(f));

        const clicar = (sel) => a.querySelector(sel)?.click();
        mt.querySelector('[data-mt-step="-1"]').addEventListener("click", () => clicar("[data-pv-prev]"));
        mt.querySelector('[data-mt-step="1"]').addEventListener("click", () => clicar("[data-pv-next]"));
        mt.querySelectorAll(".mt-b1").forEach((b) => b.addEventListener("click", () => {
            const vid = a.querySelector(".pv-bg");
            if (vid) { vid.muted = false; vid.currentTime = 0; vid.play().catch(() => {}); }
        }));
        mt.querySelector(".mt-x").addEventListener("click", () => document.getElementById("pmodalClose")?.click());
    });

    document.body.classList.add("mt-on");

    // o texto do painel escuro fica o maior possível sem precisar de scroll
    const caber = (a) => {
        const txt = a.querySelector(".mt-txt");
        if (!txt || !a.classList.contains("active")) return;
        if (document.body.classList.contains("mt-mob")) { txt.style.fontSize = ""; return; }
        let fs = 21;
        txt.style.fontSize = fs + "px";
        while (txt.scrollHeight > txt.clientHeight + 1 && fs > 13) { fs -= .5; txt.style.fontSize = fs + "px"; }
    };
    const caberTodos = () => artigos.forEach(caber);
    artigos.forEach((a) => new MutationObserver(() => caber(a)).observe(a, { attributes: true, attributeFilter: ["class"] }));
    document.fonts?.ready.then(caberTodos);
    addEventListener("resize", caberTodos);
    requestAnimationFrame(caberTodos);

    // a cena é desenhada a 1920×940 e encolhe para caber no ecrã
    const ajustar = () => {
        const mob = innerWidth < 820;
        document.body.classList.toggle("mt-mob", mob);
        const s = mob ? 1 : Math.min(innerWidth / 1920, innerHeight / 940);
        document.documentElement.style.setProperty("--mt-s", s.toFixed(4));
        document.documentElement.style.setProperty("--mt-x", mob ? "0px" : ((innerWidth - 1920 * s) / 2).toFixed(1) + "px");
    };
    ajustar();
    addEventListener("resize", ajustar);
});
