import { MODULE_LIST } from "./modules.js";
import { loadModules } from "./core/ModuleLoader.js";

async function boot() {
  try {
    const modules = await loadModules(MODULE_LIST);
    const { GameRuntime } = modules.GameRuntime;
    const game = new GameRuntime(modules);
    game.initialize();
    window.sinhNhatVyGame = game;
  } catch (error) {
    const box = document.getElementById("error-box");
    const message = document.getElementById("error-message");
    message.textContent = `${error.name}: ${error.message}\n${error.stack || ""}`;
    box.classList.remove("is-hidden");
    console.error(error);
  }
}

boot();
