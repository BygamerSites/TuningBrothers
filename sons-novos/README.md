# Tuning Brothers — Pacote de Sons Novos

Pasta separada com sons novos para **absolutamente tudo** que já existia no jogo:
motores, turbo, pneus, ambiente, colisões, nitro, interface, pit stop, eventos
e as falas narradas da HQ.

> **As músicas NÃO foram tocadas.** Os arquivos `musicas-menu.js`,
> `musicas-corrida.js` e `musicas-drift.js` permanecem 100% intactos
> (verificável com `git status`). Este pacote é só a pasta `sons-novos/`.

## Estrutura

| Pasta | Conteúdo | Uso no jogo |
|---|---|---|
| `motor/` | 8 sons de motor (7 upgrades + F1) | Loop do motor por nível/tipo |
| `turbo/` | spool e flutter níveis 1–3, válvula de alívio, wastegate | Turbo por nível de upgrade |
| `pneus/` | drift, arrancada, freada, pneu estourado | Derrapagem, largada, frenagem |
| `ambiente/` | terra/cascalho, chuva, poças, fogo | Pistas de terra, chuva, água, incêndio |
| `colisao/` | batida leve, batida forte, explosão, pipoco de escape | Colisões e backfire |
| `nitro/` | `nitro-jato.mp3` (contínuo), `nitro-ativacao.mp3` (curto), **`nitro-punch.mp3` (o SOCÃO)** | Nitro: o punch é o impacto forte tipo "pistisiuuuu" ao ativar, não só o chiado |
| `ui/` | hover, clique, beep vermelho, beep verde | Menus e botões |
| `pit/` | pit stop completo | Entrada nos boxes |
| `eventos/` | turbo estourado, troca de pneu furado, sirene de bombeiros, freio de mão arrebentado, limpador quebrado, pane elétrica | Eventos aleatórios da corrida |
| `falas-eventos/` | 6 falas narradas (WAV pt-BR) dos eventos acima + Nando religando as luzes | Avisos durante a corrida |
| `falas-hq/cap00`–`cap10/` | **83 falas** (WAV pt-BR), uma por quadro, capítulos 00 a 10 | Narração da história em quadrinhos |
| `loops/` | 17 loops contínuos de 3s com emenda suave (crossfade) | Versões prontas para loopar sem clique: 8 motores, drift, nitro, terra, chuva, poças, fogo e spool 1–3 |

## Motores — um som para cada nível

| Arquivo | Tipo no jogo |
|---|---|
| `motor/motor-00-original.mp3` | Original |
| `motor/motor-01-4cil-turbo.mp3` | 4 cilindros turbo |
| `motor/motor-02-6cil-turbo.mp3` | 6 em linha turbo |
| `motor/motor-03-v8.mp3` | V8 |
| `motor/motor-04-v8-supercharger.mp3` | V8 supercharger |
| `motor/motor-05-v10.mp3` | V10 |
| `motor/motor-06-eletrico.mp3` | Elétrico |
| `motor/motor-07-f1.mp3` | Configuração F1 |

Cada arquivo foi conferido individualmente (hashes diferentes — nenhum motor
é cópia do outro). Os loops em `loops/motor/*-loop.mp3` já vêm com emenda
seamless para tocar em repetição contínua com `playbackRate` variando com o RPM.

## Turbo — som diferente por nível

- `turbo/spool-nivel1/2/3.mp3` — assobio da turbina subindo (nível 1 mais suave, nível 3 mais agressivo)
- `turbo/flutter-nivel1/2/3.mp3` — flutter ao tirar o pé
- `turbo/troca-marcha-nivel1/2/3.mp3` — **assovio da turbina na troca de marcha**: enche, esvazia na troca (com flutter da válvula) e volta a encher na marcha seguinte; um arquivo por nível de turbo
- `turbo/valvula-alivio.mp3` — descarga da válvula
- `turbo/wastegate.mp3` — atuação da wastegate

## Nitro — com soco! 🔥

- `nitro/nitro-punch.mp3` — **o pedido especial**: impacto forte na ativação,
  tipo um soco no peito ("pistisiuuuuuuuuuuu"), bem diferente do chiado "tssss".
  Toque junto com a ativação para sentir o tranco.
- `nitro/nitro-jato.mp3` — jato contínuo enquanto o nitro está ligado (loop em `loops/nitro/`)
- `nitro/nitro-ativacao.mp3` — clique/chiado curto de acionamento

## Falas

- **HQ:** 83 WAVs pt-BR (voz narrador), um por quadro (`falas-hq/capXX/qYY.wav`).
  Os textos corrigidos estão em `falas-hq/textos-hq.json`.
- **Eventos:** 6 WAVs pt-BR com avisos falados durante a corrida
  (`freio-mao-arrebentou`, `turbo-estourado`, `pneu-furado`,
  `limpador-quebrado`, `pane-eletrica`, `nando-religou-luzes`).

## Arquivos

- Efeitos: MP3 · Falas: WAV · Loops: MP3 3s mono 44,1 kHz
- `manifest.json` — lista completa com caminho, duração, tamanho e loudness de cada arquivo
- `INTEGRACAO.md` — exemplo de código para ligar os sons no jogo (opcional,
  o jogo atual continua funcionando sem nada disso)

## Totais

- 134 arquivos originais (45 efeitos + 89 falas) + 17 loops = **151 áudios**
- ~205s de efeitos + ~393s de falas narradas

## Volumes normalizados (v1.1)

Antes, os arquivos variavam **35,9 dB** entre si (de −44,0 a −8,1 LUFS) — alguns
estourados, outros quase inaudíveis. Todos foram normalizados por loudness
integrada (LUFS, padrão EBU R128) com teto de pico verdadeiro de −1 dBTP:

| Categoria | Alvo |
|---|---|
| Falas (`falas-hq/`, `falas-eventos/`) | −16 LUFS |
| Loops, motores e ambiente | −18 LUFS |
| Efeitos (turbo, pneus, colisão, nitro, UI, pit, eventos) | −14 LUFS |

Resultado: desvio médio de ~0,8 dB do alvo, nenhum arquivo estourando o pico.
Sons de impacto muito curto (clique, pipoco de escape, batida leve) ficam
alguns dB abaixo do alvo em LUFS porque o pico deles é o próprio som — nesses
casos o casamento é pelo pico, e eles continuam audíveis e no ponto.
A medição arquivo a arquivo está em `manifest.json` (`integrado_LUFS` / `true_peak_dBTP`).
