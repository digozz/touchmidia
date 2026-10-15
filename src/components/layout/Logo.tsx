import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** "light" = fundo claro, logo preta (padrão). "dark" = fundo escuro, logo branca. */
  variant?: "light" | "dark";
  height?: number;
};

export function Logo({ className, variant = "light", height = 32 }: Props) {
  // Icon aspect ratio: 330 × 255
  const iconW = Math.round(height * (330 / 255));

  const isDark = variant === "dark";
  const iconSrc = isDark ? "/logo-mark-white.png" : "/logo-mark-dark.png";
  const nameClass = isDark ? "text-white" : "text-ink";
  const subClass = isDark ? "text-white/50" : "text-ink/40";

  return (
    <Link
      href="/"
      aria-label="TOUCH MÍDIA — Página inicial"
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <Image
        src={iconSrc}
        alt=""
        width={iconW}
        height={height}
        className="shrink-0"
        priority
      />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span
          className={cn("font-display font-semibold", nameClass)}
          style={{ fontSize: height * 0.5, letterSpacing: "0.06em" }}
        >
          TOUCH
        </span>
        <span
          className={cn("font-display font-normal", subClass)}
          style={{ fontSize: height * 0.4, letterSpacing: "0.3em" }}
        >
          MÍDIA
        </span>
      </span>
    </Link>
  );
}
