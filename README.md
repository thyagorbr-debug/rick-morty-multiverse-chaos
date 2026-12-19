# 🌀 Rick and Morty — Multiverse Chaos v2.0

Jogo de **ação, plataforma e exploração dimensional** feito por fã, completo e jogável no navegador (desktop e celular). A **portal gun é a mecânica central**: crie portais de entrada e saída para atravessar o cenário, transportar caixas, redirecionar tiros, resolver puzzles e lutar contra chefões.

> ⚠️ **Uso estritamente particular e sem fins comerciais.** *Rick and Morty* é criação de Justin Roiland e Dan Harmon (Adult Swim). Fan game sem afiliação nem endosso dos detentores dos direitos. Toda a arte é procedural (Canvas), música e efeitos são sintetizados via Web Audio API e nenhum asset oficial da série é utilizado.

Esta é a **v2.0 (Multiverse Chaos)**, evolução da v1 *Fuga das Dimensões* — repositório e link próprios, arquitetura modular e sistemas novos (habilidades, inventário, especiais, cristais secretos, chefões em 3 fases e mais).

## 🎮 Como jogar

Abra o link do GitHub Pages ou sirva a pasta localmente:

```bash
python3 -m http.server 8000   # ou: npm run serve
# abra http://localhost:8000
```

### Controles

| Ação | Teclado/Mouse | Touch | Gamepad |
|---|---|---|---|
| Mover | A/D ou ←/→ | ◀ ▶ | Analógico/D-pad |
| Pular (duplo/triplo) | Espaço / W / ↑ | ⬆ | A |
| Mirar e atirar | Mouse + clique | 🔫 (mira assistida) | RT / X |
| Portal azul / verde | Q / E (botão direito = verde) | 🌀 / 🟢 | LB / RB |
| Trocar arma (raios/plumbus) | 1 / 2 | 🔁 | — |
| Usar itens do inventário | 3 / 4 / 5 / 6 | pela tela de inventário | — |
| **Habilidade especial** | **F** | ⭐ | LT |
| Dash / esquiva | Shift | 💨 | B |
| Escudo de plasma | C (segurar) | — | — |
| Lentidão temporal | V (segurar) | — | — |
| Invocar Meeseeks | R | — | Y |
| Pausar | Esc / P | ⏸ | Start |

Teclas principais remapeáveis em Configurações (com sensibilidade de mira, volume geral/música/efeitos, qualidade gráfica e acessibilidade: reduzir flashes, portais para daltonismo e texto maior).

## 🌌 Campanha — 6 dimensões

1. 🏠 **Terra C-137** — invasão Gromflomite; fundamentos de movimento, combate e portais.
2. 🏙 **Cidadela dos Ricks** — cidade cósmica, interruptores/barreiras e inimigos com escudo frontal.
3. 🏜 **Planeta Gazorpazorp** — gravidade baixa, investidas telegrafadas e tanques coroados.
4. 🥒 **Dimensão Pickle** — explosivos, poças de ácido e o Pickle Rick Mutante.
5. 🫀 **Anatomy Park** — enxames, espinhos orgânicos e inimigos curandeiros.
6. 🧟 **Dimensão Cronenberg** — todos os tipos de inimigo, portalistas e o chefão final.

Cada dimensão tem paleta e cenário próprios (parallax em camadas), inimigos específicos, **plataformas móveis**, **caixa transportável + placa de pressão** (cofre secreto), **3 cristais dimensionais secretos** 💎, eventos de **instabilidade dimensional** durante a fase e um **chefão com 3 fases**, ataques telegrafados (investida, leque de projéteis, invocação, salto com onda de choque), **janela de vulnerabilidade** (EXPOSTO = dano dobrado) e sequência de recompensa.

![Mockup do Rick Sanchez — ângulos e ações](assets/rick-mockup.jpg)

![Mockup do Morty Smith — ângulos e ações](assets/morty-mockup.jpg)

![Mockup da Beth Smith — ângulos e ações](assets/beth-mockup.jpg)

![Mockup da Summer Smith — ângulos e ações](assets/summer-mockup.jpg)

![Mockup do Mr. Poopybutthole — ângulos e ações](assets/poopy-mockup.jpg)

Os sprites dos 5 personagens no jogo (parado, correndo/dash, atirando, invocando portal, teleportando/pulo, especial, dano e vitória) foram recortados dos mockups, com fundo removido, em `assets/rick/`, `assets/morty/`, `assets/beth/`, `assets/summer/` e `assets/poopy/`.

## 🌆 Cidade Aberta (formato GTA)

O jogo agora é **mundo aberto estilo GTA** (vista de cima): Multiverse City com ruas, quarteirões, prédios, tráfego, pedestres e ciclo dia/noite com chuva.

- **Dirija:** `E` entra/sai do carro, `W/S` acelera/freia, `A/D` vira, `Espaço` freio de mão, `R` rádio.
- **A pé:** `WASD` anda, `Shift` corre, mouse mira e atira, `1` Portal Gun (teletransporta), `2` Arma de Raios, `3` Granada Plumbus, `F` especial do personagem.
- **Procurado ⭐:** crimes (roubar carro, atropelar, atirar, explodir) sobem o nível; polícia a pé e viaturas perseguem — fuja para esfriar, ou seja **preso** / **se ferre** e acorde no hospital.
- **Missões (8):** entregas, táxi, corrida de checkpoints, coleta de cristais, fuga da Federação, destruição de carros e o Grande Golpe Portal — marcador amarelo e minimapa guiam você.
- **Lugares:** Garagem do Rick, Loja (colete/munição), Hospital, Delegacia, Escola, Parque, Torre da Cidadela e Oficina (conserto).
- **Modo Caos:** começa com procurado nível 3.
- Personagens desbloqueiam ao cumprir missões; sprites dos mockups valem na cidade.

## 🧬 Personagens (5, com especial próprio no F)

- **Rick** — equilibrado; especial *Sobrecarga Portal* (explosão interdimensional).
- **Morty** — ágil, pulo triplo; especial *Pânico Controlado* (invencível e veloz).
- **Beth** — críticos +15%; especial *Cirurgia de Campo* (cura total). Desbloqueia na Dimensão 2.
- **Summer** — dano +25%; especial *Fúria Adolescente* (dano dobrado).
- **Mr. Poopybutthole** — +2 corações e regeneração; especial *Ooh Wee!* (cura + flurbos).

## ⚔ Sistemas

- **Combate**: combos, **críticos**, **fraquezas por arma** (raio/granada/portal), **status** (queimadura, lentidão), resistências (escudo frontal), power-ups e pontuação.
- **Arsenal**: arma de raios, granadas de plumbus em área, escudo, lentidão temporal, drone orbital e Meeseeks invocáveis.
- **Progressão**: XP e níveis com **pontos de habilidade**, **árvore com 12 nós em 3 camadas**, loja de invenções (8 upgrades), **inventário** com 4 consumíveis compráveis/usáveis (teclas 3–6), cristais colecionáveis e **17 conquistas**.
- **Modo infinito/arcade** roguelite: ondas progressivas, chefão a cada 5 ondas, recompensas e **placar local**.
- **Salvamento automático** em `localStorage` com **checksum + backup** (recupera save corrompido), progresso por dimensão, personagens, inventário, habilidades e recordes.
- **PWA** instalável e offline (manifest + service worker).
- **Telas**: splash, menu animado, carregamento com dicas, seleção de dimensões/personagens, HUD, inventário, árvore de habilidades, loja, pausa, configurações, game over, vitória, conquistas e créditos — tudo em PT-BR, com diálogos no tom da série.

## 🛠 Arquitetura

Canvas 2D + JavaScript puro, **sem dependências e sem build** (roda direto no GitHub Pages, meta de 60 FPS). Módulos clássicos carregados em ordem de dependência, compartilhando o estado global `G`/`S`/`P`:

```
src/data/levels.js        dados: dimensões, personagens, upgrades, habilidades, itens
src/core/save.js          salvamento com checksum e backup
src/audio/audio.js        música/efeitos sintetizados (Web Audio)
src/core/input.js         teclado, mouse, touch, gamepad, remapeamento
src/core/state.js         estado global e geração procedural das dimensões
src/ui/screens.js         telas, HUD, loja, inventário, habilidades
src/core/flow.js          campanha, arcade, pausa, vitória/derrota
src/systems/combat.js     portal gun, armas, especiais, itens, dano/crítico
src/systems/physics-ai.js física, colisões, IA de inimigos e chefões
src/ui/render.js          arte procedural, parallax, partículas, efeitos
src/systems/world-v2.js   plataformas móveis, caixas, placas, instabilidade
src/core/main.js          loop principal e inicialização
css/style.css             UI neon portal
tests/smoke.test.js       teste automatizado de fluxo completo (Node)
```

Decisões registradas: engine própria em Canvas (sem Phaser/Pixi) para zero dependências e carregamento instantâneo; fases procedurais determinísticas sem soft-locks (puzzles de caixa/placa são opcionais e recompensam, nunca bloqueiam a campanha); mira assistida no touch/gamepad; dificuldade afeta vida/dano/pontuação; chefões travam a arena e liberam o portal de saída ao cair.

## ✅ Testes

```bash
npm test        # node tests/smoke.test.js
```

O teste carrega os módulos com stubs de DOM/Canvas e simula o fluxo completo: 6 dimensões (início, portais, cristal, caixa/placa, especial, item, chefão nas 3 fases, saída, loja/vitória), árvore de habilidades, 5 personagens, inimigos novos (escudo frontal, curandeiro, portalista), arcade, morte, placar e recuperação de save corrompido. **Limitação conhecida:** o teste é de lógica/simulação; a validação visual final é feita abrindo o link publicado (menu e gameplay no navegador).

## 📄 Créditos e licenças

- Design, código e arte procedural: **Pipoco** (assistente do Thyago) — código sob licença MIT (ver `LICENSE`), exceto os elementos do universo *Rick and Morty*, que pertencem aos seus detentores.
- Fontes livres: [Bungee](https://fonts.google.com/specimen/Bungee) e [Rubik](https://fonts.google.com/specimen/Rubik) (Google Fonts, OFL), com fallback offline.
- Música e efeitos: síntese via Web Audio API (nenhum arquivo de áudio de terceiros).

> "Ninguém existe de propósito. Ninguém pertence a lugar nenhum. Todo mundo vai morrer. Vem ver TV."
