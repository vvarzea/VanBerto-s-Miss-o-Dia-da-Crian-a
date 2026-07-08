// ===== Stubs mínimos de browser para correr os módulos de lógica em Node =====
// Só o suficiente para storage.js, stars.js e achievements.js carregarem e
// correrem sem um browser a sério. Não simula Phaser nem DOM visual —
// por isso estes testes NÃO cobrem física do jogo, texturas, HUD, etc.,
// só a lógica de dados (guardar/carregar progresso, estrelas, conquistas).

class LocalStorageStub {
  constructor() { this._data = {}; }
  getItem(key) { return Object.prototype.hasOwnProperty.call(this._data, key) ? this._data[key] : null; }
  setItem(key, value) { this._data[key] = String(value); }
  removeItem(key) { delete this._data[key]; }
  clear() { this._data = {}; }
}

globalThis.localStorage = new LocalStorageStub();

globalThis.document = {
  getElementById() { return null; }, // achievements.js trata "host null" como no-op
  createElement() { return { classList: { add(){}, remove(){} }, style:{}, appendChild(){} }; },
};

globalThis.window = {
  AudioContext: function () {
    return { state: "running", resume(){}, createOscillator(){ return { type:"", frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}}, connect(){}, start(){}, stop(){} }; },
             createGain(){ return { gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}, connect(){} }; },
             destination:{}, currentTime:0 };
  },
};
