import React from "react";
import {Stickman} from "../figures/Stickman";

/**
 * "Thầy Lá" — the channel's narrator: a young science teacher using the unified storybook body.
 * Side-swept dark hair, indigo teacher shirt with a red pen in the pocket, neat trousers.
 * Keep these fixed: they are the character's identity across every video.
 */
export const THAY_LA = {
  hat: "none",
  hair: "side_swoop",
  outfit: "teacher_shirt",
  accessory: "none",
  storyLook: true,
  colorKey: "Thầy Lá",
  color: "#FFFFFF",
  accent: "#FACC15",
  seed: 7,
  backHandOnHip: true,
  moodFx: false,
} as const;

type StickmanProps = React.ComponentProps<typeof Stickman>;

export const ThayLa: React.FC<Omit<StickmanProps, keyof typeof THAY_LA>> = (props) => (
  <Stickman {...THAY_LA} {...props} />
);
