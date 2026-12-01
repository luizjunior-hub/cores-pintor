(function () {
  'use strict';
  var WHATS = '5516993996352'; // mesmo WhatsApp do site
  var MAX_COMP = 4;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- dados ----------
  var CORES = {};          // chave -> cor com marca/linha/tipo
  window.LINHAS.forEach(function (l) {
    l.cores.forEach(function (c) {
      c.marca = l.marca; c.linha = l.linha; c.tipo = l.tipo;
      c.k = l.marca + '|' + l.linha + '|' + c.nome;
      CORES[c.k] = c;
    });
  });

  function ler(nome, padrao) { try { return JSON.parse(localStorage.getItem(nome)) || padrao; } catch (e) { return padrao; } }
  function gravar() {
    localStorage.setItem('lista', JSON.stringify(lista));
    localStorage.setItem('comp', JSON.stringify(comp));
    localStorage.setItem('obra', $('obra').value);
  }
  var lista = ler('lista', []).filter(function (i) { return CORES[i.k]; }); // [{k, qtd}]
  var comp = ler('comp', []).filter(function (k) { return CORES[k]; });
  $('obra').value = localStorage.getItem('obra') || '';

  var filtro = { marca: '', tipo: '' };

  // ---------- utilidades ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function escura(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 150;
  }
  function txtSobre(hex) { return escura(hex) ? '#fff' : '#1b1d21'; }
  function naLista(k) { return lista.some(function (i) { return i.k === k; }); }
  function wa(t) { return 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(t); }
  var tt;
  function toast(t) { var el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(tt); tt = setTimeout(function () { el.style.opacity = 0; }, 1800); }

  // ---------- filtros ----------
  function chips() {
    var h = '';
    [['', 'Todas'], ['Suvinil'], ['Martins'], ['Futura']].forEach(function (m) {
      h += '<button class="chip" data-f="marca" data-val="' + m[0] + '" aria-pressed="' + (filtro.marca === m[0]) + '">' + (m[1] || m[0]) + '</button>';
    });
    h += '<span class="sep"></span>';
    ['Parede', 'Fachada', 'Piso', 'Esmalte'].forEach(function (t) {
      h += '<button class="chip" data-f="tipo" data-val="' + t + '" aria-pressed="' + (filtro.tipo === t) + '">' + t + '</button>';
    });
    $('chips').innerHTML = h;
  }
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var f = b.dataset.f, v = b.dataset.val;
    filtro[f] = (f === 'tipo' && filtro.tipo === v) ? '' : v; // tipo liga/desliga
    chips(); desenhar(); irPara('cores');
  });

  // ---------- catálogo ----------
  function desenhar() {
    var k = norm($('q').value).trim(), h = '', nl = 0, nc = 0;
    window.LINHAS.forEach(function (l) {
      if (filtro.marca && l.marca !== filtro.marca) return;
      if (filtro.tipo && l.tipo !== filtro.tipo) return;
      var achouLinha = k && norm(l.marca + ' ' + l.linha + ' ' + l.tipo).indexOf(k) > -1;
      var cs = l.cores.filter(function (c) { return !k || achouLinha || norm(c.nome + ' ' + (c.obs || '')).indexOf(k) > -1; });
      if (!cs.length) return;
      nl++; nc += cs.length;
      h += '<div class="linha"><h2><span class="tag">' + esc(l.marca) + '</span>' + esc(l.linha) +
        ' <small>· ' + esc(l.tipo) + ' · ' + cs.length + (cs.length > 1 ? ' cores' : ' cor') + '</small></h2><div class="grade">';
      cs.forEach(function (c) {
        h += '<button class="cor' + (naLista(c.k) ? ' na-lista' : '') + '" data-k="' + esc(c.k) + '">' +
          '<div class="am" style="background:' + c.hex + '"></div><b>' + esc(c.nome) + '</b><i>' + esc(c.obs || '') + '</i><span class="ok">✓</span></button>';
      });
      h += '</div></div>';
    });
    $('linhas').innerHTML = h || '<div class="vazio"><b>Nenhuma cor encontrada</b>A loja prepara a cor na máquina tintométrica. Mande o código ou uma foto pelo WhatsApp.<div class="btns"><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Olá! Sou pintor e preciso de uma cor que não achei no app: ') + '">Pedir cor no WhatsApp</a></div></div>';
    $('cont').textContent = nc + ' cores em ' + nl + ' linhas';
  }
  $('q').addEventListener('input', function () { desenhar(); irPara('cores'); });
  $('linhas').addEventListener('click', function (e) {
    var b = e.target.closest('.cor'); if (b) abrirCor(b.dataset.k);
  });

  // ---------- detalhe da cor ----------
  var atual = null;
  function abrirCor(k) {
    var c = CORES[k]; atual = k;
    var noComp = comp.indexOf(k) > -1;
    $('sheet').innerHTML =
      '<div class="grande" style="background:' + c.hex + '"><button type="button" data-a="fechar" aria-label="Fechar">×</button></div>' +
      '<h3 id="s-nome">' + esc(c.nome) + '</h3>' +
      '<p>' + esc(c.marca) + ' · ' + esc(c.linha) + ' · ' + esc(c.tipo) + (c.obs ? ' · ' + esc(c.obs) : '') + '</p>' +
      '<div class="btns">' +
      '<button class="btn lar" type="button" data-a="lista">' + (naLista(k) ? '✓ Na lista · remover' : '+ Adicionar à lista da obra') + '</button>' +
      '<div class="btns dois" style="margin:0"><button class="btn sec" type="button" data-a="comp">' + (noComp ? 'Tirar da comparação' : 'Comparar') + '</button>' +
      '<button class="btn sec" type="button" data-a="tela">Mostrar ao cliente</button></div>' +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + wa('Olá! Quero a tinta ' + c.marca + ' ' + c.linha + ' na cor ' + c.nome + '.') + '">Pedir só esta cor no WhatsApp</a>' +
      '</div>';
    $('fundo').style.display = 'block';
    requestAnimationFrame(function () { $('sheet').classList.add('aberta'); });
  }
  function fecharCor() { $('sheet').classList.remove('aberta'); $('fundo').style.display = 'none'; atual = null; }
  $('fundo').addEventListener('click', fecharCor);
  $('sheet').addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'); if (!a) return;
    var k = atual, act = a.dataset.a;
    if (act === 'fechar') return fecharCor();
    if (act === 'lista') { alternarLista(k); abrirCor(k); }
    if (act === 'comp') {
      var i = comp.indexOf(k);
      if (i > -1) { comp.splice(i, 1); toast('Retirada da comparação'); }
      else if (comp.length >= MAX_COMP) { toast('Compare até ' + MAX_COMP + ' cores'); return; }
      else { comp.push(k); toast('Na comparação (' + comp.length + '/' + MAX_COMP + ')'); }
      gravar(); atualizar(); abrirCor(k);
    }
    if (act === 'tela') { fecharCor(); telaCheia([k]); }
  });

  function alternarLista(k) {
    if (naLista(k)) { lista = lista.filter(function (i) { return i.k !== k; }); toast('Removida da lista'); }
    else { lista.push({ k: k, qtd: '' }); toast('Adicionada à lista da obra'); }
    gravar(); atualizar();
  }

  // ---------- tela cheia ----------
  function telaCheia(ks) {
    var t = $('tela');
    t.className = 'tela' + (ks.length > 1 ? ' lado' : '');
    t.innerHTML = ks.map(function (k) {
      var c = CORES[k];
      return '<div style="background:' + c.hex + ';color:' + txtSobre(c.hex) + '">' + esc(c.nome) + (ks.length > 1 ? '<br><small style="font-weight:400">' + esc(c.marca) + '</small>' : ' · ' + esc(c.marca) + ' ' + esc(c.linha)) + '</div>';
    }).join('') + '<span class="dica" style="color:' + txtSobre(CORES[ks[0]].hex) + '">Toque para voltar</span>';
    t.style.display = 'flex';
  }
  $('tela').addEventListener('click', function () { $('tela').style.display = 'none'; });

  // ---------- lista da obra ----------
  function desenharLista() {
    if (!lista.length) {
      $('itens').innerHTML = '<div class="vazio"><b>Sua lista está vazia</b>Toque numa cor do catálogo e escolha “Adicionar à lista da obra”. Depois é só mandar tudo de uma vez pelo WhatsApp.</div>';
      $('lista-acoes').innerHTML = '';
      return;
    }
    $('itens').innerHTML = lista.map(function (i, n) {
      var c = CORES[i.k];
      return '<div class="it"><div class="am" style="background:' + c.hex + '"></div><div><b>' + esc(c.nome) + '</b><small>' + esc(c.marca) + ' · ' + esc(c.linha) + (c.obs ? ' · ' + esc(c.obs) : '') + '</small>' +
        '<input data-n="' + n + '" value="' + esc(i.qtd) + '" placeholder="Quantidade (ex.: 2 latas)" aria-label="Quantidade de ' + esc(c.nome) + '"></div>' +
        '<button class="x" type="button" data-rm="' + n + '" aria-label="Remover ' + esc(c.nome) + '">×</button></div>';
    }).join('');
    $('lista-acoes').innerHTML = '<div class="btns"><button class="btn wa" type="button" id="enviar">Enviar pedido no WhatsApp</button>' +
      '<div class="btns dois" style="margin:0"><button class="btn sec" type="button" id="ver-todas">Mostrar ao cliente</button><button class="btn sec" type="button" id="limpar">Limpar lista</button></div></div>';
  }
  $('itens').addEventListener('input', function (e) {
    if (e.target.dataset.n != null) { lista[+e.target.dataset.n].qtd = e.target.value; gravar(); }
  });
  $('itens').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    lista.splice(+b.dataset.rm, 1); gravar(); atualizar();
  });
  $('obra').addEventListener('input', gravar);
  $('lista-acoes').addEventListener('click', function (e) {
    if (e.target.id === 'enviar') {
      var obra = $('obra').value.trim();
      var msg = 'Olá! Sou pintor e quero fazer um pedido/orçamento' + (obra ? '\nObra: ' + obra : '') + '\n\n' +
        lista.map(function (i, n) { var c = CORES[i.k]; return (n + 1) + '. ' + c.marca + ' ' + c.linha + ' – cor ' + c.nome + (c.obs ? ' (' + c.obs + ')' : '') + (i.qtd.trim() ? ' – ' + i.qtd.trim() : ''); }).join('\n') +
        '\n\n(enviado pelo app Cores do Pintor)';
      window.open(wa(msg), '_blank', 'noopener');
    }
    if (e.target.id === 'limpar' && confirm('Limpar todas as cores da lista?')) { lista = []; gravar(); atualizar(); }
    if (e.target.id === 'ver-todas') telaCheia(lista.slice(0, 6).map(function (i) { return i.k; }));
  });

  // ---------- comparar ----------
  function desenharComp() {
    if (!comp.length) {
      $('comp').innerHTML = '<div class="vazio"><b>Compare cores lado a lado</b>Toque numa cor do catálogo e escolha “Comparar”. Dá para colocar até ' + MAX_COMP + ' cores e mostrar em tela cheia para o cliente.</div>';
      return;
    }
    $('comp').innerHTML = '<div class="comp">' + comp.map(function (k, n) {
      var c = CORES[k];
      return '<div style="background:' + c.hex + ';color:' + txtSobre(c.hex) + '"><button type="button" data-rc="' + n + '" aria-label="Tirar ' + esc(c.nome) + '">×</button><b>' + esc(c.nome) + '</b><small>' + esc(c.marca) + ' ' + esc(c.linha) + '</small></div>';
    }).join('') + '</div><div class="btns"><button class="btn" type="button" id="comp-tela">Tela cheia</button><button class="btn sec" type="button" id="comp-lista">Adicionar todas à lista</button></div>' +
      '<p class="aviso">Cores aproximadas. Para decidir, confira no leque da loja.</p>';
  }
  $('comp').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rc]');
    if (b) { comp.splice(+b.dataset.rc, 1); gravar(); atualizar(); return; }
    if (e.target.id === 'comp-tela') telaCheia(comp);
    if (e.target.id === 'comp-lista') {
      var n = 0; comp.forEach(function (k) { if (!naLista(k)) { lista.push({ k: k, qtd: '' }); n++; } });
      gravar(); atualizar(); toast(n ? n + ' cor(es) adicionada(s) à lista' : 'Já estão na lista');
    }
  });

  // ---------- navegação ----------
  function irPara(v) {
    ['cores', 'lista', 'comp'].forEach(function (x) { $('v-' + x).hidden = x !== v; });
    $('chips').style.display = v === 'cores' ? '' : 'none';
    document.querySelectorAll('nav button').forEach(function (b) {
      if (b.dataset.v === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  document.querySelector('nav').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    irPara(b.dataset.v); window.scrollTo(0, 0);
  });
  function badge(id, n) { var el = $(id); el.textContent = n; el.style.display = n ? 'block' : 'none'; }
  function atualizar() {
    badge('b-lista', lista.length); badge('b-comp', comp.length);
    document.querySelectorAll('#linhas .cor').forEach(function (b) { b.classList.toggle('na-lista', naLista(b.dataset.k)); });
    desenharLista(); desenharComp();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { fecharCor(); $('tela').style.display = 'none'; }
  });

  // ---------- instalação ----------
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; $('instalar').style.display = 'block'; });
  $('instalar').addEventListener('click', function () {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt(); pedidoInstalar = null; $('instalar').style.display = 'none';
  });
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone && !localStorage.getItem('ios-ok')) $('ios').style.display = 'block';
  $('ios-x').addEventListener('click', function () { $('ios').style.display = 'none'; localStorage.setItem('ios-ok', '1'); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js'); // funciona em https e localhost

  chips(); desenhar(); atualizar();
})();
