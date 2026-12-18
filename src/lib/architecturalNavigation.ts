/**
 * Centralized Global Collision, Capsule Physics, NavMesh A* Pathfinding,
 * Doorway Connectivity, and Camera Collision System for Incredoo Architects 3D.
 */

export type ColliderCategory =
  | "wall"
  | "artwork"
  | "glass"
  | "column"
  | "furniture"
  | "table"
  | "chair"
  | "door"
  | "appliance"
  | "stair"
  | "plinth";

export interface ColliderBox {
  id: string;
  category: ColliderCategory;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  /** True when the collider currently blocks movement */
  enabled: boolean;
  /** Optional linked doorway ID; when door is OPEN, collider automatically deactivates */
  doorId?: string;
}

export interface AgentCapsuleState {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
  isStatic?: boolean;
}

export interface WalkableZoneBounds {
  id?: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
  ceilingY: number;
}

export interface DoorDefinition {
  id: string;
  isOpen: boolean;
  colliderId: string;
}

/**
 * Spatial registry holding all architectural walls, glass partitions, mounted artworks,
 * columns, furniture footprints, closed doors, and dynamic human capsules.
 */
export class ArchitecturalCollisionWorld {
  private colliders: ColliderBox[] = [];
  private doors = new Map<string, DoorDefinition>();
  private walkableZones: WalkableZoneBounds[] = [];
  private agentCapsules = new Map<string, AgentCapsuleState>();

  addBox(
    id: string,
    category: ColliderCategory,
    centerX: number,
    centerY: number,
    centerZ: number,
    sizeX: number,
    sizeY: number,
    sizeZ: number,
    doorId?: string,
  ): ColliderBox {
    const box: ColliderBox = {
      id,
      category,
      minX: centerX - sizeX * 0.5,
      maxX: centerX + sizeX * 0.5,
      minY: centerY - sizeY * 0.5,
      maxY: centerY + sizeY * 0.5,
      minZ: centerZ - sizeZ * 0.5,
      maxZ: centerZ + sizeZ * 0.5,
      enabled: true,
      doorId,
    };
    this.colliders.push(box);
    return box;
  }

  addBounds(
    id: string,
    category: ColliderCategory,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    minZ: number,
    maxZ: number,
    doorId?: string,
  ): ColliderBox {
    const box: ColliderBox = {
      id,
      category,
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      minZ: Math.min(minZ, maxZ),
      maxZ: Math.max(minZ, maxZ),
      enabled: true,
      doorId,
    };
    this.colliders.push(box);
    return box;
  }

  addCylinderObstacle(
    id: string,
    category: ColliderCategory,
    cx: number,
    minY: number,
    maxY: number,
    cz: number,
    radius: number,
  ): ColliderBox {
    return this.addBounds(
      id,
      category,
      cx - radius,
      cx + radius,
      minY,
      maxY,
      cz - radius,
      cz + radius,
    );
  }

  registerDoor(
    doorId: string,
    isOpen: boolean,
    centerX: number,
    centerY: number,
    centerZ: number,
    sizeX: number,
    sizeY: number,
    sizeZ: number,
  ): string {
    const colliderId = `door-col-${doorId}`;
    const box = this.addBox(
      colliderId,
      "door",
      centerX,
      centerY,
      centerZ,
      sizeX,
      sizeY,
      sizeZ,
      doorId,
    );
    box.enabled = !isOpen;
    this.doors.set(doorId, { id: doorId, isOpen, colliderId });
    return colliderId;
  }

  setDoorOpen(doorId: string, isOpen: boolean) {
    const door = this.doors.get(doorId);
    if (!door) return;
    door.isOpen = isOpen;
    for (const c of this.colliders) {
      if (c.doorId === doorId) {
        c.enabled = !isOpen;
      }
    }
  }

  isDoorOpen(doorId: string): boolean {
    return this.doors.get(doorId)?.isOpen ?? true;
  }

  addWalkableZone(zone: WalkableZoneBounds) {
    this.walkableZones.push(zone);
  }

  registerAgent(state: AgentCapsuleState) {
    this.agentCapsules.set(state.id, { ...state });
  }

  updateAgentPosition(id: string, x: number, y: number, z: number) {
    const a = this.agentCapsules.get(id);
    if (a) {
      a.x = x;
      a.y = y;
      a.z = z;
    }
  }

  getColliders(): readonly ColliderBox[] {
    return this.colliders;
  }

  getWalkableZoneAt(x: number, z: number, fallbackFloorY = 0): WalkableZoneBounds | null {
    let best: WalkableZoneBounds | null = null;
    let bestDist = Infinity;
    for (const zBounds of this.walkableZones) {
      if (x >= zBounds.minX && x <= zBounds.maxX && z >= zBounds.minZ && z <= zBounds.maxZ) {
        const d = Math.abs(zBounds.floorY - fallbackFloorY);
        if (d < bestDist) {
          best = zBounds;
          bestDist = d;
        }
      }
    }
    return best;
  }

  private getNearestWalkableZone(x: number, z: number, fallbackFloorY = 0): WalkableZoneBounds | null {
    const inside = this.getWalkableZoneAt(x, z, fallbackFloorY);
    if (inside) return inside;
    let best: WalkableZoneBounds | null = null;
    let bestScore = Infinity;
    for (const zBounds of this.walkableZones) {
      const cx = Math.max(zBounds.minX, Math.min(x, zBounds.maxX));
      const cz = Math.max(zBounds.minZ, Math.min(z, zBounds.maxZ));
      const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      const fyPenalty = Math.abs(zBounds.floorY - fallbackFloorY) * 2.0;
      const score = dSq + fyPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = zBounds;
      }
    }
    return best;
  }

  /**
   * Resolves horizontal capsule collision against all solid architectural walls, artworks,
   * glass partitions, closed doors, furniture, plinths, and peer humans, plus enforces
   * floor contact and ceiling clearance.
   */
  resolveCapsuleMove(
    agentId: string,
    targetX: number,
    targetZ: number,
    radius = 0.28,
    height = 1.72,
    fallbackFloorY = 0,
    ceilingClearance = 0.12,
  ): { x: number; y: number; z: number; collided: boolean; collidedWith: string | null } {
    const zone = this.getWalkableZoneAt(targetX, targetZ, fallbackFloorY);
    const floorY = zone?.floorY ?? fallbackFloorY;
    const minY = floorY + 0.04;
    const maxY = zone
      ? Math.min(floorY + height, zone.ceilingY - ceilingClearance)
      : floorY + height;

    let x = targetX;
    let z = targetZ;
    let collided = false;
    let collidedWith: string | null = null;

    if (this.walkableZones.length > 0 && !zone) {
      const nearest = this.getNearestWalkableZone(x, z, fallbackFloorY);
      if (nearest) {
        const clampedX = Math.max(nearest.minX + radius, Math.min(nearest.maxX - radius, x));
        const clampedZ = Math.max(nearest.minZ + radius, Math.min(nearest.maxZ - radius, z));
        if (clampedX !== x || clampedZ !== z) {
          x = clampedX;
          z = clampedZ;
          collided = true;
          collidedWith = nearest.id ?? "zone-boundary";
        }
      }
    }

    // 3 solver passes prevent tunneling through corner junctions
    for (let pass = 0; pass < 3; pass++) {
      for (const box of this.colliders) {
        if (!box.enabled) continue;
        // Skip obstacles strictly above head height or below floor slab
        if (box.maxY <= minY || box.minY >= maxY) continue;

        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          collided = true;
          collidedWith = box.id;

          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist + 0.002;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            // Capsule center lies inside AABB; push out toward closest face
            const penL = Math.abs(x - box.minX);
            const penR = Math.abs(box.maxX - x);
            const penT = Math.abs(z - box.minZ);
            const penB = Math.abs(box.maxZ - z);
            const minPen = Math.min(penL, penR, penT, penB);
            if (minPen === penL) x = box.minX - radius - 0.002;
            else if (minPen === penR) x = box.maxX + radius + 0.002;
            else if (minPen === penT) z = box.minZ - radius - 0.002;
            else z = box.maxZ + radius + 0.002;
          }
        }
      }

      // Human-to-human separation (standing, talking & walking capsules never intersect)
      for (const [peerId, peer] of this.agentCapsules.entries()) {
        if (peerId === agentId) continue;
        if (Math.abs(peer.y - floorY) > 0.45) continue;
        const minSep = radius + peer.radius;
        const dx = x - peer.x;
        const dz = z - peer.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < minSep * minSep) {
          collided = true;
          collidedWith = peerId;
          if (dSq < 1e-8) {
            x += minSep + 0.004;
          } else {
            const d = Math.sqrt(dSq);
            const push = minSep - d + 0.004;
            x += (dx / d) * push;
            z += (dz / d) * push;
          }
        }
      }
    }

    // Clamp cleanly inside walkable ceiling clearance / zone bounds when enclosed
    const finalZone = this.getWalkableZoneAt(x, z, floorY) ?? zone;
    const clampedY = finalZone ? finalZone.floorY : floorY;

    return { x, y: clampedY, z, collided, collidedWith };
  }

  /**
   * Resolves a walkthrough/orbit camera position cleanly against solid walls, closed doors,
   * glass partitions, floor slabs, ceilings, and furniture.
   */
  resolveCameraPosition(
    posX: number,
    posY: number,
    posZ: number,
    camRadius = 0.28,
    minFloorOffset = 0.85,
    ceilingClearance = 0.24,
  ): { x: number; y: number; z: number; collided: boolean } {
    const zone = this.getNearestWalkableZone(posX, posY >= 0 ? posZ : posZ, Math.max(0, posY - 1.5));
    let x = posX;
    let y = posY;
    let z = posZ;
    let collided = false;

    if (zone) {
      if (y < zone.floorY + minFloorOffset) {
        y = zone.floorY + minFloorOffset;
        collided = true;
      }
      if (y > zone.ceilingY - ceilingClearance) {
        y = zone.ceilingY - ceilingClearance;
        collided = true;
      }
    }

    const res = this.resolveCapsuleMove(
      "__camera__",
      x,
      z,
      camRadius,
      1.6,
      zone?.floorY ?? 0,
      ceilingClearance,
    );
    x = res.x;
    z = res.z;
    if (res.collided) collided = true;

    return { x, y, z, collided };
  }

  /**
   * Checks whether a point (x, z) at height band [floorY..floorY+height] is collision-free.
   */
  isPointBlocked(
    x: number,
    z: number,
    radius = 0.28,
    floorY = 0,
    height = 1.72,
  ): boolean {
    const minY = floorY + 0.06;
    const maxY = floorY + height - 0.1;
    for (const box of this.colliders) {
      if (!box.enabled) continue;
      if (box.maxY <= minY || box.minY >= maxY) continue;
      const cx = Math.max(box.minX, Math.min(x, box.maxX));
      const cz = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - cx;
      const dz = z - cz;
      if (dx * dx + dz * dz < radius * radius) {
        return true;
      }
    }
    return false;
  }
}

export interface NavMeshPoint {
  x: number;
  y: number;
  z: number;
}

export interface NavPathResult {
  reachable: boolean;
  waypoints: NavMeshPoint[];
}

/**
 * 2D Uniform Walkable Navigation Grid + A* Pathfinder with String-Pulling Smoothing.
 * Automatically rasterizes static/dynamic colliders inflated by agent radius so humans
 * navigate corridors, turn cleanly around furniture, and traverse open doorways without
 * ever cutting through walls, closed doors, artworks, or glass panels.
 */
export class ArchitecturalNavGrid {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly cellSize: number;
  readonly cols: number;
  readonly rows: number;
  readonly floorY: number;
  readonly agentRadius: number;
  private blocked: Uint8Array;
  private world: ArchitecturalCollisionWorld;

  constructor(
    world: ArchitecturalCollisionWorld,
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number; floorY?: number },
    cellSize = 0.36,
    agentRadius = 0.28,
  ) {
    this.world = world;
    this.minX = bounds.minX;
    this.maxX = bounds.maxX;
    this.minZ = bounds.minZ;
    this.maxZ = bounds.maxZ;
    this.floorY = bounds.floorY ?? 0;
    this.cellSize = cellSize;
    this.agentRadius = agentRadius;
    this.cols = Math.max(4, Math.ceil((this.maxX - this.minX) / cellSize));
    this.rows = Math.max(4, Math.ceil((this.maxZ - this.minZ) / cellSize));
    this.blocked = new Uint8Array(this.cols * this.rows);
    this.rebuild();
  }

  /** Re-rasterizes walkable vs blocked cells against current obstacle & door states */
  rebuild() {
    this.blocked.fill(0);
    for (let r = 0; r < this.rows; r++) {
      const z = this.cellCenterZ(r);
      for (let c = 0; c < this.cols; c++) {
        const x = this.cellCenterX(c);
        if (this.world.isPointBlocked(x, z, this.agentRadius, this.floorY, 1.72)) {
          this.blocked[r * this.cols + c] = 1;
        }
      }
    }
  }

  private toCol(x: number): number {
    return Math.max(0, Math.min(this.cols - 1, Math.floor((x - this.minX) / this.cellSize)));
  }

  private toRow(z: number): number {
    return Math.max(0, Math.min(this.rows - 1, Math.floor((z - this.minZ) / this.cellSize)));
  }

  private cellCenterX(c: number): number {
    return this.minX + (c + 0.5) * this.cellSize;
  }

  private cellCenterZ(r: number): number {
    return this.minZ + (r + 0.5) * this.cellSize;
  }

  isCellWalkable(c: number, r: number): boolean {
    if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return false;
    return this.blocked[r * this.cols + c] === 0;
  }

  private findNearestWalkable(c0: number, r0: number): [number, number] | null {
    if (this.isCellWalkable(c0, r0)) return [c0, r0];
    for (let rad = 1; rad <= 5; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const nc = c0 + dc;
          const nr = r0 + dr;
          if (this.isCellWalkable(nc, nr)) return [nc, nr];
        }
      }
    }
    return null;
  }

  /** Line-of-sight supercover test across walkable grid cells */
  private hasLineOfSight(x0: number, z0: number, x1: number, z1: number): boolean {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(2, Math.ceil(dist / (this.cellSize * 0.45)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      const c = this.toCol(x);
      const r = this.toRow(z);
      if (!this.isCellWalkable(c, r)) return false;
    }
    return true;
  }

  /** Finds an obstacle-free shortest A* path between world XZ coordinates */
  findPath(startX: number, startZ: number, goalX: number, goalZ: number): NavPathResult {
    const startCell = this.findNearestWalkable(this.toCol(startX), this.toRow(startZ));
    const goalCell = this.findNearestWalkable(this.toCol(goalX), this.toRow(goalZ));
    if (!startCell || !goalCell) {
      return { reachable: false, waypoints: [] };
    }

    const [sc, sr] = startCell;
    const [gc, gr] = goalCell;
    const total = this.cols * this.rows;
    const startIdx = sr * this.cols + sc;
    const goalIdx = gr * this.cols + gc;

    if (startIdx === goalIdx) {
      return {
        reachable: true,
        waypoints: [{ x: this.cellCenterX(gc), y: this.floorY, z: this.cellCenterZ(gr) }],
      };
    }

    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    const openList: number[] = [startIdx];

    const heuristic = (c: number, r: number) => {
      const dx = Math.abs(c - gc);
      const dz = Math.abs(r - gr);
      return Math.max(dx, dz) + 0.4142135 * Math.min(dx, dz);
    };

    gScore[startIdx] = 0;
    fScore[startIdx] = heuristic(sc, sr);
    inOpen[startIdx] = 1;

    const dirs = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.4142135],
      [1, -1, 1.4142135],
      [-1, 1, 1.4142135],
      [-1, -1, 1.4142135],
    ];

    let found = false;
    while (openList.length > 0) {
      let bestPos = 0;
      let bestF = fScore[openList[0]];
      for (let i = 1; i < openList.length; i++) {
        const f = fScore[openList[i]];
        if (f < bestF) {
          bestF = f;
          bestPos = i;
        }
      }
      const curIdx = openList[bestPos];
      openList[bestPos] = openList[openList.length - 1];
      openList.pop();
      inOpen[curIdx] = 0;

      if (curIdx === goalIdx) {
        found = true;
        break;
      }

      closed[curIdx] = 1;
      const cr = Math.floor(curIdx / this.cols);
      const cc = curIdx % this.cols;

      for (const [dc, dr, cost] of dirs) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (!this.isCellWalkable(nc, nr)) continue;
        // Prevent corner clipping past diagonal wall/furniture edges
        if (dc !== 0 && dr !== 0) {
          if (!this.isCellWalkable(cc + dc, cr) || !this.isCellWalkable(cc, cr + dr)) {
            continue;
          }
        }
        const nIdx = nr * this.cols + nc;
        if (closed[nIdx]) continue;

        const tentativeG = gScore[curIdx] + cost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = curIdx;
          gScore[nIdx] = tentativeG;
          fScore[nIdx] = tentativeG + heuristic(nc, nr);
          if (!inOpen[nIdx]) {
            openList.push(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    if (!found) {
      return { reachable: false, waypoints: [] };
    }

    // Reconstruct raw path
    const raw: NavMeshPoint[] = [];
    let cur = goalIdx;
    while (cur !== -1) {
      const r = Math.floor(cur / this.cols);
      const c = cur % this.cols;
      raw.push({ x: this.cellCenterX(c), y: this.floorY, z: this.cellCenterZ(r) });
      cur = cameFrom[cur];
    }
    raw.reverse();

    // String-pull greedy smoothing respecting corridor & furniture clearance
    const smoothed: NavMeshPoint[] = [raw[0]];
    let anchor = 0;
    while (anchor < raw.length - 1) {
      let farthest = anchor + 1;
      for (let test = raw.length - 1; test > anchor + 1; test--) {
        if (this.hasLineOfSight(raw[anchor].x, raw[anchor].z, raw[test].x, raw[test].z)) {
          farthest = test;
          break;
        }
      }
      smoothed.push(raw[farthest]);
      anchor = farthest;
    }

    return { reachable: true, waypoints: smoothed };
  }

  /** Chains an ordered route of key targets into a continuous NavMesh patrol loop */
  buildRoute(stops: [number, number][], loop = true): NavPathResult {
    if (stops.length < 2) {
      return {
        reachable: stops.length === 1,
        waypoints: stops.map(([x, z]) => ({ x, y: this.floorY, z })),
      };
    }

    const fullPath: NavMeshPoint[] = [];
    const segCount = loop ? stops.length : stops.length - 1;

    for (let i = 0; i < segCount; i++) {
      const a = stops[i];
      const b = stops[(i + 1) % stops.length];
      const res = this.findPath(a[0], a[1], b[0], b[1]);
      if (!res.reachable || res.waypoints.length === 0) {
        return { reachable: false, waypoints: fullPath };
      }
      for (let w = i === 0 ? 0 : 1; w < res.waypoints.length; w++) {
        fullPath.push(res.waypoints[w]);
      }
    }

    return { reachable: true, waypoints: fullPath };
  }
}
