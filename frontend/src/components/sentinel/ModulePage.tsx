import React from "react";
import { PageHeader, Panel } from "./ui";

export interface DynamicModuleProps {
  eyebrow: string;
  title: string;
  description: string;
  stats?: [string, string | number][];
  children?: React.ReactNode;
}

export function ModulePage({
  eyebrow,
  title,
  description,
  stats = [],
  children,
}: DynamicModuleProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      {stats.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {stats.map(([label, value], i: number) => (
            <div
              key={label}
              className="panel p-4 animate-rise shadow-xs"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="eyebrow">{label}</div>
              <div className="mt-3 font-mono text-3xl font-semibold tracking-tighter text-foreground">
                {value}
              </div>
            </div>
          ))}
        </div>
      )}

      {children && <Panel>{children}</Panel>}
    </div>
  );
}
