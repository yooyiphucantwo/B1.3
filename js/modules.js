// Central module list: add future game modules here without changing the loader.
export const MODULE_LIST = {
  GameRuntime: () => import("./core/GameRuntime.js"),
  Renderer: () => import("./core/Renderer.js"),
  InputController: () => import("./core/InputController.js"),
  PhysicsController: () => import("./core/PhysicsController.js"),
  GameClock: () => import("./core/GameClock.js"),
  SettingsStore: () => import("./core/SettingsStore.js"),
  InteractionRegistry: () => import("./core/InteractionRegistry.js"),
  GameUI: () => import("./ui/GameUI.js"),
  HouseWorld: () => import("./world/HouseWorld.js"),
  TestRoom: () => import("./world/TestRoom.js")
};
