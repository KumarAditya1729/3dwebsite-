import * as THREE from "three";
import { buildExperienceHumanRoster } from "@/data/humans";
import {
  createHumanCharacter,
  preloadHumanArchetypes,
  type HumanCharacterInstance,
} from "@/lib/humanCharacterEngine";
import {
  buildExperienceWorldNavigation,
  type ExperienceWorldNavigation,
} from "@/lib/worldColliders";

export interface HumanCrowdController {
  group: THREE.Group;
  navigation: ExperienceWorldNavigation;
  setDoorOpen: (doorId: string, isOpen: boolean) => void;
  refreshRoutes: () => void;
  update: (
    elapsedSec: number,
    dt: number,
    reducedMotion: boolean,
    cameraPos?: THREE.Vector3
  ) => void;
  dispose: () => void;
}

/**
 * Populates the Experience Centre and Scroll Walkthrough with photorealistic,
 * rigged 3D humans from the centralized HumanCharacter system across Reception,
 * Gallery Spine, 14-Floor Cutaway Model, Neighbourhood Streetscape, and Home Suite,
 * powered by unified collision capsules and walkable NavGrids.
 */
export function createHumanCrowd(
  variant: "intro" | "scroll",
  worldNav?: ExperienceWorldNavigation,
): HumanCrowdController {
  const group = new THREE.Group();
  group.name = `human-crowd-${variant}`;
  const navigation = worldNav ?? buildExperienceWorldNavigation(variant);

  const roster = buildExperienceHumanRoster(variant);
  // Prioritize Reception-zone humans first; stagger deferred archetypes to prevent mobile main-thread freezes
  const receptionFirst = roster.filter((r) => r.id.startsWith("rec-"));
  const deferredZones = roster.filter((r) => !r.id.startsWith("rec-"));
  preloadHumanArchetypes(receptionFirst);
  if (typeof window !== "undefined") {
    deferredZones.forEach((spec, idx) => {
      window.setTimeout(() => preloadHumanArchetypes([spec]), 400 + idx * 240);
    });
  } else {
    preloadHumanArchetypes(deferredZones);
  }

  const pickNavGrid = (zone?: "gallery" | "neighbourhood" | "suite") => {
    if (zone === "gallery") return navigation.galleryNav;
    if (zone === "neighbourhood") return navigation.neighbourhoodNav;
    if (zone === "suite") return navigation.suiteNav;
    return undefined;
  };

  const characters: HumanCharacterInstance[] = roster.map((spec) => {
    const actor = createHumanCharacter(spec, {
      collisionWorld: navigation.collisionWorld,
      navGrid: pickNavGrid(spec.navZone),
      floorY: spec.floorY ?? spec.position[1] ?? 0,
      loopNav: true,
    });
    group.add(actor.root);
    return actor;
  });

  return {
    group,
    navigation,
    setDoorOpen(doorId: string, isOpen: boolean) {
      navigation.collisionWorld.setDoorOpen(doorId, isOpen);
      navigation.galleryNav.rebuild();
      navigation.suiteNav.rebuild();
      for (const character of characters) {
        character.refreshNavRoute();
      }
    },
    refreshRoutes() {
      navigation.galleryNav.rebuild();
      navigation.neighbourhoodNav.rebuild();
      navigation.suiteNav.rebuild();
      for (const character of characters) {
        character.refreshNavRoute();
      }
    },
    update(
      elapsedSec: number,
      dt: number,
      reducedMotion: boolean,
      cameraPos?: THREE.Vector3
    ) {
      for (const character of characters) {
        character.update(elapsedSec, dt, reducedMotion, cameraPos);
      }
    },
    dispose() {
      for (const character of characters) {
        character.dispose();
        group.remove(character.root);
      }
    },
  };
}
