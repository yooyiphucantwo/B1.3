export class GameClock {
  constructor(startDate = new Date(2027, 0, 24, 23, 0, 0), speed = 2.5) {
    this.startDate = new Date(startDate.getTime());
    this.currentDate = new Date(startDate.getTime());
    this.speed = speed;
    this.started = false;
  }

  start() { this.started = true; }

  update(realDeltaSeconds) {
    if (!this.started || !Number.isFinite(realDeltaSeconds) || realDeltaSeconds <= 0) return;
    this.currentDate = new Date(this.currentDate.getTime() + realDeltaSeconds * 1000 * this.speed);
  }

  skip(minutes = 10) {
    this.currentDate = new Date(this.currentDate.getTime() + minutes * 60 * 1000);
  }

  getDisplay() {
    const time = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", hour12: false
    }).format(this.currentDate);
    const date = new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit", month: "2-digit", year: "numeric"
    }).format(this.currentDate);
    return { time, date };
  }
}
