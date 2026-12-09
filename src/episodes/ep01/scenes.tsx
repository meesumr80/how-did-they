import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../../theme";
import { ease, lin, pop } from "../../lib/anim";
import { Boat, Compass, Person, Pyramid, Sledge, Statue, PouringJar, Wheel } from "../../components/art";
import { EvidencePill } from "../../components/ui";
import { Sfx } from "../../components/sfx";
import { DesertBackdrop, DustPuffs, SandGround, Shadow } from "../../components/scenery";

const GROUND = 780;

const Label: React.FC<{ x: number; y: number; text: string; delay?: number; size?: number; color?: string; anchor?: "left" | "center" }> = ({
  x,
  y,
  text,
  delay = 0,
  size = 34,
  color = C.ink,
  anchor = "center",
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: anchor === "center" ? "-50% 0" : undefined,
        fontFamily: FONT.sans,
        fontWeight: 800,
        fontSize: size,
        color,
        letterSpacing: 1,
        whiteSpace: "nowrap",
        opacity: ease(frame, delay, 15),
      }}
    >
      {text}
    </div>
  );
};

/** Ground strip. `wet` tints it darker and firmer. */
const Ground: React.FC<{ wet?: boolean; ice?: boolean; backdrop?: boolean }> = ({ wet, ice, backdrop = true }) => (
  <>
    {backdrop && !ice ? <DesertBackdrop horizon={GROUND} /> : null}
    {ice ? (
      <>
        <div style={{ position: "absolute", inset: 0, height: GROUND, background: "linear-gradient(180deg,#E8F1F5,#CFE0EA)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <polygon points={`0,${GROUND} 260,${GROUND - 260} 520,${GROUND} `} fill="#DDEBF2" stroke={C.nileLight} strokeWidth={3} />
          <polygon points={`1300,${GROUND} 1600,${GROUND - 320} 1920,${GROUND}`} fill="#DDEBF2" stroke={C.nileLight} strokeWidth={3} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: GROUND, bottom: 0, background: "#CFE6F2", borderTop: `5px solid ${C.nileLight}` }}>
          <svg width={1920} height={300}>
            {[120, 520, 900, 1340, 1700].map((x, i) => (
              <line key={x} x1={x} y1={40 + i * 20} x2={x + 160} y2={60 + i * 20} stroke={C.white} strokeWidth={5} opacity={0.8} />
            ))}
          </svg>
        </div>
      </>
    ) : (
      <SandGround top={GROUND} color={wet ? "#BE9B5C" : C.sand} edge={wet ? "#8C6B35" : C.sandDark} wet={wet} />
    )}
  </>
);

/** Pullers + rope + sledge. `x` is the sledge's left edge. */
const HaulTeam: React.FC<{ x: number; n?: number; sledgeW?: number; strain?: number; dust?: number }> = ({ x, n = 4, sledgeW = 340, strain = 0, dust = 0 }) => {
  const frame = useCurrentFrame();
  const sh = sledgeW * 0.5;
  const ropeY = GROUND - sh * 0.18;
  const PW = 84;
  return (
    <>
      <Shadow x={x - 10} y={GROUND + 6} w={sledgeW + 20} opacity={0.3} />
      {Array.from({ length: n }).map((_, i) => (
        <Shadow key={`sh${i}`} x={x + sledgeW + 30 + i * 120} y={GROUND + 6} w={70} />
      ))}
      {dust > 0 ? <DustPuffs x={x + 20} y={GROUND - 10} intensity={dust} /> : null}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={x + sledgeW - 20} y1={ropeY} x2={x + sledgeW + 40 + 120 * (n - 1)} y2={GROUND - PW * 2 + PW * 0.9} stroke="#8A5A33" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: x, top: GROUND - sh + 4 }}>
        <Sledge width={sledgeW} />
      </div>
      {Array.from({ length: n }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + sledgeW + 20 + i * 120,
            top: GROUND - PW * 2 + 4 + Math.sin(frame / 4 + i) * 2 * strain,
          }}
        >
          <Person width={PW} lean={14 + strain * 10} armOut step={frame / (strain > 0.5 ? 7 : 4) + i * 1.3} />
        </div>
      ))}
    </>
  );
};

/** Sledge being dragged. Dry sand: slow, with a growing sand wall. Wet: glides. */
export const Plough: React.FC<{ wet?: boolean; label: string }> = ({ wet, label }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = lin(frame, 0, Math.min(durationInFrames, 300));
  const x = wet ? interpolate(t, [0, 1], [-120, 700]) : interpolate(t, [0, 1], [-100, 260]);
  const heap = wet ? 0 : 30 + 120 * t;
  // Sledge faces right: pullers are to the right of it, so the "front" is the right edge.
  const front = x + 330;
  return (
    <AbsoluteFill>
      <Ground wet={wet} />
      <HaulTeam x={x} strain={wet ? 0.3 : 1} dust={wet ? 0 : 1} />
      {wet ? (
        <>
          <Sfx name="whoosh-long" volume={0.35} />
          <Sfx name="sand-drag" at={10} volume={0.15} />
        </>
      ) : (
        <>
          <Sfx name="sand-drag" volume={0.5} />
          <Sfx name="sand-drag" at={110} volume={0.5} />
          <Sfx name="sand-drag" at={220} volume={0.45} />
        </>
      )}
      {!wet ? (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${front - 10} ${GROUND + 4} Q ${front + heap * 0.5} ${GROUND - heap} ${front + heap * 1.3} ${GROUND + 4} Z`} fill={C.sandDark} stroke={C.ink} strokeWidth={2} />
          <path d={`M ${x + 20} ${GROUND + 2} L ${x + 330} ${GROUND + 2}`} stroke={C.sandDark} strokeWidth={14} />
        </svg>
      ) : null}
      <Label x={960} y={240} text={label} color={wet ? C.experimental : C.accent} />
      {!wet ? <Label x={front + 20} y={GROUND - heap - 60} text="sand wall" size={28} delay={60} color={C.accent} anchor="left" /> : null}
    </AbsoluteFill>
  );
};

export const IceSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 110], [-80, 760], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Ground ice />
      <HaulTeam x={x} n={2} strain={0} />
      <Sfx name="whoosh-long" volume={0.45} />
      <Label x={960} y={240} text="ON ICE: A HANDFUL OF PEOPLE" color={C.nile} />
    </AbsoluteFill>
  );
};

export const WheelSink: React.FC<{ crackAt: number }> = ({ crackAt }) => {
  const frame = useCurrentFrame();
  const sink = ease(frame, crackAt - 60, 50);
  const crack = ease(frame, crackAt, 20);
  return (
    <AbsoluteFill>
      <Ground />
      <Sfx name="sand-drag" at={crackAt - 60} volume={0.4} duration={60} />
      <Sfx name="crack" at={crackAt} volume={0.7} />
      <Shadow x={740} y={GROUND + 8} w={440} opacity={0.3} />
      <div style={{ position: "absolute", left: 760, top: GROUND - 400 + sink * 90 }}>
        <Wheel width={400} crack={crack} />
      </div>
      <Label x={960} y={160} text="THEY KNEW THE WHEEL…" size={52} />
      <Label x={1320} y={GROUND - 220} text="sinks in sand" size={30} delay={crackAt - 60} color={C.accent} anchor="left" />
      <Label x={1320} y={GROUND - 170} text="cracks under tonnes" size={30} delay={crackAt} color={C.accent} anchor="left" />
    </AbsoluteFill>
  );
};

export const SledgeDiagram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0, 16);
  return (
    <AbsoluteFill>
      <Ground />
      <Sfx name="thud" volume={0.5} />
      <Sfx name="tick" at={30} volume={0.6} />
      <Sfx name="tick" at={60} volume={0.6} />
      <Sfx name="whoosh" at={100} volume={0.3} />
      <Shadow x={580} y={GROUND + 8} w={760} opacity={0.3} />
      <div style={{ position: "absolute", left: 600, top: GROUND - 360, scale: String(Math.min(1, p)) }}>
        <Sledge width={720} />
      </div>
      <Label x={700} y={GROUND + 40} text="↑ curved runners" size={30} delay={30} anchor="left" />
      <Label x={1340} y={GROUND - 120} text="← flat wooden platform" size={30} delay={60} anchor="left" />
      <Label x={250} y={GROUND - 250} text="ropes of plant fibre →" size={30} delay={100} anchor="left" />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={640} y1={GROUND - 60} x2={200} y2={GROUND - 200} stroke="#8A5A33" strokeWidth={6} opacity={ease(frame, 100, 15)} />
      </svg>
    </AbsoluteFill>
  );
};

/** Stylised redraw of the Djehutihotep hauling scene (not a copy of the original). */
export const TombPainting: React.FC<{ pourAt: number }> = ({ pourAt }) => {
  const frame = useCurrentFrame();
  const flow = ease(frame, pourAt, 25);
  const rows = [470, 560, 650];
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 170,
          bottom: 190,
          background: "#E6C78E",
          border: `10px solid ${C.stoneDark}`,
          borderRadius: 8,
          boxShadow: "inset 0 0 80px rgba(120,80,30,0.35)",
        }}
      />
      <div style={{ position: "absolute", left: 120, right: 120, top: 700, height: 190, background: "#D8B577" }} />
      <Frieze />
      <Sfx name="paper" volume={0.4} />
      <Sfx name="water" at={pourAt} volume={0.6} />
      {/* Statue on sledge */}
      <div style={{ position: "absolute", left: 1180, top: 250 }}>
        <Statue width={260} />
      </div>
      <div style={{ position: "absolute", left: 1080, top: 448 }}>
        <Sledge width={520} withBlock={false} />
      </div>
      {/* Pourer at the front of the sledge */}
      <div style={{ position: "absolute", left: 1100, top: 516 }}>
        <Person width={62} color="#9A4B26" flip />
      </div>
      <div style={{ position: "absolute", left: 1040, top: 520 }}>
        <PouringJar width={70} flow={flow} />
      </div>
      {flow > 0.9 ? (
        <div style={{ position: "absolute", left: 1010, top: 694, width: 90, height: 14, borderRadius: 99, background: C.nile, opacity: 0.6 }} />
      ) : null}
      {/* Haulers in rows */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {rows.map((y, r) => (
          <line key={y} x1={1110} y1={650} x2={240 + r * 26} y2={y - 14} stroke="#6E4524" strokeWidth={4} />
        ))}
      </svg>
      {rows.map((y, r) =>
        Array.from({ length: 7 }).map((_, i) => (
          <div key={`${r}-${i}`} style={{ position: "absolute", left: 220 + i * 104 + r * 26, top: y - 70, opacity: ease(frame, i * 3 + r * 6, 10) }}>
            <Person width={58} lean={18} armOut flip color="#9A4B26" />
          </div>
        )),
      )}
      {flow > 0 ? <Label x={960} y={205} text="water poured in front of the runners" size={34} delay={pourAt + 10} color={C.nile} /> : null}
    </AbsoluteFill>
  );
};

/** Decorative hieroglyph-style band along the top of the painting (invented glyphs). */
const Frieze: React.FC = () => (
  <svg width={1680} height={60} style={{ position: "absolute", left: 120, top: 180 }}>
    <rect x={0} y={0} width={1680} height={60} fill="#C99A55" />
    {Array.from({ length: 28 }).map((_, i) => {
      const x = 30 + i * 60;
      const k = i % 5;
      return (
        <g key={i} stroke="#6E4524" strokeWidth={4} fill="none" strokeLinecap="round">
          {k === 0 ? <circle cx={x} cy={30} r={12} /> : null}
          {k === 1 ? <path d={`M ${x - 14} 44 L ${x} 16 L ${x + 14} 44 Z`} /> : null}
          {k === 2 ? <path d={`M ${x - 14} 30 q 7 -12 14 0 q 7 12 14 0`} /> : null}
          {k === 3 ? <path d={`M ${x} 14 L ${x} 46 M ${x - 10} 24 L ${x + 10} 24`} /> : null}
          {k === 4 ? <rect x={x - 12} y={18} width={24} height={24} rx={4} /> : null}
        </g>
      );
    })}
  </svg>
);

export const RitualOrEngineering: React.FC<{ flipAt: number }> = ({ flipAt }) => {
  const frame = useCurrentFrame();
  const f = ease(frame, flipAt, 15);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 140 }}>
      <Sfx name="whoosh" volume={0.3} />
      <Sfx name="strike" at={flipAt} volume={0.5} />
      <Sfx name="thud" at={flipAt + 4} volume={0.45} />
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 130, color: C.inkSoft, opacity: 1 - f * 0.7, textDecoration: f > 0.5 ? "line-through" : "none" }}>
        A ritual?
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 150, color: C.accent, opacity: f, scale: String(0.8 + 0.2 * f) }}>
        Engineering?
      </div>
    </AbsoluteFill>
  );
};

/** Grid of sand grains; wet adds water bridges and keeps grains locked. */
export const Grains: React.FC<{ wet?: boolean }> = ({ wet }) => {
  const frame = useCurrentFrame();
  const cols = 7;
  const rowsN = 5;
  const r = 30;
  const collapse = wet ? 0 : ease(frame, 20, 60);
  const bridges = wet ? ease(frame, 10, 30) : 0;
  const pts: { x: number; y: number; i: number; j: number }[] = [];
  for (let j = 0; j < rowsN; j++)
    for (let i = 0; i < cols; i++) {
      const jitter = ((i * 37 + j * 17) % 11) - 5;
      pts.push({
        i,
        j,
        x: 140 + i * 66 + (j % 2) * 33 + collapse * jitter * 6,
        y: 120 + j * 62 + collapse * (rowsN - j) * 28 + collapse * Math.abs(jitter) * 3,
      });
    }
  return (
    <>
    {wet ? <Sfx name="water" at={10} volume={0.35} /> : <Sfx name="sand-drag" at={20} volume={0.35} duration={60} />}
    <svg width={760} height={560} style={{ position: "absolute", left: "50%", top: 60, translate: "-50% 0" }}>
      {wet
        ? pts.map((p) =>
            pts
              .filter((q) => (q.i === p.i + 1 && q.j === p.j) || (q.j === p.j + 1 && (q.i === p.i || q.i === p.i + (p.j % 2 ? 1 : -1))))
              .map((q) => (
                <line key={`${p.i}${p.j}${q.i}${q.j}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={C.nile} strokeWidth={14 * bridges} strokeLinecap="round" opacity={0.7} />
              )),
          )
        : null}
      {pts.map((p) => (
        <g key={`${p.i}-${p.j}`}>
          <circle cx={p.x} cy={p.y} r={r} fill={C.sand} stroke={C.sandDark} strokeWidth={4} />
          <circle cx={p.x - 9} cy={p.y - 10} r={8} fill={C.white} opacity={0.45} />
        </g>
      ))}
    </svg>
    </>
  );
};

export const RiverRun: React.FC = () => {
  const frame = useCurrentFrame();
  const t = lin(frame, 0, 280);
  return (
    <AbsoluteFill>
      <DesertBackdrop horizon={600} pyramids={false} />
      <Sfx name="river" volume={0.5} duration={280} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, height: 480, background: `linear-gradient(180deg, ${C.nileLight}, ${C.nile})` }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M ${((frame * 2 + k * 480) % 2400) - 400} ${700 + k * 60} q 40 -14 80 0`} stroke={C.white} strokeWidth={5} fill="none" opacity={0.7} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: interpolate(t, [0, 1], [-200, 1300]), top: 470 + Math.sin(frame / 10) * 6 }}>
        <Boat width={360} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((k) => {
          const bx = interpolate(t, [0, 1], [-200, 1300]);
          const w = ((frame + k * 12) % 36) / 36;
          return <path key={`wk${k}`} d={`M ${bx - 20 - w * 120} ${640 + k * 6} q 30 -8 60 0`} stroke={C.white} strokeWidth={4} fill="none" opacity={(1 - w) * 0.8} />;
        })}
      </svg>
      <div style={{ position: "absolute", right: 80, top: 300 }}>
        <Pyramid width={420} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, height: 70, opacity: 0 }} />
    </AbsoluteFill>
  );
};

export const RampSlope: React.FC = () => {
  const frame = useCurrentFrame();
  const t = lin(frame, 10, 200);
  const a = { x: 180, y: GROUND };
  const b = { x: 1180, y: 470 };
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const sx = a.x + (b.x - a.x) * t * 0.85;
  const sy = a.y + (b.y - a.y) * t * 0.85;
  return (
    <AbsoluteFill>
      <Ground />
      <Sfx name="sand-drag" at={10} volume={0.4} />
      <Sfx name="sand-drag" at={120} volume={0.35} />
      <div style={{ position: "absolute", left: 900, top: GROUND - 620 }}>
        <Pyramid width={1000} build={0.5} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${b.x + 60},${b.y} ${b.x + 60},${GROUND}`} fill="#A98458" stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: 9 }).map((_, i) => {
          const tx = a.x + (b.x - a.x) * ((i + 1) / 10);
          const ty = a.y + (b.y - a.y) * ((i + 1) / 10);
          return <line key={i} x1={tx} y1={ty + 6} x2={tx} y2={GROUND} stroke={C.ink} strokeOpacity={0.18} strokeWidth={3} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: sx, top: sy - 120, rotate: `${angle}deg`, transformOrigin: "0px 120px" }}>
        <Sledge width={240} />
      </div>
      <Label x={520} y={GROUND - 120} text="mud brick · rubble · limestone chips" size={28} delay={60} />
    </AbsoluteFill>
  );
};

export const WaterCurve: React.FC<{ muddyAt: number }> = ({ muddyAt }) => {
  const frame = useCurrentFrame();
  const draw = ease(frame, 0, 60);
  const mud = ease(frame, muddyAt, 30);
  return (
    <AbsoluteFill>
      <Sfx name="whoosh-long" volume={0.3} />
      <Sfx name="ding" at={40} volume={0.25} />
      <Sfx name="whoosh" at={muddyAt} volume={0.3} />
      <svg width={1920} height={1080}>
        <line x1={300} y1={760} x2={1620} y2={760} stroke={C.ink} strokeWidth={5} />
        <line x1={300} y1={760} x2={300} y2={200} stroke={C.ink} strokeWidth={5} />
        <path d="M 300 280 C 600 300, 700 620, 900 620 C 1100 620, 1250 520, 1350 420" fill="none" stroke={C.experimental} strokeWidth={10} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinecap="round" />
        <path d="M 1350 420 C 1450 320, 1550 260, 1620 240" fill="none" stroke={C.accent} strokeWidth={10} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - mud} strokeLinecap="round" />
        <circle cx={900} cy={620} r={18} fill={C.documented} opacity={draw} />
        <text x={960} y={800} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={32} fill={C.inkSoft}>WATER ADDED →</text>
        <text x={250} y={480} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={32} fill={C.inkSoft} transform="rotate(-90 250 480)">PULLING FORCE →</text>
      </svg>
      <Label x={330} y={220} text="dry: hard pull" size={30} delay={10} anchor="left" color={C.accent} />
      <Label x={900} y={660} text="just right ≈ half the force" size={30} delay={40} color={C.documented} />
      <Label x={1560} y={180} text="mud: advantage gone" size={30} delay={muddyAt + 10} color={C.accent} />
      <div style={{ position: "absolute", top: 36, right: 56 }}>
        <EvidencePill kind="experimental" />
      </div>
    </AbsoluteFill>
  );
};

/** Four competing ramp ideas, popping in at given delays. */
export const RampTheories: React.FC<{ delays: [number, number, number, number] }> = ({ delays }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 340;
  const H = W * 0.62;
  const shapes: { name: string; overlay: React.ReactNode }[] = [
    {
      name: "Straight",
      overlay: <polygon points={`-120,${H} ${W * 0.38},${H * 0.25} ${W * 0.44},${H * 0.25} ${W * 0.3},${H}`} fill="#A98458" stroke={C.ink} strokeWidth={2} />,
    },
    {
      name: "Zigzag",
      overlay: (
        <polyline
          points={`${W * 0.1},${H * 0.95} ${W * 0.8},${H * 0.78} ${W * 0.25},${H * 0.58} ${W * 0.68},${H * 0.4} ${W * 0.38},${H * 0.22}`}
          fill="none"
          stroke="#7A4F25"
          strokeWidth={9}
          strokeLinejoin="round"
        />
      ),
    },
    {
      name: "Spiral",
      overlay: (
        <path d={`M ${W * 0.02} ${H * 0.97} L ${W * 0.98} ${H * 0.9} M ${W * 0.85} ${H * 0.72} L ${W * 0.2} ${H * 0.62} M ${W * 0.3} ${H * 0.45} L ${W * 0.7} ${H * 0.38} M ${W * 0.6} ${H * 0.24} L ${W * 0.42} ${H * 0.18}`} stroke="#7A4F25" strokeWidth={9} strokeLinecap="round" />
      ),
    },
    {
      name: "Internal",
      overlay: (
        <polyline
          points={`${W * 0.2},${H * 0.9} ${W * 0.8},${H * 0.9} ${W * 0.72},${H * 0.6} ${W * 0.3},${H * 0.6} ${W * 0.42},${H * 0.32}`}
          fill="none"
          stroke={C.white}
          strokeWidth={6}
          strokeDasharray="12 8"
        />
      ),
    },
  ];
  return (
    <AbsoluteFill style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 70, paddingBottom: 160 }}>
      {delays.map((dl) => (
        <Sfx key={`s${dl}`} name="pop" at={dl} volume={0.4} />
      ))}
      {shapes.map((s, i) => {
        const p = pop(frame, fps, delays[i]);
        return (
          <div key={s.name} style={{ textAlign: "center", opacity: Math.min(1, p), scale: String(0.8 + 0.2 * Math.min(1, p)) }}>
            <svg width={W} height={H} style={{ overflow: "visible" }}>
              <Pyramid width={W} />
              {s.overlay}
            </svg>
            <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 44, color: C.ink, marginTop: 20 }}>{s.name}</div>
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 60, color: C.reconstruction }}>?</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Steep quarry ramp with staircases and post holes (schematic). */
export const HatnubRamp: React.FC<{ ropeAt: number }> = ({ ropeAt }) => {
  const frame = useCurrentFrame();
  const rope = ease(frame, ropeAt, 30);
  const a = { x: 420, y: 860 };
  const b = { x: 1260, y: 300 };
  const steps = 14;
  return (
    <AbsoluteFill>
      <Sfx name="wind" volume={0.35} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Sfx key={i} name="tick" at={40 + i * 6} volume={0.5} />
      ))}
      <Sfx name="sand-drag" at={ropeAt} volume={0.4} />
      <svg width={1920} height={1080}>
        <rect x={1260} y={300} width={660} height={800} fill={C.stoneDark} />
        <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${b.x},${a.y}`} fill="#A98458" stroke={C.ink} strokeWidth={4} />
        {Array.from({ length: steps }).map((_, i) => {
          const t0 = i / steps;
          const t1 = (i + 1) / steps;
          const x0 = a.x + (b.x - a.x) * t0;
          const y0 = a.y + (b.y - a.y) * t0;
          const x1 = a.x + (b.x - a.x) * t1;
          const y1 = a.y + (b.y - a.y) * t1;
          return <path key={i} d={`M ${x0 - 30} ${y0 + 40} L ${x0 - 30} ${y1 + 40} L ${x1 - 30} ${y1 + 40}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={ease(frame, i * 3, 10)} />;
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          const t = (i + 0.5) / 6;
          return <circle key={i} cx={a.x + (b.x - a.x) * t + 40} cy={a.y + (b.y - a.y) * t + 16} r={12} fill={C.ink} opacity={ease(frame, 40 + i * 6, 10)} />;
        })}
        <line x1={a.x + (b.x - a.x) * 0.35 + 40} y1={a.y + (b.y - a.y) * 0.35 - 10} x2={a.x + (b.x - a.x) * (0.35 + 0.3 * rope) + 40} y2={a.y + (b.y - a.y) * (0.35 + 0.3 * rope) + 4} stroke="#6E4524" strokeWidth={6} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: a.x + (b.x - a.x) * 0.3,
          top: a.y + (b.y - a.y) * 0.3 - 110,
          rotate: `${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI}deg`,
          transformOrigin: "0px 110px",
        }}
      >
        <Sledge width={220} />
      </div>
      <Label x={250} y={300} text="staircases on both sides" size={32} delay={20} anchor="left" />
      <Label x={250} y={350} text="post holes for ropes?" size={32} delay={50} anchor="left" color={C.reconstruction} />
      <Label x={1580} y={220} text="HATNUB · c. KHUFU" size={32} delay={0} />
    </AbsoluteFill>
  );
};

export const Recap: React.FC<{ items: { kind: "documented" | "experimental" | "reconstruction"; text: string; delay: number }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols: ("documented" | "experimental" | "reconstruction")[] = ["documented", "experimental", "reconstruction"];
  return (
    <AbsoluteFill style={{ flexDirection: "row", gap: 40, padding: "130px 90px 190px" }}>
      <Sfx name="whoosh-long" volume={0.3} />
      {items.map((it) => (
        <Sfx key={`s${it.text}`} name="pop" at={it.delay} volume={0.4} />
      ))}
      {cols.map((k, ci) => (
        <div key={k} style={{ flex: 1, background: C.white, borderRadius: 24, padding: 32, boxShadow: "0 18px 40px rgba(42,33,26,0.15)", opacity: ease(frame, ci * 6, 15) }}>
          <EvidencePill kind={k} scale={0.95} />
          {items
            .filter((it) => it.kind === k)
            .map((it) => {
              const p = pop(frame, fps, it.delay);
              return (
                <div
                  key={it.text}
                  style={{
                    fontFamily: FONT.sans,
                    fontWeight: 700,
                    fontSize: 36,
                    lineHeight: 1.2,
                    color: C.ink,
                    marginTop: 30,
                    opacity: Math.min(1, p),
                    translate: `${(1 - Math.min(1, p)) * 30}px 0`,
                  }}
                >
                  {k === "reconstruction" ? "? " : "✓ "}
                  {it.text}
                </div>
              );
            })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const NextNorth: React.FC<{ textAt: number; cardAt: number }> = ({ textAt, cardAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const align = ease(frame, textAt, 50);
  const spin = interpolate(frame, [0, 400], [0, 1440]) * (1 - ease(frame, cardAt, 30)) + ease(frame, cardAt, 30) * 0;
  const card = pop(frame, fps, cardAt, 16);
  const S = 380;
  return (
    <AbsoluteFill>
      <Sfx name="clock" volume={0.2} duration={textAt} />
      <Sfx name="riser" at={textAt - 10} volume={0.35} />
      <Sfx name="ding" at={textAt + 45} volume={0.3} />
      <Sfx name="riser" at={cardAt - 48} volume={0.4} />
      <Sfx name="thud" at={cardAt} volume={0.6} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(1240 470) rotate(${(1 - align) * 9})`}>
          <rect x={-S / 2} y={-S / 2} width={S} height={S} fill={C.stone} stroke={C.ink} strokeWidth={4} />
          <polygon points={`${-S / 2},${-S / 2} ${S / 2},${-S / 2} 0,0`} fill={C.stoneDark} opacity={0.4} />
          <polygon points={`${S / 2},${-S / 2} ${S / 2},${S / 2} 0,0`} fill={C.stoneDark} opacity={0.7} />
          <line x1={-S / 2} y1={-S / 2} x2={S / 2} y2={S / 2} stroke={C.ink} strokeOpacity={0.4} strokeWidth={3} />
          <line x1={S / 2} y1={-S / 2} x2={-S / 2} y2={S / 2} stroke={C.ink} strokeOpacity={0.4} strokeWidth={3} />
        </g>
        <line x1={1240} y1={200} x2={1240} y2={60} stroke={C.accent} strokeWidth={8} opacity={align} />
        <polygon points="1240,40 1222,80 1258,80" fill={C.accent} opacity={align} />
        <text x={1290} y={80} fontFamily={FONT.serif} fontWeight={800} fontSize={48} fill={C.accent} opacity={align}>TRUE NORTH</text>
      </svg>
      <div style={{ position: "absolute", left: 220, top: 300, opacity: 1 - card * 0.6 }}>
        <Compass width={340} spin={spin} />
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, color: C.inkSoft, textAlign: "center", marginTop: 16 }}>NO COMPASS</div>
      </div>
      {card > 0.01 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 140 }}>
          <div
            style={{
              background: C.ink,
              color: C.white,
              borderRadius: 28,
              padding: "50px 70px",
              textAlign: "center",
              scale: String(0.85 + 0.15 * Math.min(1, card)),
              opacity: Math.min(1, card),
              boxShadow: "0 30px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.sand }}>NEXT INVESTIGATION</div>
            <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 76, marginTop: 14, lineHeight: 1.05 }}>
              How Did They Align the
              <br />
              Pyramid to True North?
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
