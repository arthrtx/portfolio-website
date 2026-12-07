document.addEventListener("DOMContentLoaded", () => {

// nomes acessíveis no idioma ativo
const ARIA_PT = {
    "Main menu": "Menu principal", "Open menu": "Abrir menu", "Close menu": "Fechar menu", "Projects": "Projetos",
    "Previous project": "Projeto anterior", "Next project": "Próximo projeto", "Open project": "Abrir projeto", "Project": "Projeto",
    "Play music": "Tocar música", "Pause music": "Pausar música", "Previous track": "Faixa anterior", "Next track": "Faixa seguinte",
    "Track list": "Lista de faixas", "Mute": "Silenciar", "Unmute": "Ativar som", "Volume": "Volume", "Open on GitHub": "Abrir no GitHub",
    "About me": "Sobre mim", "Close about me": "Fechar sobre mim", "Music player": "Leitor de música", "Play / pause": "Tocar / pausar",
    "Project details": "Detalhes do projeto", "Restart video": "Recomeçar vídeo", "Image preview": "Pré-visualização da imagem"
};
const rotulo = (el, en = el.dataset.ariaEn || el.getAttribute("aria-label")) => {
    el.dataset.ariaEn = en;
    el.setAttribute("aria-label", document.documentElement.lang === "pt" ? ARIA_PT[en] || en : en);
};

// Tab não sai da janela aberta
const prenderTab = (e, caixa) => {
    const alvos = [...caixa.querySelectorAll('a[href], button, input:not([type="hidden"]), textarea, select, [tabindex]')]
        .filter(el => el.tabIndex >= 0 && !el.disabled && el.checkVisibility({ visibilityProperty: true }));
    e.preventDefault();
    if (!alvos.length) return;
    const i = alvos.indexOf(document.activeElement);
    const j = i < 0 ? (e.shiftKey ? alvos.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + alvos.length) % alvos.length;
    alvos[j].focus();
};


// letras baralhadas até assentar
// ======================================================
const baralhar = (el, texto) => {
    cancelAnimationFrame(el._rolo);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = texto; return; }
    const duracao = Math.min(400, 200 + texto.length * 8);
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const fim = [...texto].map((_, i) => i / texto.length * 0.6 + Math.random() * 0.4);
    const inicioRolo = performance.now();
    const passo = (t) => {
        const p = Math.min(1, (t - inicioRolo) / duracao);
        el.textContent = [...texto].map((c, i) => c === " " || p >= fim[i] ? c : letras[Math.random() * letras.length | 0]).join("");
        if (p < 1) el._rolo = requestAnimationFrame(passo);
    };
    el._rolo = requestAnimationFrame(passo);
};


// competências
// ======================================================
const linguagens = [
    { icone: "fab fa-html5", nome: "HTML" },
    { icone: "fab fa-css3-alt", nome: "CSS" },
    { icone: "fab fa-js", nome: "JavaScript" },
    { icone: "fab fa-python", nome: "Python" },
    { icone: "fab fa-java", nome: "Java" },
    { icone: "fas fa-mobile-screen-button", nome: "Kotlin" },
    { icone: "fab fa-php", nome: "PHP" }
];

const frameworks = [
    { icone: "fab fa-react", nome: "React" },
    { icone: "fas fa-layer-group", nome: "Next.js" },
    { icone: "fas fa-wind", nome: "Tailwind CSS" }
];

const dados = [
    { icone: "fab fa-wordpress", nome: "WordPress" },
    { icone: "fas fa-cubes", nome: "Strapi" },
    { icone: "fas fa-database", nome: "MySQL" },
    { icone: "fas fa-database", nome: "SQLite" },
    { icone: "fas fa-bolt", nome: "Supabase" }
];

const ferramentas = [
    { icone: "fab fa-git-alt", nome: "Git" },
    { icone: "fab fa-github", nome: "GitHub" },
    { icone: "fas fa-code", nome: "VS Code" }
];

function mostrarCompetencias(lista, alvo) {
    const caixa = document.querySelector(alvo);
    lista.forEach(item => {
        caixa.innerHTML += `
            <span>
                <i class="${item.icone}"></i>
                ${item.nome}
            </span>
        `;
    });
}

mostrarCompetencias(linguagens, "#skillsLanguages");
mostrarCompetencias(frameworks, "#skillsFrameworks");
mostrarCompetencias(dados, "#skillsData");
mostrarCompetencias(ferramentas, "#skillsTools");


// menu lateral
// ======================================================
const itensMenu = document.querySelectorAll(".side-item");
const secoesMenu = [...itensMenu]
    .flatMap(item => item.dataset.target.split(" "))
    .map(id => document.getElementById(id))
    .filter(Boolean);

const observadorMenu = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
            itensMenu.forEach(item => {
                item.classList.toggle("active", item.dataset.target.split(" ").includes(entrada.target.id));
            });
        }
    });
}, { rootMargin: "-45% 0px -50% 0px" });

secoesMenu.forEach(secao => observadorMenu.observe(secao));

const botaoMenu = document.getElementById("menuBtn");
const menu = document.getElementById("sideNav");

const setMenu = (aberto) => {
    menu.classList.toggle("open", aberto);
    botaoMenu.classList.toggle("open", aberto);
    botaoMenu.setAttribute("aria-expanded", aberto);
    rotulo(botaoMenu, aberto ? "Close menu" : "Open menu");
};

botaoMenu.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenu(!menu.classList.contains("open"));
});

menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !menu.contains(e.target)) setMenu(false);
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); botaoMenu.focus(); }
});


// projetos (cartões + leitor)
// ======================================================
const secaoProjetos = document.getElementById("portfolio");
const listaCartoes = document.getElementById("pmFlow");

if (listaCartoes) {
    const cartoes = [...listaCartoes.querySelectorAll(".music-card")];
    const total = cartoes.length;
    let atual = Math.floor(total / 2);
    let mudo = false;
    let volume = 0.7;
    let visivel = false;
    let arrastou = false;

    // volta ao último projeto aberto
    try {
        const ultimo = sessionStorage.getItem("pmCur");
        const posicao = cartoes.findIndex(c => c.dataset.project === ultimo);
        if (posicao >= 0) atual = posicao;
    } catch (erro) {}

    const tituloAtual = document.getElementById("pmNowTitle");
    const subtituloAtual = document.getElementById("pmNowSub");
    const capaAtual = document.getElementById("pmNowArt");
    const progresso = document.getElementById("pmProgress");
    const botaoGit = document.getElementById("pmGit");
    const botaoMudo = document.getElementById("pmMute");
    const barraVolume = document.getElementById("pmVolume");
    const brilho = document.getElementById("pmAmbient");
    const fila = document.getElementById("pmQueue");
    const listaFila = document.getElementById("pmQueueList");
    const botaoFila = document.getElementById("pmQueueToggle");

    const ESCALA = [1, 0.82, 0.68];
    const OPACIDADE = [1, 0.78, 0.5];

    const GITHUB = {
        pinspace: "https://github.com/arthrtx/PinSpace_Create",
        fitcontrol: "https://github.com/arthrtx/FitControl",
        gamecollection: "https://github.com/arthrtx/GameCollection",
        huroh: "https://github.com/arthrtx/HUROH"
    };

    const video = (cartao) => cartao.querySelector("video");
    const musica = window.ArthrMusic;

    const textoMusica = (estado) => "♪ " + estado.track + " — arthr.tx";

    const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
    let sentido = 1;
    let ultimaTroca = 0;

    // troca texto com entrada curta (só quando muda mesmo)
    const trocarTexto = (el, texto, atraso = 0) => {
        if ((el.dataset.alvo ?? el.textContent) === texto) return;
        el.dataset.alvo = texto;
        if (el === tituloAtual) return baralhar(el, texto);
        el.textContent = texto;
        el.getAnimations?.().forEach(x => x.cancel());
        const parado = semMovimento.matches;
        el.animate?.(
            [{ opacity: 0, translate: parado ? "0 0" : "12px 0" }, { opacity: 1, translate: "0 0" }],
            { duration: parado ? 150 : 550, delay: parado ? 0 : atraso, easing: "cubic-bezier(0.22, 0.72, 0, 1)", fill: "backwards" }
        );
    };

    // a capa nova aparece por cima da antiga
    const trocarCapa = (capa) => {
        if (capaAtual.getAttribute("src") === capa) return;
        const caixa = capaAtual.parentElement;
        caixa.querySelectorAll(".art-ghost").forEach(f => f.remove());
        const antiga = capaAtual.cloneNode();
        antiga.removeAttribute("id");
        antiga.className = "art-ghost";
        capaAtual.src = capa;
        caixa.appendChild(antiga);
        const parado = semMovimento.matches;
        const saida = antiga.animate(
            [{ opacity: 1, scale: 1 }, { opacity: 0, scale: parado ? 1 : 0.7 }],
            { duration: parado ? 150 : 320, easing: "ease-out", fill: "forwards" }
        );
        saida.onfinish = () => antiga.remove();
        if (!parado) capaAtual.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    };

    const preencherAtual = () => {
        const cartao = cartoes[atual];
        trocarTexto(tituloAtual, cartao.querySelector("strong").textContent);
        trocarTexto(subtituloAtual, musica?.state().playing
            ? textoMusica(musica.state())
            : cartao.querySelector("small").textContent, 50);
    };

    const mostrar = () => {
        // escalonado só em passos isolados; em cliques seguidos segue sem atraso
        const agora = performance.now();
        const calmo = agora - ultimaTroca > 350;
        ultimaTroca = agora;
        secaoProjetos.querySelector(".pm-bg").style.setProperty("--bgx", ((1.5 - atual) * 1) + "%");

        cartoes.forEach((cartao, i) => {
            const distancia = i - atual;
            const passo = Math.abs(distancia);
            const aparece = passo <= 2;

            cartao.classList.toggle("is-active", distancia === 0);
            cartao.setAttribute("aria-selected", distancia === 0);
            cartao.tabIndex = -1;

            // só o vídeo do cartão da frente roda
            const v = video(cartao);
            v.muted = true;
            if (distancia === 0 && visivel) {
                if (v.preload === "none") v.preload = "auto";
                v.play().catch(() => {});
            } else {
                v.pause();
            }
        });

        const cartao = cartoes[atual];
        preencherAtual();
        const capa = video(cartao).getAttribute("poster");
        trocarCapa(capa);
        escreverLegenda();
        brilho.style.backgroundImage = `url("${capa}")`;
        botaoGit.href = GITHUB[cartao.dataset.project] || "https://github.com/arthrtx";
        progresso.style.transform = "scaleX(0)";
    };
    window.ppRefresh = preencherAtual;

    // Disc Cascade: uma posição só, perseguida por duas molas (a linha desliza; profundidade, giro e roll vêm atrás)
    const CD = { spacing: 1.02, rise: 0.24, depth: 0.42, yaw: 22, fan: -10, tilt: -6, roll: 110, bounce: 0, duration: 0.55 };
    const mola = (() => {
        const b = CD.bounce;
        return { omega: (2 * Math.PI) / CD.duration, slide: 1 - b / 2, tilt: 1 - b };
    })();
    const passoMola = (x, v, alvoX, omega, zeta, dt) => {
        const n = Math.max(1, Math.ceil(dt / (1 / 240)));
        const h = dt / n;
        for (let k = 0; k < n; k++) {
            v += (-omega * omega * (x - alvoX) - 2 * zeta * omega * v) * h;
            x += v * h;
        }
        return [x, v];
    };
    let ma = atual, va = 0, mb = atual, vb = 0, alvo = atual, quadroCd = 0, ultimoCd = 0;
    const limita = (i) => Math.min(Math.max(i, 0), total - 1);

    // furo, aro de plástico e borda metálica do disco
    const SVG_HUB = '<svg class="cd-hub" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="cdm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".45" stop-color="#a9adb3"/><stop offset=".55" stop-color="#eef0f2"/><stop offset="1" stop-color="#8f949a"/></linearGradient></defs><circle cx="100" cy="100" r="35.5" fill="none" stroke="url(#cdm)" stroke-width="4"/><circle cx="100" cy="100" r="25.5" fill="rgba(232,235,239,.82)" stroke="rgba(232,235,239,.82)" stroke-width="16"/><circle cx="100" cy="100" r="17.6" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="1.4"/><circle cx="100" cy="100" r="22" fill="none" stroke="rgba(0,0,0,.12)" stroke-width=".6"/><circle cx="100" cy="100" r="27" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/><circle cx="100" cy="100" r="28.6" fill="none" stroke="rgba(0,0,0,.1)" stroke-width=".6"/><circle cx="100" cy="100" r="33.3" fill="none" stroke="rgba(0,0,0,.16)" stroke-width=".7"/><circle cx="100" cy="100" r="99.3" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.2"/></svg>';
    cartoes.forEach((cartao) => {
        const arte = cartao.querySelector(".music-card-art");
        arte.insertAdjacentHTML("beforeend", SVG_HUB);
        arte.insertAdjacentHTML("beforeend", '<span class="cd-sheen"></span>');
    });

    // legenda fixa por baixo (o texto dos cartões roda em 3D, esta não)
    const legenda = document.createElement("div");
    legenda.className = "pm-caption";
    legenda.innerHTML = "<strong></strong><small></small>";
    listaCartoes.parentElement.appendChild(legenda);
    const escreverLegenda = () => {
        const c = cartoes[atual];
        legenda.firstChild.textContent = c.querySelector("strong").textContent;
        legenda.lastChild.textContent = c.querySelector("small").textContent;
    };

    // coverflow: cartas quadradas; as laterais giram a aresta de fora para a frente
    const CF = { rotate: 44, depth: 0.6, falloff: 0.56, fade: 0.1, gap: 0.05 };
    const pintarCds = () => {
        const S = cartoes[0].offsetWidth;
        if (!S) return;
        cartoes.forEach((cartao, i) => {
            const c = i - ma;
            const d = Math.abs(c);
            const k = Math.pow(d, CF.falloff);
            const ang = Math.min(CF.rotate * k, 82) * Math.sign(c);
            const x = c * S * (1 + CF.gap);
            const z = -CF.depth * S * k;
            const opacidade = Math.max(0, 1 - CF.fade * d);
            cartao.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${(-ang).toFixed(2)}deg)`;
            cartao.style.zIndex = String(100 - Math.round(d));
            cartao.style.opacity = opacidade < 1 ? opacidade.toFixed(3) : "";
            cartao.style.visibility = opacidade <= 0 ? "hidden" : "";
        });
    };
    const cicloCd = (agora) => {
        const dt = Math.min((agora - (ultimoCd || agora)) / 1000, 1 / 20);
        ultimoCd = agora;
        if (semMovimento.matches && !arrasto) { ma = mb = alvo; va = vb = 0; }
        else {
            if (!arrasto) [ma, va] = passoMola(ma, va, alvo, mola.omega, mola.slide, dt);
            [mb, vb] = passoMola(mb, vb, ma, mola.omega * 1.05, mola.tilt, dt);
        }
        inclAtual += (inclAlvo - inclAtual) * Math.min(1, dt * 8);
        pintarCds();
        const quieto = !arrasto && Math.abs(inclAlvo - inclAtual) < 0.02 && Math.abs(ma - alvo) < 1e-3 && Math.abs(va) < 1e-2 && Math.abs(mb - ma) < 1e-3 && Math.abs(vb) < 1e-2;
        if (quieto) { ma = mb = alvo; va = vb = 0; pintarCds(); quadroCd = 0; ultimoCd = 0; return; }
        quadroCd = requestAnimationFrame(cicloCd);
    };
    const animarCds = () => { if (!quadroCd) quadroCd = requestAnimationFrame(cicloCd); };
    const desenharCds = pintarCds;

    let inclAlvo = 0, inclAtual = 0;

    const mover = (i) => {
        alvo = limita(i);
        if (alvo === atual) { animarCds(); return; }
        sentido = alvo < atual ? -1 : 1;
        atual = alvo;
        mostrar();
        animarCds();
    };
    const andar = (passo) => mover(((atual + passo) % total + total) % total);
    const irPara = (i) => mover(i);

    // arrastar: a linha segue o dedo; ao largar, o balanço decide onde assenta
    let arrasto = null;
    listaCartoes.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        arrasto = { x: e.clientX, pos0: ma, mexeu: false, amostras: [{ t: e.timeStamp, x: e.clientX }] };
    });
    addEventListener("pointermove", (e) => {
        if (!arrasto) return;
        const dx = e.clientX - arrasto.x;
        if (!arrasto.mexeu) {
            if (Math.abs(dx) < 6) return;
            arrasto.mexeu = true; arrasto.x = e.clientX; arrasto.pos0 = ma; va = 0;
            arrastou = true;
            listaCartoes.classList.add("is-drag");
            return;
        }
        const S = cartoes[0].offsetWidth;
        const bruto = arrasto.pos0 - (e.clientX - arrasto.x) / (S * CD.spacing);
        ma = bruto < 0 ? bruto / 3 : bruto > total - 1 ? total - 1 + (bruto - (total - 1)) / 3 : bruto;
        arrasto.amostras.push({ t: e.timeStamp, x: e.clientX });
        if (arrasto.amostras.length > 6) arrasto.amostras.shift();
        const i = limita(Math.round(ma));
        if (i !== atual) { atual = i; mostrar(); }
        animarCds();
    });
    const soltar = (e) => {
        if (!arrasto) return;
        const a = arrasto;
        arrasto = null;
        listaCartoes.classList.remove("is-drag");
        if (!a.mexeu) return;
        const p = a.amostras[0], u = a.amostras[a.amostras.length - 1];
        const ms = Math.max(u.t - p.t, 1);
        const v = e.type === "pointercancel" ? 0 : (-(u.x - p.x) / ms / (cartoes[0].offsetWidth * CD.spacing)) * 1000;
        va = v;
        const aqui = Math.round(ma);
        const t = Math.min(Math.max(Math.round(ma + v * 0.2), aqui - 3), aqui + 3);
        mover(t);
        setTimeout(() => { arrastou = false; }, 0);
    };
    addEventListener("pointerup", soltar);
    addEventListener("pointercancel", soltar);
    addEventListener("resize", desenharCds);

    // barra de progresso segue o vídeo quando não há música
    cartoes.forEach((cartao, i) => {
        const v = video(cartao);
        v.addEventListener("timeupdate", () => {
            if (i !== atual || !v.duration || musica?.state().playing) return;
            progresso.style.transform = `scaleX(${v.currentTime / v.duration})`;
        });
    });

    // abrir projeto (project.html por cima do site)
    const caixaProjeto = document.getElementById("projFrame");

    let origemProjeto = null;
    const abrirProjeto = () => {
        origemProjeto = document.activeElement;
        const id = cartoes[atual].dataset.project;
        try { sessionStorage.setItem("pmCur", id); } catch (erro) {}
        caixaProjeto.innerHTML = '<iframe src="project.html?p=' + id + '&embed=1" title="Project"></iframe>';
        const quadro = caixaProjeto.firstElementChild;
        rotulo(quadro, "Project");
        quadro.title = quadro.getAttribute("aria-label");
        quadro.addEventListener("load", () => quadro.focus());
        caixaProjeto.hidden = false;
        requestAnimationFrame(() => caixaProjeto.classList.add("open"));
        document.body.classList.add("pmodal-lock");
        video(cartoes[atual]).pause();
        setMenu(false);
    };

    const fecharProjeto = () => {
        if (caixaProjeto.hidden) return;
        caixaProjeto.classList.remove("open");
        document.body.classList.remove("pmodal-lock");
        setTimeout(() => {
            caixaProjeto.hidden = true;
            caixaProjeto.innerHTML = "";
        }, 450);
        mostrar();
        const util = origemProjeto && origemProjeto !== document.body && origemProjeto.checkVisibility({ visibilityProperty: true });
        (util ? origemProjeto : cartoes[atual]).focus({ preventScroll: true });
    };

    window.addEventListener("message", (e) => {
        const dados = e.data || {};
        if (dados.type === "pv-close") fecharProjeto();
        if (dados.type === "pv-project") {
            const i = cartoes.findIndex(c => c.dataset.project === dados.id);
            if (i >= 0) irPara(i);
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !caixaProjeto.hidden) fecharProjeto();
    });

    cartoes.forEach((cartao, i) => cartao.addEventListener("click", () => {
        if (arrastou) return;
        if (i === atual) abrirProjeto();
        else irPara(i);
    }));

    document.getElementById("pmFlowPrev").addEventListener("click", () => andar(-1));
    document.getElementById("pmFlowNext").addEventListener("click", () => andar(1));

    const caixaAtual = document.getElementById("pmNow");
    caixaAtual.addEventListener("click", (e) => {
        if (!e.target.closest("a")) abrirProjeto();
    });
    caixaAtual.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            abrirProjeto();
        }
    });

    // música: os botões do leitor controlam as faixas
    const botaoPlay = document.getElementById("pmPlay");
    const botaoAnterior = document.getElementById("pmPrev");
    const botaoSeguinte = document.getElementById("pmNext");

    botaoAnterior.addEventListener("click", () => musica?.prev());
    botaoSeguinte.addEventListener("click", () => musica?.next());
    botaoPlay.addEventListener("click", () => musica?.toggle());

    botaoPlay.innerHTML =
        '<svg class="i-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>' +
        '<svg class="i-pause" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    rotulo(botaoPlay, "Play music");
    botaoAnterior.setAttribute("aria-label", "Previous track");
    botaoSeguinte.setAttribute("aria-label", "Next track");

    let chaveFila = "";
    const mostrarFila = (estado) => {
        const chave = estado.index + "|" + estado.playing;
        if (chave === chaveFila) return;
        chaveFila = chave;
        const focada = listaFila.contains(document.activeElement) ? document.activeElement.dataset.i : null;
        listaFila.innerHTML = (musica?.tracks || []).map((faixa, i) => `
            <li class="${i === estado.index ? "is-current" : ""}"><button type="button" data-i="${i}"${i === estado.index ? ' aria-current="true"' : ""}>
                <span class="music-q-num">${i === estado.index && estado.playing ? "♪" : i + 1}</span>
                <span class="music-q-text"><strong>${faixa.name}</strong><small>Afro / deep house · ${faixa.bpm} BPM</small></span>
            </button></li>`).join("");
        if (focada !== null) listaFila.querySelector(`[data-i="${focada}"]`)?.focus();
    };

    let faixaAnterior = null;
    musica?.onChange(estado => {
        if (faixaAnterior !== null && estado.index !== faixaAnterior) {
            const total = musica.tracks.length;
            sentido = (estado.index - faixaAnterior + total) % total === total - 1 ? -1 : 1;
        }
        faixaAnterior = estado.index;
        mostrarFila(estado);
        secaoProjetos.classList.toggle("is-playing", estado.playing);
        rotulo(botaoPlay, estado.playing ? "Pause music" : "Play music");

        if (estado.playing) {
            trocarTexto(subtituloAtual, textoMusica(estado));
            progresso.style.transform = `scaleX(${estado.progress})`;
        } else {
            trocarTexto(subtituloAtual, cartoes[atual].querySelector("small").textContent);
        }
    });

    const setMudo = (valor) => {
        mudo = valor;
        botaoMudo.classList.toggle("is-muted", mudo);
        rotulo(botaoMudo, mudo ? "Unmute" : "Mute");
        musica?.setMuted(mudo);
    };

    botaoMudo.addEventListener("click", () => setMudo(!mudo));

    barraVolume.addEventListener("input", () => {
        volume = barraVolume.value / 100;
        musica?.setVolume(volume);
        setMudo(volume === 0);
    });

    // lista de faixas
    const fecharFila = (devolverFoco) => {
        if (devolverFoco || fila.contains(document.activeElement)) botaoFila.focus({ preventScroll: true });
        fila.hidden = true;
        botaoFila.classList.remove("active");
        botaoFila.setAttribute("aria-expanded", "false");
    };

    botaoFila.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!fila.hidden) return fecharFila();
        fila.hidden = false;
        botaoFila.classList.add("active");
        botaoFila.setAttribute("aria-expanded", "true");
        listaFila.querySelector("[aria-current], button")?.focus({ preventScroll: true });
    });

    listaFila.addEventListener("click", (e) => {
        const linha = e.target.closest("button");
        if (!linha) return;
        e.stopPropagation();
        musica?.playIndex(+linha.dataset.i);
        fecharFila(true);
    });

    document.addEventListener("click", (e) => {
        if (!fila.hidden && !fila.contains(e.target)) fecharFila();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !fila.hidden) fecharFila(true);
    });

    // a lista fecha quando o foco sai dela
    fila.addEventListener("focusout", (e) => {
        if (!fila.hidden && e.relatedTarget && !fila.contains(e.relatedTarget) && e.relatedTarget !== botaoFila) fecharFila();
    });

    // setas do teclado mudam de projeto
    document.addEventListener("keydown", (e) => {
        const caixa = secaoProjetos.getBoundingClientRect();
        const noEcra = caixa.top < innerHeight * 0.5 && caixa.bottom > innerHeight * 0.5;
        if (!noEcra || document.body.matches(".paper-lock, .pmodal-lock, .contact-open")) return;
        if (e.target.closest("input, textarea, select, [contenteditable]")) return;
        if (e.key === "ArrowLeft") andar(-1);
        if (e.key === "ArrowRight") andar(1);
    });

    // pausa o vídeo quando a secção sai do ecrã
    new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            visivel = entrada.isIntersecting;
            secaoProjetos.classList.toggle("pm-off", !visivel);
            if (visivel && !secaoProjetos.classList.contains("mu-in")) {
                secaoProjetos.classList.add("mu-in");
                setTimeout(() => {
                    secaoProjetos.classList.add("mu-pronto");
                    cartoes.forEach(c => c.style.removeProperty("--ed"));
                }, 1200);
            }
            mostrar();
        });
    }, { threshold: 0.2 }).observe(secaoProjetos);

    // os projetos assentam à medida que o scroll sai do início
    let pedidoEntrada = false;
    let ultimaEntrada = "";
    const atualizarEntrada = () => {
        pedidoEntrada = false;
        const x = Math.min(1, Math.max(0, (innerHeight - secaoProjetos.getBoundingClientRect().top) / (innerHeight * 0.55)));
        const valor = (1 - (1 - x) * (1 - x)).toFixed(3);
        if (valor === ultimaEntrada) return;
        ultimaEntrada = valor;
        secaoProjetos.style.setProperty("--se", valor);
    };
    const pedirEntrada = () => {
        if (pedidoEntrada) return;
        pedidoEntrada = true;
        requestAnimationFrame(atualizarEntrada);
    };
    window.addEventListener("scroll", pedirEntrada, { passive: true });
    window.addEventListener("resize", pedirEntrada);
    atualizarEntrada();

    mostrar();
    pintarCds();
}


// contacto
// ======================================================
const painelContacto = document.getElementById("contactPanel");
const abaContacto = document.getElementById("contactTab");

let focoAntes = null;
const setContacto = (aberto) => {
    if (!painelContacto || (!aberto && !document.body.classList.contains("contact-open"))) return;

    document.body.classList.toggle("contact-open", aberto);
    painelContacto.setAttribute("aria-hidden", !aberto);
    abaContacto?.setAttribute("aria-expanded", aberto);

    if (aberto) {
        focoAntes = document.activeElement;
        setMenu(false);
        setTimeout(() => document.getElementById("nome")?.focus({ preventScroll: true }), 450);
    } else {
        // no telemóvel o botão está dentro do menu fechado
        const alvo = focoAntes !== document.body && focoAntes?.checkVisibility?.({ visibilityProperty: true }) ? focoAntes : botaoMenu;
        (alvo.checkVisibility?.({ visibilityProperty: true }) ? alvo : abaContacto)?.focus({ preventScroll: true });
    }
};

abaContacto?.addEventListener("click", (e) => {
    e.stopPropagation();
    setContacto(true);
});

document.getElementById("contactClose")?.addEventListener("click", () => setContacto(false));
document.getElementById("contactShade")?.addEventListener("click", () => setContacto(false));

document.querySelectorAll("[data-open-contact]").forEach(link => link.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setContacto(true);
}));

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("contact-open")) setContacto(false);
});


// entrada dos títulos: palavra e letra na horizontal
// ======================================================
// sem JS o texto está sempre visível; com movimento reduzido só há esbatimento
{
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const curva = "cubic-bezier(.22,.72,0,1)";
    const separar = (palavra) => [...palavra.childNodes].filter(no => no.nodeType === 3).flatMap(no => {
        const letras = [...no.textContent].map(c => { const i = Object.assign(document.createElement("i"), { textContent: c }); i.dataset.l = c; return i; });
        no.replaceWith(...letras);
        return letras;
    });
    // titulo principal: surge do desfoque, letra a letra, sem ressalto
    const encher = (el) => el.querySelectorAll(".kh-w").forEach((palavra, p) => separar(palavra).forEach((l, n) => {
        if (parado) return;
        const sombra = "";
        l.animate([
            { translate: "0 .12em", opacity: 0, filter: "blur(14px) " + sombra },
            { translate: "0 0", filter: "blur(0px) " + sombra }
        ], { duration: 1100, delay: p * 160 + n * 45, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
    }));
    const entrar = (el) => {
        if (el.matches(".kh-title")) { encher(el); return; }
        if (parado) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); return; }
        el.querySelectorAll(".kh-w").length || el.animate([{ translate: "64px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 875, easing: curva });
        let n = 0;
        el.querySelectorAll(".kh-w").forEach((palavra, i) => {
            palavra.animate([{ translate: "64px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 875, delay: i * 40, easing: curva, fill: "backwards" });
            [...palavra.childNodes].forEach(no => {
                if (no.nodeType !== 3) return;
                const letras = [...no.textContent].map(c => { const i = Object.assign(document.createElement("i"), { textContent: c }); i.dataset.l = c; return i; });
                no.replaceWith(...letras);
                letras.forEach(l => l.animate([{ translate: "12px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 550, delay: n++ * 20, easing: curva, fill: "backwards" }));
            });
        });
    };
    const aoVer = new IntersectionObserver((lista) => lista.forEach(x => {
        if (!x.isIntersecting) return;
        aoVer.unobserve(x.target);
        entrar(x.target);
    }), { threshold: 0.4 });
    document.querySelectorAll(".kh-title, .music-head-title, .outro-h").forEach(el => aoVer.observe(el));
}


// selo rotativo
// ======================================================
const disco = document.getElementById("disc");
if (disco && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let angulo = 0, antes = null, velocidade = 1;
    disco.addEventListener("pointerenter", () => velocidade = 2.5);
    disco.addEventListener("pointerleave", () => velocidade = 1);
    // só roda quando está no ecrã, com o separador ativo e sem um projeto aberto por cima
    let discoVisivel = true, quadroDisco = 0;
    const projetoAberto = () => document.getElementById("projFrame")?.hidden === false;
    const rodar = (t) => {
        if (!discoVisivel || document.hidden) { quadroDisco = 0; antes = null; return; }
        if (projetoAberto()) { quadroDisco = 0; antes = null; setTimeout(retomar, 400); return; }
        if (antes !== null) angulo = (angulo + Math.min(t - antes, 50) * 0.022 * (window.ArthrMusic?.state().playing ? 6 : velocidade)) % 360;
        antes = t;
        disco.firstElementChild.style.rotate = angulo + "deg";
        quadroDisco = requestAnimationFrame(rodar);
    };
    const retomar = () => { if (!quadroDisco) quadroDisco = requestAnimationFrame(rodar); };
    new IntersectionObserver(([e]) => { discoVisivel = e.isIntersecting; if (discoVisivel) retomar(); }).observe(disco);
    document.addEventListener("visibilitychange", retomar);
    retomar();
}


// transição do início ao fazer scroll
// ======================================================
const inicio = document.getElementById("inicio");

if (inicio) {
    let pedido = false;
    let ultimoValor = "";
    const elementos = inicio.querySelectorAll(".kh-screens");

    const atualizarInicio = () => {
        pedido = false;
        const p = Math.min(1, Math.max(0, scrollY / (inicio.offsetHeight * 0.9)));
        const valor = p.toFixed(3);
        if (valor === ultimoValor) return;
        ultimoValor = valor;
        elementos.forEach(el => el.style.setProperty("--hp", valor));
    };

    new IntersectionObserver((entradas) => {
        inicio.classList.toggle("kh-off", !entradas[0].isIntersecting);
    }).observe(inicio);

    window.addEventListener("scroll", () => {
        if (!pedido) {
            pedido = true;
            requestAnimationFrame(atualizarInicio);
        }
    }, { passive: true });

    atualizarInicio();
}


// final do site
// ======================================================
const final = document.getElementById("outro");

if (final) {
    const nome = final.querySelector(".outro-name");

    const ajustarNome = () => {
        nome.style.fontSize = "100px";
        const largura = nome.scrollWidth;
        if (largura) nome.style.fontSize = (100 * final.clientWidth * (innerWidth < 720 ? 0.86 : 0.62) / largura) + "px";
    };

    // cada letra entra por si
    let i = 0;
    const partir = (no) => [...no.childNodes].forEach(filho => {
        if (filho.nodeType !== 3) return partir(filho);
        filho.replaceWith(...[...filho.textContent.trim()].map(c => {
            const l = document.createElement("span");
            l.className = "ol";
            l.setAttribute("aria-hidden", "true");
            l.style.setProperty("--i", i++);
            l.textContent = c;
            return l;
        }));
    });
    partir(nome);
    final.classList.add("anima");

    ajustarNome();
    document.fonts?.ready.then(ajustarNome);
    window.addEventListener("resize", ajustarNome);

    new IntersectionObserver((entradas) => {
        final.classList.toggle("in", entradas[0].isIntersecting);
    }, { threshold: 0.15 }).observe(final);

    // a folha do final sobe por cima dos projetos
    let pedidoFinal = false;

    const atualizarFinal = () => {
        pedidoFinal = false;
        const caixa = final.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight - caixa.top) / Math.min(innerHeight * 0.7, caixa.height)));
        final.style.setProperty("--fp", p.toFixed(3));
    };

    window.addEventListener("scroll", () => {
        if (!pedidoFinal) {
            pedidoFinal = true;
            requestAnimationFrame(atualizarFinal);
        }
    }, { passive: true });

    window.addEventListener("resize", atualizarFinal);
    atualizarFinal();

    document.getElementById("outroUp")?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
}


// botão de música no disco
// ======================================================
const botaoDisco = document.getElementById("discPlay");
if (botaoDisco && window.ArthrMusic) {
    botaoDisco.addEventListener("click", () => window.ArthrMusic.toggle());
    window.ArthrMusic.onChange((estado) => {
        botaoDisco.classList.toggle("is-playing", estado.playing);
        const faixa = document.getElementById("discTrack");
        if (faixa.textContent !== estado.track) faixa.textContent = estado.track;
    });
}


// mini leitor
// ======================================================
const musicaSite = window.ArthrMusic;
const miniLeitor = document.getElementById("miniPlayer");

if (musicaSite && miniLeitor) {
    const barraLeitor = document.getElementById("pmBar");
    let barraVisivel = false;
    let fechado = false; // fechado pelo X; volta a aparecer quando a música tocar outra vez

    const sincronizar = (estado) => {
        const nomeFaixa = document.getElementById("mpTrack");
        if ((nomeFaixa.dataset.alvo ?? nomeFaixa.textContent) !== estado.track) {
            nomeFaixa.dataset.alvo = estado.track;
            baralhar(nomeFaixa, estado.track);
            const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!parado) miniLeitor.querySelector(".mp-disc").animate?.([{ scale: 0.7 }, { scale: 1 }], { duration: 450, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" });
        }
        miniLeitor.classList.toggle("is-playing", estado.playing);
        if (estado.playing) fechado = false;
        const tapado = !document.getElementById("projFrame")?.hidden || document.body.classList.contains("paper-lock");
        miniLeitor.classList.toggle("show", estado.started && !fechado && (!barraVisivel || tapado));
    };

    if (barraLeitor) {
        new IntersectionObserver((entradas) => {
            barraVisivel = entradas[0].isIntersecting;
            sincronizar(musicaSite.state());
        }, { threshold: 0.4 }).observe(barraLeitor);
    }

    musicaSite.onChange(sincronizar);
    new MutationObserver(() => sincronizar(musicaSite.state())).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    document.getElementById("mpPlay").addEventListener("click", () => musicaSite.toggle());
    document.getElementById("mpClose").addEventListener("click", () => {
        musicaSite.pause();
        fechado = true;
        sincronizar(musicaSite.state());
    });
    document.getElementById("mpNext").addEventListener("click", () => musicaSite.next());
}


// pausar animações com uma janela aberta
// ======================================================
const verificarJanelas = () => {
    const classes = document.body.classList;
    const aberta =
        classes.contains("paper-lock") ||
        classes.contains("pmodal-lock") ||
        classes.contains("contact-open") ||
        !!document.querySelector(".lightbox.active");
    classes.toggle("overlay-open", aberta);
};

new MutationObserver(verificarJanelas).observe(document.body, { attributes: true, attributeFilter: ["class"] });


// idioma
// ======================================================
const PT = {
    "skip": "Saltar para o conteúdo",
    "nav.home": "Início",
    "disc.play": "Ouvir música",
    "disc.pause": "Pausar",
    "pv.site": "Site",
    "pv.web": "App Web",
    "pv.desk": "App Desktop",
    "pv.android": "App Android",
    "pv.demo": "Demonstração",
    "ab2.p1": "Do Arthur",
    "ab2.p2": "Código",
    "ab2.p3": "Media",
    "ab2.others": "Outros",
    "kp.t1": "CRIA",
    "kp.t2": "SEJA AUTÊNTICO",
    "kp.code": "CÓDIGO",
    "kp.music": "MÚSICA",
    "kh.pull": "Puxa para saberes mais sobre mim",
    "kh.badge": "Arthur Sal · Desenvolvedor de Software",
    "kh.sub": "Sites, apps e sistemas — feitos com código e criatividade.",
    "kh.cta": "Ver projetos",
    "contact.tab": "Contacto",
    "contact.kicker": "Vamos falar",
    "contact.sub": "Tens um projeto ou uma oportunidade? Envia-me uma mensagem e eu respondo-te.",
    "nav.about": "Sobre",
    "nav.projects": "Projetos",
    "about.title": "Sobre Mim",
    "about.text": "Sou estudante de Desenvolvimento de Software, focado em programação e análise de sistemas. Gosto de juntar tecnologia e criatividade para criar projetos práticos e interessantes. Neste momento procuro oportunidades onde possa aprender, desenvolver as minhas competências e ganhar experiência na área da tecnologia.",
    "resume.title": "Currículo",
    "resume.cv": "Descarrega o meu CV para teres uma visão rápida do meu percurso, competências e experiência.",
    "resume.cvBtn": "Descarregar CV",
    "resume.gh": "Visita o meu GitHub para explorares mais projetos e tudo aquilo em que tenho trabalhado.",
    "skills.lang": "Linguagens",
    "skills.tools": "Ferramentas",
    "skills.fw": "Frameworks",
    "skills.data": "CMS e bases de dados",
    "projects.title": "Projetos Recentes",
    "pm.kicker": "Projetos",
    "pin.title": "Conheça também minha comunidade criativa",
    "pin.sub": "Um espaço para criar mood boards e colagens, partilhar, seguir outras pessoas e ouvir música enquanto crias.",
    "pin.a": "Criar",
    "pin.b": "Partilhar",
    "pin.c": "Ouvir",
    "pin.strip": 'Comunidade criativa',
    "pin.bubble": "Clica e vem conhecer!",
    "pin.visit": "Visitar o PinSpace",
    "pin.kick": "PinSpace · comunidade criativa",
    "pin.title2": '<span class="cu cu-a" data-n="Ana"><span class="sl">Conh</span>ece</span> <span class="cu cu-b" data-n="Leo">a</span> minha <em class="cx">comunidade criativa<i class="cx-rot" aria-hidden="true"></i><svg class="cx-ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6.2 1.6L10 19z"/></svg><span class="cx-re" aria-hidden="true"><b>🎨 81</b><b>🙌 53</b><b>📌 46</b></span></em>',
    "pm.sub": "Algumas coisas que construí. Escolhe um projeto e carrega em ▶ para veres os detalhes.",
    "pm.credit2": "Carrega em ▶ para ouvires música enquanto navegas",
    "card.pin": "Mood boards e colagens",
    "pv.play": "Reproduzir",
    "ab2.about": "Sobre",
    "ab2.archive": "Arquivo",
    "ab2.l1": "Sobre",
    "ab2.l2": "Competências",
    "ab2.l3": "Currículo",
    "ab2.skills": "Competências",
    "ab2.skillsSub": "Ferramentas que uso todos os dias — e continuo a aprender.",
    "ab2.f1": "Estudar",
    "ab2.f2": "Construir",
    "ab2.f3": "Repetir",
    "ab3.status": "Aberto a estágio",
    "ab3.lead": "Sou estudante de Desenvolvimento de Software. Gosto de juntar <em>tecnologia e criatividade</em> para fazer projetos práticos.",
    "ab3.base": "Base",
    "ab3.focus": "Foco",
    "ab3.systems": "Sistemas",
    "ab3.off": "Fora do código",
    "ab3.offv": "Desenho e música",
    "ab3.sk": "Ver sketchbook",
    "ab3.skp": "Colagens, desenhos e recortes. É aqui que começam muitas das ideias que depois passam para o código.",
    "ab3.of": "de",
    "ab3.drag": "arrasta para virar",
    "kp.1": "Cria coisas que<br>soam a ti",
    "kp.2": "Cada ideia começa<br>como uma batida",
    "kp.3": "Só original",
    "km.s1": "Desenvolvedor de software<br>web · apps · sistemas",
    "km.b1": "Disponível",
    "km.b2": "Para trabalhar",
    "outro.noun": "nome · desenvolvedor de software",
    "outro.h": "Design +<br>Desenvolvimento",
    "outro.p": "Estudante de Desenvolvimento de Software que cria sites, apps e sistemas. Cada projeto é uma oportunidade de fazer melhor do que o anterior.",
    "outro.social": "Redes:",
    "outro.up": "Voltar ao topo",
    "pv.close": "Fechar",
    "pv.overview": "Visão geral:",
    "pv.challenge": "O desafio:",
    "pv.built": "Feito com:",
    "pv.next": "Próximo projeto",
    "pv.prev": "Anterior",
    "pv.nextShort": "Próximo",
    "card.gc": "App Android de coleção de jogos",
    "gc.p1": "O Game Collection é uma app Android para guardar e organizar a tua coleção de videojogos, criada como projeto de estudo em Kotlin e Jetpack Compose (Material 3).",
    "gc.p2": "Adiciona jogos com capa, plataforma, género e ano, marca-os como Por Jogar, A Jogar ou Concluído, pesquisa pelo nome, guarda favoritos e muda entre modo claro e escuro — tudo fica guardado no telemóvel.",
    "gc.problem": "<strong>Problema:</strong> Acompanhar uma coleção de jogos de várias consolas acaba normalmente em notas e listas espalhadas.",
    "gc.solution": "<strong>Solução:</strong> Uma app Android simples e offline que junta todos os jogos num só sítio, com capas, estado, pesquisa e favoritos.",
    "card.fit": "Gestão de ginásios",
    "card.huroh": "Finanças, agenda e tarefas",
    "pin.p1": "Cria mood boards, vision boards e colagens — ao estilo Canva + Pinterest.",
    "pin.p2": "Um editor criativo de quadros para juntar ideias, guardar visões e partilhar com o mundo. Escolhe um modelo, arrasta formas e texto e publica o teu quadro.",
    "pin.problem": "<strong>Problema:</strong> Criar quadros visuais e colagens de ideias normalmente exige ferramentas complexas.",
    "pin.solution": "<strong>Solução:</strong> Um editor intuitivo ao estilo Canva/Pinterest para criar, guardar e partilhar mood boards e colagens diretamente no navegador.",
    "fit.p1": "O FitControl V4 é uma aplicação de gestão de ginásios desenvolvida em Python com CustomTkinter.",
    "fit.p2": "O sistema permite gerir sócios, funcionários, planos, pagamentos e presenças numa interface moderna e intuitiva — com reconhecimento facial integrado.",
    "fit.problem": "<strong>Problema:</strong> Os ginásios pequenos têm dificuldade em controlar manualmente sócios, pagamentos e acessos.",
    "fit.solution": "<strong>Solução:</strong> Um sistema de gestão completo que automatiza sócios, planos, finanças e o controlo de presenças por reconhecimento facial.",
    "contact.title": "Contacta-me",
    "contact.name": "Nome",
    "contact.msg": "Mensagem",
    "contact.send": "Enviar",
    "legal.link": "/ Privacidade e Cookies",
    "ck.settings": "/ Definições de cookies",
    "ck.text": "Aceitas cookies?",
    "ck.more": "Privacidade e Cookies",
    "ck.accept": "Sim, por favor",
    "ck.reject": "Não, obrigado",
    "form.accept": "Li e aceito a",
    "form.policy": "Política de Privacidade e Cookies",
    "form.accept2": " e concordo que os meus dados sejam usados para responder a esta mensagem.",
    "w.about.sub": "Estudante de Desenvolvimento de Software"
};

const EN = {};
document.querySelectorAll("[data-i18n]").forEach(el => EN[el.dataset.i18n] = el.textContent.trim());
document.querySelectorAll("[data-i18n-html]").forEach(el => EN[el.dataset.i18nHtml] = el.innerHTML.trim());
document.querySelectorAll("[data-i18n-ph]").forEach(el => EN[el.dataset.i18nPh] = el.placeholder);

const botaoIdioma = document.getElementById("langBtn");
const botaoIdiomaAbout = document.getElementById("langBtn2");

const setIdioma = (idioma) => {
    const textos = idioma === "pt" ? PT : EN;
    document.documentElement.lang = idioma;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        if (textos[el.dataset.i18n]) el.textContent = textos[el.dataset.i18n];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
        if (textos[el.dataset.i18nHtml]) el.innerHTML = textos[el.dataset.i18nHtml];
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
        if (textos[el.dataset.i18nPh]) el.placeholder = textos[el.dataset.i18nPh];
    });

    [botaoIdioma, botaoIdiomaAbout].forEach(botao => {
        if (!botao) return;
        botao.dataset.lang = idioma;
        botao.setAttribute("aria-label", idioma === "pt" ? "Switch to English" : "Mudar para português");
    });

    document.querySelectorAll("[aria-label]:not(.lang-btn, .kh-title, .outro-name)").forEach(el => rotulo(el));

    window.ppRefresh?.();
    try { localStorage.setItem("lang", idioma); } catch (erro) {}
};

let idiomaInicial = "en";
try { idiomaInicial = localStorage.getItem("lang") || "en"; } catch (erro) {}
setIdioma(idiomaInicial);
document.documentElement.classList.remove("pre-pt");

const trocarIdioma = () => setIdioma(botaoIdioma.dataset.lang === "pt" ? "en" : "pt");
botaoIdioma?.addEventListener("click", trocarIdioma);
botaoIdiomaAbout?.addEventListener("click", trocarIdioma);


// about (folha que se puxa de cima)
// ======================================================
const folha = document.getElementById("aboutPaper");
const papel = document.getElementById("paperSheet");
const abaAbrir = document.getElementById("aboutPull");
const abaFechar = document.getElementById("paperPull");
let esperaFolha = null;

// p: 0 = fechada, 1 = aberta
const posicaoFolha = (p, animar) => {
    papel.classList.toggle("is-anim", !!animar);
    const valor = Math.max(0, Math.min(1, p)).toFixed(4);
    papel.style.setProperty("--pp", valor);
    folha.style.setProperty("--pp", valor);
};

let origemFolha = null;
const abrirFolha = () => {
    if (!folha) return;
    if (!folha.contains(document.activeElement)) origemFolha = document.activeElement;
    setMenu(false);
    folha.classList.add("open");
    folha.setAttribute("aria-hidden", "false");
    abaAbrir?.setAttribute("aria-expanded", "true");
    document.body.classList.add("paper-lock");
    requestAnimationFrame(() => posicaoFolha(1, true));
    clearTimeout(esperaFolha);
    esperaFolha = setTimeout(() => folha.classList.add("settled"), 900);
    setTimeout(() => {
        if (document.body.classList.contains("paper-lock")) document.getElementById("paperClose")?.focus({ preventScroll: true });
    }, 700);
};

const fecharFolha = () => {
    if (!folha || !folha.classList.contains("open")) return;
    clearTimeout(esperaFolha);
    folha.classList.remove("settled");
    posicaoFolha(0, true);
    abaAbrir?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("paper-lock");
    const visivel = origemFolha && origemFolha !== document.body && origemFolha.checkVisibility({ visibilityProperty: true });
    const destino = visivel ? origemFolha : origemFolha?.closest?.(".side-nav") ? document.getElementById("menuBtn") : abaAbrir;
    destino?.focus({ preventScroll: true });

    setTimeout(() => {
        if (papel.style.getPropertyValue("--pp") === "0.0000") {
            folha.classList.remove("open");
            folha.setAttribute("aria-hidden", "true");
            papel.querySelector(".paper-scroll").scrollTop = 0;
        }
    }, 900);
};

// arrastar a aba de cima (abre) ou a de baixo (fecha)
const arrastarFolha = (aba, abrir) => {
    if (!aba) return;
    let inicioY = null;
    let mexeu = false;

    aba.addEventListener("pointerdown", (e) => {
        inicioY = e.clientY;
        mexeu = false;
        aba.setPointerCapture(e.pointerId);
        clearTimeout(esperaFolha);
        folha.classList.remove("settled");

        if (abrir) {
            folha.classList.add("open");
            folha.setAttribute("aria-hidden", "false");
            setMenu(false);
        }
    });

    aba.addEventListener("pointermove", (e) => {
        if (inicioY === null) return;
        const dy = e.clientY - inicioY;
        if (Math.abs(dy) > 4) mexeu = true;
        if (!mexeu) return;
        posicaoFolha(abrir ? dy / innerHeight : 1 + dy / innerHeight, false);
    });

    const largar = (e) => {
        if (inicioY === null) return;
        const dy = e.clientY - inicioY;
        inicioY = null;

        if (!mexeu) {
            abrir ? abrirFolha() : fecharFolha();
            return;
        }

        if (abrir) (dy > 110 ? abrirFolha : fecharFolha)();
        else (dy < -110 ? fecharFolha : abrirFolha)();
    };

    aba.addEventListener("pointerup", largar);
    aba.addEventListener("pointercancel", largar);
};

arrastarFolha(abaAbrir, true);
arrastarFolha(abaFechar, false);
// teclado (o ponteiro é tratado acima)
abaAbrir?.addEventListener("click", (e) => { if (!e.detail) abrirFolha(); });
abaFechar?.addEventListener("click", (e) => { if (!e.detail) fecharFolha(); });

document.getElementById("paperClose")?.addEventListener("click", fecharFolha);

document.getElementById("ab2Up")?.addEventListener("click", () => {
    document.querySelector(".paper-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelectorAll('.ab2-links a[href^="#"]').forEach(link => link.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelector(link.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "start" });
}));

document.querySelectorAll("[data-open-panel]").forEach(link => link.addEventListener("click", (e) => {
    e.preventDefault();
    abrirFolha();
}));

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharFolha();
});

document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const quadro = document.querySelector("#projFrame:not([hidden]) iframe");
    if (document.body.classList.contains("pmodal-lock") && quadro) { e.preventDefault(); quadro.focus(); }
    else if (document.body.classList.contains("contact-open")) prenderTab(e, painelContacto);
    else if (document.body.classList.contains("paper-lock")) prenderTab(e, folha);
});

});

// dock do topo: os ícones crescem perto do cursor (porte do Dock de 21st.dev/@ibelick, sem framer-motion)
(() => {
    const nav = document.getElementById("sideNav");
    if (!nav) return;
    const itens = [...nav.children];
    const desk = matchMedia("(min-width: 701px)"), parado = matchMedia("(prefers-reduced-motion: reduce)");
    const k = itens.map(() => 1), alvo = itens.map(() => 1);
    let mx = null, quadro = 0;
    const MAX = 0.5, RAIO = 120;
    const ciclo = () => {
        let mexe = false;
        itens.forEach((el, i) => {
            if (mx !== null) {
                const r = el.getBoundingClientRect(), c = r.left + r.width / 2;
                const t = Math.max(0, 1 - Math.abs(mx - c) / RAIO);
                alvo[i] = 1 + MAX * t * t * (3 - 2 * t);
            } else alvo[i] = 1;
            k[i] += (alvo[i] - k[i]) * 0.22;
            if (Math.abs(alvo[i] - k[i]) > 0.002) mexe = true; else k[i] = alvo[i];
            el.style.setProperty("--k", k[i].toFixed(3));
        });
        quadro = mexe || mx !== null ? requestAnimationFrame(ciclo) : 0;
    };
    const acordar = () => { if (!quadro) quadro = requestAnimationFrame(ciclo); };
    nav.addEventListener("pointermove", (e) => { if (!desk.matches || parado.matches || e.pointerType === "touch") return; mx = e.clientX; acordar(); });
    nav.addEventListener("pointerleave", () => { mx = null; acordar(); });
})();

// barrinha do topo: só aparece com a página no início
(() => {
    const r = document.getElementById("topRail");
    if (!r) return;
    const f = () => r.classList.toggle("gone", scrollY > 24);
    addEventListener("scroll", f, { passive: true });
    f();
})();

// o vídeo do PinSpace só toca quando está no ecrã
(() => {
    const v = document.getElementById("pinVideo");
    if (!v || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !document.hidden) v.play().catch(() => {});
        else v.pause();
    }, { threshold: .15 }).observe(v);
})();
