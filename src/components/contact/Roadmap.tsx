"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { WANTS } from "@/lib/contact-wants";
import { pageCopy } from "@/lib/content/live";
import { Icon } from "../Icon";
import { useScopePath } from "../ui/SectionScope";
import { Txt } from "../ui/Txt";
import { placeOf, useAskProgress } from "./ask-progress";
import { OfficeClock } from "./OfficeClock";

type Pt = readonly [x: number, y: number];
type Curve = readonly [Pt, Pt, Pt];

/** A road drawn as curves, one per stop, measured once: where any distance along it is, and where the boot prints lie. */
function survey(start: Pt, curves: readonly Curve[], gap: number, side: number) {
  const pts: { x: number; y: number; d: number }[] = [{ x: start[0], y: start[1], d: 0 }];
  const stops = [0];
  let from = start;
  for (const [a, b, to] of curves) {
    for (let i = 1; i <= 48; i++) {
      const t = i / 48;
      const u = 1 - t;
      const mix = (n: 0 | 1) => u * u * u * from[n] + 3 * u * u * t * a[n] + 3 * u * t * t * b[n] + t * t * t * to[n];
      const last = pts[pts.length - 1];
      const [x, y] = [mix(0), mix(1)];
      pts.push({ x, y, d: last.d + Math.hypot(x - last.x, y - last.y) });
    }
    stops.push(pts[pts.length - 1].d);
    from = to;
  }
  const total = stops[stops.length - 1];
  const at = (dist: number) => {
    const d = Math.min(Math.max(dist, 0), total);
    const i = Math.max(1, pts.findIndex((p) => p.d >= d));
    const [p, q] = [pts[i - 1], pts[i]];
    const t = (d - p.d) / (q.d - p.d);
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, turn: Math.atan2(q.y - p.y, q.x - p.x) };
  };
  const prints = Array.from({ length: Math.floor(total / gap) }, (_, n) => {
    const d = (n + 0.5) * gap;
    const { x, y, turn } = at(d);
    const off = n % 2 ? side : -side;
    // rounded, so the server and the browser write the same numbers
    const r = (v: number) => Math.round(v * 10) / 10;
    return {
      d,
      leg: stops.findIndex((s) => s >= d),
      place: `translate(${r(x - Math.sin(turn) * off)} ${r(y + Math.cos(turn) * off)}) rotate(${r((turn * 180) / Math.PI)})`,
    };
  });
  const path = `M${start.join(" ")}` + curves.map((c) => `C${c.map((p) => p.join(" ")).join(" ")}`).join("");
  return { stops, total, at, prints, path };
}

/** Beside the form on wide screens the road winds down the column; everywhere else it is one gentle wave. */
const WIDE = {
  ...survey(
    [14, 104],
    [
      [[40, 106], [62, 100], [92, 100]],
      [[250, 100], [486, 14], [486, 160]],
      [[486, 296], [120, 166], [120, 292]],
      [[120, 396], [290, 402], [456, 400]],
    ],
    21,
    6.5,
  ),
  box: "0 0 600 480",
  road: 34,
  print: 1,
  boot: 92,
  speed: 330,
};
const SLIM = {
  ...survey(
    [8, 66],
    [
      [[18, 62], [32, 66], [46, 78]],
      [[74, 102], [106, 44], [136, 70]],
      [[166, 96], [196, 52], [226, 78]],
      [[256, 104], [288, 46], [316, 70]],
    ],
    13,
    4,
  ),
  box: "0 0 360 104",
  road: 22,
  print: 0.68,
  boot: 60,
  speed: 105,
};
type Survey = typeof WIDE;

const motionOff = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.effects === "off";

/**
 * One road and the boot walking it. The boot heads for `place` (1.5 is halfway from the first stop to the second) and
 * says when it reaches a stop. It only walks while someone can see it, and picks up from there when they scroll back.
 */
function Road({ on, place, className, onStop }: { on: Survey; place: number; className: string; onStop: (n: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const boot = useRef<SVGGElement>(null);
  const shadow = useRef<SVGEllipseElement>(null);
  const walk = useRef({ d: 0, face: 1, stop: -1 });

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const prints = el.querySelectorAll<SVGElement>("[data-print]");
    const w = walk.current;
    const leg = Math.min(Math.floor(place), on.stops.length - 1);
    const goal = on.stops[leg] + (place - leg) * ((on.stops[leg + 1] ?? on.total) - on.stops[leg]);
    let raf = 0;
    let before = 0;

    const draw = (pace: number) => {
      const { x, y } = on.at(w.d);
      const stride = Math.abs(Math.sin((w.d / on.boot) * Math.PI * 1.7)) * pace;
      // stops are discs: the boot steps up onto them
      const near = Math.min(...on.stops.slice(1).map((s) => Math.abs(s - w.d)));
      const lift = Math.max(0, 1 - near / (on.boot * 0.35)) * on.boot * 0.15;
      const ground = y - lift;
      boot.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${(ground - stride * on.boot * 0.13).toFixed(1)}) scale(${w.face.toFixed(2)} 1) rotate(${(-stride * 9).toFixed(1)})`);
      shadow.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${ground.toFixed(1)}) scale(${(1 - stride * 0.35).toFixed(2)})`);
      lit.current?.setAttribute("stroke-dashoffset", (1 - w.d / on.total).toFixed(4));
      prints.forEach((p, i) => p.toggleAttribute("data-on", on.prints[i].d <= w.d));
      const stop = on.stops.findLastIndex((s) => s <= w.d + 1);
      if (stop !== w.stop) onStop((w.stop = stop));
    };

    const step = (now: number) => {
      const dt = Math.min((now - (before || now)) / 1000, 0.05);
      before = now;
      const left = goal - w.d;
      const pace = Math.min(1, Math.abs(left) / (on.boot * 0.7));
      const move = Math.sign(left) * Math.min(Math.abs(left), on.speed * Math.max(pace, 0.12) * dt);
      w.d += move;
      const ahead = Math.cos(on.at(w.d + on.boot * 0.4 * (Math.sign(left) || 1)).turn) * (Math.sign(left) || 1);
      const face = Math.abs(ahead) < 0.15 ? Math.sign(w.face) || 1 : Math.sign(ahead);
      w.face += (face - w.face) * Math.min(1, dt * 9);
      draw(pace);
      if (Math.abs(goal - w.d) > 0.3 || Math.abs(face - w.face) > 0.02) raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      el.toggleAttribute("data-away", !e.isIntersecting);
      if (!e.isIntersecting) return;
      if (motionOff()) {
        w.d = goal;
        w.face = 1;
        draw(0);
      } else {
        before = 0;
        raf = requestAnimationFrame(step);
      }
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [on, place, onStop]);

  const next = Math.min(Math.floor(place) + 1, on.stops.length);
  const h = on.boot * 0.81;
  return (
    <>
      <svg ref={svg} viewBox={on.box} aria-hidden="true" className={`rm-road ${className}`}>
        <g fill="none" strokeLinecap="round">
          <path d={on.path} stroke="#7c3068" strokeOpacity=".16" strokeWidth={on.road + 2.5} transform="translate(0 2)" />
          <path d={on.path} stroke="#fff" strokeOpacity=".86" strokeWidth={on.road} />
          <path ref={lit} d={on.path} pathLength="1" strokeDasharray="1 2" strokeDashoffset="1" stroke="#984080" strokeOpacity=".15" strokeWidth={on.road} />
        </g>
        {on.prints.map((p, i) => (
          <g key={i} transform={p.place}>
            {/* a sole and a heel; the ones up to the next stop light up in turn, to show the way */}
            <path
              data-print=""
              data-next={p.leg === next || undefined}
              style={{ "--n": i % 24 } as CSSProperties}
              transform={`scale(${on.print})`}
              d="M-1.500-2.600C1-3.600 7.500-4 8.500-.6 9.300 2.400 4 3.400-1.500 2.400-2.300 1-2.300-1.400-1.500-2.600zM-4-2.300C-6.500-2.900-8.600-1.800-8.600 0S-6.500 2.700-4 2.100z"
            />
          </g>
        ))}
      </svg>
      <svg viewBox={on.box} aria-hidden="true" className={`rm-road rm-walker ${className}`}>
        <ellipse ref={shadow} rx={on.boot * 0.46} ry={on.boot * 0.07} fill="#3c1230" fillOpacity=".26" transform={`translate(${on.at(0).x} ${on.at(0).y})`} />
        <g ref={boot} transform={`translate(${on.at(0).x} ${on.at(0).y})`}>
          <image className="rm-boot" href="/images/contact-step-boot.webp" x={-on.boot / 2} y={-h + 2} width={on.boot} height={h} />
        </g>
      </svg>
    </>
  );
}

/** What a click on a stop puts the cursor in, inside the form. */
const FIELDS = ["input[name=want]:checked", "input[name=email]", "button[type=submit]"];
const goTo = (field: string) => {
  const form = document.getElementById("ask");
  form?.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "center" });
  form?.querySelector<HTMLElement>(field)?.focus({ preventScroll: true });
};

const spot = (n: number) => {
  const [a, b] = [WIDE.at(WIDE.stops[n]), SLIM.at(SLIM.stops[n])];
  const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  return { "--x": pc(a.x, 600), "--y": pc(a.y, 480), "--sx": pc(b.x, 360), "--sy": pc(b.y, 104) } as CSSProperties;
};
const SPOTS = [1, 2, 3, 4].map(spot);

/**
 * The way to an answer, drawn as a road beside the form: pick, email, send, reply. One of our boots walks it as the
 * buyer fills the form in (ask-progress), leaving its prints; each stop is also a button to its part of the form.
 */
export function Roadmap() {
  const progress = useAskProgress();
  const [reached, setReached] = useState(0);
  const path = useScopePath();
  const place = placeOf(progress);

  const stops = [
    { title: "Pick what you need", text: <span>{pageCopy(path, `ask.want-${progress.want}`) || WANTS[progress.want].label}</span> },
    { title: "Leave your email", text: <Txt k="email-text">It&rsquo;s the only thing we have to ask for.</Txt> },
    { title: "Send it", text: <Txt k="send-text">You&rsquo;re not ordering anything yet.</Txt> },
    { title: "We write back", text: <Txt k="reply-text">Within one working day.</Txt> },
  ];
  return (
    <div className="rm">
      <Road on={WIDE} place={place} className="rm-wide" onStop={setReached} />
      <Road on={SLIM} place={place} className="rm-slim" onStop={setReached} />
      <ol>
        {stops.map((s, i) => {
          const done = i < reached;
          const inside = (
            <>
              <span className="rm-disc">{done ? <Icon name="check" className="size-5! stroke-[2.6]" /> : i === 3 ? <Icon name="mail" className="size-5!" /> : i + 1}</span>
              <span className="rm-words">
                <Txt k={`stop-${i + 1}`} label={`Stop ${i + 1}: title`} className="rm-title">
                  {s.title}
                </Txt>
                <span className="rm-text">{s.text}</span>
                {done && <span className="sr-only"> (done)</span>}
              </span>
            </>
          );
          return (
            <li key={s.title} className="rm-stop" style={SPOTS[i]} data-state={done ? "done" : i === reached ? "now" : "later"}>
              {i < 3 && progress.phase !== "sent" ? (
                <button type="button" onClick={() => goTo(FIELDS[i])}>
                  {inside}
                </button>
              ) : (
                <div>{inside}</div>
              )}
            </li>
          );
        })}
      </ol>
      <OfficeClock className="rm-clock" />
    </div>
  );
}
