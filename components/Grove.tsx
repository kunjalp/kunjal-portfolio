"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const SRC = "https://raw.githubusercontent.com/kunjalp/kunjalp/output/";

type Week = { start: string; total: number; projects: [string, number][] };
type Data = { left: number; step: number; width: number; weeks: Week[] };

const day = (iso: string, add = 0) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + add);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
};
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/**
 * The grove from my GitHub profile, redrawn weekly by a job in github.com/kunjalp/kunjalp.
 * GitHub shows it as a flat picture; here each tree can say which projects it grew from.
 */
export default function Grove() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const [drawn, setDrawn] = useState(0);
  const [week, setWeek] = useState<number | null>(null);
  const [project, setProject] = useState<string | null>(null);
  const [y, setY] = useState(30);
  const host = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === "dark" ? "dark" : "light");
    read();
    const seen = new MutationObserver(read);
    seen.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    fetch(`${SRC}grove.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
    return () => seen.disconnect();
  }, []);

  // The drawing lives in a shadow root so its styles and ids can't leak into the page.
  useEffect(() => {
    if (!theme) return;
    let stale = false;
    fetch(`${SRC}grove-${theme}.svg`)
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((svg) => {
        if (stale || !host.current) return;
        const shadow = host.current.shadowRoot ?? host.current.attachShadow({ mode: "open" });
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
        const css = document.createElement("style");
        css.textContent = "svg{display:block;width:100%;height:auto}[data-w]{transition:opacity .18s}";
        shadow.replaceChildren(css, document.importNode(doc, true));
        setDrawn((n) => n + 1);
      })
      .catch(() => !stale && setFailed(true));
    return () => {
      stale = true;
    };
  }, [theme]);

  // On narrow screens, start at the newest trees.
  useEffect(() => {
    if (drawn === 1 && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [drawn]);

  // Fade every tree except the one pointed at, or the ones from the chosen project.
  useEffect(() => {
    host.current?.shadowRoot?.querySelectorAll<SVGGElement>("[data-w]").forEach((g) => {
      const i = Number(g.dataset.w);
      const on = week !== null ? i === week : !project || data?.weeks[i]?.projects.some(([n]) => n === project);
      g.style.opacity = on ? "1" : "0.22";
    });
  }, [week, project, data, drawn]);

  const projects = useMemo(() => {
    const sum = new Map<string, number>();
    data?.weeks.forEach((w) => w.projects.forEach(([n, c]) => sum.set(n, (sum.get(n) ?? 0) + c)));
    return Array.from(sum).sort((a, b) => b[1] - a[1]);
  }, [data]);

  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!data) return;
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((((e.clientX - box.left) / box.width) * data.width - data.left) / data.step);
    setWeek(i >= 0 && i < data.weeks.length ? i : null);
    setY(Math.min(55, Math.max(4, ((e.clientY - box.top) / box.height) * 100 - 12)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!data) return;
    const last = data.weeks.length - 1;
    const next = { ArrowRight: (week ?? -1) + 1, ArrowLeft: (week ?? last + 1) - 1, Home: 0, End: last }[e.key];
    if (e.key === "Escape") setWeek(null);
    if (next === undefined) return;
    e.preventDefault();
    setWeek(Math.min(last, Math.max(0, next)));
  };

  const w = week !== null ? data?.weeks[week] : null;
  const rest = w ? w.total - w.projects.reduce((s, [, c]) => s + c, 0) : 0;
  const at = data && week !== null ? ((data.left + data.step * (week + 0.5)) / data.width) * 100 : 0;

  const card = w && (
    <>
      <p className="font-mono text-xs text-muted">
        {day(w.start)} – {day(w.start, 6)}
      </p>
      <p className="font-bold">{w.total ? count(w.total, "contribution") : "A quiet week"}</p>
      {(w.projects.length > 0 || rest > 0) && (
        <ul className="mt-1.5 space-y-0.5">
          {w.projects.map(([n, c]) => (
            <li key={n} className="flex justify-between gap-3">
              <span>{n}</span>
              <span className="shrink-0 font-mono text-xs leading-6 text-muted">{c}</span>
            </li>
          ))}
          {rest > 0 && (
            <li className="flex justify-between gap-3 text-muted">
              <span>Other activity</span>
              <span className="shrink-0 font-mono text-xs leading-6">{rest}</span>
            </li>
          )}
        </ul>
      )}
    </>
  );

  if (failed)
    return (
      <p className="p-6 sm:p-7">
        The grove couldn&apos;t load right now. You can still see it on{" "}
        <a className="font-semibold underline" href="https://github.com/kunjalp">
          my GitHub profile
        </a>
        .
      </p>
    );

  return (
    <div className="p-4 sm:p-6">
      <div ref={scroller} className="overflow-x-auto">
        <div
          className="relative aspect-[880/308] min-w-[680px] rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          tabIndex={0}
          role="group"
          aria-label="Redwood grove, one tree per week. Use the left and right arrow keys to move between weeks."
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={(e) => e.pointerType === "mouse" && setWeek(null)}
          onKeyDown={onKey}
          onBlur={() => setWeek(null)}
        >
          <div ref={host} aria-hidden />
          {w && (
            <div
              className="pointer-events-none absolute z-10 hidden w-[230px] rounded-lg border-2 border-[rgb(var(--edge))] bg-[rgb(var(--paper))] p-3 text-[0.9rem] shadow-[3px_3px_0_rgb(var(--shadow))] sm:block"
              style={at > 50 ? { right: `${101.5 - at}%`, top: `${y}%` } : { left: `${at + 1.5}%`, top: `${y}%` }}
            >
              {card}
            </div>
          )}
        </div>
      </div>

      {/* phones: the card sits under the grove, where the scroll area can't clip it */}
      <div className="mt-3 min-h-[7rem] text-[0.95rem] sm:sr-only" aria-live="polite">
        {card || <p className="text-muted">Swipe to look around, and tap a tree.</p>}
      </div>

      {projects.length > 0 && (
        <div className="mt-5 border-t-2 border-dashed border-[rgb(var(--edge)/0.25)] pt-4">
          <p className="mb-2 font-mono text-xs text-muted">Or pick a project to see its trees</p>
          <div className="flex flex-wrap gap-2">
            {projects.map(([n]) => (
              <button
                key={n}
                type="button"
                aria-pressed={project === n}
                onClick={() => setProject(project === n ? null : n)}
                className={`glass-btn !min-h-[40px] !px-3 !text-[0.85rem] ${project === n ? "btn-primary" : ""}`}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="mt-4 max-w-2xl text-sm text-muted">
            Counts come from GitHub and update every weekend. Projects are listed for public commits; other activity
            covers things like pull requests and private repos.
          </p>
        </div>
      )}
    </div>
  );
}
