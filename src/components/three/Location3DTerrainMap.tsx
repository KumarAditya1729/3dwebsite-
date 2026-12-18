"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/projects";
import { ThreeDScene } from "./SceneLoader";

interface TerrainNode {
  id: string;
  cityLabel: string;
  coord: [number, number];
  isStudio?: boolean;
  projects: ProjectItem[];
}

const TERRAIN_NODES: TerrainNode[] = [
  {
    id: "jabalpur-hq",
    cityLabel: "Jabalpur HQ",
    coord: [0.3, -0.2],
    isStudio: true,
    projects: [],
  },
  {
    id: "dubai",
    cityLabel: "Dubai, UAE",
    coord: [-6.8, -0.2],
    projects: PROJECTS.filter((p) => p.slug === "opalz-danube-properties"),
  },
  {
    id: "dehradun",
    cityLabel: "Dehradun",
    coord: [0.1, -4.4],
    projects: PROJECTS.filter((p) => p.slug === "27-cross-road"),
  },
  {
    id: "gurgaon",
    cityLabel: "Gurgaon / NCR",
    coord: [-1.4, -3.5],
    projects: PROJECTS.filter((p) => p.slug === "dlfs-residential-building"),
  },
  {
    id: "moradabad",
    cityLabel: "Moradabad",
    coord: [2.4, -3.3],
    projects: PROJECTS.filter((p) => p.slug === "shradha-metropolis"),
  },
  {
    id: "neemrana-alwar",
    cityLabel: "Neemrana & Alwar",
    coord: [-4.4, -1.2],
    projects: PROJECTS.filter(
      (p) => p.slug === "maharaja-mansion" || p.slug === "the-mount-lake-resort",
    ),
  },
  {
    id: "mumbai",
    cityLabel: "Mumbai",
    coord: [-3.7, 1.5],
    projects: PROJECTS.filter((p) => p.slug === "ashapura-apartment"),
  },
  {
    id: "hyderabad",
    cityLabel: "Hyderabad",
    coord: [-0.4, 2.3],
    projects: PROJECTS.filter(
      (p) =>
        p.slug === "urban-habitat" ||
        p.slug === "tranquil-east-apartment" ||
        p.slug === "otherside-resort",
    ),
  },
  {
    id: "andhra",
    cityLabel: "Andhra Pradesh",
    coord: [2.0, 3.3],
    projects: PROJECTS.filter((p) => p.slug === "hrt-nirvana"),
  },
  {
    id: "cuttack",
    cityLabel: "Cuttack, Odisha",
    coord: [3.8, 0.9],
    projects: PROJECTS.filter((p) => p.slug === "metro-king-court"),
  },
];

function createIndiaGeo() {
  // Stylized geometric silhouette of India peninsula on X/Z map coordinates
  const s = new THREE.Shape();
  s.moveTo(-0.8, 5.2);
  s.lineTo(1.1, 4.9);
  s.lineTo(1.8, 3.6);
  s.lineTo(3.5, 2.6);
  s.lineTo(5.2, 1.2);
  s.lineTo(5.0, -0.5);
  s.lineTo(3.8, -1.6);
  s.lineTo(2.4, -3.5);
  s.lineTo(0.4, -5.2);
  s.lineTo(-1.1, -4.5);
  s.lineTo(-2.7, -2.5);
  s.lineTo(-4.1, -1.5);
  s.lineTo(-4.5, 0.1);
  s.lineTo(-3.4, 1.2);
  s.lineTo(-3.6, 2.4);
  s.lineTo(-2.1, 3.4);
  s.lineTo(-1.7, 4.6);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.08,
    bevelThickness: 0.06,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createUaeGeo() {
  const s = new THREE.Shape();
  s.moveTo(-7.8, 1.2);
  s.lineTo(-6.2, 1.4);
  s.lineTo(-5.8, -0.1);
  s.lineTo(-7.2, -1.1);
  s.lineTo(-8.2, -0.3);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.2,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.06,
    bevelThickness: 0.05,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function TopographicTerrain({
  selectedNode,
  onSelectNode,
}: {
  selectedNode: TerrainNode;
  onSelectNode: (node: TerrainNode) => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isGliding = useRef(false);
  const { camera } = useThree();

  const indiaGeo = useMemo(() => createIndiaGeo(), []);
  const uaeGeo = useMemo(() => createUaeGeo(), []);

  const targetCam = useMemo(
    () =>
      new THREE.Vector3(
        selectedNode.coord[0] * 0.2 - 0.8,
        10.6,
        selectedNode.coord[1] * 0.2 + 15.2,
      ),
    [selectedNode],
  );
  const targetLook = useMemo(
    () => new THREE.Vector3(selectedNode.coord[0] * 0.35 - 0.4, 0.2, selectedNode.coord[1] * 0.35),
    [selectedNode],
  );

  useEffect(() => {
    isGliding.current = true;
  }, [selectedNode.id]);

  useFrame((_, delta) => {
    if (!isGliding.current) return;
    camera.position.lerp(targetCam, Math.min(1, delta * 3.5));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook, Math.min(1, delta * 4));
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetCam) < 0.08) {
      isGliding.current = false;
    }
  });

  return (
    <>
      <color attach="background" args={["#121417"]} />
      <fog attach="fog" args={["#121417", 18, 42]} />
      <ambientLight intensity={0.55} color="#c2d2e3" />
      <directionalLight position={[10, 14, 8]} intensity={2.2} color="#ffdfb8" castShadow />

      {/* Architectural Dark Basalt Sea Datum & Subtle Coordinates Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[42, 32]} />
        <meshStandardMaterial color="#14171b" roughness={0.9} metalness={0.12} />
      </mesh>
      <gridHelper args={[26, 26, "#2c3138", "#1c2026"]} position={[0, -0.02, 0]} />

      {/* Extruded Architectural Landmasses: India Peninsula & UAE Coastline */}
      <mesh geometry={indiaGeo} receiveShadow castShadow>
        <meshStandardMaterial color="#343a44" roughness={0.52} metalness={0.26} />
      </mesh>
      <mesh geometry={uaeGeo} receiveShadow castShadow>
        <meshStandardMaterial color="#343a44" roughness={0.52} metalness={0.26} />
      </mesh>

      {/* Interactive City & Project Pins */}
      {TERRAIN_NODES.map((node) => {
        const active = node.id === selectedNode.id;
        const [x, z] = node.coord;
        const h = node.isStudio ? 1.35 : 0.75 + node.projects.length * 0.25;

        return (
          <group key={node.id} position={[x, 0.2, z]}>
            {/* Luminous vertical beacon column */}
            <mesh
              position={[0, h / 2, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <cylinderGeometry args={[0.08, 0.14, h, 12]} />
              <meshStandardMaterial
                color={active ? "#f0c88c" : node.isStudio ? "#88b6d9" : "#9a7b56"}
                emissive={active ? "#e3a857" : node.isStudio ? "#4b82ad" : "#6c5234"}
                emissiveIntensity={active ? 1.4 : 0.5}
              />
            </mesh>

            {/* Base ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
              <ringGeometry args={[0.2, 0.32, 24]} />
              <meshBasicMaterial color={active ? "#f0c88c" : "#9a7b56"} side={THREE.DoubleSide} />
            </mesh>

            <Html position={[0, h + 0.35, 0]} center distanceFactor={14} zIndexRange={[5, 0]}>
              <button
                type="button"
                onClick={() => onSelectNode(node)}
                className={`whitespace-nowrap border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] transition shadow-md ${
                  active
                    ? "border-stone-50 bg-bronze-500 text-stone-50"
                    : "border-stone-50/25 bg-charcoal-900/85 text-stone-200 hover:border-bronze-400"
                }`}
              >
                {node.cityLabel}
              </button>
            </Html>
          </group>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        onStart={() => {
          isGliding.current = false;
        }}
        minDistance={5.5}
        maxDistance={16}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.25}
      />
    </>
  );
}

export function Location3DTerrainMap() {
  const [selectedNode, setSelectedNode] = useState<TerrainNode>(TERRAIN_NODES[1]); // Default: Dubai or Hyderabad

  return (
    <div className="grid grid-cols-1 gap-8 border border-stone-50/15 bg-charcoal-900 p-6 text-stone-50 lg:grid-cols-12 lg:p-10">
      <div className="lg:col-span-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-label text-bronze-400">
              Interactive 3D Location Map · Concept Terrain
            </p>
            <h3 className="mt-1 font-display text-3xl font-light text-stone-50">
              Pan-India &amp; Dubai Project Footprint
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
            <MapPin className="h-3.5 w-3.5 text-bronze-400" />
            <span>Jabalpur HQ · 12 Verified Projects</span>
          </span>
        </div>

        <ThreeDScene
          camera={{ position: [-0.8, 10.6, 15.2], fov: 42 }}
          className="h-[380px] w-full border border-stone-50/15 md:h-[460px]"
          badgeText="Interactive 3D Terrain · Click Any City Pin"
          ariaLabel="Interactive 3D topographic location map of Incredoo Architects studio and projects"
        >
          <TopographicTerrain selectedNode={selectedNode} onSelectNode={setSelectedNode} />
        </ThreeDScene>
      </div>

      {/* Selected Location Details */}
      <div className="flex flex-col justify-between gap-6 border-t border-stone-50/15 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
            {selectedNode.isStudio ? "Practice Headquarters" : "Active Regional Node"}
          </p>
          <h4 className="mt-2 font-display text-3xl text-stone-50">{selectedNode.cityLabel}</h4>

          {selectedNode.isStudio ? (
            <div className="mt-4 space-y-3 text-sm text-stone-300">
              <p>1222, Napier Town, Jabalpur, Madhya Pradesh, India – 482001</p>
              <p className="text-xs text-stone-400">
                Serving residential, commercial, township, and hospitality clients across India
                plus international visualization commissions.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 bg-bronze-500 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-50 hover:bg-bronze-400"
              >
                <span>Visit / Contact Studio</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {selectedNode.projects.map((proj) => (
                <Link
                  key={proj.slug}
                  href={`/projects/${proj.slug}`}
                  className="group block border border-stone-50/15 bg-charcoal-800/70 p-3 transition hover:border-bronze-400"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-charcoal-900">
                    <Image
                      src={proj.image}
                      alt={proj.title}
                      width={proj.width}
                      height={proj.height}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-xl text-stone-50 group-hover:text-bronze-400">
                        {proj.title}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400">
                        {proj.listingLabel} · {proj.year}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-bronze-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* City Pill Quick-Switch */}
        <div className="flex flex-wrap gap-1.5 border-t border-stone-50/12 pt-4">
          {TERRAIN_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNode(node)}
              className={`border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                node.id === selectedNode.id
                  ? "border-bronze-400 bg-bronze-500 text-stone-50"
                  : "border-stone-50/15 text-stone-300 hover:border-bronze-400"
              }`}
            >
              {node.cityLabel.split(",")[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
