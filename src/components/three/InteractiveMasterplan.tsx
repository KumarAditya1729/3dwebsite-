"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { ArrowUpRight, Compass } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/projects";
import { ThreeDScene } from "./SceneLoader";
import { getProceduralMaterialMaps } from "./proceduralTextures";

function MasterplanBeacon({
  project,
  selected,
  onSelect,
}: {
  project: ProjectItem;
  selected: boolean;
  onSelect: (p: ProjectItem) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const [x, z] = project.masterplanCoord;

  const height =
    project.massingProfile === "tower"
      ? 1.55
      : project.massingProfile === "township"
        ? 0.72
        : project.massingProfile === "resort"
          ? 0.55
          : 0.95;

  const footprint: [number, number] =
    project.massingProfile === "township"
      ? [1.2, 1.1]
      : project.massingProfile === "resort"
        ? [1.1, 0.8]
        : [0.68, 0.68];

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = selected ? 1.14 : hovered ? 1.07 : 1;
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetScale, delta * 8);
  });

  return (
    <group position={[x, 0, z]}>
      {/* Site plot plinth */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[footprint[0] + 0.32, 0.08, footprint[1] + 0.32]} />
        <meshStandardMaterial color={selected ? "#9a7b56" : "#3a3d36"} roughness={0.85} />
      </mesh>

      {/* Architectural massing block */}
      <mesh
        ref={meshRef}
        position={[0, 0.08 + height / 2, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <boxGeometry args={[footprint[0], height, footprint[1]]} />
        <meshStandardMaterial
          color={selected ? "#b8976f" : hovered ? "#e2d7c5" : "#c7c0b3"}
          roughness={0.55}
          metalness={selected ? 0.3 : 0.08}
        />
      </mesh>

      {(selected || hovered) && (
        <Html position={[0, height + 0.5, 0]} center distanceFactor={14} zIndexRange={[5, 0]}>
          <div className="pointer-events-none whitespace-nowrap border border-bronze-400/70 bg-charcoal-900/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-50 shadow-lg">
            {project.title}
          </div>
        </Html>
      )}
    </group>
  );
}

function MasterplanScene({
  selectedSlug,
  onSelect,
}: {
  selectedSlug: string;
  onSelect: (p: ProjectItem) => void;
}) {
  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);

  return (
    <>
      <color attach="background" args={["#181917"]} />
      <fog attach="fog" args={["#181917", 18, 42]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[12, 16, 10]} intensity={2.1} color="#ffedd4" castShadow />

      <group position={[0, -0.5, 0]}>
        {/* Topographic architectural table base */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[18, 12]} />
          <meshStandardMaterial map={stoneMaps.map} color="#262823" roughness={0.92} />
        </mesh>
        <gridHelper args={[18, 18, "#4c4a42", "#2e302a"]} position={[0, 0, 0]} />

        {PROJECTS.map((project) => (
          <MasterplanBeacon
            key={project.slug}
            project={project}
            selected={project.slug === selectedSlug}
            onSelect={onSelect}
          />
        ))}
      </group>

      <OrbitControls
        enablePan={false}
        minDistance={8}
        maxDistance={20}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.4}
      />
    </>
  );
}

export function InteractiveMasterplan() {
  const [selected, setSelected] = useState<ProjectItem>(PROJECTS[0]);

  return (
    <div className="grid grid-cols-1 gap-8 border border-charcoal-900/15 bg-charcoal-900 p-6 text-stone-50 lg:grid-cols-12 lg:p-10">
      <div className="lg:col-span-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-label text-bronze-400">
              Interactive Portfolio Masterplan · Demo Spatial Index
            </p>
            <p className="mt-1 text-xs text-stone-400">
              Select any 3D massing volume to inspect the verified client project below.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
            <Compass className="h-3.5 w-3.5 text-bronze-400" />
            <span>12 Verified Projects</span>
          </span>
        </div>

        <ThreeDScene
          camera={{ position: [0, 9.5, 11.5], fov: 38 }}
          className="h-[380px] w-full border border-stone-50/15 md:h-[460px]"
          badgeText="Spatial Masterplan · Click Any Volume"
          ariaLabel="Interactive 3D architectural masterplan of all twelve projects"
        >
          <MasterplanScene selectedSlug={selected.slug} onSelect={setSelected} />
        </ThreeDScene>
      </div>

      {/* Selected Project Editorial Preview */}
      <div className="flex flex-col justify-between gap-5 border-t border-stone-50/15 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div>
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-400">
            <span>{selected.listingLabel}</span>
            <span>{selected.year}</span>
          </div>
          <h3 className="mt-2 font-display text-3xl font-light text-stone-50">
            {selected.title}
          </h3>
          <p className="mt-1 text-sm text-stone-300">{selected.location}</p>
          {selected.clientOrDeveloper && (
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-stone-400">
              Developer: {selected.clientOrDeveloper}
            </p>
          )}

          <div className="mt-5 aspect-[16/10] overflow-hidden border border-stone-50/15 bg-charcoal-800">
            <Image
              src={selected.image}
              alt={selected.title}
              width={selected.width}
              height={selected.height}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {PROJECTS.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelected(p)}
                aria-label={`Select ${p.title}`}
                className={`px-2 py-1 font-mono text-[10px] transition ${
                  p.slug === selected.slug
                    ? "bg-bronze-500 text-stone-50"
                    : "border border-stone-50/15 text-stone-400 hover:border-bronze-400 hover:text-stone-100"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
          </div>

          <Link
            href={`/projects/${selected.slug}`}
            className="flex w-full items-center justify-between bg-bronze-500 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:bg-bronze-400"
          >
            <span>Open Project Case Study</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
