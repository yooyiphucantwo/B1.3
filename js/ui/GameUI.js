export class GameUI {
  constructor() {
    this.el = {
      hud: document.getElementById("hud"),
      mainMenu: document.getElementById("main-menu"),
      settingsPanel: document.getElementById("settings-panel"),
      startButton: document.getElementById("start-button"),
      settingsButton: document.getElementById("settings-button"),
      settingsQuick: document.getElementById("settings-quick"),
      closeSettings: document.getElementById("close-settings"),
      skipTime: document.getElementById("skip-time"),
      actionButton: document.getElementById("action-button"),
      chatPanel: document.getElementById("chat-panel"),
      fpsCounter: document.getElementById("fps-counter"),
      toast: document.getElementById("toast"),
      time: document.getElementById("game-time"),
      date: document.getElementById("game-date"),
      joystickZone: document.getElementById("joystick-zone"),
      joystickKnob: document.getElementById("joystick-knob"),
      lookArea: document.getElementById("look-area"),
      runButton: document.getElementById("run-button"),
      jumpButton: document.getElementById("jump-button"),
      waveButton: document.getElementById("wave-button"),
      graphics: document.getElementById("graphics-setting"),
      sensitivity: document.getElementById("sensitivity-setting"),
      sensitivityValue: document.getElementById("sensitivity-value"),
      volume: document.getElementById("volume-setting"),
      volumeValue: document.getElementById("volume-value"),
      chat: document.getElementById("chat-setting"),
      fps: document.getElementById("fps-setting"),
      musicPreview: document.getElementById("music-preview"),
      errorBox: document.getElementById("error-box"),
      errorMessage: document.getElementById("error-message")
    };
    this.callbacks = {};
    this.toastTimer = null;
    this.currentTargetId = null;
  }

  bind(callbacks) {
    this.callbacks = callbacks;
    this.el.startButton.addEventListener("click", () => callbacks.onStart?.());
    this.el.settingsButton.addEventListener("click", () => this.openSettings());
    this.el.settingsQuick.addEventListener("click", () => this.openSettings());
    this.el.closeSettings.addEventListener("click", () => this.closeSettings());
    this.el.skipTime.addEventListener("click", () => callbacks.onSkipTime?.());
    this.el.musicPreview.addEventListener("click", () => callbacks.onMusicToggle?.());
    for (const control of [this.el.graphics, this.el.sensitivity, this.el.volume, this.el.chat, this.el.fps]) {
      control.addEventListener("input", () => this.notifySettingsChange());
      control.addEventListener("change", () => this.notifySettingsChange());
    }
  }

  getInputElements() {
    return {
      joystickZone: this.el.joystickZone,
      joystickKnob: this.el.joystickKnob,
      lookArea: this.el.lookArea,
      runButton: this.el.runButton,
      jumpButton: this.el.jumpButton,
      waveButton: this.el.waveButton,
      actionButton: this.el.actionButton
    };
  }

  notifySettingsChange() {
    const settings = {
      graphics: this.el.graphics.value,
      sensitivity: Number(this.el.sensitivity.value),
      volume: Number(this.el.volume.value),
      chatEnabled: this.el.chat.checked,
      showFps: this.el.fps.checked
    };
    this.el.sensitivityValue.textContent = `${settings.sensitivity.toFixed(2)}×`;
    this.el.volumeValue.textContent = `${Math.round(settings.volume * 100)}%`;
    this.callbacks.onSettingsChange?.(settings);
  }

  applySettings(settings) {
    this.el.graphics.value = settings.graphics;
    this.el.sensitivity.value = String(settings.sensitivity);
    this.el.volume.value = String(settings.volume);
    this.el.chat.checked = settings.chatEnabled;
    this.el.fps.checked = settings.showFps;
    this.el.sensitivityValue.textContent = `${settings.sensitivity.toFixed(2)}×`;
    this.el.volumeValue.textContent = `${Math.round(settings.volume * 100)}%`;
    this.el.chatPanel.classList.toggle("is-hidden", !settings.chatEnabled);
    this.el.fpsCounter.classList.toggle("is-hidden", !settings.showFps);
  }

  openSettings() { this.el.settingsPanel.classList.remove("is-hidden"); }
  closeSettings() { this.el.settingsPanel.classList.add("is-hidden"); }
  startGame() {
    this.el.mainMenu.classList.add("is-hidden");
    this.el.hud.classList.remove("is-hidden");
  }

  setClock(display) {
    this.el.time.textContent = display.time;
    this.el.date.textContent = display.date;
  }

  setTarget(entry) {
    this.currentTargetId = entry?.id || null;
    if (!entry) {
      this.el.actionButton.classList.add("is-hidden");
      return;
    }
    this.el.actionButton.textContent = entry.actionLabel;
    this.el.actionButton.classList.remove("is-hidden");
  }

  setFps(fps) { this.el.fpsCounter.textContent = `FPS: ${Math.round(fps)}`; }

  setMusicPlaying(playing) {
    this.el.musicPreview.textContent = playing ? "Dừng nhạc sinh nhật" : "Nghe thử nhạc sinh nhật";
  }

  showToast(message, duration = 2200) {
    this.el.toast.textContent = message;
    this.el.toast.classList.add("is-visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove("is-visible"), duration);
  }

  showError(error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}\n${error.stack || ""}` : String(error);
    this.el.errorMessage.textContent = message.slice(0, 5000);
    this.el.errorBox.classList.remove("is-hidden");
  }
}
