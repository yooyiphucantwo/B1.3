export class GameRuntime {
  constructor(modules) {
    this.modules = modules;
    this.started = false;
    this.lastFrame = 0;
    this.frameCount = 0;
    this.fpsElapsed = 0;
    this.fps = 0;
    this.currentTarget = null;
    this.waveTimer = 0;
    this.settingsStore = new modules.SettingsStore.SettingsStore();
    this.settings = this.settingsStore.load();
    this.ui = new modules.GameUI.GameUI();
    this.renderer = new modules.Renderer.GameRenderer(document.getElementById("game-canvas"), this.settings.graphics);
    this.input = new modules.InputController.InputController(this.ui.getInputElements(), this.settings.sensitivity);
    this.clock = new modules.GameClock.GameClock(new Date(2027, 0, 24, 23, 0, 0), 2.5);
    this.registry = new modules.InteractionRegistry.InteractionRegistry();
    this.room = new modules.HouseWorld.HouseWorld(this.renderer.THREE, this.renderer.scene, this.registry, this.ui);
    this.physics = new modules.PhysicsController.PhysicsController(this.room.colliders);
    this.player = { x: 0, y: 0, z: 2.4, vy: 0, grounded: true };
    this.birthdayAudio = new Audio(new URL("../../assets/audio/happy-birthday.m4a", import.meta.url).href);
    this.birthdayAudio.preload = "metadata";
    this.birthdayAudio.volume = this.settings.volume;
    this.birthdayAudio.addEventListener("ended", () => this.ui.setMusicPlaying(false));
    this.hand = null;
  }

  initialize() {
    this.room.build();
    this.hand = this.room.createWaveHand?.(this.renderer.camera)
      || this.createFallbackWaveHand(this.renderer.camera);
    this.ui.applySettings(this.settings);
    this.ui.bind({
      onStart: () => this.startGame(),
      onSkipTime: () => this.skipTime(),
      onSettingsChange: (settings) => this.updateSettings(settings),
      onMusicToggle: () => this.toggleMusic()
    });
    this.updateClockDisplay();
    window.addEventListener("resize", () => this.renderer.resize());
    window.addEventListener("error", (event) => this.ui.showError(event.error || event.message));
    window.addEventListener("unhandledrejection", (event) => this.ui.showError(event.reason));
    this.renderer.renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.ui.showError("WebGL context bị mất. Hãy tải lại trang hoặc giảm mức đồ họa.");
    });
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  startGame() {
    if (this.started) return;
    this.started = true;
    this.clock.start();
    this.ui.startGame();
    this.ui.showToast("Chạm bên phải màn hình để nhìn quanh, dùng cần trái để di chuyển.", 3500);
  }

  updateSettings(settings) {
    this.settings = this.settingsStore.save(settings);
    this.renderer.applyQuality(this.settings.graphics);
    this.input.setSensitivity(this.settings.sensitivity);
    this.birthdayAudio.volume = this.settings.volume;
    this.ui.applySettings(this.settings);
  }

  async toggleMusic() {
    try {
      if (this.birthdayAudio.paused) {
        await this.birthdayAudio.play();
        this.ui.setMusicPlaying(true);
      } else {
        this.birthdayAudio.pause();
        this.ui.setMusicPlaying(false);
      }
    } catch (error) {
      this.ui.showToast("Không phát được nhạc. Hãy kiểm tra tệp âm thanh trong assets/audio/.");
      this.ui.showError(error);
    }
  }

  skipTime() {
    this.clock.skip(10);
    this.updateClockDisplay();
    this.ui.showToast("Đã tua nhanh 10 phút trong game.");
  }

  updateClockDisplay() { this.ui.setClock(this.clock.getDisplay()); }

  loop(timestamp) {
    requestAnimationFrame(this.loop);
    const realDelta = this.lastFrame ? Math.max(0, (timestamp - this.lastFrame) / 1000) : 0;
    const physicsDelta = Math.min(.05, realDelta);
    this.lastFrame = timestamp;
    if (this.started) this.update(physicsDelta, realDelta);
    this.updatePerformance(realDelta);
    this.renderer.render();
  }

  update(delta, realDelta = delta) {
    const frameInput = this.input.getFrameInput();
    const yaw = frameInput.yaw;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    let worldX = rightX * frameInput.x + forwardX * (-frameInput.y);
    let worldZ = rightZ * frameInput.x + forwardZ * (-frameInput.y);
    const movementLength = Math.hypot(worldX, worldZ);
    if (movementLength > 1) { worldX /= movementLength; worldZ /= movementLength; }
    this.physics.step(this.player, { x: worldX, z: worldZ, run: frameInput.run }, delta, frameInput.jumpRequested);
    this.room.update?.(delta);

    const camera = this.renderer.camera;
    camera.position.set(this.player.x, this.player.y + 1.58, this.player.z);
    camera.rotation.set(frameInput.pitch, frameInput.yaw, 0, "YXZ");

    if (frameInput.waveRequested) this.waveTimer = .8;
    this.updateWave(delta);
    if (frameInput.interactRequested && this.currentTarget) this.registry.interact(this.currentTarget.id);

    this.clock.update(realDelta);
    this.updateClockDisplay();
    this.renderer.raycaster.setFromCamera(this.renderer.center, camera);
    const nextTarget = this.registry.pick(this.renderer.raycaster);
    if (nextTarget?.id !== this.currentTarget?.id) {
      this.currentTarget = nextTarget;
      this.registry.setTarget(nextTarget?.id || null);
      this.ui.setTarget(nextTarget);
    }
  }

  createFallbackWaveHand(camera) {
    const T = this.renderer.THREE;
    const hand = new T.Group();
    const skin = new T.MeshStandardMaterial({ color: 0xe0ae91, roughness: 0.82 });
    const addPart = (name, x, y, width, height, rotation = 0) => {
      const part = new T.Mesh(new T.BoxGeometry(width, height, 0.055), skin);
      part.name = name;
      part.position.set(x, y, 0);
      part.rotation.z = rotation;
      hand.add(part);
    };
    addPart("Wave palm", 0, 0, 0.2, 0.22);
    for (let i = 0; i < 4; i++) addPart("Wave finger", -0.075 + i * 0.05, 0.17, 0.042, 0.16);
    addPart("Wave thumb", -0.13, -0.035, 0.13, 0.055, -0.65);
    hand.position.set(0.43, -0.23, -0.82);
    hand.visible = false;
    camera.add(hand);
    return hand;
  }

  updateWave(delta) {
    if (!this.hand) {
      this.waveTimer = 0;
      return;
    }
    if (this.waveTimer <= 0) {
      this.hand.visible = false;
      this.hand.rotation.z = 0;
      return;
    }
    this.waveTimer = Math.max(0, this.waveTimer - delta);
    const elapsed = .8 - this.waveTimer;
    this.hand.visible = true;
    this.hand.position.z = -.82;
    this.hand.rotation.z = Math.sin(elapsed * 18) * .36;
    this.hand.rotation.x = -.12;
    if (this.waveTimer === 0) {
      this.hand.visible = false;
      this.hand.rotation.z = 0;
    }
  }

  updatePerformance(delta) {
    this.frameCount += 1;
    this.fpsElapsed += delta;
    if (this.fpsElapsed >= .5) {
      this.fps = this.frameCount / this.fpsElapsed;
      this.ui.setFps(this.fps);
      this.frameCount = 0;
      this.fpsElapsed = 0;
    }
  }
}
