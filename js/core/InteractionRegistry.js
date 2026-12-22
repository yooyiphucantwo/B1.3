export class InteractionRegistry {
  constructor() {
    this.entries = new Map();
    this.currentTargetId = null;
  }

  register({ id, object, label, actionLabel = "Tương tác", onInteract = () => {}, onAim = () => {} }) {
    if (!id || !object) throw new Error("Interactable requires a unique id and a Three.js object.");
    if (this.entries.has(id)) throw new Error(`Interactable id already registered: ${id}`);
    const entry = { id, object, label: label || id, actionLabel, onInteract, onAim };
    this.entries.set(id, entry);
    return () => this.unregister(id);
  }

  unregister(id) {
    if (!this.entries.has(id)) return;
    const entry = this.entries.get(id);
    if (this.currentTargetId === id) this.setTarget(null);
    this.entries.delete(id);
    entry.onAim(false);
  }

  pick(raycaster) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const entry of this.entries.values()) {
      const hits = raycaster.intersectObject(entry.object, true);
      const hit = hits.find((candidate) => candidate.distance <= 7.5);
      if (hit && hit.distance < nearestDistance) {
        nearest = entry;
        nearestDistance = hit.distance;
      }
    }
    return nearest;
  }

  setTarget(id) {
    if (id === this.currentTargetId) return;
    if (this.currentTargetId && this.entries.has(this.currentTargetId)) {
      this.entries.get(this.currentTargetId).onAim(false);
    }
    this.currentTargetId = id && this.entries.has(id) ? id : null;
    if (this.currentTargetId) this.entries.get(this.currentTargetId).onAim(true);
  }

  interact(id = this.currentTargetId) {
    const entry = id ? this.entries.get(id) : null;
    if (!entry) return false;
    entry.onInteract(entry);
    return true;
  }
}
