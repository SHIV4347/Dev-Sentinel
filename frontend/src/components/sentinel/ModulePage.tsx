import { useState } from "react";
import { ChevronRight, Filter, Search } from "lucide-react";
import { Button, Chip, PageHeader, Panel } from "./ui";
import { modules, toneDot, type ModuleKey, type Tone } from "../../lib/sentinelData";
import { cn } from "../../lib/utils";

export function ModulePage({
  id,
  action,
  onAction,
}: {
  id: ModuleKey;
  action: string;
  onAction?: () => void;
}) {
  const m = modules[id];
  const [q, setQ] = useState("");
  const rows = m.rows.filter((r: { tag: string; tone: Tone; title: string; meta: string }) =>
    (r.title + r.meta + r.tag).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={m.eyebrow}
        title={m.title}
        description={m.description}
        actions={
          <Button onClick={onAction}>
            {action}
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {m.stats.map(([label, value]: [string, string], i: number) => (
          <div
            key={label}
            className="panel p-4 animate-rise shadow-sm"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="eyebrow">{label}</div>
            <div className="mt-3 font-mono text-3xl font-semibold tracking-tighter text-foreground">
              {value}
            </div>
          </div>
        ))}
      </div>

      <Panel>
        <div className="mb-4 flex gap-2.5">
          <div className="flex h-10 flex-1 items-center gap-2.5 rounded-lg border bg-surface px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by keyword, tag, or file path…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
            />
          </div>
          <Button variant="outline" size="icon" aria-label="Filters">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        <ul className="-mx-5 divide-y border-t">
          {rows.map((r: { tag: string; tone: Tone; title: string; meta: string }) => (
            <li
              key={r.title}
              className="group flex cursor-pointer items-center gap-4 px-5 py-3.5 transition-colors hover:bg-accent/40"
            >
              <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", toneDot[r.tone])} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-foreground">{r.title}</div>
                <div className="truncate font-mono text-xs text-muted-foreground">{r.meta}</div>
              </div>
              <Chip tone={r.tone}>{r.tag}</Chip>
              <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </li>
          ))}
          {rows.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-muted-foreground font-mono">
              No matching records found.
            </li>
          )}
        </ul>
      </Panel>
    </div>
  );
}
