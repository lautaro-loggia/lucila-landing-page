import type { Country } from "@/lib/plans";

/** Banderas chicas en SVG (los emojis de bandera no se ven en Windows). */
export function Flag({
  country,
  className = "h-[14px] w-[21px]",
}: {
  country: Country;
  className?: string;
}) {
  const cls = `inline-block shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/20 ${className}`;
  if (country === "ar") {
    return (
      <svg viewBox="0 0 9 6" className={cls} aria-hidden="true">
        <rect width="9" height="6" fill="#74ACDF" />
        <rect y="2" width="9" height="2" fill="#fff" />
        <circle cx="4.5" cy="3" r="0.6" fill="#F6B40E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 27 18" className={cls} aria-hidden="true">
      <rect width="27" height="18" fill="#fff" />
      {[2, 6, 10, 14].map((y) => (
        <rect key={y} y={y} width="27" height="2" fill="#0038A8" />
      ))}
      <rect width="10" height="10" fill="#fff" />
      <circle cx="5" cy="5" r="3.2" fill="#FCD116" />
      <circle
        cx="5"
        cy="5"
        r="1.9"
        fill="#fff"
        fillOpacity="0"
        stroke="#7B3F00"
        strokeWidth="0.35"
      />
    </svg>
  );
}
