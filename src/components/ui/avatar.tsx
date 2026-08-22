import Image from "next/image";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Avatar({
  name,
  src,
  size = 40,
  className,
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const dimension = { width: size, height: size };

  if (src) {
    return (
      <Image
        {...dimension}
        src={src}
        alt=""
        className={cn("shrink-0 rounded-full border border-line object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden
      style={dimension}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full",
        "bg-brand-500/15 font-display text-[0.8rem] font-bold text-brand-700",
        className,
      )}
    >
      {initials(name) || "?"}
    </span>
  );
}
