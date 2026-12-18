"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ArchitecturalMaterialPalette } from "@/lib/architecturalMaterials";
import { getEquipmentById, type ApartmentEquipmentItem } from "@/data/equipment";
import type { ApartmentTier } from "@/data/showroom";
import { useShowroomStore } from "@/store/useShowroomStore";

/**
 * Animated pulsing architectural halo rendered strictly around whichever real-world
 * appliance, plumbing fixture, furniture unit, or smart-home sensor is currently
 * selected or hovered by the visitor.
 */
function EquipmentSelectionHalo({
  item,
  isSelected,
}: {
  item: ApartmentEquipmentItem;
  isSelected: boolean;
}) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const beaconRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.4) * (isSelected ? 0.08 : 0.04);
      ringRef.current.scale.set(s, s, 1);
      ringRef.current.rotation.z = t * (isSelected ? 0.5 : 0.25);
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = item.position[1] + item.highlightRadius * 0.65 + Math.sin(t * 3.1) * 0.045;
    }
  });

  const color = isSelected ? "#62d6ff" : "#d4af7a";
  const ringY = Math.max(0.025, item.position[1] - 0.12);

  return (
    <group>
      <mesh
        ref={ringRef}
        position={[item.position[0], ringY, item.position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[item.highlightRadius * 0.72, item.highlightRadius * 0.86, 40]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isSelected ? 0.78 : 0.45}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={beaconRef} position={[item.position[0], item.position[1] + 0.5, item.position[2]]}>
        <octahedronGeometry args={[isSelected ? 0.065 : 0.045, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 1.8 : 0.9}
          roughness={0.2}
        />
      </mesh>
      {isSelected && (
        <pointLight
          position={[item.position[0], Math.min(2.95, item.position[1] + 0.45), item.position[2]]}
          intensity={1.6}
          distance={3.2}
          color={color}
        />
      )}
    </group>
  );
}

/** Split Inverter Wall AC Unit with Animated Coanda Air Vane */
function SplitAcUnit({
  id,
  position,
  rotationY = 0,
  width = 1.05,
  acOn,
  mats,
  onSelect,
  onHover,
}: {
  id: string;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  acOn: boolean;
  mats: ArchitecturalMaterialPalette;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const vaneRef = useRef<THREE.Mesh | null>(null);
  useFrame(({ clock }) => {
    if (!vaneRef.current) return;
    const targetRot = acOn ? 0.45 + Math.sin(clock.getElapsedTime() * 1.1) * 0.22 : 0.0;
    vaneRef.current.rotation.x = THREE.MathUtils.lerp(vaneRef.current.rotation.x, targetRot, 0.1);
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Wall Mounting Chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, 0.31, 0.22]} />
        <meshStandardMaterial color="#f1efe9" roughness={0.32} metalness={0.08} />
      </mesh>
      {/* Satin Pearl Chamfer Facade */}
      <mesh position={[0, 0.02, 0.112]} castShadow>
        <boxGeometry args={[width - 0.03, 0.22, 0.025]} />
        <meshStandardMaterial color="#f7f5f0" roughness={0.22} metalness={0.1} />
      </mesh>
      {/* Air Intake Louver Grille */}
      <mesh position={[0, 0.156, 0]} material={mats.metal.matteBlack}>
        <boxGeometry args={[width - 0.08, 0.015, 0.14]} />
      </mesh>
      {/* Motorized Coanda Discharge Vane */}
      <mesh ref={vaneRef} position={[0, -0.115, 0.105]} material={mats.metal.brushedAluminium}>
        <boxGeometry args={[width - 0.08, 0.02, 0.055]} />
      </mesh>
      {/* Status Indicator LED */}
      <mesh position={[width * 0.38, -0.04, 0.128]}>
        <boxGeometry args={[0.04, 0.014, 0.008]} />
        <meshStandardMaterial
          color={acOn ? "#58e0ff" : "#5b626e"}
          emissive={acOn ? "#58e0ff" : "#000000"}
          emissiveIntensity={acOn ? 1.8 : 0}
        />
      </mesh>
    </group>
  );
}

/** 3-Blade Architectural BLDC Walnut Ceiling Fan */
function CeilingFanUnit({
  id,
  position,
  diameter = 1.48,
  fanOn,
  lightsOn,
  mats,
  onSelect,
  onHover,
}: {
  id: string;
  position: [number, number, number];
  diameter?: number;
  fanOn: boolean;
  lightsOn: boolean;
  mats: ArchitecturalMaterialPalette;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const rotorRef = useRef<THREE.Group | null>(null);
  const speedRef = useRef(fanOn ? 6.5 : 0);

  useFrame((_, dt) => {
    const targetSpeed = fanOn ? 6.8 : 0;
    speedRef.current = THREE.MathUtils.lerp(speedRef.current, targetSpeed, Math.min(1, dt * 2.4));
    if (rotorRef.current && speedRef.current > 0.01) {
      rotorRef.current.rotation.y += speedRef.current * Math.min(dt, 0.05);
    }
  });

  const bladeLen = diameter * 0.44;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Ceiling Canopy & Downrod */}
      <mesh position={[0, 0.14, 0]} material={mats.metal.matteBlack}>
        <cylinderGeometry args={[0.075, 0.075, 0.05, 18]} />
      </mesh>
      <mesh position={[0, 0.06, 0]} material={mats.metal.matteBlack}>
        <cylinderGeometry args={[0.018, 0.018, 0.14, 12]} />
      </mesh>

      {/* Rotor Hub + 3 Sculpted Walnut Airfoils */}
      <group ref={rotorRef}>
        <mesh material={mats.metal.matteBlack} castShadow>
          <cylinderGeometry args={[0.115, 0.125, 0.07, 24]} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh
              position={[bladeLen / 2 + 0.08, 0, 0]}
              rotation={[0.16, 0, 0]}
              castShadow
              material={mats.wood.walnut}
            >
              <boxGeometry args={[bladeLen, 0.014, 0.135]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Integrated LED Diffuser Lens */}
      <mesh position={[0, -0.042, 0]}>
        <cylinderGeometry args={[0.085, 0.072, 0.018, 20]} />
        <meshStandardMaterial
          color="#fff4e0"
          emissive="#ffd79e"
          emissiveIntensity={lightsOn ? 1.4 : 0.05}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

/** Mechanical Louvered Exhaust Ventilator */
function ExhaustFanUnit({
  id,
  position,
  rotationY = 0,
  exhaustOn,
  mats,
  onSelect,
  onHover,
}: {
  id: string;
  position: [number, number, number];
  rotationY?: number;
  exhaustOn: boolean;
  mats: ArchitecturalMaterialPalette;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const impellerRef = useRef<THREE.Group | null>(null);
  useFrame((_, dt) => {
    if (impellerRef.current && exhaustOn) {
      impellerRef.current.rotation.z += 12 * Math.min(dt, 0.05);
    }
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
        document.body.style.cursor = "auto";
      }}
    >
      <mesh material={mats.metal.matteBlack}>
        <boxGeometry args={[0.26, 0.26, 0.05]} />
      </mesh>
      <group ref={impellerRef} position={[0, 0, 0.02]}>
        {[0, Math.PI / 3, (Math.PI * 2) / 3].map((a, idx) => (
          <mesh key={idx} rotation={[0, 0, a]} material={mats.metal.stainlessSteel}>
            <boxGeometry args={[0.18, 0.028, 0.01]} />
          </mesh>
        ))}
      </group>
      {/* Crisp Architectural Louver Slats */}
      {[-0.08, -0.025, 0.03, 0.085].map((ly) => (
        <mesh key={ly} position={[0, ly, 0.032]} material={mats.metal.brushedAluminium}>
          <boxGeometry args={[0.22, 0.014, 0.012]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Complete Tier-Aware Interactive Electrical, Kitchen, Laundry, Bath & Smart-Home Equipment
 * staged inside the Walkable Apartment Interior with real-time device interaction & 3D halo focus.
 */
export function ApartmentAppliances({
  tier,
  mats,
}: {
  tier: ApartmentTier;
  mats: ArchitecturalMaterialPalette;
}) {
  const selectedEquipmentId = useShowroomStore((s) => s.selectedEquipmentId);
  const hoveredEquipmentId = useShowroomStore((s) => s.hoveredEquipmentId);
  const selectEquipment = useShowroomStore((s) => s.selectEquipment);
  const setHoveredEquipment = useShowroomStore((s) => s.setHoveredEquipment);

  const acOn = useShowroomStore((s) => s.acOn);
  const fanOn = useShowroomStore((s) => s.fanOn);
  const exhaustOn = useShowroomStore((s) => s.exhaustOn);
  const tvOn = useShowroomStore((s) => s.tvOn);
  const lightsOn = useShowroomStore((s) => s.lightsOn);
  const smartLockLocked = useShowroomStore((s) => s.smartLockLocked);

  const toggleAc = useShowroomStore((s) => s.toggleAc);
  const toggleFan = useShowroomStore((s) => s.toggleFan);
  const toggleExhaust = useShowroomStore((s) => s.toggleExhaust);
  const toggleTv = useShowroomStore((s) => s.toggleTv);
  const toggleLights = useShowroomStore((s) => s.toggleLights);
  const toggleSmartLock = useShowroomStore((s) => s.toggleSmartLock);

  const hasExtendedTech = tier === "3BHK" || tier === "PENTHOUSE";

  const handleInteract = (id: string, secondaryToggle?: () => void) => {
    selectEquipment(id);
    if (selectedEquipmentId === id && secondaryToggle) {
      secondaryToggle();
    }
  };

  // Architectural TV Display Texture (clean serene horizon view when ON)
  const tvScreenTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 288;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 512, 288);
    g.addColorStop(0, "#102135");
    g.addColorStop(0.5, "#2b4d6d");
    g.addColorStop(0.85, "#c59867");
    g.addColorStop(1, "#1e222a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = "rgba(255, 240, 210, 0.72)";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("INCREDOO ARCHITECTURAL GALLERY", 32, 248);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const activeHighlightItem =
    getEquipmentById(selectedEquipmentId) ?? getEquipmentById(hoveredEquipmentId);

  return (
    <group>
      {/* 1. Three Split Inverter Air Conditioners (Living, Master, Bed 2) */}
      <SplitAcUnit
        id="eq-ac-living"
        position={[-8.34, 2.7, 3.2]}
        rotationY={Math.PI / 2}
        width={1.1}
        acOn={acOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleAc)}
        onHover={setHoveredEquipment}
      />
      <SplitAcUnit
        id="eq-ac-master"
        position={[6.4, 2.7, 1.72]}
        rotationY={0}
        width={0.96}
        acOn={acOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleAc)}
        onHover={setHoveredEquipment}
      />
      <SplitAcUnit
        id="eq-ac-bed2"
        position={[6.7, 2.68, -5.54]}
        rotationY={0}
        width={0.94}
        acOn={acOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleAc)}
        onHover={setHoveredEquipment}
      />

      {/* 2. Architectural BLDC Ceiling Fans */}
      <CeilingFanUnit
        id="eq-fan-living"
        position={[-5.1, 2.98, 3.2]}
        diameter={1.52}
        fanOn={fanOn}
        lightsOn={lightsOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleFan)}
        onHover={setHoveredEquipment}
      />
      <CeilingFanUnit
        id="eq-fan-master"
        position={[6.6, 2.98, 3.65]}
        diameter={1.32}
        fanOn={fanOn}
        lightsOn={lightsOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleFan)}
        onHover={setHoveredEquipment}
      />

      {/* 3. Living Salon 65" Flush 4K OLED Gallery Smart TV + Soundbar */}
      <group
        position={[-8.26, 1.44, 3.2]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-tv-living", toggleTv);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-tv-living");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow material={mats.metal.matteBlack}>
          <boxGeometry args={[1.48, 0.86, 0.032]} />
        </mesh>
        <mesh position={[0, 0, 0.019]}>
          <planeGeometry args={[1.42, 0.8]} />
          <meshStandardMaterial
            map={tvOn && tvScreenTexture ? tvScreenTexture : null}
            color={tvOn ? "#ffffff" : "#08090c"}
            emissive={tvOn ? "#6d98c4" : "#000000"}
            emissiveIntensity={tvOn ? 0.42 : 0}
            roughness={0.08}
            metalness={0.2}
          />
        </mesh>
        {/* Concealed Atmos Soundbar */}
        <mesh position={[0, -0.52, 0.04]} castShadow material={mats.metal.matteBlack}>
          <boxGeometry args={[1.18, 0.07, 0.09]} />
        </mesh>
      </group>

      {/* 4. French-Door Stainless Refrigerator (`eq-fridge`) */}
      <group
        position={[-7.95, 0.92, -5.25]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-fridge");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-fridge");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow receiveShadow material={mats.metal.stainlessSteel}>
          <boxGeometry args={[0.91, 1.83, 0.72]} />
        </mesh>
        {/* Vertical French-door Reveal + Brass Handles */}
        <mesh position={[0, 0.25, 0.365]} material={mats.metal.matteBlack}>
          <boxGeometry args={[0.012, 1.15, 0.01]} />
        </mesh>
        <mesh position={[0, -0.35, 0.365]} material={mats.metal.matteBlack}>
          <boxGeometry args={[0.88, 0.012, 0.01]} />
        </mesh>
        {[-0.07, 0.07].map((hx) => (
          <mesh key={hx} position={[hx, 0.28, 0.39]} material={mats.metal.chrome}>
            <boxGeometry args={[0.022, 0.56, 0.025]} />
          </mesh>
        ))}
        {/* Ice & Water Touch Dispenser Window */}
        <mesh position={[-0.22, 0.32, 0.366]}>
          <boxGeometry args={[0.2, 0.28, 0.014]} />
          <meshStandardMaterial color="#13161b" roughness={0.2} metalness={0.85} />
        </mesh>
      </group>

      {/* 5. Induction Cooktop & Brushed Steel Chimney Hood */}
      <group
        position={[-5.65, 0.92, -5.36]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-hob");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-hob");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh>
          <boxGeometry args={[0.8, 0.02, 0.52]} />
          <meshStandardMaterial color="#0e1116" roughness={0.08} metalness={0.35} />
        </mesh>
        {[-0.22, 0.22].map((bx) =>
          [-0.12, 0.12].map((bz) => (
            <mesh key={`${bx}-${bz}`} position={[bx, 0.012, bz]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.065, 0.08, 24]} />
              <meshStandardMaterial
                color="#4d241b"
                emissive="#ff5830"
                emissiveIntensity={exhaustOn ? 0.85 : 0.12}
              />
            </mesh>
          )),
        )}
      </group>

      <group
        position={[-5.65, 2.02, -5.36]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-chimney", toggleExhaust);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-chimney");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Angled Canopy */}
        <mesh position={[0, -0.25, 0]} castShadow material={mats.metal.stainlessSteel}>
          <boxGeometry args={[0.92, 0.075, 0.52]} />
        </mesh>
        {/* Vertical Duct Tower */}
        <mesh position={[0, 0.35, -0.08]} castShadow material={mats.metal.stainlessSteel}>
          <boxGeometry args={[0.34, 1.15, 0.32]} />
        </mesh>
        {/* Hob Task LED Strip */}
        <mesh position={[0, -0.29, 0.14]}>
          <boxGeometry args={[0.72, 0.01, 0.04]} />
          <meshStandardMaterial
            color="#fff2dc"
            emissive="#ffdca8"
            emissiveIntensity={exhaustOn || lightsOn ? 1.5 : 0.05}
          />
        </mesh>
      </group>

      {/* 6. Built-In Wall Oven & Microwave Stack (`eq-oven-micro`) */}
      <group
        position={[-3.75, 1.25, -5.32]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-oven-micro");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-oven-micro");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Tall Cabinet Surround */}
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow material={mats.wood.smokedWalnut}>
          <boxGeometry args={[0.68, 2.25, 0.64]} />
        </mesh>
        {/* Lower Pyrolytic Convection Oven Glass */}
        <mesh position={[0, -0.22, 0.326]}>
          <boxGeometry args={[0.58, 0.58, 0.02]} />
          <meshStandardMaterial color="#121418" roughness={0.12} metalness={0.65} />
        </mesh>
        {/* Upper Combination Microwave Oven */}
        <mesh position={[0, 0.38, 0.326]}>
          <boxGeometry args={[0.58, 0.42, 0.02]} />
          <meshStandardMaterial color="#15181e" roughness={0.14} metalness={0.65} />
        </mesh>
        {/* Stainless Handles & Clock Display */}
        <mesh position={[0, 0.02, 0.35]} material={mats.metal.stainlessSteel}>
          <boxGeometry args={[0.5, 0.02, 0.025]} />
        </mesh>
        <mesh position={[0, 0.55, 0.34]}>
          <boxGeometry args={[0.14, 0.032, 0.008]} />
          <meshStandardMaterial color="#ffbc75" emissive="#ffa24c" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* 7. Wall-Mounted UV+RO Water Purifier (`eq-purifier`) */}
      <group
        position={[-7.12, 1.34, -5.56]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-purifier");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-purifier");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.44, 0.22]} />
          <meshStandardMaterial color="#252a32" roughness={0.28} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.114]} material={mats.metal.brass}>
          <boxGeometry args={[0.26, 0.04, 0.012]} />
        </mesh>
        <mesh position={[0, -0.18, 0.14]} material={mats.metal.chrome}>
          <cylinderGeometry args={[0.01, 0.01, 0.08, 10]} />
        </mesh>
        <mesh position={[0.08, 0.14, 0.115]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial color="#58e0ff" emissive="#58e0ff" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* 8. Integrated Dishwasher (3BHK & PENTHOUSE tiers only!) */}
      {hasExtendedTech && (
        <group
          position={[-6.15, 0.46, -5.32]}
          onClick={(e) => {
            e.stopPropagation();
            handleInteract("eq-dishwasher");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredEquipment("eq-dishwasher");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredEquipment(null);
            document.body.style.cursor = "auto";
          }}
        >
          <mesh material={mats.wood.smokedWalnut}>
            <boxGeometry args={[0.58, 0.82, 0.56]} />
          </mesh>
          <mesh position={[0, 0.36, 0.285]} material={mats.metal.stainlessSteel}>
            <boxGeometry args={[0.54, 0.06, 0.018]} />
          </mesh>
          <mesh position={[0.2, 0.36, 0.298]}>
            <boxGeometry args={[0.04, 0.014, 0.006]} />
            <meshStandardMaterial color="#62d6ff" emissive="#62d6ff" emissiveIntensity={1.3} />
          </mesh>
        </group>
      )}

      {/* 9. Front-Load AI Washer Dryer (`eq-washer`) */}
      <group
        position={[-8.06, 0.44, -2.95]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-washer");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-washer");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.85, 0.58]} />
          <meshStandardMaterial color="#ebe9e4" roughness={0.32} metalness={0.18} />
        </mesh>
        {/* Dark Tinted Porthole Drum Door */}
        <mesh position={[0, -0.02, 0.298]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.03, 28]} />
          <meshStandardMaterial color="#181b21" roughness={0.16} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.33, 0.298]} material={mats.metal.matteBlack}>
          <boxGeometry args={[0.52, 0.1, 0.014]} />
        </mesh>
      </group>

      {/* 10. Storage Water Heater (Geyser 25L) in Common Bath (`eq-water-heater`) */}
      <group
        position={[2.14, 2.34, -3.65]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("eq-water-heater");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("eq-water-heater");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.19, 0.19, 0.56, 24]} />
          <meshStandardMaterial color="#f2efe9" roughness={0.28} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.192]}>
          <boxGeometry args={[0.12, 0.06, 0.015]} />
          <meshStandardMaterial color="#12161d" emissive="#4dd0ff" emissiveIntensity={0.65} />
        </mesh>
        {/* Brass Plumbing Risers */}
        {[-0.07, 0.07].map((px) => (
          <mesh key={px} position={[px, -0.34, -0.04]} material={mats.metal.brass}>
            <cylinderGeometry args={[0.014, 0.014, 0.14, 10]} />
          </mesh>
        ))}
      </group>

      {/* 11. Kitchen & Master Bath Exhaust Extractors */}
      <ExhaustFanUnit
        id="eq-kitchen-exhaust"
        position={[-8.46, 2.48, -3.2]}
        rotationY={Math.PI / 2}
        exhaustOn={exhaustOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleExhaust)}
        onHover={setHoveredEquipment}
      />
      <ExhaustFanUnit
        id="eq-bath-exhaust"
        position={[2.02, 2.58, 0.9]}
        rotationY={Math.PI / 2}
        exhaustOn={exhaustOn}
        mats={mats}
        onSelect={(id) => handleInteract(id, toggleExhaust)}
        onHover={setHoveredEquipment}
      />

      {/* 12. Smart-Home System (Door Lock + Video Doorbell, Thermostat/Switch, Motion, Smoke, Dome Cam) */}
      {/* Smart Lock & Video Doorbell */}
      <group
        position={[-0.88, 1.34, -5.66]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("smart-lock", toggleSmartLock);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("smart-lock");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow material={mats.metal.matteBlack}>
          <boxGeometry args={[0.08, 0.38, 0.04]} />
        </mesh>
        <mesh position={[0, -0.04, 0.035]} material={mats.metal.brass}>
          <boxGeometry args={[0.14, 0.025, 0.04]} />
        </mesh>
        <mesh position={[0, 0.11, 0.022]}>
          <boxGeometry args={[0.036, 0.055, 0.008]} />
          <meshStandardMaterial
            color={smartLockLocked ? "#45d48a" : "#f5a623"}
            emissive={smartLockLocked ? "#45d48a" : "#f5a623"}
            emissiveIntensity={1.5}
          />
        </mesh>
        {/* Adjacent Video Doorbell */}
        <mesh position={[-0.24, 0.08, -0.01]} material={mats.metal.matteBlack}>
          <boxGeometry args={[0.05, 0.13, 0.025]} />
        </mesh>
      </group>

      {/* KNX Smart Glass Switch Panel & Thermostat */}
      <group
        position={[1.68, 1.38, -3.55]}
        rotation={[0, -Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("smart-thermostat", toggleLights);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("smart-thermostat");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh material={mats.metal.matteBlack}>
          <boxGeometry args={[0.19, 0.1, 0.016]} />
        </mesh>
        <mesh position={[-0.04, 0, 0.01]}>
          <circleGeometry args={[0.024, 18]} />
          <meshStandardMaterial color="#5ad5ff" emissive="#5ad5ff" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Ceiling Motion Sensor (`smart-motion`) */}
      <mesh
        position={[0.0, 3.11, -4.35]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("smart-motion");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("smart-motion");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <cylinderGeometry args={[0.05, 0.055, 0.03, 18]} />
        <meshStandardMaterial color="#ebe8e1" roughness={0.35} />
      </mesh>

      {/* Ceiling Optical Smoke Detector (`smart-smoke`) */}
      <group
        position={[-5.4, 3.11, -3.15]}
        onClick={(e) => {
          e.stopPropagation();
          handleInteract("smart-smoke");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEquipment("smart-smoke");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEquipment(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh>
          <cylinderGeometry args={[0.055, 0.06, 0.034, 18]} />
          <meshStandardMaterial color="#f2efe8" roughness={0.38} />
        </mesh>
        <mesh position={[0.025, -0.018, 0]}>
          <sphereGeometry args={[0.008, 8, 8]} />
          <meshStandardMaterial color="#ff5a3a" emissive="#ff5a3a" emissiveIntensity={1.4} />
        </mesh>
      </group>

      {/* Balcony Architectural Security Camera (`smart-camera`, 3BHK / PENTHOUSE) */}
      {hasExtendedTech && (
        <group
          position={[-8.1, 2.86, 6.0]}
          onClick={(e) => {
            e.stopPropagation();
            handleInteract("smart-camera");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredEquipment("smart-camera");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredEquipment(null);
            document.body.style.cursor = "auto";
          }}
        >
          <mesh material={mats.metal.brushedAluminium}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 18]} />
          </mesh>
          <mesh position={[0, -0.03, 0]}>
            <sphereGeometry args={[0.046, 16, 12]} />
            <meshStandardMaterial color="#161a20" roughness={0.14} metalness={0.5} />
          </mesh>
        </group>
      )}

      {/* Selected / Hovered Equipment 3D Selection Halo */}
      {activeHighlightItem && activeHighlightItem.tiers.includes(tier) && (
        <EquipmentSelectionHalo
          item={activeHighlightItem}
          isSelected={activeHighlightItem.id === selectedEquipmentId}
        />
      )}
    </group>
  );
}
