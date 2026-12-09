import AdSlotShell from "./AdSlotShell";

interface DesktopAdRailsProps {
  side: "left" | "right";
}

/**
 * Outer advertising rails — ad-only inventory, five 16:9 slots each.
 * Visibility is controlled entirely by pre-paint geometry (html[data-rails]),
 * so this server component renders unconditionally; CSS hides it when off.
 * Never contains header, navigation, footer or editorial content.
 */
export default function DesktopAdRails({ side }: DesktopAdRailsProps) {
  return (
    <aside
      className="ad-rail"
      aria-label={side === "left" ? "Left advertising rail" : "Right advertising rail"}
    >
      <div className="ad-rail__inner">
        {[0, 1, 2, 3, 4].map((i) => (
          <AdSlotShell
            key={i}
            kind="rail"
            placement={side === "left" ? "rail-left" : "rail-right"}
            index={i}
          />
        ))}
      </div>
    </aside>
  );
}
