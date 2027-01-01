import { TENANT } from "@/lib/tenant";

/**
 * The small animation beside the logo, one per tenant (owner, 26 Dec 2026: „Pengganti header bolanya jgn sama,
 * bikin banner berbeda2 yg bermanfaat atau cukup dengan animasi saja“). Replaces the World Cup 2026 festoon.
 * Decorative only: pure CSS in styles/components/ornament.css, still under prefers-reduced-motion.
 */
const ART: Record<string, { kind: string; parts: string[] }> = {
  ulyah: { kind: "moon", parts: ["🌙", "✦", "✦"] },
  "1fr": { kind: "star", parts: ["✵"] },
  tilawa: { kind: "wave", parts: ["", "", "", "", ""] },
  dawa: { kind: "sprout", parts: ["🌱"] },
  dawaim: { kind: "dove", parts: ["🕊️"] },
  xad: { kind: "sun", parts: ["☀️"] },
};

export function HeaderOrnament() {
  const art = ART[TENANT.id] ?? ART.ulyah;
  return (
    <span className={`orn orn-${art.kind}`} aria-hidden="true">
      {art.parts.map((part, i) => (
        <span key={i}>{part}</span>
      ))}
    </span>
  );
}
