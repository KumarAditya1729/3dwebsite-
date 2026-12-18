import type { Metadata } from "next";
import { LazyShowroomExperience } from "@/components/three/LazyScenes";

export const metadata: Metadata = {
  title: "5-Story 3D Tower & Residences",
  description:
    "Interactive 5-story architectural residential tower with floor isolation, multi-room apartment exploration, real-world appliance inspection, Day/Dusk/Night lighting, and photorealistic lifestyle cinematography.",
};

export default function ShowroomPage() {
  return (
    <div className="bg-[#111317]">
      <LazyShowroomExperience />
    </div>
  );
}
