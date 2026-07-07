# \# Estrutura de ficheiros — VanBerto's

# 

# O jogo passou a estar dividido em vários ficheiros para facilitar a manutenção,

# usando módulos ES nativos do browser (sem build step — funciona tal e qual

# em GitHub Pages).

# 

# \## Ficheiros

# 

# \- \*\*`index.html`\*\* — carrega `dia-crianca.js` com `type="module"`.

# \- \*\*`dia-crianca.js`\*\* — motor do jogo (Phaser, física, níveis, UI, save/load).

# &#x20; Importa os dados dos 4 ficheiros de dados e os 3 módulos de sistema abaixo.

# \- \*\*`data-quiz.js`\*\* — conteúdo educativo e perguntas:

# &#x20; `HISTORY`, `QUIZ\_TIPS`, `QUIZ\_ARTICLE`, `QUIZ\_BY\_THEME`.

# &#x20; \*(Editar aqui quando quiseres mudar/acrescentar perguntas ou curiosidades.)\*

# \- \*\*`data-levels.js`\*\* — definição dos níveis e paletas visuais:

# &#x20; `THEMES`, `LEVELS`.

# &#x20; \*(Editar aqui para criar ou ajustar um nível.)\*

# \- \*\*`data-progression.js`\*\* — sistemas de progressão:

# &#x20; `MAP\_REGIONS`, `ARTEFACTS`, `ARTEFACT\_SETS`, `SET\_REACTIONS`, `ACHIEVEMENTS\_DEFS`.

# &#x20; \*(Editar aqui para mexer no mapa, álbum de artefactos ou conquistas — útil para a Fase 2/3.)\*

# \- \*\*`data-flavor.js`\*\* — frases soltas sem estrutura de jogo:

# &#x20; `PRAISE`, `PAUSE\_TIPS`, `LEVEL\_ENTRY\_PHRASES`, `DYNAMIC\_MSGS\_CORRECT`, `DYNAMIC\_MSGS\_WRONG`.

# \- \*\*`audio.js`\*\* — sistema de som (síntese WebAudio, sem ficheiros de áudio):

# &#x20; `ensureAudio`, `beep`, `SFX`, `isMuted`, `setMuted`, `toggleMuted`.

# &#x20; \*(Autónomo — não depende de nenhum outro ficheiro do jogo.)\*

# \- \*\*`stars.js`\*\* — sistema de estrelas por nível (até 3 por nível):

# &#x20; `starsForLevel`, `totalStarsEarned`, `finalizeLevelStars`, `resetLevelStarTracking`, etc.

# &#x20; \*(Só depende de `data-levels.js`.)\*

# \- \*\*`achievements.js`\*\* — sistema de conquistas (12 conquistas, guardadas em localStorage):

# &#x20; `unlockAchievement`, `checkAchievements`, `renderAchievements`, etc.

# &#x20; \*(Depende de `data-levels.js`, `data-progression.js`, `audio.js` e `stars.js`.)\*

# \- \*\*`dia-crianca.css`\*\* — estilos (sem alterações).

# \- \*\*`vanberto\_voar.png`\*\* — imagem do mascote (sem alterações).

# 

# \## Porquê módulos ES e não um script de build?

# 

# Publicas via GitHub Pages, que serve ficheiros estáticos diretamente — não há

# nenhum passo de build no teu fluxo atual. Os módulos ES (`import`/`export`)

# funcionam nativamente no browser sem precisar de nenhuma ferramenta extra:

# publicas os ficheiros tal como estão e funciona.

# 

# \## Como adicionar um novo ficheiro de dados no futuro

# 

# 1\. Cria `data-X.js` com `export const ALGO = \[...]`.

# 2\. No topo de `dia-crianca.js`, acrescenta:

# &#x20;  `import { ALGO } from "./data-X.js";`

# 3\. Usa `ALGO` normalmente no resto do código — nada mais muda.

# 

# \## Nota técnica importante

# 

# `dia-crianca.js` continua a ser uma única função grande (a mesma

# `window.addEventListener("DOMContentLoaded", ...)` de sempre) — só os

# \*\*blocos de dados puros\*\* (arrays/objetos sem lógica) foram extraídos.

# A física, o Phaser, os event handlers e toda a lógica do jogo continuam

# no mesmo sítio, exatamente como estavam. Isto foi deliberado: são a parte

# mais interligada e arriscada de separar, por isso ficou para uma fase

# futura, se um dia fizer sentido.

# 

# \## Bug corrigido durante esta reorganização

# 

# A conquista \*\*🥈 Explorador\*\* ("Encontra todos os segredos de um nível") nunca

# podia ser desbloqueada: a função que a ativa (`onSecretFoundForAchievements`)

# existia mas nunca era chamada a partir de `updateSecrets()`. Foi adicionada

# essa chamada, por isso esta conquista já funciona.

# 

# \## Verificação feita

# 

# \- Sintaxe válida em todos os ficheiros JS (`node -c`).

# \- `dia-crianca.js`, `audio.js`, `stars.js` e `achievements.js` validam como módulos ES.

# \- `audio.js`, `stars.js` e `achievements.js` foram importados e executados isoladamente

# &#x20; em Node (com um `window` mínimo simulado) para confirmar que não há erros ao carregar.

# \- Todas as referências às antigas variáveis/funções locais (`muted`, `levelStars`,

# &#x20; `unlockedAchievements`, etc.) foram substituídas pelas funções exportadas dos módulos.

# \- Nenhum import não utilizado ficou por remover.

# 



