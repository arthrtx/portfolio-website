// boneco do Sobre: a cabeça balança e inclina para o ponteiro (cada linha desliza na horizontal, sem sobreposição); o corpo e o braço ficam parados
(() => {
    const img = document.querySelector("img.ab3-boneco");
    if (!img) return;
    const parado = matchMedia("(prefers-reduced-motion: reduce)");
    const tela = document.createElement("canvas");
    const ctx = tela.getContext("2d");
    // medidas em píxeis de boneco-corpo.png: a mão fica à esquerda de 335 acima de 56; abaixo, o braço fica à esquerda de 235
    const QUEIXO = 275, GOLA = 345, EIXO_Y = 330;
    const GRAU = Math.PI / 180;
    let quadro = 0, visivel = false, alvo = 0, atual = 0;

    const desenhar = (t) => {
        const a = (parado.matches ? 0 : 1.1 * GRAU * (.6 * Math.sin(t / 1500) + .4 * Math.sin(t / 650))) + atual;
        const W = tela.width;
        ctx.clearRect(0, 0, W, tela.height);
        ctx.drawImage(img, 0, GOLA, W, tela.height - GOLA, 0, GOLA, W, tela.height - GOLA);
        for (let y = 0; y < GOLA; y++) {
            const p = Math.min(1, (GOLA - y) / (GOLA - QUEIXO));
            const dx = -(y - EIXO_Y) * a * p * p * (3 - 2 * p);
            const alto = y >= 165, xl = alto ? 235 : y < 44 ? 327 : y < 70 ? 290 : 235;
            ctx.clearRect(0, y, W, 1);
            // abaixo do ombro o ombro estica em vez de rasgar: o lado esquerdo alarga de 0 até à linha movida
            if (alto) ctx.drawImage(img, 0, y, xl, 1, 0, y, Math.max(1, xl + dx), 1);
            else ctx.drawImage(img, 0, y, xl, 1, 0, y, xl, 1);
            ctx.drawImage(img, xl, y, W - xl, 1, xl + dx, y, W - xl, 1);
        }
    };
    const ciclo = (t) => {
        atual += (alvo - atual) * .1;
        desenhar(t);
        quadro = visivel && !parado.matches ? requestAnimationFrame(ciclo) : 0;
    };
    const acordar = () => { if (!quadro) quadro = requestAnimationFrame(ciclo); };

    const iniciar = () => {
        tela.width = img.naturalWidth;
        tela.height = img.naturalHeight;
        tela.className = img.className;
        tela.setAttribute("aria-hidden", "true");
        img.after(tela);
        img.style.visibility = "hidden";
        desenhar(0);
        new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acordar(); }).observe(tela);
        addEventListener("pointermove", (e) => {
            const r = tela.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight) return;
            const dx = e.clientX - (r.left + r.width * .62);
            alvo = Math.max(-1, Math.min(1, dx / 350)) * 2 * GRAU;
            acordar();
        }, { passive: true });
    };
    img.complete && img.naturalWidth ? iniciar() : img.addEventListener("load", iniciar, { once: true });
})();
