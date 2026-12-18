/* QualiBlocos · app (rotas, catálogo, 3D, calculadora, orçamento, PJ, mapa) */
(function () {
  'use strict';
  var WA = '5583996194051';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wa = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GL = (function () { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } })();
  var glLoading = null;
  function loadGL(cb) {
    if (window.QB3D) return cb();
    if (!glLoading) glLoading = new Promise(function (ok, ko) {
      var s1 = document.createElement('script'); s1.src = 'js/three.min.js';
      s1.onload = function () { var s2 = document.createElement('script'); s2.src = 'js/qb3d.js'; s2.onload = ok; s2.onerror = ko; document.head.appendChild(s2); };
      s1.onerror = ko; document.head.appendChild(s1);
    });
    glLoading.then(cb, function () { GL = false; });
  }
  var V = '<span class="val">validar</span>';
  // ---------------- dados da empresa: preencher só com o que a QualiBlocos confirmar
  var INFO = {
    endereco: 'Rua RO PB-004, s/n, Quadra 0, Lote Gleba 02, Galpão 01, Centro, Santa Rita - PB, 58300-970',
    horario: '',
    resposta: '',       // ex.: 'Em dia útil, normalmente no mesmo dia.'
    pagamento: '',      // ex.: 'Pix, cartão e boleto para empresas.'        // ex.: 'Seg. a sex., 7h às 17h · sáb., 7h às 11h'
    cidades: [],        // entrega confirmada pela fábrica, ex.: [{ nome: 'Santa Rita', prazo: '' }, { nome: 'João Pessoa', prazo: '' }]
    frete: '',          // como o frete é calculado, ex.: 'Por carga e distância até a obra.'
    carregamento: '',   // horário de carregamento para retirada, ex.: 'Seg. a sex., 7h às 16h'
    depoimentos: []     // { nome, obra, texto } — só com autorização do cliente
  };
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(INFO.endereco);
  document.querySelectorAll('[data-maps]').forEach(function (a) { a.href = MAPS; a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-info]').forEach(function (el) { var v = INFO[el.dataset.info]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-if]').forEach(function (el) { var v = INFO[el.dataset.if]; if (!v || (v.length === 0)) el.hidden = true; });
  function ic(id, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '"><use href="#i-' + id + '"/></svg>'; }

  // ---------------- produtos (medidas do catálogo da QualiBlocos — validar)
  var PROD = {
    est14: { slug: 'bloco-estrutural', name: 'Bloco estrutural', fam: 'Família 14', L: 39, A: 19, W: 14, img: 'img/p-est14.webp', photo: 'img/i-est.webp', use: 'img/i-parede-est.webp', big: true,
      desc: 'Para paredes que sustentam o peso da laje e do telhado, na alvenaria estrutural.',
      chips: ['Alvenaria estrutural', 'Paredes de carga', 'Casas e prédios'],
      what: 'Bloco vazado de 14 cm de largura. Na alvenaria estrutural, a própria parede faz o papel de pilar e viga e recebe o peso da laje e da cobertura.',
      uses: ['Casas e prédios em alvenaria estrutural', 'Paredes indicadas como estruturais no projeto', 'Obras que querem reduzir fôrmas, pilares e vigas'],
      build: ['Assentado com junta de argamassa de cerca de 1 cm', 'Os vazados verticais podem receber graute e armadura, conforme o projeto', 'Combina com a canaleta 14 para vergas e cintas'],
      warn: 'A classe e a resistência do bloco são definidas pelo projeto estrutural. Siga o que o engenheiro especificou.',
      rel: ['can14', 'ved09', 'cob'] },
    ved09: { slug: 'bloco-de-vedacao', name: 'Bloco de vedação', fam: 'Família 09', L: 39, A: 19, W: 9, img: 'img/p-ved09.webp', photo: 'img/i-ved.webp', use: 'img/i-muro.webp',
      desc: 'Para paredes de fechamento, em casas com pilares e vigas de concreto.',
      chips: ['Paredes de fechamento', 'Divisórias', 'Reformas'],
      what: 'Bloco vazado de 9 cm de largura para paredes que só fecham e dividem os ambientes. Quem segura o peso da casa são os pilares e vigas.',
      uses: ['Casas com estrutura de pilares e vigas de concreto', 'Paredes internas, divisórias e fechamentos', 'Reformas e ampliações'],
      build: ['Assentado com junta de argamassa de cerca de 1 cm', 'Mais leve e rápido de assentar que o estrutural', 'Combina com a canaleta 09 para vergas e cintas'],
      warn: 'Não use bloco de vedação em parede que sustenta laje. Para isso, use o bloco estrutural.',
      rel: ['can09', 'est14', 'cob'] },
    can09: { slug: 'canaletas', name: 'Canaleta 09', fam: 'Canaleta', L: 30, A: 19, W: 9, img: 'img/p-can09.webp', hidden: true,
      desc: 'Peça em U para vergas e cintas em paredes de bloco de 09.', chips: ['Vergas', 'Contravergas', 'Cintas'], rel: [] },
    can14: { slug: 'canaletas', name: 'Canaletas', fam: 'Canaleta 09 e 14', L: 30, A: 19, W: 14, img: 'img/p-can14.webp', photo: 'img/i-can.webp',
      desc: 'Peças em U que formam vergas, contravergas e cintas dentro da parede.',
      chips: ['Vergas', 'Contravergas', 'Cinta de amarração'],
      what: 'Peça em formato de U. Assentada na parede, forma a fôrma da verga, da contraverga ou da cinta, que depois recebe concreto e ferro.',
      uses: ['Verga em cima de portas e janelas', 'Contraverga embaixo de janelas', 'Cinta de amarração no topo das paredes'],
      build: ['Canaleta 09 acompanha o bloco de vedação; canaleta 14, o bloco estrutural', 'Preenchida com concreto e armadura, conforme o projeto', 'Dispensa fôrma de madeira para vergas e cintas'],
      warn: 'Use sempre a canaleta da mesma largura do bloco da parede.',
      rel: ['est14', 'ved09', 'cob'] },
    cob: { slug: 'cobogos', name: 'Cobogós', fam: 'Elemento vazado', L: 40, A: 40, W: 7, img: '', photo: 'img/i-cob.webp',
      desc: 'Elementos vazados de concreto que deixam passar ar e luz. Diversos modelos.',
      chips: ['Ventilação', 'Fachadas', 'Muros'],
      what: 'Elemento vazado de concreto que ventila, deixa a luz entrar e dá desenho à parede. A fábrica tem diversos modelos: peça os disponíveis pelo WhatsApp.',
      uses: ['Muros e fachadas com ventilação', 'Áreas de serviço e lavanderias', 'Divisórias que deixam passar luz'],
      build: ['Assentado com argamassa, como o bloco', 'Pode receber pintura própria para concreto', 'Peça de fechamento: não recebe carga'],
      warn: 'Cobogó não sustenta peso e não substitui o bloco em parede de carga.',
      rel: ['ved09', 'est14', 'can14'] }
  };
  var ORDER = ['est14', 'ved09', 'can14', 'cob'];
  // ficha técnica: só dados já validados no site (peso e resistência ficam fora até haver laudo)
  var FICHA = {
    est14: [['Medida', '<span data-fmed>14 × 19 × 39 cm</span> ' + V], ['Função', 'Alvenaria estrutural e paredes de carga: sustenta laje e telhado'], ['Onde usar', 'Casas e prédios em alvenaria estrutural'], ['Canaleta que combina', '<a href="#canaletas">Canaleta 14</a>'], ['Rendimento aproximado', '12,5 blocos por m² com junta de 1 cm. Some 5% de sobra para quebra.'], ['Atenção', 'Classe e resistência conforme o projeto do engenheiro.', 'att']],
    ved09: [['Medida', '<span data-fmed>09 × 19 × 39 cm</span> ' + V], ['Função', 'Fechamento e divisórias em casas com pilares e vigas'], ['Onde usar', 'Paredes internas, fechamentos, muros e reformas'], ['Canaleta que combina', '<a href="#canaletas">Canaleta 09</a>'], ['Rendimento aproximado', '12,5 blocos por m² com junta de 1 cm. Some 5% de sobra para quebra.'], ['Atenção', 'Nunca em parede que sustenta laje.', 'att']],
    can14: [['Medida', '<span data-fmed>09 ou 14 × 19 × 30 cm</span>'], ['Função', 'Vergas, contravergas e cintas de amarração'], ['Onde usar', 'Em cima de portas e janelas, embaixo de janelas e no topo das paredes'], ['Largura', 'Acompanha a do bloco: 14 com o estrutural, 09 com o de vedação'], ['Rendimento aproximado', '3,2 peças por metro de cinta ou verga']],
    cob: [['Medida', 'Diversos modelos. Medidas no catálogo da fábrica'], ['Função', 'Ventilação e entrada de luz, com desenho na parede'], ['Onde usar', 'Muros, fachadas, áreas de serviço e divisórias'], ['Atenção', 'Não sustenta peso e não substitui o bloco em parede de carga.', 'att']]
  };
  var WAMSG = {
    est14: 'Olá, quero orçamento do bloco estrutural 14 x 19 x 39 cm para minha obra.',
    ved09: 'Olá, quero orçamento do bloco de vedação 09 x 19 x 39 cm para minha obra.',
    can14: 'Olá, quero orçamento da canaleta 14 x 19 x 30 cm para minha obra.',
    can09: 'Olá, quero orçamento da canaleta 09 x 19 x 30 cm para minha obra.',
    cob: 'Olá, quero orçamento de cobogó de concreto para minha obra. Quais modelos vocês têm?'
  };
  var BY_SLUG = {}; ORDER.forEach(function (k) { BY_SLUG[PROD[k].slug] = k; });
  function dimTxt(p) { return (p.W < 10 ? '0' : '') + p.W + ' × ' + p.A + ' × ' + p.L + ' cm'; }

  // ---------------- cards
  function card(k, big) {
    var p = PROD[k], dm = k === 'can14' ? '09 ou 14 × 19 × 30 cm' : k === 'cob' ? 'Medidas por modelo' : dimTxt(p);
    var media = p.photo ? '<img class="pic" src="' + p.photo + '" alt="" width="900" height="600">'
      : p.img ? '<img src="' + p.img + '" alt="" loading="lazy" width="1000" height="660"><span class="tag">Desenho 3D com as medidas</span>'
      : '<span class="noimg"><b>Diversos modelos</b><span>Fotos dos modelos com a fábrica</span></span>';
    return '<article class="pcard' + (big ? ' big' : '') + ' rv"><a class="img" href="#' + p.slug + '" tabindex="-1" aria-hidden="true">' + media + '</a>' +
      '<div class="bd"><h3><a href="#' + p.slug + '">' + p.name + '</a></h3><div class="dm">' + dm + '</div><p>' + p.desc + '</p>' +
      '<div class="chips">' + p.chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('') + '</div>' +
      '<div class="act"><a class="btn btn-o btn-s" href="#' + p.slug + '">Conhecer</a><button class="btn btn-y btn-s" type="button" data-quick="' + k + '">' + ic('doc') + 'Orçar</button></div></div></article>';
  }
  $$('[data-cards]').forEach(function (el) {
    el.innerHTML = ORDER.map(function (k) { return card(k, true); }).join('');
  });
  // ficha do hero
  $$('[data-ficha]').forEach(function (el) {
    el.innerHTML = [['est14', 'Bloco estrutural', '14 × 19 × 39'], ['ved09', 'Bloco de vedação', '09 × 19 × 39'], ['can14', 'Canaletas', '09 / 14 × 19 × 30'], ['cob', 'Cobogós', 'diversos modelos']].map(function (r) {
      return '<li><a href="#' + PROD[r[0]].slug + '"><b>' + r[1] + '</b><span class="mono">' + r[2] + '</span></a></li>';
    }).join('');
  });
  // depoimentos (só aparecem com dados reais e autorizados)
  // cidades atendidas (só aparecem quando a fábrica confirmar)
  $$('[data-cidades]').forEach(function (el) { el.innerHTML = INFO.cidades.map(function (c) { c = typeof c === 'string' ? { nome: c } : c; return '<li><b>' + esc(c.nome) + '</b>' + (c.prazo ? '<span>' + esc(c.prazo) + '</span>' : '') + '</li>'; }).join(''); });
  $$('[data-dep]').forEach(function (el) { el.innerHTML = INFO.depoimentos.map(function (d) { return '<blockquote><p>' + esc(d.texto) + '</p><footer><b>' + esc(d.nome) + '</b> · ' + esc(d.obra) + '</footer></blockquote>'; }).join(''); });

  // ---------------- band
  var tplBand = $('#tplBand');
  $$('[data-band]').forEach(function (el) { el.appendChild(tplBand.content.cloneNode(true)); });


  // ---------------- páginas de produto
  var viewers = {};
  $$('[data-prod]').forEach(function (el) {
    var k = el.dataset.prod, p = PROD[k], isCan = k === 'can14', isCob = k === 'cob';
    var rel = p.rel.map(function (r) { var q = PROD[r]; return '<a class="relc" href="#' + q.slug + '">' + ((q.photo || q.img) ? '<img src="' + (q.photo || q.img) + '" alt="" loading="lazy">' : '') + '<div><b>' + q.name + '</b><span>' + (r === 'can14' ? '09 ou 14 × 19 × 30' : r === 'cob' ? 'Vários modelos' : dimTxt(q)) + '</span></div></a>'; }).join('');
    var F = FICHA[k], dims = '<div class="ficha-t"><h2>Ficha técnica</h2><dl>' + F.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl><p class="fnote">Peso e resistência entram aqui quando houver dado validado pela fábrica ou laudo.</p></div>';
    el.innerHTML =
      '<section class="ph masonry"><div class="wrap"><nav class="crumb" aria-label="Você está em"><a href="#inicio">Início</a><span aria-hidden="true">/</span><a href="#produtos">Produtos</a><span aria-hidden="true">/</span><span>' + p.name + '</span></nav></div></section>' +
      '<section class="sec" style="padding-top:40px"><div class="wrap"><div class="pp">' +
        '<div class="viewer">' +
          (isCan ? '<div class="variant" role="group" aria-label="Largura da canaleta"><button type="button" aria-pressed="false" data-var="can09">Canaleta 09</button><button type="button" aria-pressed="true" data-var="can14">Canaleta 14</button></div>' : '') +
          (isCob ? '<figure class="vbox vphoto"><img src="' + p.photo + '" alt="Cobogó de concreto"></figure><p class="vnote">Diversos modelos: os disponíveis, com medidas, são enviados pela fábrica no atendimento. <a href="' + wa('Olá, QualiBlocos! Quais modelos de cobogó vocês têm?') + '">Ver modelos no WhatsApp</a></p>' :
          '<div class="vbox" data-vbox="' + k + '"><img class="poster" src="' + p.img + '" alt="' + p.name + ' — modelo 3D"><div class="gl"></div><span class="tag hint">' + ic('rot') + (GL ? 'Arraste para girar' : 'Modelo 3D') + '</span></div>') +
          (GL && !isCob ? '<div class="vctl" role="group" aria-label="Controles do modelo 3D"><button type="button" data-v="iso" aria-pressed="true">Perspectiva</button><button type="button" data-v="frente" aria-pressed="false">Frente</button><button type="button" data-v="topo" aria-pressed="false">Topo</button><span class="sep"></span><button type="button" data-dims aria-pressed="true">Cotas</button><button type="button" data-z="0.85" aria-label="Aproximar">+</button><button type="button" data-z="1.18" aria-label="Afastar">−</button></div>' : '') +
          (p.photo && !isCob ? '<figure class="pphoto"><img src="' + (p.use || p.photo) + '" alt="' + p.name + '" loading="lazy"></figure>' : '') +
          (isCob ? '' : '<p class="vnote">Desenho 3D com as medidas externas do catálogo' + (isCan ? '' : ' ' + V) + '. Não é foto do produto.</p>') +
        '</div>' +
        '<div>' +
          '<div class="pid"><span class="kick">' + p.fam + '</span></div>' +
          '<h1 style="font-size:clamp(2.2rem,4vw,3.2rem)">' + p.name + '</h1>' +
          '<p class="lead" style="margin-top:14px">' + p.what + '</p>' + dims +

          '<div class="blk"><h2>Aplicações</h2><ul class="uses">' + p.uses.map(function (u) { return '<li>' + u + '</li>'; }).join('') + '</ul></div>' +
          '<div class="blk"><h2>Detalhes construtivos</h2><ul class="uses">' + p.build.map(function (u) { return '<li>' + u + '</li>'; }).join('') + '</ul>' +
          '<div class="warn">' + ic('info') + '<span>' + p.warn + '</span></div></div>' +
          '<div class="buy"><a class="btn btn-y" data-wabuy href="' + wa(WAMSG[k]) + '">' + ic('wa') + 'Pedir orçamento no WhatsApp</a>' +
          '<button class="btn btn-o" type="button" data-quick="' + (isCan ? 'can14' : k) + '" data-qbtn>' + ic('doc') + 'Adicionar ao orçamento</button></div>' +
          '<p class="buyhint">Comprando mais de um produto? Use <b>Adicionar ao orçamento</b> e envie tudo junto.</p>' +
          (k === 'est14' || k === 'ved09' ? '<p style="margin-top:14px"><a class="lnk" href="#calculadora" data-calcpick="' + k + '">Calcular quantos ' + p.name.toLowerCase().replace('bloco', 'blocos') + ' minha parede precisa' + ic('arr') + '</a></p>' : '') +
        '</div>' +
      '</div></div></section>' +
      '<section class="sec paper" style="padding:64px 0"><div class="wrap"><span class="kick">Produtos relacionados</span><div class="rel" style="margin-top:18px">' + rel + '</div></div></section>' +
      '<div data-band></div>';
    el.querySelector('[data-band]').appendChild(tplBand.content.cloneNode(true));
  });
  function ensureViewer(route) {
    if (!GL) return;
    if (!window.QB3D) return loadGL(function () { if (curRoute() === route) ensureViewer(route); });
    var box = $('.route[data-route="' + route + '"] .vbox');
    if (!box || viewers[route]) { if (viewers[route]) viewers[route].v.setVisible(true); return; }
    var key = box.dataset.vbox;
    try {
      var v = new QB3D.Viewer(box.querySelector('.gl'), key, { wheel: false });
      box.classList.add('live');
      viewers[route] = { v: v, key: key, box: box };
      wireViewer(route);
    } catch (e) { /* mantém a imagem */ }
  }
  function wireViewer(route) {
    var page = $('.route[data-route="' + route + '"]'), o = viewers[route];
    $$('[data-v]', page).forEach(function (b) { b.addEventListener('click', function () { o.v.view(b.dataset.v); $$('[data-v]', page).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); });
    var d = $('[data-dims]', page); if (d) d.addEventListener('click', function () { var on = d.getAttribute('aria-pressed') !== 'true'; d.setAttribute('aria-pressed', on); o.v.toggleDims(on); });
    $$('[data-z]', page).forEach(function (b) { b.addEventListener('click', function () { o.v.zoom(parseFloat(b.dataset.z)); }); });
    $$('[data-var]', page).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.var; if (k === o.key) return;
        $$('[data-var]', page).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var gl = o.box.querySelector('.gl'); gl.innerHTML = '';
        o.v = new QB3D.Viewer(gl, k, { wheel: false }); o.key = k;
        o.box.querySelector('.poster').src = PROD[k].img;
        var q = $('[data-qbtn]', page); if (q) q.dataset.quick = k;
        var t = $('[data-fmed]', page); if (t) t.textContent = (k === 'can09' ? '09' : '14') + ' × 19 × 30 cm';
        var wb = $('[data-wabuy]', page); if (wb) wb.href = wa(WAMSG[k]);
      });
    });
  }

  // ---------------- carrinho
  var KEY = 'qb_orcamento_v2', cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { cart = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function itemName(k) { var p = PROD[k]; return k === 'cob' ? 'Cobogó' : (k === 'can09' ? 'Canaleta 09 × 19 × 30 cm' : k === 'can14' ? 'Canaleta 14 × 19 × 30 cm' : p.name + ' ' + dimTxt(p)); }
  function addCart(k, q, det) {
    q = Math.max(1, Math.round(q || 1));
    var same = cart.filter(function (it) { return it.k === k && it.det === (det || ''); })[0];
    if (same) same.q += q; else cart.push({ k: k, q: q, det: det || '' });
    save(); renderCart(); toast(q.toLocaleString('pt-BR') + ' × ' + itemName(k) + ' no orçamento.');
  }
  function renderCart() {
    var n = cart.length;
    $$('[data-cartn]').forEach(function (e) { e.textContent = n ? n : ''; });
    var ul = $('#ordItems'); if (!ul) return;
    ul.innerHTML = '';
    cart.forEach(function (it, i) {
      var li = document.createElement('li');
      li.innerHTML = '<div><b></b><small></small></div><input type="number" min="1" step="1" aria-label="Quantidade"><button type="button" aria-label="Remover item">×</button>';
      li.querySelector('b').textContent = itemName(it.k); li.querySelector('small').textContent = it.det || 'quantidade informada';
      var inp = li.querySelector('input'); inp.value = it.q;
      inp.addEventListener('change', function () { var v = Math.round(+inp.value); if (v > 0) it.q = v; else inp.value = it.q; save(); renderCart(); });
      li.querySelector('button').addEventListener('click', function () { cart.splice(i, 1); save(); renderCart(); });
      ul.appendChild(li);
    });
    $('#ordEmpty').style.display = n ? 'none' : '';
    $('#ordCount').textContent = n ? n + (n > 1 ? ' itens no pedido.' : ' item no pedido.') : 'Nenhum item ainda.';
    buildOrd();
  }
  var tt = 0;
  function toast(t) { var el = $('#toast'); $('#toastTxt').textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 4200); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quick]'); if (!b) return;
    var k = b.dataset.quick; pendingFocus = k;
    if (curRoute() === 'orcamento') focusQty(); else go('orcamento');
  });

  var pendingFocus = '';
  function focusQty() {
    if (!pendingFocus) return; var inp = $('#qq-' + pendingFocus); pendingFocus = '';
    if (!inp) return; var row = inp.closest('.qrow'); row.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    row.style.boxShadow = 'inset 0 0 0 2px var(--blue)'; setTimeout(function () { row.style.boxShadow = ''; }, 2200);
    setTimeout(function () { inp.focus({ preventScroll: true }); }, 250);
  }
  // seletor rápido no orçamento
  var QP = ['est14', 'ved09', 'can09', 'can14', 'cob'];
  $('#qpick').innerHTML = QP.map(function (k) {
    var p = PROD[k];
    return '<div class="qrow">' + ((p.img = p.img || p.photo) ? '<img src="' + p.img + '" alt="">' : '<span class="qni" aria-hidden="true"></span>') + '<div><b>' + (k === 'cob' ? 'Cobogó' : k.indexOf('can') === 0 ? 'Canaleta' : p.name) + '</b><span>' + (k === 'cob' ? 'modelo a definir' : dimTxt(p)) + '</span></div>' +
      '<label class="sr" for="qq-' + k + '">Quantidade</label><input id="qq-' + k + '" type="number" inputmode="numeric" min="1" step="1" placeholder="Qtd.">' +
      '<button class="btn btn-n btn-s" type="button" data-addq="' + k + '">Adicionar</button>' +
      (k === 'cob' ? '<div class="qmod"><label for="qm-cob">Modelo ou referência (opcional)</label><input id="qm-cob" placeholder="Ex.: flor de 4 pétalas, ou &quot;mando foto no WhatsApp&quot;"></div>' : '') + '</div>';
  }).join('');
  $$('[data-addq]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.addq, inp = $('#qq-' + k), q = Math.round(+inp.value);
      if (!(q > 0)) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
      inp.removeAttribute('aria-invalid'); inp.value = ''; var m = k === 'cob' && $('#qm-cob').value.trim(); addCart(k, q, m ? 'modelo: ' + m : 'quantidade informada'); if (m) $('#qm-cob').value = '';
    });
  });
  function fmtCep(el) { el.addEventListener('input', function () { var d = el.value.replace(/\D/g, '').slice(0, 8); el.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; }); }
  function cepOk(v) { return /^\d{5}-?\d{3}$/.test(v); }
  ['#oCep', '#rCep', '#pjCep'].forEach(function (s) { fmtCep($(s)); });
  function buildOrd() {
    var L = ['*Pedido de orçamento · site QualiBlocos*', ''];
    cart.forEach(function (it, i) { L.push((i + 1) + '. ' + itemName(it.k) + ' — *' + it.q.toLocaleString('pt-BR') + ' un*' + (it.det ? ' (' + it.det + ')' : '')); });
    L.push('', '*Nome:* ' + $('#oNome').value, '*WhatsApp:* ' + $('#oTel').value, '*Obra:* ' + $('#oCid').value + ' · CEP ' + $('#oCep').value, '*Entrega:* ' + $('#oEnt').value, '*Para quando:* ' + $('#oPrazo').value, '*Pagamento preferido:* ' + $('#oPag').value);
    if ($('#oObs').value) L.push('*Obs.:* ' + $('#oObs').value);
    $('#ordSend').href = wa(L.join('\n'));
  }
  $('#ordForm').addEventListener('input', function () { buildOrd(); if (ordValid()) $('#ordErr').classList.remove('on'); });
  $('#ordForm').addEventListener('submit', function (e) { e.preventDefault(); });
  function ordValid() { return cart.length && $('#oNome').value.trim() && $('#oTel').value.replace(/\D/g, '').length >= 10 && cepOk($('#oCep').value) && $('#oCid').value.trim() && $('#oLgpd').checked; }
  $('#ordSend').addEventListener('click', function (e) {
    if (!ordValid()) { e.preventDefault(); $('#ordErr').classList.add('on'); $('#oCep').setAttribute('aria-invalid', cepOk($('#oCep').value) ? 'false' : 'true'); return; }
    buildOrd(); $('#ordOk').hidden = false;
  });
  $('#ordClear').addEventListener('click', function () { cart = []; save(); renderCart(); });

  // ---------------- calculadora (fiada a fiada, com medidas do bloco + junta)
  var CB = { est14: PROD.est14, ved09: PROD.ved09 };
  var calc = { mode: 'rapido', b: 'est14', walls: [{ L: 6, H: 2.8, ops: [{ t: 'porta', w: 0.8, h: 2.1 }] }, { L: 4, H: 2.8, ops: [{ t: 'janela', w: 1.2, h: 1.0 }] }], cur: 0 };
  $('#bpick').innerHTML = ['est14', 'ved09'].map(function (k) { var p = PROD[k]; return '<button type="button" data-b="' + k + '" aria-pressed="' + (k === calc.b) + '"><img src="' + p.img + '" alt=""><div><b>' + p.name + '</b><span>' + dimTxt(p) + '</span></div></button>'; }).join('');
  $$('#bpick [data-b]').forEach(function (b) { b.addEventListener('click', function () { pickBlock(b.dataset.b); }); });
  function pickBlock(k) { calc.b = k; $$('#bpick [data-b]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.b === k); }); runCalc(true); }
  function renderTabs() {
    $('#wtabs').innerHTML = calc.walls.map(function (w, i) { return '<button type="button" data-w="' + i + '" aria-pressed="' + (i === calc.cur) + '">Parede ' + (i + 1) + '</button>'; }).join('') +
      '<button type="button" class="add" id="addWall">+ Parede</button>' + (calc.walls.length > 1 ? '<button type="button" id="delWall">Remover parede ' + (calc.cur + 1) + '</button>' : '');
    $$('#wtabs [data-w]').forEach(function (b) { b.addEventListener('click', function () { calc.cur = +b.dataset.w; loadWall(); }); });
    $('#addWall').addEventListener('click', function () { calc.walls.push({ L: 3, H: 2.8, ops: [] }); calc.cur = calc.walls.length - 1; loadWall(); });
    var d = $('#delWall'); if (d) d.addEventListener('click', function () { calc.walls.splice(calc.cur, 1); calc.cur = Math.max(0, calc.cur - 1); loadWall(); });
  }
  function loadWall() {
    var w = calc.walls[calc.cur]; $('#wL').value = w.L; $('#wH').value = w.H; renderTabs(); renderOps(); runCalc(true);
  }
  function renderOps() {
    var w = calc.walls[calc.cur];
    $('#opns').innerHTML = w.ops.length ? w.ops.map(function (o, i) {
      return '<div class="opn"><div class="fld" style="margin:0"><label for="ot' + i + '">Abertura</label><select id="ot' + i + '" data-o="t" data-i="' + i + '"><option' + (o.t === 'porta' ? ' selected' : '') + '>porta</option><option' + (o.t === 'janela' ? ' selected' : '') + '>janela</option></select></div>' +
        '<div class="fld" style="margin:0"><label for="ow' + i + '">Larg. (m)</label><input id="ow' + i + '" type="number" step="0.01" min="0.2" data-o="w" data-i="' + i + '" value="' + o.w + '"></div>' +
        '<div class="fld" style="margin:0"><label for="oh' + i + '">Alt. (m)</label><input id="oh' + i + '" type="number" step="0.01" min="0.2" data-o="h" data-i="' + i + '" value="' + o.h + '"></div>' +
        '<button type="button" class="x" data-del="' + i + '" aria-label="Remover abertura">×</button></div>';
    }).join('') : '<p style="font-size:.88rem;color:var(--ink-3);margin:0 0 6px">Nenhuma porta ou janela nesta parede.</p>';
    $$('#opns [data-o]').forEach(function (el) {
      el.addEventListener('input', function () { var o = w.ops[+el.dataset.i]; if (el.dataset.o === 't') o.t = el.value; else o[el.dataset.o] = +el.value || 0; runCalc(false); });
      el.addEventListener('change', function () { var o = w.ops[+el.dataset.i]; if (el.dataset.o === 't') o.t = el.value; runCalc(false); });
    });
    $$('#opns [data-del]').forEach(function (b) { b.addEventListener('click', function () { w.ops.splice(+b.dataset.del, 1); renderOps(); runCalc(false); }); });
  }
  $$('[data-addop]').forEach(function (b) { b.addEventListener('click', function () { var t = b.dataset.addop; calc.walls[calc.cur].ops.push(t === 'porta' ? { t: t, w: 0.8, h: 2.1 } : { t: t, w: 1.2, h: 1.0 }); renderOps(); runCalc(true); }); });
  ['#wL', '#wH'].forEach(function (s) { $(s).addEventListener('input', function () { var w = calc.walls[calc.cur]; w.L = Math.max(0, +$('#wL').value || 0); w.H = Math.max(0, +$('#wH').value || 0); runCalc(false); }); });
  ['#perda', '#junta', '#cinta'].forEach(function (s) { $(s).addEventListener('change', function () { runCalc(true); }); });
  ['#qL', '#qH', '#qP', '#qJ'].forEach(function (s) { $(s).addEventListener('input', function () { runCalc(false); }); });
  $$('[data-mode]').forEach(function (b) { b.addEventListener('click', function () {
    calc.mode = b.dataset.mode; $$('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var q = calc.mode !== 'det', muro = calc.mode === 'muro';
    $('#viz').classList.toggle('quick', q); $('#mRapido').hidden = !q; $('#mDet').hidden = q;
    $('#qPJ').hidden = muro;
    $('#qTit').textContent = muro ? '2. Seu muro' : '2. Suas paredes';
    $('#qLlab').textContent = muro ? 'Comprimento do muro (m)' : 'Comprimento somado (m)';
    $('#qLhint').textContent = muro ? 'Some todos os lados do muro.' : 'Some as paredes da planta. Ex.: 4 + 3 + 4 + 3 = 14 m.';
    $('#qHhint').textContent = muro ? 'Altura do muro acima da fundação.' : 'Pé-direito comum: 2,80 m.';
    if (muro && +$('#qH').value > 2.6) $('#qH').value = 2;
    $('#cinta').parentNode.lastElementChild.textContent = muro ? 'Incluir canaletas para a cinta no topo do muro' : 'Incluir canaletas para a cinta no topo das paredes';
    runCalc(true);
  }); });
  // conta rápida: as paredes somadas viram uma parede só, com portas e janelas no tamanho padrão
  function quickWall() {
    var L = Math.min(500, Math.max(0, +$('#qL').value || 0)), H = Math.min(6, Math.max(0, +$('#qH').value || 0));
    var muro = calc.mode === 'muro', np = muro ? 0 : Math.min(40, Math.max(0, Math.round(+$('#qP').value || 0))), nj = muro ? 0 : Math.min(40, Math.max(0, Math.round(+$('#qJ').value || 0))), ops = [];
    for (var i = 0; i < np; i++) ops.push({ t: 'porta', w: 0.8, h: 2.1 });
    for (var k = 0; k < nj; k++) ops.push({ t: 'janela', w: 1.2, h: 1.0 });
    while (ops.length && ops.length * 1.0 > L) ops.pop();
    return { L: L, H: H, ops: ops };
  }

  // posiciona aberturas ao longo da parede (em cm): portas no chão, janelas com peitoril de 1,00 m
  function layoutOps(w) {
    var Lc = w.L * 100, n = w.ops.length, out = [];
    w.ops.forEach(function (o, i) {
      var ow = Math.min(o.w * 100, Lc - 20), oh = o.h * 100, slot = Lc / n, x = slot * i + (slot - ow) / 2;
      var y = o.t === 'porta' ? 0 : 100; oh = Math.min(oh, w.H * 100 - y - 10);
      out.push({ x: Math.max(10, x), y: y, w: Math.max(0, ow), h: Math.max(0, oh), t: o.t });
    });
    return out;
  }
  // conta fiada a fiada: peça inteiramente dentro de uma abertura não conta; cortada conta como inteira
  function countWall(w, P, j) {
    var mw = P.L + j, mh = P.A + j, Lc = w.L * 100, Hc = w.H * 100, ops = layoutOps(w), cells = [], n = 0;
    var rows = Math.ceil(Hc / mh - 1e-6);
    for (var r = 0; r < rows; r++) {
      var y0 = r * mh, y1 = Math.min(Hc, y0 + mh), x = (r % 2) ? -mw / 2 : 0;
      while (x < Lc - 1e-6) {
        var x0 = Math.max(0, x), x1 = Math.min(Lc, x + mw), inside = false;
        for (var k = 0; k < ops.length; k++) { var o = ops[k]; if (x0 >= o.x - 0.01 && x1 <= o.x + o.w + 0.01 && y0 >= o.y - 0.01 && y1 <= o.y + o.h + 0.01) { inside = true; break; } }
        if (!inside && x1 - x0 > 0.5) { n++; cells.push([x0, y0, x1 - x0, y1 - y0, (x1 - x0) < mw - 0.6 || (y1 - y0) < mh - 0.6]); }
        x += mw;
      }
    }
    var opA = ops.reduce(function (s, o) { return s + o.w * o.h; }, 0) / 10000;
    return { n: n, rows: rows, cells: cells, ops: ops, Lc: Lc, Hc: Hc, net: Math.max(0, w.L * w.H - opA) };
  }
  var lastCalc = null;
  function runCalc(anim) {
    var P = CB[calc.b], j = +$('#junta').value, perda = +$('#perda').value, tot = 0, area = 0, len = 0, cur = null;
    var quick = calc.mode !== 'det', walls = quick ? [quickWall()] : calc.walls, ci = quick ? 0 : calc.cur;
    walls.forEach(function (w, i) { var c = countWall(w, P, j); tot += c.n; area += c.net; len += w.L; if (i === ci) cur = c; });
    var blocos = Math.ceil(tot * (1 + perda));
    var CAN = 30 + j; // comprimento da canaleta (catálogo, validar) + junta
    var can = $('#cinta').checked ? Math.ceil(len * 100 / CAN * (1 + perda)) : 0;
    $('#rBlk').textContent = blocos.toLocaleString('pt-BR');
    $('#rCan').textContent = can ? can.toLocaleString('pt-BR') : '—';
    $('#rArea').textContent = area.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' m²';
    $('#vizTitle').textContent = (calc.mode === 'muro' ? 'Muro' : quick ? 'Paredes somadas' : 'Parede ' + (calc.cur + 1)) + ' · ' + cur.rows + ' fileiras';
    $('#cbN').textContent = blocos.toLocaleString('pt-BR'); $('#cbC').textContent = can ? ' · ' + can.toLocaleString('pt-BR') + ' canaletas' : '';
    $('#vizMod').textContent = 'módulo ' + (P.L + j).toLocaleString('pt-BR') + ' × ' + (P.A + j).toLocaleString('pt-BR') + ' cm';
    $('#params').innerHTML = '<span>Bloco: ' + dimTxt(P) + '</span><span>Massa: ' + (j * 10) + ' mm</span><span>≈ ' + (10000 / ((P.L + j) * (P.A + j))).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' blocos/m²</span><span>Sobra: ' + Math.round(perda * 100) + '%</span><span>Canaleta: 30 cm</span><span>Sem sobra: ' + tot.toLocaleString('pt-BR') + ' blocos</span>';
    drawWall(cur, anim && !reduce);
    lastCalc = { blocos: blocos, can: can, area: area, walls: quick ? 0 : walls.length, perda: perda };
    var bn = calc.b === 'est14' ? 'blocos estruturais 14 x 19 x 39 cm' : 'blocos de vedação 09 x 19 x 39 cm';
    var cn = (calc.b === 'est14' ? 'canaletas 14' : 'canaletas 09') + ' x 19 x 30 cm';
    var wmsg = 'Olá, quero orçamento de ' + blocos.toLocaleString('pt-BR') + ' ' + bn + (can ? ' e ' + can.toLocaleString('pt-BR') + ' ' + cn : '') + ' para minha obra. (Calculadora do site: ' + area.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' m² de ' + (calc.mode === 'muro' ? 'muro' : 'parede') + ', sobra de ' + Math.round(perda * 100) + '%.)';
    $('#calcWa').href = wa(wmsg); $('#cbWa').href = wa(wmsg);
  }
  function drawWall(c, anim) {
    var pad = 26, W = c.Lc, H = c.Hc, sc = Math.min(560 / Math.max(W, 1), 300 / Math.max(H, 1));
    var vw = W * sc + pad * 2, vh = H * sc + pad * 2, s = '';
    c.cells.forEach(function (b, i) {
      s += '<rect class="b' + (b[4] ? ' cut' : '') + (anim ? ' in' : '') + '" x="' + (pad + b[0] * sc + .6).toFixed(1) + '" y="' + (pad + (H - b[1] - b[3]) * sc + .6).toFixed(1) + '" width="' + Math.max(0, b[2] * sc - 1.2).toFixed(1) + '" height="' + Math.max(0, b[3] * sc - 1.2).toFixed(1) + '" rx="1"' + (anim ? ' style="animation-delay:' + Math.min(900, Math.floor(i / Math.max(1, c.cells.length / c.rows)) * 70 + (i % 12) * 6) + 'ms"' : '') + '/>';
    });
    c.ops.forEach(function (o) { s += '<rect class="op" x="' + (pad + o.x * sc) + '" y="' + (pad + (H - o.y - o.h) * sc) + '" width="' + o.w * sc + '" height="' + o.h * sc + '"/><text x="' + (pad + (o.x + o.w / 2) * sc) + '" y="' + (pad + (H - o.y - o.h / 2) * sc + 3) + '" text-anchor="middle">' + o.t + '</text>'; });
    s += '<path class="dl" d="M' + pad + ' ' + (vh - 9) + 'H' + (vw - pad) + 'M' + pad + ' ' + (vh - 13) + 'v8M' + (vw - pad) + ' ' + (vh - 13) + 'v8"/><text x="' + vw / 2 + '" y="' + (vh - 13) + '" text-anchor="middle">' + (W / 100).toLocaleString('pt-BR') + ' m</text>';
    s += '<path class="dl" d="M9 ' + pad + 'V' + (vh - pad) + 'M5 ' + pad + 'h8M5 ' + (vh - pad) + 'h8"/><text x="13" y="' + (pad - 8) + '">' + (H / 100).toLocaleString('pt-BR') + ' m</text>';
    var svg = $('#wallSvg'); svg.setAttribute('viewBox', '0 0 ' + vw.toFixed(0) + ' ' + vh.toFixed(0)); svg.innerHTML = s;
  }
  $('#cbAdd').addEventListener('click', function () { $('#calcAdd').click(); });
  $('#calcAdd').addEventListener('click', function () {
    if (!lastCalc || !lastCalc.blocos) return;
    var det = (lastCalc.walls ? lastCalc.walls + (lastCalc.walls > 1 ? ' paredes · ' : ' parede · ') : '') + lastCalc.area.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' m² de parede · sobra ' + Math.round(lastCalc.perda * 100) + '% · calculadora';
    addCart(calc.b, lastCalc.blocos, det);
    if (lastCalc.can) addCart(calc.b === 'est14' ? 'can14' : 'can09', lastCalc.can, 'cinta de amarração · calculadora');
  });
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-calcpick]'); if (a) pickBlock(a.dataset.calcpick); });
  loadWall();

  // mini parede animada (home)
  (function () {
    var s = '', i = 0;
    for (var r = 0; r < 7; r++) { var off = r % 2 ? -24 : 0; for (var x = off; x < 400; x += 48) { var x0 = Math.max(0, x), x1 = Math.min(400, x + 48); s += '<rect x="' + (x0 + 1) + '" y="' + (200 - (r + 1) * 26 + 1) + '" width="' + (x1 - x0 - 2) + '" height="24" rx="1.5" fill="' + (i % 5 ? '#D5D8DD' : '#C6CBD2') + '" stroke="#ACB2BB" stroke-width=".6" class="' + (reduce ? '' : 'mb') + '" style="--d:' + (r * 140 + (x0 / 48) * 25) + 'ms"/>'; i++; } }
    s += '<path d="M0 197H400" stroke="#0369AE" stroke-width="1"/>';
    if (!$('#wallMini')) return; $('#wallMini').innerHTML = s;
    var st = document.createElement('style'); st.textContent = '.wallmini .mb{opacity:0}.wallmini.go .mb{animation:pop .4s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d)}';
    document.head.appendChild(st);
  })();

  // ---------------- PJ wizard
  var UF = ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE', 'Outro estado'];
  $('#pjUf').innerHTML = '<option value="">UF</option>' + UF.map(function (u) { return '<option>' + u + '</option>'; }).join('');
  var pjStep = 0, pjItems = [{ k: 'est14', q: '' }];
  function renderPjItems() {
    $('#pjItems').innerHTML = pjItems.map(function (it, i) {
      return '<div class="vrow"><div class="fld" style="margin:0"><label for="pk' + i + '">Produto</label><select id="pk' + i + '" data-pi="' + i + '" data-f="k">' + QP.map(function (k) { return '<option value="' + k + '"' + (k === it.k ? ' selected' : '') + '>' + itemName(k) + '</option>'; }).join('') + '</select></div>' +
        '<div class="fld" style="margin:0"><label for="pq' + i + '">Quantidade</label><input id="pq' + i + '" type="number" min="1" inputmode="numeric" data-pi="' + i + '" data-f="q" value="' + it.q + '" placeholder="un"></div>' +
        '<button type="button" class="x" style="min-height:50px;border-radius:10px;border:1.5px solid var(--line-2);background:#fff;cursor:pointer" data-pdel="' + i + '" aria-label="Remover produto"' + (pjItems.length < 2 ? ' disabled' : '') + '>×</button></div>';
    }).join('');
    $$('#pjItems [data-pi]').forEach(function (el) { el.addEventListener('input', function () { pjItems[+el.dataset.pi][el.dataset.f] = el.value; }); el.addEventListener('change', function () { pjItems[+el.dataset.pi][el.dataset.f] = el.value; }); });
    $$('#pjItems [data-pdel]').forEach(function (b) { b.addEventListener('click', function () { pjItems.splice(+b.dataset.pdel, 1); renderPjItems(); }); });
  }
  $('#pjAddItem').addEventListener('click', function () { pjItems.push({ k: 'ved09', q: '' }); renderPjItems(); });
  renderPjItems();
  function pjMsg() {
    var L = ['*Solicitação de proposta comercial · site QualiBlocos*', '', '*Empresa:* ' + $('#pjEmp').value + ' (' + $('#pjTipo').value + ')', '*CNPJ:* ' + $('#pjCnpj').value,
      '*Contato:* ' + $('#pjNome').value + ' · ' + $('#pjTel').value + ($('#pjMail').value ? ' · ' + $('#pjMail').value : ''), '', '*Produtos e volumes:*'];
    pjItems.forEach(function (it) { if (+it.q > 0) L.push('• ' + itemName(it.k) + ' — ' + (+it.q).toLocaleString('pt-BR') + ' un'); });
    L.push('', '*Frequência:* ' + $('#pjFreq').value, '*Entrega:* ' + $('#pjCid').value + '/' + $('#pjUf').value + ' · CEP ' + $('#pjCep').value + ' · ' + $('#pjDesc').value,
      '*Cronograma:* início ' + ($('#pjIni').value ? $('#pjIni').value.split('-').reverse().join('/') : 'a definir') + ' · ' + $('#pjDur').value);
    if ($('#pjObs').value) L.push('*Obs.:* ' + $('#pjObs').value);
    return L.join('\n');
  }
  function pjValid(s) {
    var ok = true, f = function (sel, cond) { var el = $(sel), good = cond(el.value); el.setAttribute('aria-invalid', good ? 'false' : 'true'); if (!good) ok = false; };
    if (s === 0) { f('#pjEmp', function (v) { return v.trim(); }); f('#pjCnpj', function (v) { return v.replace(/\D/g, '').length === 14; }); f('#pjNome', function (v) { return v.trim(); }); f('#pjTel', function (v) { return v.replace(/\D/g, '').length >= 10; }); }
    if (s === 1) { ok = pjItems.some(function (it) { return +it.q > 0; }); }
    if (s === 2) { f('#pjCid', function (v) { return v.trim(); }); f('#pjUf', function (v) { return v; }); f('#pjCep', cepOk); if (!$('#pjLgpd').checked) ok = false; }
    return ok;
  }
  $('#pjCnpj').addEventListener('input', function () { var d = this.value.replace(/\D/g, '').slice(0, 14), o = d; if (d.length > 2) o = d.slice(0, 2) + '.' + d.slice(2); if (d.length > 5) o = o.slice(0, 6) + '.' + d.slice(5); if (d.length > 8) o = o.slice(0, 10) + '/' + d.slice(8); if (d.length > 12) o = o.slice(0, 15) + '-' + d.slice(12); this.value = o; });
  function pjGo(s) {
    pjStep = s;
    $$('#pjForm .wstep').forEach(function (el) { el.classList.toggle('on', +el.dataset.s === s); });
    $$('#wsteps li').forEach(function (li, i) { li.className = i === s ? 'on' : i < s ? 'done' : ''; });
    $('#pjProg').style.width = ((s + 1) / 3 * 100) + '%';
    $('#pjBack').style.visibility = s ? 'visible' : 'hidden';
    $('#pjNext').style.display = s < 2 ? '' : 'none';
    $('#pjSend').style.display = s === 2 ? '' : 'none';
    $('#pjErr').classList.remove('on');
    if (s === 2) pjRev();
  }
  $('#pjNext').addEventListener('click', function () { if (!pjValid(pjStep)) { $('#pjErr').classList.add('on'); return; } pjGo(pjStep + 1); var t = $('#pjForm'); if (t.getBoundingClientRect().top < 60) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  $('#pjBack').addEventListener('click', function () { pjGo(Math.max(0, pjStep - 1)); });
  function pjRev() { $('#pjReview').textContent = pjMsg().replace(/\*/g, ''); $('#pjSend').href = wa(pjMsg()); }
  $('#pjForm').addEventListener('input', function () { if (pjStep === 2) pjRev(); });
  $('#pjForm').addEventListener('change', function () { if (pjStep === 2) pjRev(); });
  $('#pjCep').addEventListener('input', function () { var u = cepUF(this.value); if (u && u !== 'xx' && !$('#pjUf').value) $('#pjUf').value = u.toUpperCase(); });
  $('#pjSend').addEventListener('click', function (e) { if (!pjValid(2)) { e.preventDefault(); $('#pjErr').textContent = 'Preencha CEP, cidade e UF e marque a autorização.'; $('#pjErr').classList.add('on'); return; } this.href = wa(pjMsg()); $('#pjOk').hidden = false; });
  $('#pjForm').addEventListener('submit', function (e) { e.preventDefault(); });
  pjGo(0);

  // ---------------- entrega por CEP (faixas de CEP dos Correios por estado)
  var NAMES = { ma: 'Maranhão', pi: 'Piauí', ce: 'Ceará', rn: 'Rio Grande do Norte', pb: 'Paraíba', pe: 'Pernambuco', al: 'Alagoas', se: 'Sergipe', ba: 'Bahia' };
  function cepUF(v) {
    var d = String(v).replace(/\D/g, ''); if (d.length < 5) return '';
    var n = parseInt(d.slice(0, 5), 10);
    var F = [['se', 49000, 49999], ['ba', 40000, 48999], ['al', 57000, 57999], ['pe', 50000, 56999], ['pb', 58000, 58999], ['rn', 59000, 59999], ['ce', 60000, 63999], ['pi', 64000, 64999], ['ma', 65000, 65999]];
    for (var i = 0; i < F.length; i++) if (n >= F[i][1] && n <= F[i][2]) return F[i][0];
    return 'xx';
  }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function regStatus() {
    var u = cepUF($('#rCep').value), st = $('#regStatus'), cid = $('#rCid').value, txt, ok = false;
    if (!u) txt = 'O estado aparece aqui quando o CEP estiver completo.';
    else if (u === 'xx') txt = '<b>Fora do Nordeste</b> · entrega sob consulta. Envie para a fábrica avaliar.';
    else {
      ok = INFO.cidades.some(function (c) { return norm(c.nome || c) === norm(cid); });
      txt = '<b>' + NAMES[u] + '</b> · ' + (ok ? 'cidade atendida. Envie para confirmar frete e prazo.' : u === 'pb' ? 'mesmo estado da fábrica. Envie e a equipe confirma frete e prazo.' : 'entrega sob consulta. Envie e a equipe avalia frete e prazo.');
    }
    st.classList.toggle('ok', ok); st.lastElementChild.innerHTML = txt;
    $('#regSend').href = wa('Olá, QualiBlocos! Vocês entregam na minha obra?\n*Cidade:* ' + cid + (u && u !== 'xx' ? '/' + u.toUpperCase() : '') + '\n*CEP:* ' + $('#rCep').value);
  }
  $('#regForm').addEventListener('input', function () { regStatus(); if ($('#rCid').value.trim() && cepOk($('#rCep').value)) $('#regErr').classList.remove('on'); });
  $('#regForm').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#regSend').addEventListener('click', function (e) { if (!($('#rCid').value.trim() && cepOk($('#rCep').value))) { e.preventDefault(); $('#regErr').classList.add('on'); } else regStatus(); });

  // ---------------- reveal (com failsafe)
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); if (x.target.id === 'wallMini') x.target.classList.add('go'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function armReveal(scope) {
    var els = $$('.rv:not(.in)', scope).concat($$('#wallMini:not(.go)', scope));
    if (!io || reduce) { els.forEach(function (e) { e.classList.add('in', 'go'); }); return; }
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); if (e.id === 'wallMini') e.classList.add('go'); }); }, 2500);
  }
  window.addEventListener('pageshow', function () { $$('.rv').forEach(function (e) { e.classList.add('in'); }); });

  // ---------------- rotas
  var routes = $$('.route'), names = routes.map(function (r) { return r.dataset.route; });
  var sheet = $('#sheet'), mb = $('#menuBtn');
  function closeSheet() { sheet.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  mb.addEventListener('click', function () { sheet.classList.add('open'); mb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; var a = $('nav a', sheet); if (a) a.focus(); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('resize', function () { if (innerWidth > 1020) closeSheet(); });
  window.addEventListener('pageshow', closeSheet);
  var PATHS = (function () { try { return /^https?:$/.test(location.protocol) && window.top === window.self; } catch (e) { return false; } })();
  var ALIAS = { 'para-sua-obra': 'orcamento', 'fabrica': 'a-empresa', 'empresa': 'a-empresa', 'sobre': 'a-empresa' };
  function isRoute(n) { return names.indexOf(n) >= 0 || !!ALIAS[n]; }
  function curRoute() {
    var h = PATHS ? decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '')) : (location.hash || '').slice(1);
    return h || 'inicio';
  }
  function go(n) {
    if (PATHS) { history.pushState(null, '', n === 'inicio' ? '/' : '/' + n); show(); }
    else location.hash = n;
  }
  if (PATHS) {
    // links antigos com # (favoritos, mensagens) viram o endereço da página
    var hh = (location.hash || '').slice(1);
    if (location.pathname === '/' && hh && isRoute(hh)) history.replaceState(null, '', '/' + (ALIAS[hh] || hh));
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var el = e.target.closest('a[href^="#"]'); if (!el) return;
      var n = el.getAttribute('href').slice(1);
      if (!isRoute(n)) return;
      e.preventDefault(); go(ALIAS[n] || n);
    });
    window.addEventListener('popstate', show);
    window.addEventListener('hashchange', function () { var n = (location.hash || '').slice(1); if (isRoute(n)) { history.replaceState(null, '', '/' + (ALIAS[n] || n)); show(); } });
  }
  var SEO = {
    'inicio': ['Bloco de concreto em Santa Rita – PB | QualiBlocos', 'Fábrica de blocos de concreto em Santa Rita, na Grande João Pessoa: bloco estrutural, bloco de vedação, canaletas e cobogós. Calcule a quantidade e peça orçamento pelo WhatsApp.'],
    'produtos': ['Blocos de concreto, canaletas e cobogós | QualiBlocos · Santa Rita – PB', 'Linha de produtos da QualiBlocos: bloco estrutural 14, bloco de vedação 09, canaletas 09 e 14 e cobogós de concreto. Fabricação própria em Santa Rita, Paraíba.'],
    'bloco-estrutural': ['Bloco estrutural 14x19x39 na Grande João Pessoa | QualiBlocos', 'Bloco de concreto estrutural 14 x 19 x 39 cm para alvenaria estrutural. Ficha técnica, rendimento por m² e orçamento direto com a fábrica em Santa Rita – PB.'],
    'bloco-de-vedacao': ['Bloco de vedação 09x19x39 em Santa Rita – PB | QualiBlocos', 'Bloco de concreto de vedação 09 x 19 x 39 cm para fechamentos e divisórias. Ficha técnica, rendimento por m² e orçamento pelo WhatsApp.'],
    'canaletas': ['Canaleta de concreto 09 e 14 | QualiBlocos · Paraíba', 'Canaleta de concreto 09 e 14 x 19 x 30 cm para vergas, contravergas e cintas de amarração. Fabricação própria em Santa Rita – PB.'],
    'cobogos': ['Cobogó de concreto na Paraíba | QualiBlocos', 'Cobogós de concreto para muros, fachadas e ventilação. Diversos modelos: peça o catálogo à fábrica pelo WhatsApp.'],
    'calculadora': ['Calculadora de blocos de concreto por m² | QualiBlocos', 'Calcule quantos blocos de concreto e canaletas sua parede ou muro precisa, descontando portas e janelas, e peça o orçamento pelo WhatsApp.'],
    'orcamento': ['Orçamento de blocos de concreto | QualiBlocos · Santa Rita – PB', 'Monte seu pedido de blocos, canaletas e cobogós e envie direto para a fábrica pelo WhatsApp.'],
    'para-empresas': ['Blocos de concreto para construtoras | QualiBlocos · Grande João Pessoa', 'Proposta comercial para construtoras, empreiteiras e depósitos: informe volume, frequência e local de entrega e receba a proposta pelo WhatsApp.'],
    'a-empresa': ['Fábrica de blocos de concreto em Santa Rita – PB | A empresa · QualiBlocos', 'Conheça a QualiBlocos, fábrica de blocos de concreto em Santa Rita, na Grande João Pessoa: missão, visão e valores.'],
    'contato': ['Onde estamos: fábrica em Santa Rita – PB | QualiBlocos', 'Endereço da fábrica em Santa Rita – PB, WhatsApp e consulta de entrega pelo CEP da obra.']
  };
  var mDesc = $('meta[name="description"]'), mCanon = $('link[rel="canonical"]');
  function show() {
    var h = curRoute();
    if (h === 'main' || h === 'top') return;
    if (ALIAS[h]) { h = ALIAS[h]; history.replaceState(null, '', PATHS ? '/' + h : '#' + h); }
    if (names.indexOf(h) < 0) h = '404';
    document.body.className = document.body.className.replace(/(^|\s)r-\S+/g, '').trim() + ' r-' + h;
    routes.forEach(function (r) { r.classList.toggle('on', r.dataset.route === h); });
    var cur = routes[names.indexOf(h)], seo = SEO[h];
    document.title = seo ? seo[0] : cur.dataset.title;
    if (mDesc && seo) mDesc.setAttribute('content', seo[1]);
    if (mCanon && PATHS) mCanon.href = location.origin + (h === 'inicio' ? '/' : '/' + h);
    var group = BY_SLUG[h] ? 'produtos' : h;
    $$('.nav a, .sheet nav a, .tabbar a').forEach(function (a) { var t = a.getAttribute('href').slice(1); if (t === group) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    closeSheet();
    window.scrollTo(0, 0);
    Object.keys(viewers).forEach(function (k) { viewers[k].v.setVisible(k === h); });
    if (BY_SLUG[h]) ensureViewer(h);
    if (h === 'calculadora') runCalc(true);
    if (h === 'orcamento') setTimeout(focusQty, 60);
    armReveal(cur);
  }
  if (!PATHS) window.addEventListener('hashchange', show);
  renderCart(); show();
})();
