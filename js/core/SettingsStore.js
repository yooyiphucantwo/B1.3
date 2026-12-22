const STORAGE_KEY = "sinhnhatvy.settings.v1";

export const DEFAULT_SETTINGS = Object.freeze({
  graphics: "medium",
  sensitivity: 0.85,
  volume: 0.8,
  chatEnabled: true,
  showFps: false
});

export class SettingsStore {
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return this.sanitize({ ...DEFAULT_SETTINGS, ...saved });
    } catch (error) {
      console.warn("Could not load saved settings:", error);
      return { ...DEFAULT_SETTINGS };
    }
  }

  save(settings) {
    const safeSettings = this.sanitize(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSettings));
    } catch (error) {
      console.warn("Could not save settings:", error);
    }
    return safeSettings;
  }

  sanitize(settings) {
    const graphics = ["low", "medium", "high"].includes(settings.graphics)
      ? settings.graphics : DEFAULT_SETTINGS.graphics;
    const sensitivity = Number.isFinite(Number(settings.sensitivity))
      ? Math.min(2, Math.max(0.3, Number(settings.sensitivity))) : DEFAULT_SETTINGS.sensitivity;
    const volume = Number.isFinite(Number(settings.volume))
      ? Math.min(1, Math.max(0, Number(settings.volume))) : DEFAULT_SETTINGS.volume;
    return {
      graphics,
      sensitivity,
      volume,
      chatEnabled: Boolean(settings.chatEnabled),
      showFps: Boolean(settings.showFps)
    };
  }
}
