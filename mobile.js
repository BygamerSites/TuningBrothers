/* mobile.js — controles touch do APK (ícones/sprites, sem texto nos botões)
   - Acelerador/freio em formato de pedal (direita), volante à esquerda
   - Botão de câmera cinza (troca de câmera, mesma tecla V do jogo)
   - 3 tipos de direção: setas / volante girando na tela / inclinar o celular
   - Personalização: tamanho, opacidade, espelhar lados e arrastar os botões
   - Modo leve (window.LEVE) sempre ligado quando o controle mobile está ativo
   Tudo salvo em localStorage 'tbMob'. Só aparece enquanto dirigindo (#d visível). */
(() => {
  const ua = navigator.userAgent || '';
  const forca = /[?&]mobile=1\b/.test(location.search);
  const semMob = /[?&]nomobile=1\b/.test(location.search);
  const ehMobile = !semMob && (forca || window.__TB_APP__ || /Android|iPhone|iPad|Mobile/i.test(ua) ||
    'ontouchstart' in window || (window.matchMedia && matchMedia('(pointer:coarse)').matches));
  if (!ehMobile) return;
  window.LEVE = true; // modo leve sempre ligado no mobile/APK
  document.body.classList.add('tb-on');

  const LS = 'tbMob';
  let cfg = { volante: 2, tamanho: 1, opacidade: .9, espelho: false, pos: {} };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  if (![1, 2, 3].includes(cfg.volante)) cfg.volante = 2;
  const salva = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch (e) {} };

  // ---------- ícones (sprites SVG, nenhum texto visível) ----------
  const ico = {
    camera: '<svg viewBox="0 0 64 64"><rect x="6" y="18" width="52" height="36" rx="7" fill="#e8e8e8"/><rect x="22" y="10" width="20" height="10" rx="3" fill="#cfcfcf"/><circle cx="32" cy="36" r="11" fill="#9a9a9a"/><circle cx="32" cy="36" r="6.5" fill="#5a5a5a"/><circle cx="32" cy="36" r="3" fill="#222"/></svg>',
    pedalA: '<svg viewBox="0 0 64 96"><rect x="14" y="6" width="36" height="84" rx="9" fill="#2ecc71" stroke="#0d5c33" stroke-width="4"/><path d="M22 26h20M22 42h20M22 58h20M22 74h20" stroke="#0d5c33" stroke-width="5" stroke-linecap="round"/></svg>',
    pedalF: '<svg viewBox="0 0 64 96"><rect x="10" y="22" width="44" height="68" rx="9" fill="#e01b24" stroke="#6e0d12" stroke-width="4"/><path d="M19 40h26M19 55h26M19 70h26" stroke="#6e0d12" stroke-width="5" stroke-linecap="round"/></svg>',
    setaE: '<svg viewBox="0 0 64 64"><polygon points="44,10 16,32 44,54" fill="#fff"/></svg>',
    setaD: '<svg viewBox="0 0 64 64"><polygon points="20,10 48,32 20,54" fill="#fff"/></svg>',
    volante: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#22222c" stroke-width="13"/><circle cx="60" cy="60" r="52" fill="none" stroke="#45475a" stroke-width="5"/><rect x="52" y="52" width="16" height="58" rx="7" fill="#33334a"/><rect x="12" y="52" width="48" height="15" rx="7" fill="#33334a"/><rect x="60" y="52" width="48" height="15" rx="7" fill="#33334a"/><circle cx="60" cy="60" r="14" fill="#c9744e" stroke="#22222c" stroke-width="4"/></svg>',
    inclinar: '<svg viewBox="0 0 64 64"><rect x="18" y="6" width="28" height="52" rx="6" fill="#4aa3ee" stroke="#144a7a" stroke-width="4" transform="rotate(24 32 32)"/><circle cx="32" cy="50" r="3" fill="#fff" transform="rotate(24 32 32)"/><path d="M8 18a26 26 0 0 1 10-8M56 18a26 26 0 0 0-10-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    nitro: '<svg viewBox="0 0 64 64"><path d="M36 4c3 12 18 18 18 34a18 18 0 0 1-36 0c0-10 6-15 10-21 1 5 3 7 6 9-1-8 0-15 2-22z" fill="#ff8a1e" stroke="#a34d00" stroke-width="3"/><path d="M32 34c2 6 8 8 8 14a8 8 0 0 1-16 0c0-5 3-8 5-11 1 3 2 4 3 5 0-3 0-6 0-8z" fill="#ffd23e"/></svg>',
    drift: '<svg viewBox="0 0 64 64"><path d="M52 32a20 20 0 1 1-6-14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><polygon points="40,4 56,12 42,24" fill="#fff"/></svg>',
    pausa: '<svg viewBox="0 0 64 64"><rect x="14" y="10" width="13" height="44" rx="4" fill="#fff"/><rect x="37" y="10" width="13" height="44" rx="4" fill="#fff"/></svg>',
    casa: '<svg viewBox="0 0 64 64"><path d="M32 8L8 30h8v24h14V38h4v16h14V30h8z" fill="#fff"/></svg>',
    gear: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="17" fill="none" stroke="#eef" stroke-width="11" stroke-dasharray="9 6.5"/><circle cx="32" cy="32" r="12" fill="#eef"/><circle cx="32" cy="32" r="6" fill="#24204a"/></svg>',
    mover: '<svg viewBox="0 0 64 64"><path d="M32 6v52M6 32h52M32 6l-9 10M32 6l9 10M32 58l-9-10M32 58l9-10M6 32l10-9M6 32l10 9M58 32l-10-9M58 32l-10 9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    espelho: '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="22" height="36" rx="5" fill="#4aa3ee"/><rect x="36" y="14" width="22" height="36" rx="5" fill="#2ecc71"/><path d="M28 32h8M32 27l5 5-5 5" stroke="#fff" stroke-width="4" fill="none"/></svg>',
    reset: '<svg viewBox="0 0 64 64"><path d="M12 32a20 20 0 1 0 6-14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><polygon points="24,4 8,12 22,24" fill="#fff"/></svg>'
  };

  const CSS = `
#tbMob{position:fixed;inset:0;z-index:60;pointer-events:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#tbMob *{box-sizing:border-box}
body.tb-on .pd{display:none!important}
.tb-b{position:absolute;pointer-events:auto;touch-action:none;border:2px solid #fff3;border-radius:50%;background:#14102acc;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;overflow:hidden}
.tb-b svg{width:78%;height:78%;pointer-events:none}
.tb-b.ativo{background:#ff2e88cc!important;border-color:#fff}
#tbPedais{position:absolute;pointer-events:none;display:flex;align-items:flex-end;gap:14px}
#tbPedais .tb-b{position:relative;border-radius:16px}
#tbAcel{width:calc(74px*var(--tbT));height:calc(118px*var(--tbT))}
#tbFreio{width:calc(66px*var(--tbT));height:calc(92px*var(--tbT))}
#tbCam{width:calc(60px*var(--tbT));height:calc(60px*var(--tbT));background:linear-gradient(#bdbdbd,#7d7d7d);border-color:#0006}
#tbNitro,#tbDrift{width:calc(58px*var(--tbT));height:calc(58px*var(--tbT))}
#tbGear{width:44px;height:44px;opacity:.75}
#tbPausa,#tbSair{width:calc(56px*var(--tbT));height:calc(56px*var(--tbT))}
#tbSetas{position:absolute;display:flex;gap:12px;pointer-events:none}
#tbSetas .tb-b{position:relative;width:calc(72px*var(--tbT));height:calc(72px*var(--tbT))}
#tbVolante{position:absolute;width:calc(168px*var(--tbT));height:calc(168px*var(--tbT));border-radius:50%;pointer-events:auto;touch-action:none}
#tbVolante svg{width:100%;height:100%;pointer-events:none}
#tbIncl{position:absolute;width:calc(150px*var(--tbT));height:calc(54px*var(--tbT));border-radius:14px;pointer-events:none;background:#14102ab3;border:2px solid #fff3;display:flex;align-items:center;justify-content:center}
#tbIncl .bolha{width:22px;height:22px;border-radius:50%;background:#ff2e88;border:2px solid #fff}
#tbPainel[hidden]{display:none!important}
#tbPainel{position:absolute;left:10px;top:64px;pointer-events:auto;background:#12102ae8;border:2px solid #ff2e88;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:10px;align-items:center}
#tbPainel .linha{display:flex;gap:8px;align-items:center;justify-content:center}
#tbPainel .tb-b{position:relative;width:52px;height:52px}
#tbPainel .tb-b.sel{background:#ff2e88}
#tbPainel input[type=range]{width:150px;accent-color:#ff2e88}
#tbMob.edit .tb-b{outline:2px dashed #ffd23e;outline-offset:2px}
#tbMob.edit #tbVolante{outline:2px dashed #ffd23e;outline-offset:3px}
`;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  const raiz = document.createElement('div');
  raiz.id = 'tbMob';
  raiz.style.setProperty('--tbT', cfg.tamanho);
  raiz.style.opacity = cfg.opacidade;
  raiz.innerHTML = `
    <div id="tbSetas"><button type="button" class="tb-b" id="tbEsq" aria-label="Esquerda">${ico.setaE}</button><button type="button" class="tb-b" id="tbDir" aria-label="Direita">${ico.setaD}</button></div>
    <div id="tbVolante" aria-label="Volante">${ico.volante}</div>
    <div id="tbIncl"><div class="bolha" id="tbBolha"></div></div>
    <div id="tbPedais"><button type="button" class="tb-b" id="tbDrift" aria-label="Drift">${ico.drift}</button><button type="button" class="tb-b" id="tbFreio" aria-label="Freio">${ico.pedalF}</button><button type="button" class="tb-b" id="tbAcel" aria-label="Acelerador">${ico.pedalA}</button></div>
    <button type="button" class="tb-b" id="tbNitro" aria-label="Nitro">${ico.nitro}</button>
    <button type="button" class="tb-b" id="tbCam" aria-label="Trocar câmera">${ico.camera}</button>
    <button type="button" class="tb-b" id="tbPausa" aria-label="Pausar">${ico.pausa}</button>
    <button type="button" class="tb-b" id="tbSair" aria-label="Voltar à garagem">${ico.casa}</button>
    <button type="button" class="tb-b" id="tbGear" aria-label="Personalizar botões">${ico.gear}</button>
    <div id="tbPainel" hidden>
      <div class="linha">
        <button type="button" class="tb-b" data-vol="1" aria-label="Volante com setas">${ico.setaD}</button>
        <button type="button" class="tb-b" data-vol="2" aria-label="Volante giratório">${ico.volante}</button>
        <button type="button" class="tb-b" data-vol="3" aria-label="Inclinar o celular">${ico.inclinar}</button>
      </div>
      <div class="linha"><input type="range" id="tbTam" min="70" max="150" step="5" aria-label="Tamanho dos botões"></div>
      <div class="linha"><input type="range" id="tbOpa" min="30" max="100" step="5" aria-label="Opacidade dos botões"></div>
      <div class="linha">
        <button type="button" class="tb-b" id="tbMover" aria-label="Arrastar botões">${ico.mover}</button>
        <button type="button" class="tb-b" id="tbEsp" aria-label="Espelhar lados">${ico.espelho}</button>
        <button type="button" class="tb-b" id="tbReset" aria-label="Restaurar posições">${ico.reset}</button>
      </div>
    </div>`;
  document.body.appendChild(raiz);
  const $ = (s) => raiz.querySelector(s);
  const el = {
    setas: $('#tbSetas'), esq: $('#tbEsq'), dir: $('#tbDir'), volante: $('#tbVolante'),
    incl: $('#tbIncl'), bolha: $('#tbBolha'), pedais: $('#tbPedais'), acel: $('#tbAcel'),
    freio: $('#tbFreio'), drift: $('#tbDrift'), nitro: $('#tbNitro'), cam: $('#tbCam'),
    gear: $('#tbGear'), painel: $('#tbPainel'), pausa: $('#tbPausa'), sairB: $('#tbSair')
  };

  // esconde o botão de câmera antigo do jogo (o nosso cinza substitui)
  document.querySelectorAll('button').forEach(b => { if (b.textContent.includes('(V)') || b.textContent.trim() === '⏸' || b.getAttribute('aria-label') === 'Pausa') b.style.display = 'none'; });

  // ---------- posições padrão / espelho / personalizadas ----------
  const ids = { acel: el.acel, freio: el.freio, drift: el.drift, nitro: el.nitro, cam: el.cam, setas: el.setas, volante: el.volante, incl: el.incl, pedais: el.pedais, pausa: el.pausa, sairB: el.sairB };
  function layout() {
    const e = cfg.espelho;
    const pad = 'calc(14px + env(safe-area-inset-bottom))';
    el.pedais.style.cssText = `right:${e ? 'auto' : '12px'};left:${e ? '12px' : 'auto'};bottom:${pad};flex-direction:${e ? 'row-reverse' : 'row'}`;
    el.setas.style.cssText = `left:${e ? 'auto' : '12px'};right:${e ? '12px' : 'auto'};bottom:${pad}`;
    el.volante.style.cssText = `left:${e ? 'auto' : '18px'};right:${e ? '18px' : 'auto'};bottom:${pad}`;
    el.incl.style.cssText = `left:${e ? 'auto' : '26px'};right:${e ? '26px' : 'auto'};bottom:calc(84px + env(safe-area-inset-bottom))`;
    el.cam.style.cssText = `right:${e ? 'auto' : '12px'};left:${e ? '12px' : 'auto'};top:36%`;
    el.nitro.style.cssText = `right:${e ? 'auto' : 'calc(104px*var(--tbT))'};left:${e ? 'calc(104px*var(--tbT))' : 'auto'};bottom:calc(150px*var(--tbT) + env(safe-area-inset-bottom))`;
    el.gear.style.cssText = 'left:10px;top:calc(150px + env(safe-area-inset-top))';
    el.pausa.style.cssText = `right:${e ? 'auto' : '12px'};left:${e ? '12px' : 'auto'};top:calc(10px + env(safe-area-inset-top))`;
    el.sairB.style.cssText = `right:${e ? 'auto' : 'calc(76px*var(--tbT))'};left:${e ? 'calc(76px*var(--tbT))' : 'auto'};top:calc(10px + env(safe-area-inset-top))`;
    // posições arrastadas têm prioridade
    for (const k in cfg.pos || {}) {
      const n = ids[k], p = cfg.pos[k];
      if (!n || !p) continue;
      n.style.left = p.x + 'px'; n.style.top = p.y + 'px';
      n.style.right = 'auto'; n.style.bottom = 'auto';
    }
    if (cfg.pos && cfg.pos.pedais) { el.acel.style.position = ''; el.freio.style.position = ''; el.drift.style.position = ''; }
  }

  // ---------- tipo de volante ----------
  function aplicaVolante() {
    el.setas.style.display = cfg.volante === 1 ? 'flex' : 'none';
    el.volante.style.display = cfg.volante === 2 ? 'block' : 'none';
    el.incl.style.display = cfg.volante === 3 ? 'flex' : 'none';
    raiz.querySelectorAll('[data-vol]').forEach(b => b.classList.toggle('sel', +b.dataset.vol === cfg.volante));
    if (cfg.volante !== 2) { window.__tbDir = 0; el.volante.firstElementChild.style.transform = ''; }
    if (cfg.volante !== 3) { window.__tbDir = 0; el.bolha.style.transform = ''; }
  }

  // ---------- segurar botão = tecla do jogo ----------
  let editando = false;
  const arrastando = new Map();
  function comecaArraste(ev, alvo, chave) {
    const r = alvo.getBoundingClientRect();
    arrastando.set(ev.pointerId, { chave, alvo, dx: ev.clientX - r.left, dy: ev.clientY - r.top });
    alvo.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  }
  function segura(botao, chaveTecla, chavePos) {
    botao.addEventListener('pointerdown', ev => {
      if (editando) return comecaArraste(ev, botao, chavePos);
      ev.preventDefault();
      try { botao.setPointerCapture(ev.pointerId); } catch (e) {}
      if (typeof tecla !== 'undefined') tecla[chaveTecla] = 1;
      botao.classList.add('ativo');
    });
    const solta = () => {
      if (typeof tecla !== 'undefined') tecla[chaveTecla] = 0;
      botao.classList.remove('ativo');
    };
    botao.addEventListener('pointerup', solta);
    botao.addEventListener('pointercancel', solta);
    botao.addEventListener('lostpointercapture', solta);
  }
  segura(el.acel, 'w', 'acel');
  segura(el.freio, 's', 'freio');
  segura(el.drift, ' ', 'drift');
  segura(el.nitro, 'shift', 'nitro');
  segura(el.esq, 'a', 'setas');
  segura(el.dir, 'd', 'setas');

  // arrastar no modo edição (qualquer botão/contêiner)
  raiz.addEventListener('pointermove', ev => {
    const a = arrastando.get(ev.pointerId);
    if (!a) return;
    const x = Math.max(0, Math.min(innerWidth - 30, ev.clientX - a.dx));
    const y = Math.max(0, Math.min(innerHeight - 30, ev.clientY - a.dy));
    a.alvo.style.left = x + 'px'; a.alvo.style.top = y + 'px';
    a.alvo.style.right = 'auto'; a.alvo.style.bottom = 'auto';
    cfg.pos[a.chave] = { x: Math.round(x), y: Math.round(y) };
  });
  const fimArraste = ev => { if (arrastando.delete(ev.pointerId)) salva(); };
  raiz.addEventListener('pointerup', fimArraste);
  raiz.addEventListener('pointercancel', fimArraste);
  // contêineres arrastáveis no modo edição
  [['setas', el.setas], ['pedais', el.pedais]].forEach(([k, n]) => {
    n.addEventListener('pointerdown', ev => { if (editando && ev.target === n) comecaArraste(ev, n, k); });
  });

  // ---------- pause e garagem (ícones): chamam os botões originais ----------
  function clicaOriginal(id) { const b = document.getElementById(id) || document.querySelector('button[aria-label="Pausar"],button[aria-label="Pausa"]'); if (b) b.click(); }
  el.pausa.addEventListener('pointerdown', ev => {
    if (editando) return comecaArraste(ev, el.pausa, 'pausa');
    ev.preventDefault();
    clicaOriginal('bP');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
  });
  el.sairB.addEventListener('pointerdown', ev => {
    if (editando) return comecaArraste(ev, el.sairB, 'sairB');
    ev.preventDefault();
    clicaOriginal('sair');
  });

  // ---------- câmera (cinza, sem texto): dispara a mesma tecla V ----------
  el.cam.addEventListener('pointerdown', ev => {
    if (editando) return comecaArraste(ev, el.cam, 'cam');
    ev.preventDefault();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', code: 'KeyV', bubbles: true }));
    el.cam.classList.add('ativo');
    setTimeout(() => el.cam.classList.remove('ativo'), 180);
  });

  // ---------- volante giratório ----------
  const svgVol = el.volante.firstElementChild;
  let girando = null;
  el.volante.addEventListener('pointerdown', ev => {
    if (editando) return comecaArraste(ev, el.volante, 'volante');
    ev.preventDefault();
    try { el.volante.setPointerCapture(ev.pointerId); } catch (e) {}
    girando = ev.pointerId;
    gira(ev);
  });
  function gira(ev) {
    const r = el.volante.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let ang = Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90; // 0 = topo
    if (ang > 180) ang -= 360;
    const lim = Math.max(-120, Math.min(120, ang));
    svgVol.style.transform = `rotate(${lim}deg)`;
    const v = lim / 120;
    window.__tbDir = Math.abs(v) < .07 ? 0 : -v; // horário = direita (dir<0), igual ao jogo
    el.bolha.style.transform = '';
  }
  const soltaVolante = ev => {
    if (girando === null || ev.pointerId !== girando) return;
    girando = null;
    window.__tbDir = 0;
    svgVol.style.transform = '';
  };
  el.volante.addEventListener('pointermove', ev => { if (ev.pointerId === girando) gira(ev); });
  el.volante.addEventListener('pointerup', soltaVolante);
  el.volante.addEventListener('pointercancel', soltaVolante);

  // ---------- inclinar o celular ----------
  let sensorLigado = false;
  function ligaSensor() {
    if (sensorLigado) return;
    const ligar = () => {
      sensorLigado = true;
      addEventListener('deviceorientation', ev => {
        if (cfg.volante !== 3) return;
        const paisagem = Math.abs((screen.orientation && screen.orientation.angle) || window.orientation || 0) === 90;
        let v = paisagem ? (ev.beta || 0) : (ev.gamma || 0);
        if (paisagem) v -= 45; // neutro aproximado em paisagem
        const n = Math.max(-1, Math.min(1, v / 24));
        window.__tbDir = Math.abs(n) < .1 ? 0 : -n; // inclinar p/ direita = direita
        el.bolha.style.transform = `translateX(${n * 52}px)`;
      });
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
      DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') ligar(); }).catch(() => {});
    } else ligar();
  }

  // ---------- painel de personalização ----------
  el.gear.addEventListener('click', ev => {
    ev.stopPropagation();
    el.painel.hidden = !el.painel.hidden;
    el.gear.classList.toggle('ativo', !el.painel.hidden);
  });
  raiz.querySelectorAll('[data-vol]').forEach(b => b.addEventListener('click', () => {
    cfg.volante = +b.dataset.vol;
    salva(); aplicaVolante();
    if (cfg.volante === 3) ligaSensor();
  }));
  const tam = $('#tbTam'), opa = $('#tbOpa');
  tam.value = Math.round((cfg.tamanho || 1) * 100);
  opa.value = Math.round((cfg.opacidade || .9) * 100);
  tam.addEventListener('input', () => {
    cfg.tamanho = tam.value / 100;
    raiz.style.setProperty('--tbT', cfg.tamanho);
    salva();
  });
  opa.addEventListener('input', () => {
    cfg.opacidade = opa.value / 100;
    raiz.style.opacity = cfg.opacidade;
    salva();
  });
  $('#tbMover').addEventListener('click', ev => {
    editando = !editando;
    raiz.classList.toggle('edit', editando);
    ev.currentTarget.classList.toggle('sel', editando);
    if (!editando) salva();
  });
  $('#tbEsp').addEventListener('click', () => { cfg.espelho = !cfg.espelho; salva(); layout(); });
  $('#tbReset').addEventListener('click', () => { cfg.pos = {}; salva(); layout(); });

  raiz.addEventListener('contextmenu', ev => ev.preventDefault());

  // ---------- mostra só dirigindo ----------
  function visivel() {
    const d = document.getElementById('d');
    const pausadoAgora = typeof pausado !== 'undefined' && pausado;
    const on = !!d && !d.hidden && !pausadoAgora;
    raiz.style.display = on ? 'block' : 'none';
    if (!on) {
      window.__tbDir = 0;
      if (typeof tecla !== 'undefined') { tecla.w = tecla.s = tecla.a = tecla.d = tecla[' '] = tecla.shift = 0; }
    }
  }
  layout();
  aplicaVolante();
  visivel();
  setInterval(visivel, 250);
  addEventListener('resize', layout);
  window.__tbMobCfg = cfg;
})();
