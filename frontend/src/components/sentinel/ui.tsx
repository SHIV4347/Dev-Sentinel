import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { toneChip, type Tone } from "../../lib/sentinelData";
import logo from "../../assets/devsentinel-logo.png";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={logo}
        alt="DevSentinel Logo"
        className={cn("h-7 w-auto object-contain", inverted && "rounded-lg bg-card/90 px-2 py-1")}
      />
      <span className={cn("font-semibold tracking-tight font-sans text-base", inverted ? "text-sidebar-foreground" : "text-foreground")}>
        Dev<span className="text-caramel">Sentinel</span>
      </span>
    </div>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return <span className={cn("inline-block h-2 w-2 rounded-full bg-caramel animate-pulse-ring", className)} />;
}

export function Chip({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[0.7rem] font-medium tracking-wide", toneChip[tone], className)}>
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between animate-rise">
      <div>
        <div className="eyebrow flex items-center gap-2">
          <LiveDot /> {eyebrow}
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl text-foreground font-sans">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground md:text-base">
          {description}
        </p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("panel p-5 animate-rise shadow-sm", className)}>
      {title && (
        <div className="mb-4 flex items-start justify-between gap-3 border-b pb-3">
          <div>
            <h2 className="font-semibold tracking-tight text-foreground font-sans text-base">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Button({
  variant = "default",
  size = "default",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}) {
  const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none";

  const variants = {
    default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
    outline: "border border-border bg-card shadow-sm hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent/70 hover:text-accent-foreground text-foreground",
    destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
    secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
  };

  const sizes = {
    default: "h-9 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs",
    lg: "h-10 rounded-lg px-6 text-base",
    icon: "h-9 w-9 p-0",
  };

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}
