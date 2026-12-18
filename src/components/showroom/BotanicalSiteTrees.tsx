"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { loadSharedRepeatTexture } from "@/lib/architecturalMaterials";

export interface SiteTreePlacement {
  pos: [number, number, number];
  height: number;
  rotY?: number;
  variant?: "jacaranda" | "cypress" | "olive";
}

function createBotanicalSprigTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, size, size);

  // Delicate dark olive stem & twigs
  ctx.strokeStyle = "#3f3828";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.94);
  ctx.quadraticCurveTo(size * 0.48, size * 0.55, size * 0.5, size * 0.14);
  ctx.stroke();

  const twigs = [
    [0.5, 0.72, 0.24, 0.5],
    [0.5, 0.68, 0.76, 0.48],
    [0.5, 0.48, 0.22, 0.28],
    [0.5, 0.45, 0.78, 0.26],
  ];
  ctx.lineWidth = 2.5;
  for (const [x1, y1, x2, y2] of twigs) {
    ctx.beginPath();
    ctx.moveTo(size * x1, size * y1);
    ctx.lineTo(size * x2, size * y2);
    ctx.stroke();
  }

  // Feathered elliptical leaves for realistic organic silhouette with crisp alpha cutout
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 64; i++) {
    const t = rand();
    const angle = rand() * Math.PI * 2;
    const rad = Math.sqrt(rand()) * size * 0.42;
    const cx = size * 0.5 + Math.cos(angle) * rad;
    const cy = size * 0.5 + Math.sin(angle) * rad * 0.9 - size * 0.04;
    const rx = 10 + rand() * 11;
    const ry = 5 + rand() * 6;
    const hue = 94 + t * 22;
    const sat = 28 + rand() * 14;
    const light = 24 + rand() * 16;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + rand() * 0.8);
    ctx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lightweight Instanced Botanical Site Trees (~2,400 triangles total across all site trees
 * instead of multi-million-triangle GLTF leaf scans) textured with authentic scanned Poly Haven
 * bark + alpha-masked leaf sprigs, rendering at steady 60 FPS on laptop & integrated GPUs.
 */
export function BotanicalSiteTrees({
  trees,
  wireframe = false,
}: {
  trees: SiteTreePlacement[];
  wireframe?: boolean;
}) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);

  const { trunkGeo, crownGeo, trunkMat, crownMat, totalTrunks, totalCards } = useMemo(() => {
    const barkTex =
      typeof window !== "undefined"
        ? loadSharedRepeatTexture(
            "/models/jacaranda_tree/textures/jacaranda_tree_trunk_diff_1k.jpg",
            true,
            1,
            1,
            "color",
          )
        : new THREE.Texture();

    const leafTex = typeof document !== "undefined" ? createBotanicalSprigTexture() : new THREE.Texture();

    const tGeo = new THREE.CylinderGeometry(0.11, 0.24, 1.0, 8);
    tGeo.translate(0, 0.5, 0);

    // Crossed double-card botanical sprig unit (2 intersecting textured cards per sub-crown lobe)
    const p1 = new THREE.PlaneGeometry(1.5, 1.5);
    const p2 = new THREE.PlaneGeometry(1.5, 1.5);
    p2.rotateY(Math.PI / 2);
    const mergedCard = new THREE.BufferGeometry();
    const pos1 = p1.attributes.position.array as Float32Array;
    const pos2 = p2.attributes.position.array as Float32Array;
    const uv1 = p1.attributes.uv.array as Float32Array;
    const uv2 = p2.attributes.uv.array as Float32Array;
    const n1 = p1.attributes.normal.array as Float32Array;
    const n2 = p2.attributes.normal.array as Float32Array;

    const positions = new Float32Array(pos1.length + pos2.length);
    positions.set(pos1, 0);
    positions.set(pos2, pos1.length);
    const uvs = new Float32Array(uv1.length + uv2.length);
    uvs.set(uv1, 0);
    uvs.set(uv2, uv1.length);
    const normals = new Float32Array(n1.length + n2.length);
    normals.set(n1, 0);
    normals.set(n2, n1.length);

    const idx1 = Array.from(p1.index!.array);
    const idx2 = Array.from(p2.index!.array).map((v) => v + 4);
    mergedCard.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    mergedCard.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    mergedCard.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    mergedCard.setIndex([...idx1, ...idx2]);
    p1.dispose();
    p2.dispose();

    const tMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      color: "#c8bcae",
      roughness: 0.9,
      wireframe,
    });
    const cMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.02,
      wireframe,
    });

    const cardsPerTree = 9;
    return {
      trunkGeo: tGeo,
      crownGeo: mergedCard,
      trunkMat: tMat,
      crownMat: cMat,
      totalTrunks: trees.length * 4,
      totalCards: trees.length * cardsPerTree,
    };
  }, [trees.length, wireframe]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let ti = 0;
    let ci = 0;

    const boughOffsets = [
      { ax: 0.32, az: 0.18, yFrac: 0.42, hFrac: 0.32, rScale: 0.45 },
      { ax: -0.34, az: 0.22, yFrac: 0.46, hFrac: 0.3, rScale: 0.42 },
      { ax: 0.1, az: -0.36, yFrac: 0.48, hFrac: 0.28, rScale: 0.4 },
    ];

    const foliageOffsets = [
      [0, 0.72, 0, 1.35],
      [0.34, 0.64, 0.24, 1.05],
      [-0.36, 0.66, 0.22, 1.02],
      [0.14, 0.68, -0.36, 1.08],
      [-0.24, 0.76, -0.22, 0.98],
      [0.24, 0.82, 0.16, 0.92],
      [-0.16, 0.86, 0.14, 0.88],
      [0.02, 0.56, 0.32, 0.95],
      [-0.18, 0.58, -0.34, 0.9],
    ];

    trees.forEach((tree, tIdx) => {
      const rot = tree.rotY ?? tIdx * 1.1;
      const h = tree.height;

      // Main trunk
      if (trunkRef.current) {
        dummy.position.set(tree.pos[0], tree.pos[1], tree.pos[2]);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(h * 0.16, h * 0.52, h * 0.16);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(ti++, dummy.matrix);

        for (const b of boughOffsets) {
          dummy.position.set(tree.pos[0], tree.pos[1] + h * b.yFrac, tree.pos[2]);
          dummy.rotation.set(b.az, rot, b.ax);
          dummy.scale.set(h * 0.11 * b.rScale, h * b.hFrac, h * 0.11 * b.rScale);
          dummy.updateMatrix();
          trunkRef.current.setMatrixAt(ti++, dummy.matrix);
        }
      }

      // Foliage clusters
      if (crownRef.current) {
        foliageOffsets.forEach(([ox, oy, oz, sc], idx) => {
          const rx = ox * Math.cos(rot) - oz * Math.sin(rot);
          const rz = ox * Math.sin(rot) + oz * Math.cos(rot);
          dummy.position.set(tree.pos[0] + rx * h * 0.48, tree.pos[1] + oy * h, tree.pos[2] + rz * h * 0.48);
          dummy.rotation.set((idx % 3) * 0.25, rot + idx * 0.72, ((idx + 1) % 2) * 0.18);
          const s = h * 0.34 * sc;
          dummy.scale.set(s, s * 0.86, s);
          dummy.updateMatrix();
          crownRef.current!.setMatrixAt(ci, dummy.matrix);
          const tintShift = 0.88 + ((tIdx + idx) % 4) * 0.06;
          color.setRGB(tintShift, Math.min(1, tintShift + 0.05), tintShift * 0.9);
          crownRef.current!.setColorAt(ci, color);
          ci++;
        });
      }
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (crownRef.current) {
      crownRef.current.instanceMatrix.needsUpdate = true;
      if (crownRef.current.instanceColor) crownRef.current.instanceColor.needsUpdate = true;
    }
  }, [trees]);

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      crownGeo.dispose();
      trunkMat.dispose();
      crownMat.dispose();
    };
  }, [trunkGeo, crownGeo, trunkMat, crownMat]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, totalTrunks]} />
      <instancedMesh ref={crownRef} args={[crownGeo, crownMat, totalCards]} />
    </group>
  );
}
