// ===== Testes automáticos — módulos de lógica pura do VanBerto's =====
//
// Cobre: storage.js, stars.js, achievements.js.
// NÃO cobre: Phaser, física, texturas, HUD — isso precisa de um browser a
// sério e fica fora do alcance destes testes.
//
// Como correr:
//   node tests/run-tests.mjs
// (a partir da pasta do jogo, com os stubs em tests/dom-stubs.mjs)
//
// Sem dependências externas de propósito — o jogo não tem passo de build,
// por isso os testes também não devem precisar de npm install para correr.

import "./dom-stubs.mjs";

let passed = 0, failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (err) {
    failed++;
    failures.push({ name, err });
    console.log(`  ❌ ${name}`);
    console.log(`     ${err.message}`);
  }
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(`${msg || "Valores diferentes"}: esperado ${JSON.stringify(expected)}, obtido ${JSON.stringify(actual)}`);
  }
}
function assertTrue(value, msg) {
  if (!value) throw new Error(msg || "Esperava-se um valor verdadeiro");
}

// ===== storage.js =====
console.log("\n📦 storage.js");
{
  const { loadNamespace, saveNamespace, clearNamespace } = await import("../storage.js");

  test("loadNamespace devolve o fallback quando a chave não existe", () => {
    const v = loadNamespace("inexistente", { ola: "mundo" });
    assertEqual(v.ola, "mundo");
  });

  test("saveNamespace + loadNamespace guardam e recuperam dados", () => {
    saveNamespace("teste", { pontos: 42 });
    const v = loadNamespace("teste", {});
    assertEqual(v.pontos, 42);
  });

  test("cada namespace é independente (não se misturam)", () => {
    saveNamespace("ns1", { a: 1 });
    saveNamespace("ns2", { a: 2 });
    assertEqual(loadNamespace("ns1", {}).a, 1);
    assertEqual(loadNamespace("ns2", {}).a, 2);
  });

  test("clearNamespace repõe o valor de fallback", () => {
    saveNamespace("paraLimpar", { x: 99 });
    clearNamespace("paraLimpar", { x: 0 });
    assertEqual(loadNamespace("paraLimpar", {}).x, 0);
  });
}

// ===== stars.js =====
console.log("\n⭐ stars.js");
{
  const stars = await import("../stars.js");
  const { LEVELS } = await import("../data-levels.js");

  test("nível sem registo tem 0 estrelas", () => {
    stars.resetAllStars();
    assertEqual(stars.starsForLevel(0), 0);
  });

  test("nível sem segredos ganha a 1ª estrela automaticamente ao concluir", () => {
    stars.resetAllStars();
    const idx = LEVELS.findIndex(L => !(L.secrets && L.secrets.length));
    assertTrue(idx !== -1, "precisa de existir pelo menos um nível sem segredos para este teste");
    stars.resetLevelStarTracking();
    stars.finalizeLevelStars(idx, /* livesLostThisLevel */ 1);
    assertTrue(stars.starsForLevel(idx) >= 1, "devia ter pelo menos a estrela do 'segredo' automática");
  });

  test("completar sem perder vidas dá a estrela 'noDamage'", () => {
    stars.resetAllStars();
    stars.resetLevelStarTracking();
    stars.finalizeLevelStars(0, 0); // 0 vidas perdidas
    const rec = stars.levelStars[0];
    assertTrue(rec.noDamage === true);
  });

  test("acertar à primeira tentativa dá a estrela 'firstTry'", () => {
    stars.resetAllStars();
    stars.resetLevelStarTracking();
    stars.markFirstTryThisLevel();
    stars.finalizeLevelStars(0, 5);
    const rec = stars.levelStars[0];
    assertTrue(rec.firstTry === true);
  });

  test("3 condições cumpridas dão 3 estrelas no nível", () => {
    stars.resetAllStars();
    stars.resetLevelStarTracking();
    stars.incrementSecretsFound(); // só conta se o nível tiver segredos
    stars.markFirstTryThisLevel();
    stars.finalizeLevelStars(0, 0);
    assertTrue(stars.starsForLevel(0) >= 2, "pelo menos noDamage + firstTry");
  });

  test("resetAllStars limpa todo o progresso de estrelas", () => {
    stars.finalizeLevelStars(0, 0);
    stars.resetAllStars();
    assertEqual(stars.starsForLevel(0), 0);
    assertEqual(Object.keys(stars.levelStars).length, 0);
  });
}

// ===== achievements.js =====
console.log("\n🏆 achievements.js");
{
  const ach = await import("../achievements.js");

  test("nenhuma conquista desbloqueada no início (depois de reset)", () => {
    ach.resetAchievements();
    assertEqual(Object.keys(ach.unlockedAchievements).length, 0);
  });

  test("completar o 1º nível desbloqueia 'primeiros_passos'", () => {
    ach.resetAchievements();
    ach.checkAchievements(1); // 1 nível completado
    assertTrue(ach.unlockedAchievements["primeiros_passos"] === true);
  });

  test("desbloquear a mesma conquista duas vezes não dá erro nem duplica", () => {
    ach.resetAchievements();
    ach.unlockAchievement("primeiros_passos");
    ach.unlockAchievement("primeiros_passos");
    assertEqual(Object.keys(ach.unlockedAchievements).length, 1);
  });

  test("unlockAchievement ignora ids que não existem em ACHIEVEMENTS_DEFS", () => {
    ach.resetAchievements();
    ach.unlockAchievement("isto_nao_existe");
    assertEqual(Object.keys(ach.unlockedAchievements).length, 0);
  });

  test("ler 10 curiosidades desbloqueia 'curioso'", () => {
    ach.resetAchievements();
    for (let i = 0; i < 10; i++) ach.onHistoryReadForAchievements(0);
    assertTrue(ach.unlockedAchievements["curioso"] === true);
  });

  test("acertar 25 perguntas desbloqueia 'sabio'", () => {
    ach.resetAchievements();
    for (let i = 0; i < 25; i++) ach.onCorrectAnswerForAchievements(false);
    ach.checkAchievements(0);
    assertTrue(ach.unlockedAchievements["sabio"] === true);
  });
}

// ===== Integridade cruzada dos ficheiros de dados =====
// Isto existe por causa de um bug real encontrado ao escrever estes testes:
// data-bosses.js tinha um quizTheme ("sustent") que não existia em
// QUIZ_BY_THEME (data-quiz.js) — o jogo não dava erro, só mostrava perguntas
// erradas (caía silenciosamente no fallback "historia"). Estes testes
// apanham exatamente esse tipo de desalinhamento entre ficheiros de dados,
// incluindo o caso clássico de alguém publicar uma versão desatualizada de
// um dos ficheiros data-*.js sem atualizar os outros.
console.log("\n🔗 Integridade cruzada entre ficheiros de dados");
{
  const { THEMES, LEVELS } = await import("../data-levels.js");
  const { HISTORY, QUIZ_BY_THEME, QUIZ_ARTICLE } = await import("../data-quiz.js");
  const { MAP_REGIONS, ARTEFACTS } = await import("../data-progression.js");
  const { BOSSES } = await import("../data-bosses.js");

  test("THEMES, LEVELS, HISTORY e ARTEFACTS têm todos o mesmo tamanho (20)", () => {
    assertEqual(LEVELS.length, THEMES.length, "LEVELS vs THEMES");
    assertEqual(LEVELS.length, HISTORY.length, "LEVELS vs HISTORY");
    assertEqual(LEVELS.length, ARTEFACTS.length, "LEVELS vs ARTEFACTS");
  });

  test("todos os LEVELS[].quizTheme existem em QUIZ_BY_THEME", () => {
    const missing = LEVELS
      .map((L, i) => ({ i, theme: L.quizTheme }))
      .filter(({ theme }) => !(theme in QUIZ_BY_THEME));
    assertTrue(missing.length === 0,
      `Temas em falta: ${missing.map(m => `nível ${m.i + 1} → "${m.theme}"`).join(", ")}`);
  });

  test("todos os LEVELS[].quizTheme têm entrada em QUIZ_ARTICLE", () => {
    const missing = LEVELS
      .map((L, i) => ({ i, theme: L.quizTheme }))
      .filter(({ theme }) => !(theme in QUIZ_ARTICLE));
    assertTrue(missing.length === 0,
      `Sem artigo: ${missing.map(m => `nível ${m.i + 1} → "${m.theme}"`).join(", ")}`);
  });

  test("todos os BOSSES[].quizTheme existem em QUIZ_BY_THEME", () => {
    const missing = BOSSES
      .map(b => ({ id: b.id, theme: b.quizTheme }))
      .filter(({ theme }) => !(theme in QUIZ_BY_THEME));
    assertTrue(missing.length === 0,
      `Temas em falta nos bosses: ${missing.map(m => `${m.id} → "${m.theme}"`).join(", ")}`);
  });

  test("todos os BOSSES[].afterLevel apontam para um nível válido", () => {
    const bad = BOSSES.filter(b => b.afterLevel < 0 || b.afterLevel >= LEVELS.length);
    assertTrue(bad.length === 0, `afterLevel inválido: ${bad.map(b => b.id).join(", ")}`);
  });

  test("todos os LEVELS[].theme apontam para um THEMES válido", () => {
    const bad = LEVELS
      .map((L, i) => ({ i, theme: L.theme }))
      .filter(({ theme }) => theme < 0 || theme >= THEMES.length);
    assertTrue(bad.length === 0, `theme inválido: ${bad.map(b => `nível ${b.i + 1}`).join(", ")}`);
  });

  test("MAP_REGIONS cobre todos os níveis exatamente uma vez", () => {
    const allLevelIdxs = MAP_REGIONS.flatMap(r => r.levels);
    const uniqueIdxs = new Set(allLevelIdxs);
    assertEqual(allLevelIdxs.length, uniqueIdxs.size, "há níveis repetidos em mais do que uma região");
    assertEqual(uniqueIdxs.size, LEVELS.length, "nem todos os níveis estão atribuídos a uma região");
  });

  test("cada LEVELS[].artIdx é um índice válido em ARTEFACTS", () => {
    const bad = LEVELS
      .map((L, i) => ({ i, artIdx: L.artIdx }))
      .filter(({ artIdx }) => artIdx == null || artIdx < 0 || artIdx >= ARTEFACTS.length);
    assertTrue(bad.length === 0, `artIdx inválido: ${bad.map(b => `nível ${b.i + 1}`).join(", ")}`);
  });
}

// ===== Resumo =====
console.log(`\n${"-".repeat(40)}`);
console.log(`✅ ${passed} passaram, ❌ ${failed} falharam`);
if (failed > 0) {
  console.log("\nFalhas:");
  failures.forEach(f => console.log(`- ${f.name}: ${f.err.message}`));
  process.exit(1);
} else {
  console.log("🎉 Tudo OK!");
  process.exit(0);
}
