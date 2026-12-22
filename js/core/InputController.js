export class InputController {
  constructor(elements, sensitivity = 0.85) {
    this.elements = elements;
    this.sensitivity = sensitivity;
    this.moveX = 0;
    this.moveY = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.run = false;
    this.jumpRequested = false;
    this.waveRequested = false;
    this.interactRequested = false;
    this.joystickPointer = null;
    this.lookPointer = null;
    this.keys = new Set();
    this.attach();
  }

  setSensitivity(value) { this.sensitivity = value; }

  attach() {
    const { joystickZone, joystickKnob, lookArea, runButton, jumpButton, waveButton, actionButton } = this.elements;
    joystickZone.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      this.joystickPointer = event.pointerId;
      joystickZone.setPointerCapture(event.pointerId);
      this.updateJoystick(event, joystickZone, joystickKnob);
    });
    joystickZone.addEventListener("pointermove", (event) => {
      if (event.pointerId === this.joystickPointer) this.updateJoystick(event, joystickZone, joystickKnob);
    });
    const releaseJoystick = (event) => {
      if (event.pointerId !== this.joystickPointer) return;
      this.joystickPointer = null;
      this.moveX = 0;
      this.moveY = 0;
      joystickKnob.style.transform = "translate(0px, 0px)";
    };
    joystickZone.addEventListener("pointerup", releaseJoystick);
    joystickZone.addEventListener("pointercancel", releaseJoystick);

    lookArea.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      this.lookPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      lookArea.setPointerCapture(event.pointerId);
    });
    lookArea.addEventListener("pointermove", (event) => {
      if (!this.lookPointer || event.pointerId !== this.lookPointer.id) return;
      const dx = event.clientX - this.lookPointer.x;
      const dy = event.clientY - this.lookPointer.y;
      this.lookPointer.x = event.clientX;
      this.lookPointer.y = event.clientY;
      this.yaw -= dx * 0.0042 * this.sensitivity;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * 0.0038 * this.sensitivity));
    });
    const releaseLook = (event) => {
      if (this.lookPointer?.id === event.pointerId) this.lookPointer = null;
    };
    lookArea.addEventListener("pointerup", releaseLook);
    lookArea.addEventListener("pointercancel", releaseLook);

    runButton.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      this.run = !this.run;
      runButton.classList.toggle("is-active", this.run);
      runButton.setAttribute("aria-pressed", String(this.run));
    });
    jumpButton.addEventListener("pointerdown", (event) => { event.preventDefault(); this.jumpRequested = true; });
    waveButton.addEventListener("pointerdown", (event) => { event.preventDefault(); this.waveRequested = true; });
    actionButton.addEventListener("pointerdown", (event) => { event.preventDefault(); this.interactRequested = true; });

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
      this.keys.add(key);
      if (key === " ") this.jumpRequested = true;
      if (key === "h") this.waveRequested = true;
      if (key === "e") this.interactRequested = true;
      if (key === "shift") this.run = true;
    });
    window.addEventListener("keyup", (event) => {
      const key = event.key.toLowerCase();
      this.keys.delete(key);
      if (key === "shift") this.run = false;
    });
    window.addEventListener("blur", () => this.reset());
  }

  updateJoystick(event, zone, knob) {
    const rect = zone.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxDistance = rect.width * 0.31;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;
    const distance = Math.hypot(dx, dy) || 1;
    const scale = Math.min(1, maxDistance / distance);
    const x = dx * scale;
    const y = dy * scale;
    this.moveX = x / maxDistance;
    this.moveY = y / maxDistance;
    knob.style.transform = `translate(${x}px, ${y}px)`;
  }

  getFrameInput() {
    const left = this.keys.has("a") || this.keys.has("arrowleft");
    const right = this.keys.has("d") || this.keys.has("arrowright");
    const forward = this.keys.has("w") || this.keys.has("arrowup");
    const backward = this.keys.has("s") || this.keys.has("arrowdown");
    let x = this.moveX + Number(right) - Number(left);
    let y = this.moveY + Number(backward) - Number(forward);
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    const input = {
      x, y,
      yaw: this.yaw,
      pitch: this.pitch,
      run: this.run,
      jumpRequested: this.jumpRequested,
      waveRequested: this.waveRequested,
      interactRequested: this.interactRequested
    };
    this.jumpRequested = false;
    this.waveRequested = false;
    this.interactRequested = false;
    return input;
  }

  reset() {
    this.keys.clear();
    this.moveX = 0;
    this.moveY = 0;
    this.run = false;
    this.joystickPointer = null;
    this.lookPointer = null;
    this.elements.joystickKnob.style.transform = "translate(0px, 0px)";
    this.elements.runButton.classList.remove("is-active");
    this.elements.runButton.setAttribute("aria-pressed", "false");
  }
}
