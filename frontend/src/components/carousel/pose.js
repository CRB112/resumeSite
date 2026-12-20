export const PERSPECTIVE = 1200

// Where a card sits on the ring. Cards at the back are raised so they show above the front one.
export function ringPose(angle, radius) {
  const front = Math.cos(angle)
  return {
    x: Math.sin(angle) * radius,
    y: (front - 1) * 150,
    z: (front - 1) * radius,
    yaw: Math.sin(angle) * 0.6,
    front,
    shade: (1 - front) * 0.35,
  }
}

export const toTransform = ({ x, y, z, yaw }) => `translate3d(${x}px, ${y}px, ${z}px) rotateY(${yaw}rad)`

// The same maths CSS does: a point on the card, measured from its centre, to its offset on screen.
export function project({ x, y, z, yaw }, u, v) {
  const depth = PERSPECTIVE / (PERSPECTIVE - z + u * Math.sin(yaw))
  return [(x + u * Math.cos(yaw)) * depth, (y + v) * depth]
}
