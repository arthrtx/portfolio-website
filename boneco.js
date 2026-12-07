// boneco do início: os olhos seguem o ponteiro e a cabeça balança de leve; o corpo fica parado
(() => {
    const tela = document.getElementById("boneco");
    if (!tela) return;
    const saida = tela.getContext("2d");
    // o boneco parado (com os olhos) é montado aqui e depois copiado com a cabeça inclinada
    const folha = document.createElement("canvas");
    const ctx = folha.getContext("2d");
    const img = new Image();
    const parado = matchMedia("(prefers-reduced-motion: reduce)");

    // medidas em píxeis de assets/img/boneco.png: íris e abertura de cada olho
    const OLHOS = [
        { cx: 238.7, cy: 194.2, r: 12.4, sx: 224, sy: 179,
          forma: [[214.7,195.3],[220,191.3],[227.5,188.3],[238.3,187],[247.5,188.7],[254.2,191.3],[258,194.7],[250,199.7],[240,203.3],[228.3,203.7],[220,200.8]] },
        { cx: 329.3, cy: 182.5, r: 12.4, sx: 314, sy: 167,
          forma: [[308,187],[313.3,182],[320,177.5],[330,175.3],[340.8,175.8],[348.3,177.5],[353.7,180],[348.3,185.8],[338.3,190.5],[326.7,191.7],[315,190.3]] },
    ];

    // a imagem vem com o dobro dos píxeis; as medidas continuam nas da imagem de 602px
    const W = 602, H = 598;
    let S = 1;
    let x = 0, y = 0, ax = 0, ay = 0, quadro = 0;
    // a mesma íris nos dois olhos; a base é o boneco sem elas
    const iris = new Image();

    const olho = ({ sx, sy, forma }) => {
        ctx.save();
        ctx.beginPath();
        forma.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(iris, sx + x * 6, sy + y * (y < 0 ? 2 : 3), 30, 30);
        ctx.restore();
    };

    // pescoço: acima de QUEIXO a cabeça roda inteira, abaixo de GOLA nada mexe.
    // QUEIXO fica acima do capuz, para os cantos do capuz não rodarem com a cabeça
    const QUEIXO = 336, GOLA = 398, EIXO = { x: 295, y: 372 };
    const ANGULO = 1.6 * Math.PI / 180;
    let tempo = 0, visivel = true;

    const faixa = (topo, alto, a) => {
        saida.save();
        saida.scale(S, S);
        saida.translate(EIXO.x, EIXO.y);
        saida.rotate(a);
        saida.translate(-EIXO.x, -EIXO.y);
        saida.drawImage(folha, 0, topo * S, folha.width, alto * S, 0, topo, W, alto);
        saida.restore();
    };

    // a parte de baixo (abaixo de GOLA) nunca mexe: desenha-se uma vez, já com o desvanecer da base,
    // e em cada frame só se refaz a cabeça e o pescoço
    const corpo = () => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, folha.width, folha.height);
        ctx.setTransform(S, 0, 0, S, 0, 0);
        ctx.drawImage(img, 0, 0, W, H);
        saida.clearRect(0, 0, tela.width, tela.height);
        saida.drawImage(folha, 0, GOLA * S, folha.width, folha.height - GOLA * S, 0, GOLA * S, folha.width, folha.height - GOLA * S);
        // o mesmo desvanecer que a máscara CSS fazia (de 88% a 100% da altura)
        const g = saida.createLinearGradient(0, tela.height * .88, 0, tela.height);
        g.addColorStop(0, "#000");
        g.addColorStop(1, "rgba(0,0,0,0)");
        saida.save();
        saida.globalCompositeOperation = "destination-in";
        saida.fillStyle = g;
        saida.fillRect(0, 0, tela.width, tela.height); // destination-in apaga o que fica fora do retângulo, por isso cobre tudo
        saida.restore();
    };

    const desenhar = () => {
        const topo = GOLA * S;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, folha.width, topo);
        ctx.setTransform(S, 0, 0, S, 0, 0);
        ctx.drawImage(img, 0, 0, img.width, topo, 0, 0, W, GOLA);
        OLHOS.forEach(olho);
        // duas ondas de períodos diferentes, para não parecer um metrónomo
        const a = parado.matches ? 0 : ANGULO * (.7 * Math.sin(tempo / 1100) + .3 * Math.sin(tempo / 470));
        saida.clearRect(0, 0, tela.width, topo);
        // entre QUEIXO e GOLA cada linha só desliza na horizontal: sem sobreposição nem frestas
        for (let r = QUEIXO * S; r < topo; r++) {
            const t = r / S, p = (GOLA - t) / (GOLA - QUEIXO);
            const dx = -(t - EIXO.y) * a * p * p * (3 - 2 * p) * S;
            saida.drawImage(folha, 0, r, folha.width, 1, dx, r, folha.width, 1);
        }
        faixa(0, QUEIXO + 2, a);
    };

    const ciclo = (agora) => {
        tempo = agora;
        const k = parado.matches ? 1 : 0.18;
        x += (ax - x) * k;
        y += (ay - y) * k;
        desenhar();
        // fora do ecrã pára; com movimento reduzido só desenha até o olhar chegar
        const falta = Math.abs(ax - x) + Math.abs(ay - y) > 0.005;
        quadro = visivel && (!parado.matches || falta) ? requestAnimationFrame(ciclo) : 0;
        // com um projeto aberto por cima o boneco não se vê: pára e volta a ver daqui a pouco
        if (quadro && projetoAberto()) { cancelAnimationFrame(quadro); quadro = 0; setTimeout(acordar, 500); }
    };
    const projetoAberto = () => document.getElementById("projFrame")?.hidden === false;
    const acordar = () => { if (img.width && !quadro) quadro = requestAnimationFrame(ciclo); };

    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acordar(); }).observe(tela);

    const carregar = (el, nome) => new Promise((ok) => {
        el.onload = ok;
        el.src = "assets/img/" + nome + ".png?v=119";
    });
    Promise.all([carregar(img, "boneco-base@2x"), carregar(iris, "boneco-iris")]).then(() => {
        S = img.width / W;
        tela.width = folha.width = img.width;
        tela.height = folha.height = img.height;
        corpo();
        desenhar();
        acordar();
        tela.classList.add("pronto");
    });

    addEventListener("pointermove", (e) => {
        const r = tela.getBoundingClientRect();
        if (!img.width || r.bottom < 0 || r.top > innerHeight) return;
        const dx = e.clientX - (r.left + r.width * 0.47);
        const dy = e.clientY - (r.top + r.height * 0.32);
        // direção do cursor, com amplitude cheia a partir de ~220px
        const f = Math.max(220, Math.hypot(dx, dy));
        ax = dx / f;
        ay = dy / f;
        acordar();
    }, { passive: true });
})();
