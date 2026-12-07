// aviso de cookies: aparece até haver escolha; a escolha fica guardada e pode ser mudada no rodapé
(() => {
    const CHAVE = "cookies_v1";
    const aviso = document.getElementById("ckBanner");
    if (!aviso) return;
    const ler = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
    const guardar = (v) => {
        try { localStorage.setItem(CHAVE, v); } catch (e) {}
        // ao aceitar, o cookie é comido de uma vez antes de o aviso fechar
        if (v === "todos" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            aviso.classList.add("comido");
            setTimeout(() => { aviso.hidden = true; aviso.classList.remove("comido"); }, 650);
        } else aviso.hidden = true;
    };
    document.getElementById("ckAceitar").addEventListener("click", () => guardar("todos"));
    document.getElementById("ckRecusar").addEventListener("click", () => guardar("necessarios"));
    document.getElementById("ckReabrir")?.addEventListener("click", () => { aviso.hidden = false; document.getElementById("ckAceitar").focus(); });
    aviso.hidden = ler() !== null;
})();
