import { useCurrentFrame } from "remotion";
import { C, FONT, PANEL_H, seg, beatStart } from "./lib";
import { fade } from "./parts";

/** Rules note as a lower third over the presenter, so the tier overlay never hides it. */
export const PenaltyCaption: React.FC = () => {
  const f = useCurrentFrame();
  const op = fade(f, seg(2, 1).start, beatStart(3), 8);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: PANEL_H + 720, opacity: op, transform: `translateY(${(1 - op) * 30}px)`,
      background: "rgba(20,20,24,0.92)", border: `3px solid ${C.red}`, borderRadius: 18, padding: "18px 24px", textAlign: "center",
      fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1.3, color: "#fff" }}>
      Don't touch the sand with your club before the swing. <span style={{ color: C.red }}>It's a penalty.</span>
    </div>
  );
};
