# Integração (opcional) — ligar os sons novos no jogo

O pacote funciona sozinho na pasta `sons-novos/`. Para usar no jogo,
carregue os arquivos por caminho relativo e toque com WebAudio/`Audio`.
As músicas (`musicas-*.js`) não precisam mudar em nada.

```js
const S = (p) => new Audio(`sons-novos/${p}`);

// Motor por tipo (loop contínuo, variar playbackRate com o RPM)
const MOTOR = {
  original: 'loops/motor/motor-00-original-loop.mp3',
  '4cil':   'loops/motor/motor-01-4cil-turbo-loop.mp3',
  '6cil':   'loops/motor/motor-02-6cil-turbo-loop.mp3',
  v8:       'loops/motor/motor-03-v8-loop.mp3',
  v8sc:     'loops/motor/motor-04-v8-supercharger-loop.mp3',
  v10:      'loops/motor/motor-05-v10-loop.mp3',
  eletrico: 'loops/motor/motor-06-eletrico-loop.mp3',
  f1:       'loops/motor/motor-07-f1-loop.mp3',
};

// Nitro: soco + jato contínuo
function nitroOn() {
  S('nitro/nitro-punch.mp3').play();          // o SOCÃO "pistisiuuuu"
  const jato = S('loops/nitro/nitro-jato-loop.mp3');
  jato.loop = true; jato.play();
  return jato; // parar com jato.pause() ao desligar
}

// Exemplos de uma linha
S('turbo/spool-nivel3.mp3').play();           // turbo nível 3
S('turbo/troca-marcha-nivel3.mp3').play();      // assovio esvazia/enches na troca de marcha
S('pneus/pneu-drift.mp3').play();             // derrapagem
S('colisao/batida-forte.mp3').play();         // batida forte
S('ui/clique.mp3').play();                    // botão
S('falas-hq/cap00/q00.wav').play();           // narração da HQ (cap 00, quadro 00)
S('falas-eventos/turbo-estourado.wav').play();// aviso falado de evento
```

Mapeamento completo de cada arquivo ↔ evento do jogo: ver `README.md` e `manifest.json`.
