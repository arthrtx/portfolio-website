// sketchbook do "Sobre": começa fechado, abre a capa e as páginas viram de verdade (setas, miniaturas, teclado e arrastar)
(() => {
    const palco = document.getElementById("skStage");
    if (!palco) return;
    // as imagens 02 e 08 ficaram de fora a pedido; os ficheiros continuam na pasta
    const PAGINAS = [1, 3, 4, 5, 6, 7, 9, 10];
    const TOTAL = PAGINAS.length;
    const DUR = 900;
    const num = document.getElementById("skNum");
    const lista = document.getElementById("skThumbs");
    const url = (i) => `assets/sketch/${String(PAGINAS[i]).padStart(2, "0")}.jpg`;
    const parado = matchMedia("(prefers-reduced-motion: reduce)");
    let atual = -1; // -1 = fechado, mostra a capa
    let ocupado = false;

    palco.innerHTML =
        '<div class="bk-e"></div><div class="bk-d"></div>' +
        '<div class="bk-folha"><div class="bk-fr"></div><div class="bk-ve"></div></div>';
    const [esq, dir, folha] = palco.children;
    const [frente, verso] = folha.children;

    const CAPA = '<div class="bk-capa"><i></i><small>arthr.tx</small><b>Sketch<em>book</em></b><span>01 — ' + String(TOTAL).padStart(2, "0") + '</span></div>';

    // uma metade (lado "e" ou "d") da página i; -1 = capa (só existe do lado direito)
    const pintar = (el, i, lado) => {
        el.classList.remove("vazio");
        el.style.backgroundImage = "";
        el.innerHTML = "";
        if (i < 0) {
            if (lado === "d") el.innerHTML = CAPA; else el.classList.add("vazio");
            return;
        }
        el.style.backgroundImage = `url("${url(i)}")`;
        el.style.backgroundPosition = lado === "e" ? "0 0" : "100% 0";
    };

    const miniaturas = PAGINAS.map((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.style.backgroundImage = `url("${url(i)}")`;
        b.setAttribute("aria-label", `Page ${i + 1}`);
        b.addEventListener("click", () => ir(i));
        lista.append(b);
        return b;
    });

    const marcar = (i) => {
        num.textContent = i < 0 ? "—" : String(i + 1).padStart(2, "0");
        miniaturas.forEach((b, n) => b.classList.toggle("on", n === i));
        if (i < 0) return;
        const m = miniaturas[i];
        // só a lista das miniaturas mexe; scrollIntoView também rolava a folha do "Sobre"
        lista.scrollTo({ top: m.offsetTop - lista.offsetTop - 8, left: m.offsetLeft - lista.offsetLeft - 8, behavior: "smooth" });
    };

    const assentar = (b) => {
        pintar(esq, b, "e");
        pintar(dir, b, "d");
        folha.classList.remove("on", "volta");
        folha.style.transition = "none";
        folha.style.transform = "";
        palco.classList.toggle("fechado", b < 0);
        atual = b;
        ocupado = false;
    };

    const preparar = (b, frentePara) => {
        folha.classList.toggle("volta", !frentePara);
        if (frentePara) {
            pintar(esq, atual, "e"); pintar(dir, b, "d");
            pintar(frente, atual, "d"); pintar(verso, b, "e");
        } else {
            pintar(esq, b, "e"); pintar(dir, atual, "d");
            pintar(frente, atual, "e"); pintar(verso, b, "d");
        }
        folha.style.transition = "none";
        folha.style.transform = "rotateY(0deg)";
        folha.classList.add("on");
        palco.classList.toggle("fechado", b < 0);
    };

    // vira uma folha de a para b: para a frente é a metade direita que passa, para trás a esquerda
    const ir = (b) => {
        if (ocupado || b === atual || b < -1 || b >= TOTAL) return;
        const frentePara = b > atual;
        marcar(b);
        if (parado.matches) { assentar(b); return; }
        ocupado = true;
        preparar(b, frentePara);
        void folha.offsetWidth;
        folha.style.transition = `transform ${DUR}ms cubic-bezier(.6, .02, .25, 1)`;
        folha.style.transform = `rotateY(${frentePara ? -180 : 180}deg)`;
        setTimeout(() => assentar(b), DUR + 30);
    };

    const proxima = () => ir(atual + 1 >= TOTAL ? 0 : atual + 1);
    const anterior = () => ir(atual - 1);

    // pegar na página e arrastar: a folha acompanha o ponteiro e, ao largar, termina de virar ou volta
    let g = null; // gesto em curso
    const alvoDe = (lado) => lado === "d" ? (atual + 1 >= TOTAL ? 0 : atual + 1) : atual - 1;
    palco.addEventListener("pointerdown", (e) => {
        if (ocupado || (e.pointerType === "mouse" && e.button !== 0)) return;
        const r = palco.getBoundingClientRect();
        const lado = e.clientX > r.left + r.width / 2 ? "d" : "e";
        if (lado === "e" && atual < 0) return;
        g = { x0: e.clientX, lado, r, ativo: false, p: 0, b: alvoDe(lado), id: e.pointerId };
    });
    palco.addEventListener("pointermove", (e) => {
        if (!g || e.pointerId !== g.id) return;
        const dx = e.clientX - g.x0, frentePara = g.lado === "d";
        const sentido = frentePara ? -dx : dx;
        if (!g.ativo) {
            if (sentido < 6) return;
            g.ativo = true; ocupado = true;
            palco.setPointerCapture(g.id);
            palco.classList.add("pegado");
            preparar(g.b, frentePara);
        }
        g.p = Math.max(0, Math.min(1, sentido / (g.r.width * .55)));
        folha.style.transition = "none";
        folha.style.transform = `rotateY(${(frentePara ? -180 : 180) * g.p}deg)`;
    });
    const largar = (e) => {
        if (!g || e.pointerId !== g.id) return;
        const s = g; g = null;
        palco.classList.remove("pegado");
        if (!s.ativo) { if (atual < 0 && s.lado === "d") ir(0); return; }
        const completa = s.p > .35, frentePara = s.lado === "d";
        if (completa) marcar(s.b);
        palco.classList.toggle("fechado", completa ? s.b < 0 : atual < 0);
        const fim = completa ? (frentePara ? -180 : 180) : 0, resto = completa ? 1 - s.p : s.p;
        folha.style.transition = `transform ${Math.max(220, DUR * resto)}ms cubic-bezier(.3, .6, .3, 1)`;
        folha.style.transform = `rotateY(${fim}deg)`;
        setTimeout(() => assentar(completa ? s.b : atual), Math.max(220, DUR * resto) + 30);
    };
    palco.addEventListener("pointerup", largar);
    palco.addEventListener("pointercancel", largar);
    palco.addEventListener("dragstart", (e) => e.preventDefault());

    palco.tabIndex = 0;
    palco.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || (e.key === "Enter" && atual < 0)) proxima();
        if (e.key === "ArrowLeft") anterior();
    });

    // as outras páginas carregam quando o caderno aparece
    new IntersectionObserver(([e], o) => {
        if (!e.isIntersecting) return;
        for (let i = 0; i < TOTAL; i++) new Image().src = url(i);
        o.disconnect();
    }).observe(palco);

    // o botão "Ver sketchbook" desce até ao caderno dentro da folha
    document.querySelectorAll('.ab3-btns a[href^="#"]').forEach(a => a.addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelector(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));

    assentar(-1);
    marcar(-1);
    // só depois do 1.º desenho: sem isto a capa deslizava até ao centro ao carregar
    requestAnimationFrame(() => requestAnimationFrame(() => palco.classList.add("anima")));
})();
