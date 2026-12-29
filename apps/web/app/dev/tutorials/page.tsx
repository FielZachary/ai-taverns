import { notFound } from "next/navigation";
import { dwarfPoses } from "@/components/tours/play-screen-tour";
import { TourPreview, TourPreviewStage } from "./tour-preview";

export default async function TutorialPreviewPage({
  searchParams
}: {
  searchParams: Promise<{ frame?: string; step?: string; pose?: string; wheel?: string; grant?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();

  const { frame, step, pose, wheel, grant } = await searchParams;
  if (frame !== "1") return <TourPreview />;

  const index = Number(step);
  const initialStep = Number.isInteger(index) && index >= 0 ? index : 0;
  return (
    <TourPreviewStage
      initialStep={initialStep}
      mode={grant === "1" ? "grant" : wheel === "1" ? "wheel" : "tour"}
      pose={dwarfPoses.find((name) => name === pose)}
    />
  );
}
