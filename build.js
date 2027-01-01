// build.js: gera o index.html "tudo em um" (scripts, músicas e sons embutidos).
//
// FONTE:  index.fonte.html  + os arquivos .js da raiz + a pasta sons-novos/
// SAÍDA:  index.html (é o arquivo que o GitHub Pages abre; NÃO edite à mão)
//
// Como editar o jogo:
//   1. mexa no index.fonte.html (código principal) e/ou nos .js (fuga.js, acabamento.js ...)
//   2. rode: node build.js
//   3. salve (commit/push) o index.fonte.html, os .js e o index.html gerado
const fs = require('fs'), path = require('path');
const RAIZ = __dirname, rd = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');
const ex = (p) => fs.existsSync(path.join(RAIZ, p));
const mime = (f) => f.endsWith('.mp3') ? 'audio/mpeg' : f.endsWith('.wav') ? 'audio/wav' : f.endsWith('.ogg') ? 'audio/ogg' : f.endsWith('.mp4') ? 'video/mp4' : f.endsWith('.png') ? 'image/png' : f.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream';
const b64 = (p) => 'data:' + mime(p) + ';base64,' + fs.readFileSync(path.join(RAIZ, p)).toString('base64');
const FONTE = ex('index.fonte.html') ? 'index.fonte.html' : 'index.html';

let html = rd(FONTE);

// 1) <script src="x.js"></script> -> <script data-src="x.js">conteudo</script>
html = html.replace(/<script src="([^"]+\.js)"><\/script>/g, (m, f) => {
  if (/^musicas-.*\.js$/.test(f)) return m; // tratado abaixo
  if (!ex(f)) throw new Error('script não encontrado: ' + f);
  const js = rd(f);
  if (/<\/script/i.test(js)) throw new Error(f + ' contém </script>');
  return `<script data-src="${f}">\n/* ===== ${f} (embutido pelo build.js a partir de ${f}) ===== */\n${js}\n</script>`;
});

// 1b) vídeo de abertura: src="abertura.mp4" -> data URL (toca enquanto o jogo carrega, sem som)
if (ex('abertura.mp4')) { html = html.replace(/src="abertura\.mp4"/g, () => 'src="' + b64('abertura.mp4') + '"'); }

// 2) músicas: um bloco JSON no lugar de musicas-menu.js (o jogo lê em window.FAIXAS/CORRIDA/DRIFT)
const arr = (f) => { const t = rd(f), i = t.indexOf('['), j = t.lastIndexOf(']'); if (i < 0 || j < i) throw new Error('sem faixas em ' + f); return t.slice(i, j + 1).replace(/'/g, '"'); };
const dadosMusicas = `{"FAIXAS":${arr('musicas-menu.js')},"CORRIDA":${arr('musicas-corrida.js')},"DRIFT":${arr('musicas-drift.js')}}`;
html = html.replace(/<script src="musicas-(menu|corrida|drift)\.js"><\/script>\s*/g, '');
if (html.includes('src="musicas-')) throw new Error('músicas: não achei as tags musicas-*.js no fonte');

// 3) sons: todos os arquivos de sons-novos (menos falas-hq, que já vão em base64 dentro da HQ),
//    o motor do freesound e a música da cutscene -> mapa caminho -> data URL (carregado sob demanda)
const sons = {};
const anda = (dir) => { for (const n of fs.readdirSync(path.join(RAIZ, dir))) { const p = dir + '/' + n; const st = fs.statSync(path.join(RAIZ, p));
  if (st.isDirectory()) { if (p === 'sons-novos/falas-hq') continue; anda(p); } else if (/\.(mp3|ogg|wav)$/i.test(n)) sons[p] = b64(p); } };
anda('sons-novos');
sons['freesound_community-engine-47745.mp3'] = b64('freesound_community-engine-47745.mp3');
sons['musica-cutscene.mp3'] = b64('musica-cutscene.mp3');
const blocoSons = `<script type="application/json" id="SONS_EMB">${JSON.stringify(sons)}</script>`; // lido sob demanda por window.leSon()
// dados grandes vão no FIM do HTML: o jogo abre sem esperar por eles (são lidos sob demanda)
const blocoDados = `\n<!-- dados embutidos: músicas e sons (lidos sob demanda pelo jogo) -->\n<div id="DADOS_ANCORA"></div><script type="application/json" id="MUSICAS_EMB">${dadosMusicas}</script>\n${blocoSons}\n`;
html = html.replace(/<div id="DADOS_ANCORA"><\/div>[\s\S]*?<\/body>/, () => blocoDados + '</body>');
if (!html.includes('id="DADOS_ANCORA"')) html = html.replace(/<\/body>/, () => blocoDados + '</body>');
if (!html.includes('id="SONS_EMB"') || !html.includes('id="MUSICAS_EMB"')) throw new Error('dados: não achei </body>');

// 4) nenhum arquivo externo pode sobrar (o jogo precisa carregar tudo de dentro do HTML)
const sobrou = [...html.matchAll(/<(script|link|img|video|source)\b([^>]*)>/gi)].map((m) => { const a = m[2].match(/(?<![-\w])(?:src|href)="([^"]+)"/); return a && !/^(#|data:|https?:)/.test(a[1]) ? a[1] : null; }).filter(Boolean);
if (sobrou.length) console.warn('AVISO: referências a arquivos externos:', sobrou.join(', '));

fs.writeFileSync(path.join(RAIZ, 'index.html'), html);
console.log('index.html gerado a partir de ' + FONTE + ':', (Buffer.byteLength(html) / 1e6).toFixed(1), 'MB |', Object.keys(sons).length, 'sons embutidos |', (dadosMusicas.length / 1e6).toFixed(1), 'MB de músicas');
