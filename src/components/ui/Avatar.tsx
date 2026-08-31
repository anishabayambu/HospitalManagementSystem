import { initials } from "@/lib/utils";

export function Avatar({
  name,
  color = "#0F6E71",
  size = 36,
}: {
  name: string;
  color?: string;
  size?: number;
}) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-display font-semibold text-white shrink-0"
      style={{
        backgroundColor: color,
        width: size,
        height: size,
        fontSize: size * 0.38,
      }}
    >
      {initials(name) || "?"}
    </span>
  );
}
