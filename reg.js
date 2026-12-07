/* desloca "portfolio" ate o ultimo o ficar em parte atras do boneco */
(function () {
  // [altura relativa no boneco, borda esquerda do contorno relativa a largura] medido em assets/img/boneco.png
  var edge = [[.1,.362],[.15,.321],[.2,.307],[.3,.316],[.35,.297],[.4,.297],[.45,.331],[.5,.36],[.55,.38],[.6,.311],[.65,.252],[.75,.216],[.85,.11],[.95,.056]];
  function borda(y) {
    y = Math.min(.95, Math.max(.1, y));
    var i = 1;
    while (i < edge.length - 1 && edge[i][0] < y) i++;
    var p = edge[i - 1], q = edge[i];
    return p[1] + (q[1] - p[1]) * (y - p[0]) / (q[0] - p[0]);
  }
  function place() {
    var w = document.querySelectorAll('.kh-title .kh-w')[1], c = document.getElementById('boneco');
    if (!w || !c) return;
    var l = w.querySelectorAll('i[data-l]');
    if (!l.length) return;
    w.style.marginLeft = '';
    if (!matchMedia('(min-width: 801px)').matches) return;
    var o = l[l.length - 1], r = o.getBoundingClientRect(), wr = w.getBoundingClientRect(), b = c.getBoundingClientRect();
    // offset* ignora a animacao de entrada; o centro do o fica logo dentro do contorno do boneco
    var meio = wr.top + w.clientTop + o.offsetTop + o.offsetHeight * .55;
    var alvo = b.left + borda((meio - b.top) / b.height) * b.width;
    var centro = wr.left + w.clientLeft + o.offsetLeft + o.offsetWidth * .6;
    var atual = parseFloat(getComputedStyle(w).marginLeft);
    w.style.marginLeft = Math.max(0, atual + alvo - centro) + 'px';
  }
  addEventListener('resize', place);
  addEventListener('load', function () { place(); setTimeout(place, 300); setTimeout(place, 2200); document.fonts.ready.then(place); });
})();
