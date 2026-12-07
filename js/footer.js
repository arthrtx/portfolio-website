// fundo do rodapé: halftone em WebGL (shader do componente Halftone Flow), pausa fora do ecrã
(() => {
    const rodape = document.getElementById("outro");
    if (!rodape) return;
    const tela = document.createElement("canvas");
    tela.className = "outro-fundo";
    tela.setAttribute("aria-hidden", "true");
    rodape.prepend(tela);
    const gl = tela.getContext("webgl");
    if (!gl) return;

    const vs = "attribute vec4 aVertexPosition; void main() { gl_Position = aVertexPosition; }";
    const fs = `
        precision highp float;
        uniform vec2 u_resolution;
        uniform float u_time;
        mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution.xy;
            vec2 p = uv * 2.0 - 1.0;
            p.x *= u_resolution.x / u_resolution.y;
            vec2 flow_uv = p;
            float time = u_time * 0.4;
            for (float i = 1.0; i < 4.0; i++) {
                flow_uv *= rot(time * 0.1);
                flow_uv.x += sin(flow_uv.y * 2.0 * i + time) * 0.5;
                flow_uv.y += cos(flow_uv.x * 1.5 * i - time * 0.8) * 0.5;
            }
            float intensity = sin(flow_uv.x * 2.0 + flow_uv.y * 3.0) * 0.5 + 0.5;
            vec3 col_dark = vec3(0.0, 0.0, 0.02);
            vec3 col_red = vec3(0.18, 0.24, 0.34);
            vec3 col_bright = vec3(0.33, 0.45, 0.66);
            vec3 fluid_color = mix(col_dark, col_red, smoothstep(0.2, 0.6, intensity));
            fluid_color = mix(fluid_color, col_bright, smoothstep(0.7, 1.0, intensity));
            float gridSize = 6.0;
            vec2 cell_uv = fract(gl_FragCoord.xy / gridSize) - 0.5;
            float dist = length(cell_uv);
            float radius = intensity * 0.45;
            float dot_mask = smoothstep(radius, radius - 0.1, dist);
            vec3 final_color = mix(vec3(0.0), fluid_color, dot_mask);
            final_color += fluid_color * 0.15;
            gl_FragColor = vec4(final_color, 1.0);
        }`;
    const compilar = (tipo, fonte) => {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, fonte);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const v = compilar(gl.VERTEX_SHADER, vs), f = compilar(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "aVertexPosition");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_resolution"), uTempo = gl.getUniformLocation(prog, "u_time");

    const parado = matchMedia("(prefers-reduced-motion: reduce)");
    const inicio = performance.now();
    let quadro = 0, visivel = false;

    const desenhar = () => {
        gl.uniform2f(uRes, tela.width, tela.height);
        gl.uniform1f(uTempo, parado.matches ? 4 : (performance.now() - inicio) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const ciclo = () => {
        desenhar();
        quadro = visivel && !parado.matches ? requestAnimationFrame(ciclo) : 0;
    };
    const medir = () => {
        const w = Math.max(1, Math.round(rodape.clientWidth)), h = Math.max(1, Math.round(rodape.clientHeight));
        if (tela.width === w && tela.height === h) return;
        tela.width = w;
        tela.height = h;
        gl.viewport(0, 0, w, h);
        desenhar();
    };
    new ResizeObserver(medir).observe(rodape);
    new IntersectionObserver(([e]) => {
        visivel = e.isIntersecting;
        if (visivel && !quadro) quadro = requestAnimationFrame(ciclo);
    }).observe(rodape);
    medir();
})();
