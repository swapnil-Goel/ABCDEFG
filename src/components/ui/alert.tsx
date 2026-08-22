import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "warning" | "danger";

const TONE: Record<Tone, { wrap: string; Icon: typeof Info }> = {
  info: { wrap: "border-brand-500/25 bg-brand-500/10 text-brand-800", Icon: Info },
  success: { wrap: "border-success/25 bg-success/10 text-success", Icon: CheckCircle2 },
  warning: { wrap: "border-warning/30 bg-warning/10 text-warning", Icon: AlertTriangle },
  danger: { wrap: "border-danger/30 bg-danger/10 text-danger", Icon: XCircle },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const { wrap, Icon } = TONE[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-xl border p-3.5 text-sm", wrap, className)}
    >
      <Icon className="mt-0.5 size-[1.05rem] shrink-0" aria-hidden />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-0.5", "leading-relaxed")}>{children}</div> : null}
      </div>
    </div>
  );
}
