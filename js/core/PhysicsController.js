function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function overlapsCircleAabb(x, z, radius, box) {
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

export class PhysicsController {
  constructor(colliders = [], options = {}) {
    this.colliders = colliders;
    this.radius = options.radius ?? 0.34;
    this.gravity = options.gravity ?? 18;
    this.jumpSpeed = options.jumpSpeed ?? 6.6;
    this.walkSpeed = options.walkSpeed ?? 3.1;
    this.runSpeed = options.runSpeed ?? 5.2;
    this.worldRadius = options.worldRadius ?? 20;
  }

  addCollider(box) { this.colliders.push(box); }

  step(player, motion, deltaSeconds, jumpRequested = false) {
    const dt = Math.min(0.05, Math.max(0, deltaSeconds));
    const speed = motion.run ? this.runSpeed : this.walkSpeed;
    const targetX = motion.x * speed * dt;
    const targetZ = motion.z * speed * dt;

    const nextX = player.x + targetX;
    if (!this.collides(nextX, player.z)) player.x = nextX;
    const nextZ = player.z + targetZ;
    if (!this.collides(player.x, nextZ)) player.z = nextZ;

    if (jumpRequested && player.grounded) {
      player.vy = this.jumpSpeed;
      player.grounded = false;
    }
    player.vy -= this.gravity * dt;
    player.y += player.vy * dt;
    if (player.y <= 0) {
      player.y = 0;
      player.vy = 0;
      player.grounded = true;
    }
  }

  collides(x, z) {
    if (Math.hypot(x, z) > this.worldRadius - this.radius) return true;
    return this.colliders.some((box) => box.enabled !== false && overlapsCircleAabb(x, z, this.radius, box));
  }
}
