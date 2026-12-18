# Human Model Replacement Report

## 1. Global Replacement Summary
All procedural primitive humanoids (`CapsuleGeometry`, `SphereGeometry`, `CylinderGeometry`) across the entire codebase were audited and replaced with a unified, photorealistic rigged GLB character pipeline (`src/data/humans.ts` + `src/lib/humanCharacterEngine.ts` + `src/components/three/HumanCharacter.tsx`).

## 2. Updated Scenes & Diverse Population (13 Total Instances)
### Experience Centre & Scroll Walkthrough (`src/components/convrse/humanActors3d.ts` — 10 Actors)
1. `rec-receptionist-girl` (`business-female-01.glb`, 1.66m): Seated Indian female receptionist behind Reception desk (`sit` pose, `seatedYOffset: 0.12`).
2. `rec-architect` (`business-male-05.glb`, 1.79m): Principal Indian architect in plaid suit & violet shirt (`present` pose).
3. `rec-client` (`business-female-04.glb`, 1.69m): Female executive client in pinstripe suit (`talk` pose).
4. `gallery-walker-1` (`business-male-06.glb`, 1.76m): Gallery visitor in dress shirt (`walk` gait synced to linear path speed).
5. `model-architect` (`business-male-04.glb`, 1.80m): Lead studio architect in waistcoat (`present` pose at Scale Model).
6. `model-visitor` (`business-female-02.glb`, 1.68m): Senior design patron with glasses (`talk` pose at Scale Model).
7. `city-walker` (`business-male-01.glb`, 1.77m): Neighbourhood visitor walking courtyard promenade (`y = 0.30m`).
8. `home-designer` (`business-female-03.glb`, 1.68m): Interior designer in taupe skirt-suit inside Home Suite (`present` pose).
9. `home-owner` (`male-adult-02.glb`, 1.76m): Homeowner in casual knitwear conversing inside Home Suite (`talk` pose).
10. `home-walker` (`female-adult-02.glb`, 1.65m): Resident walking across Living/Dining/Kitchen (`walk` pose).

### 50-Floor Showroom Reception (`src/components/showroom/AvatarActor.tsx` — 3 Actors)
- `receptionist` (`business-female-01.glb`), `maleCustomer` (`business-male-05.glb`), and `femaleCustomer` (`business-female-03.glb`) wired to `SHOWROOM_RECEPTION_ROSTER` with speaking-triggered `idle` ↔ `talk` animation transitions and head-calibrated `<Html>` badges (`resolvedHeight + 0.16m`).

## 3. Skeletal Rigging, Grounding & Technical Notes
- **Native Grounding**: All 10 GLBs are natively grounded at `y = 0.00m` (`footY ≈ 0.10m`, crown `~1.71m` female / `~1.78m` male). Scales derive from `targetHeightM / nativeHeightM`.
- **Animation System**: `humanCharacterEngine.ts` computes parent-to-child world-delta quaternion keyframes on the 80-joint `Bip01` rig (`idle`, `walk`, `talk`, `present`, `sit`) played through per-instance `THREE.AnimationMixer`s (`SkeletonUtils.clone`), with speed-synchronized walk strides eliminating foot sliding and distance-based animation throttling (`halfRateDistanceM: 18`, `cullAnimDistanceM: 58`).
