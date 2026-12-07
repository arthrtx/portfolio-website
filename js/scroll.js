// scroll com peso: só roda do rato / trackpad; toque e teclado ficam nativos.
// Serve a página e a folha do Sobre (.paper-scroll) com o mesmo andamento.
(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const PESO = 0.5;      // menor = mais duro
    const SUAVE = 0.13;     // menor = desliza mais

    // um deslizador por superfície rolável; `el()` devolve o elemento que rola (a página usa o documento)
    const criar = (el) => {
        let alvo = 0, atual = 0, quadro = 0, antes = 0, posto = 0;
        const pos = () => el().scrollTop;
        const ir = (y) => { el().scrollTo({ top: y, behavior: "instant" }); };
        const max = () => el().scrollHeight - el().clientHeight;
        const parar = () => { cancelAnimationFrame(quadro); quadro = 0; };
        const passo = (agora) => {
            // outro código rolou (âncora, "voltar ao topo"): larga
            if (Math.abs(pos() - posto) > 2) { quadro = 0; return; }
            const k = 1 - Math.pow(1 - SUAVE, Math.min(agora - antes, 64) / 16.7);
            antes = agora;
            atual += (alvo - atual) * k;
            const fim = Math.abs(alvo - atual) < 0.5;
            ir(fim ? alvo : atual);
            posto = pos();
            quadro = fim ? 0 : requestAnimationFrame(passo);
        };
        const empurrar = (e) => {
            if (!quadro) alvo = atual = posto = pos();
            const unidade = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el().clientHeight : 1;
            alvo = Math.max(0, Math.min(max(), alvo + Math.max(-180, Math.min(180, e.deltaY * unidade)) * PESO));
            if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); }
        };
        return { parar, empurrar };
    };
    const pagina = criar(() => document.scrollingElement);
    const folha = criar(() => document.querySelector(".paper-scroll"));

    // há outro elemento rolável entre o alvo e `limite` (exclusive)?
    const rolaPorDentro = (el, limite) => {
        for (; el && el !== limite && el !== document.body && el !== document.documentElement; el = el.parentElement) {
            if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
        }
        return false;
    };

    addEventListener("wheel", (e) => {
        const vertical = Math.abs(e.deltaX) <= Math.abs(e.deltaY);
        const dentro = e.target.closest?.(".paper-scroll");
        if (dentro) {
            if (e.defaultPrevented || e.ctrlKey || !vertical || rolaPorDentro(e.target, dentro)) { folha.parar(); return; }
            e.preventDefault();
            folha.empurrar(e);
            return;
        }
        const preso = getComputedStyle(document.body).overflowY === "hidden";
        if (e.defaultPrevented || e.ctrlKey || preso || !vertical || rolaPorDentro(e.target, null)) {
            pagina.parar();
            return;
        }
        e.preventDefault();
        pagina.empurrar(e);
    }, { passive: false });

    // cliques e teclas retomam o controlo
    addEventListener("pointerdown", () => { pagina.parar(); folha.parar(); }, { passive: true });
    addEventListener("keydown", () => { pagina.parar(); folha.parar(); });
})();
