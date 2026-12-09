import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import { ease } from "../../lib/anim";
import { Sfx } from "../../components/sfx";
import { Camera, Graded, GodRays, Haze, Layer, type GradeName } from "../../cinematic/look";
import { Character, Passersby } from "../../cinematic/Character";
import {
  Aqueduct,
  Cypress,
  Dirt,
  ForegroundFoliage,
  Formwork,
  HarbourPier,
  Hills,
  Insula,
  Kiln,
  Lighthouse,
  PantheonFront,
  Paving,
  RomanShip,
  Sea,
  Sky,
  StonePine,
  Temple,
  type SkyName,
} from "../../cinematic/world";

const HORIZON = 600;

/* ------------------------------------------------------------------ */
/* Harbour (Bay of Naples) — ancient or today                          */
/* ------------------------------------------------------------------ */

export const HarbourShot: React.FC<{
  grade?: GradeName;
  sky?: SkyName;
  era?: "ancient" | "today";
  pour?: boolean;
  cam?: { from?: object; to?: object; dur?: number };
  people?: boolean;
}> = ({ grade = "sea", sky = "golden", era = "ancient", pour = false, cam = { from: { x: -60, zoom: 1.02 }, to: { x: 60, zoom: 1.08 }, dur: 400 }, people = true }) => (
  <Graded grade={grade}>
    <Sfx name="river" volume={0.35} />
    <Camera {...cam}>
      <Layer depth={0.05}>
        <Sky kind={sky} horizon={HORIZON} sunX={1380} sunY={sky === "dusk" ? 470 : 300} />
      </Layer>
      <Layer depth={0.15}>
        <Hills y={HORIZON + 10} color={sky === "dusk" ? "#8E6E8E" : "#A7A3A8"} />
        <Haze top={HORIZON - 160} height={240} color={sky === "dusk" ? "#F7A98A" : "#FCE6C4"} opacity={0.55} />
      </Layer>
      <Layer depth={0.35}>
        <Sea top={HORIZON} glitterX={1280} />
        {era === "ancient" ? <Lighthouse x={1560} y={HORIZON + 40} h={360} /> : null}
        <RomanShip x={era === "ancient" ? 1080 : -900} y={HORIZON + 70} w={230} />
      </Layer>
      <Layer depth={0.7}>
        <HarbourPier x={-60} y={860} w={1000} h={240} age={era === "today" ? 1 : 0.2} />
        {era === "today" ? (
          <>
            <Character x={260} y={622} height={150} costume="citizen" pose="point" seed={2} facing={1} expression="happy" />
            <Character x={360} y={622} height={140} costume="engineer" pose="stand" seed={4} hair="short" />
          </>
        ) : null}
        {era === "ancient" && people ? (
          <>
            <Character x={180} y={622} height={160} costume="worker" pose="carry" prop="basket" seed={1} phase={0} />
            <Character x={420} y={622} height={160} costume="worker" pose={pour ? "pour" : "shovel"} prop={pour ? "basket" : "shovel"} seed={3} />
            <Character x={700} y={622} height={168} costume="architect" pose="point" prop="none" seed={0} expression="thinking" />
          </>
        ) : null}
      </Layer>
      <Layer depth={1.25} dof={0.35}>
        <ForegroundFoliage side="right" color="#1E2E22" />
      </Layer>
    </Camera>
  </Graded>
);

/** Time-lapse: sky cycles, years count up, the pier stays. */
export const TimeLapseShot: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, frame / dur);
  const years = Math.round(2000 * ease(frame, 0, dur));
  const cyc = Math.sin(frame / 7);
  const sky: SkyName = cyc > 0.4 ? "day" : cyc > -0.3 ? "dusk" : "night";
  const grade: GradeName = sky === "night" ? "night" : sky === "dusk" ? "dusk" : "sea";
  return (
    <>
      <HarbourShot grade={grade} sky={sky} era={k > 0.7 ? "today" : "ancient"} people={false} cam={{ from: { x: 0, zoom: 1.04 }, to: { x: 0, zoom: 1.04 } }} />
      <Sfx name="riser" at={Math.max(0, dur - 50)} volume={0.3} />
      <div style={{ position: "absolute", right: 120, top: 200, textAlign: "right", fontFamily: FONT.serif, fontWeight: 800, color: "#FFF7E8", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        <div style={{ fontSize: 150, lineHeight: 1 }}>{years.toLocaleString("en-US")}</div>
        <div style={{ fontFamily: FONT.sans, fontSize: 34, letterSpacing: 4, color: "#F2C26B" }}>YEARS OF WAVES</div>
      </div>
    </>
  );
};

/** Split screen: modern reinforced seawall cracking vs Roman pier holding. */
export const SeawallCompare: React.FC<{ crackAt: number }> = ({ crackAt }) => {
  const frame = useCurrentFrame();
  const crack = ease(frame, crackAt, 60);
  return (
    <AbsoluteFill style={{ flexDirection: "row" }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRight: "6px solid #0A0A0A" }}>
        <div style={{ position: "absolute", left: -480, top: 0, width: 1920, height: 1080 }}>
          <Graded grade="lab">
            <Camera from={{ zoom: 1.05 }}>
              <Layer depth={0.05}>
                <Sky kind="day" sun={false} horizon={HORIZON} />
              </Layer>
              <Layer depth={0.3}>
                <Sea top={HORIZON} deep="#2B5468" light="#7FA9B8" />
              </Layer>
              <Layer depth={0.7}>
                <HarbourPier x={480} y={860} w={960} h={260} modern crack={crack} age={0} />
              </Layer>
            </Camera>
          </Graded>
        </div>
        <Sfx name="crack" at={crackAt + 20} volume={0.6} />
        <Label text="MODERN · STEEL INSIDE" sub="cracks within decades" color="#9FD3F0" />
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -480, top: 0, width: 1920, height: 1080 }}>
          <Graded grade="golden">
            <Camera from={{ zoom: 1.05 }}>
              <Layer depth={0.05}>
                <Sky kind="golden" horizon={HORIZON} sunX={1300} />
              </Layer>
              <Layer depth={0.3}>
                <Sea top={HORIZON} />
              </Layer>
              <Layer depth={0.7}>
                <HarbourPier x={480} y={860} w={960} h={260} age={1} />
              </Layer>
            </Camera>
          </Graded>
        </div>
        <Label text="ROMAN · NO STEEL" sub="still standing after 2,000 years" color="#F2C26B" />
      </div>
    </AbsoluteFill>
  );
  function Label({ text, sub, color }: { text: string; sub: string; color: string }) {
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", opacity: ease(frame, 5, 15) }}>
        <div style={{ display: "inline-block", background: "rgba(18,14,22,0.78)", borderRadius: 12, padding: "14px 26px", borderTop: `5px solid ${color}` }}>
          <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: "#FFF" }}>{text}</div>
          <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color }}>{sub}</div>
        </div>
      </div>
    );
  }
};

/* ------------------------------------------------------------------ */
/* Rome                                                                */
/* ------------------------------------------------------------------ */

export const RomeShot: React.FC<{ grade?: GradeName; cam?: { from?: object; to?: object; dur?: number }; crowd?: boolean; blur?: boolean }> = ({
  grade = "golden",
  cam = { from: { x: -220, zoom: 1.0 }, to: { x: 220, zoom: 1.06 }, dur: 600 },
  crowd = true,
  blur = false,
}) => (
  <Graded grade={grade}>
    <AbsoluteFill style={{ filter: blur ? "blur(8px)" : undefined, transform: blur ? "scale(1.04)" : undefined }}>
      <Sfx name="wind" volume={0.25} />
      <Camera {...cam}>
        <Layer depth={0.04}>
          <Sky kind="golden" horizon={700} sunX={1500} sunY={260} />
          <GodRays x={1600} y={360} />
        </Layer>
        <Layer depth={0.12}>
          <Hills y={640} color="#B7A79A" vesuvius={false} />
        </Layer>
        <Layer depth={0.25}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Insula key={i} x={-200 + i * 300} y={700} w={220} floors={2 + (i % 2)} color="#CDB39A" seed={i} />
          ))}
          <Haze top={520} height={260} color="#FBE0B8" opacity={0.6} />
        </Layer>
        <Layer depth={0.45}>
          <Temple x={60} y={780} w={340} />
          <PantheonFront x={720} y={800} w={560} />
          <Insula x={1420} y={800} w={280} floors={3} color="#D9A877" seed={3} />
          <Temple x={1760} y={790} w={300} />
          <Cypress x={640} y={800} h={260} />
          <Cypress x={1330} y={800} h={240} />
          <Haze top={660} height={200} color="#FBE0B8" opacity={0.35} />
        </Layer>
        <Layer depth={0.75}>
          <Paving top={860} />
          <StonePine x={280} y={880} h={360} />
          <StonePine x={1650} y={880} h={320} color="#47633A" />
          {crowd ? <Passersby y={930} height={160} count={6} seed={2} /> : null}
        </Layer>
        <Layer depth={1.3} dof={0.3}>
          <ForegroundFoliage side="left" color="#22341F" />
        </Layer>
      </Camera>
    </AbsoluteFill>
  </Graded>
);

export const PantheonPiazza: React.FC<{ cam?: { from?: object; to?: object; dur?: number } }> = ({ cam = { from: { zoom: 1.0, y: 0 }, to: { zoom: 1.12, y: -30 }, dur: 360 } }) => (
  <Graded grade="golden">
    <Sfx name="wind" volume={0.2} />
    <Camera {...cam}>
      <Layer depth={0.04}>
        <Sky kind="golden" horizon={760} sunX={1560} sunY={220} />
        <GodRays x={1620} y={300} opacity={0.22} />
      </Layer>
      <Layer depth={0.2}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Insula key={i} x={-150 + i * 380} y={780} w={300} floors={3} color="#D7B48D" seed={i + 4} />
        ))}
        <Haze top={560} height={260} color="#FBE0B8" opacity={0.55} />
      </Layer>
      <Layer depth={0.55}>
        <PantheonFront x={460} y={880} w={1000} />
      </Layer>
      <Layer depth={0.8}>
        <Paving top={870} />
        <Passersby y={960} height={170} count={7} seed={5} />
      </Layer>
      <Layer depth={1.3} dof={0.3}>
        <ForegroundFoliage side="right" color="#22341F" />
      </Layer>
    </Camera>
  </Graded>
);

/** Building site: kiln, lime, workers carrying baskets, architect directing. */
export const WorksiteShot: React.FC<{ focus?: "kiln" | "mix"; cam?: { from?: object; to?: object; dur?: number }; grade?: GradeName }> = ({
  focus = "kiln",
  cam = { from: { x: -80, zoom: 1.02 }, to: { x: 80, zoom: 1.08 }, dur: 420 },
  grade = "golden",
}) => (
  <Graded grade={grade}>
    <Sfx name="wind" volume={0.2} />
    <Sfx name="sand-drag" at={20} volume={0.15} />
    <Camera {...cam}>
      <Layer depth={0.04}>
        <Sky kind="golden" horizon={720} sunX={300} sunY={260} />
      </Layer>
      <Layer depth={0.15}>
        <Hills y={700} color="#B9A89C" vesuvius />
        <Haze top={520} height={240} opacity={0.5} />
      </Layer>
      <Layer depth={0.35}>
        <Aqueduct x={-100} y={720} w={1200} h={240} color="#CDB08A" water={false} />
        <Cypress x={1300} y={740} h={220} />
        <Cypress x={1380} y={740} h={260} />
        <StonePine x={1700} y={740} h={260} />
      </Layer>
      <Layer depth={0.75}>
        <Dirt top={820} />
        <Kiln x={focus === "kiln" ? 1080 : 1400} y={860} w={360} />
        <Character x={420} y={940} height={250} costume="worker" pose="carry" prop="basket" seed={1} />
        <Character x={700} y={950} height={240} costume="worker" pose="shovel" prop="shovel" seed={3} phase={10} />
        <Character x={880} y={930} height={262} costume="architect" pose="point" seed={0} expression="thinking" talking />
      </Layer>
    </Camera>
  </Graded>
);

/** Roman study: Pompeian red walls, oil lamp, a writer at a desk. */
export const StudyShot: React.FC<{ who: "vitruvius" | "pliny"; window?: boolean }> = ({ who, window = true }) => {
  const frame = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(frame / 3) * Math.sin(frame / 7);
  return (
    <Graded grade="fresco">
      <Camera from={{ zoom: 1.0 }} to={{ zoom: 1.08 }} dur={300}>
        <Layer depth={0.3}>
          <AbsoluteFill style={{ background: "#8E3326" }} />
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 120 + i * 600, top: 160, width: 480, height: 560, border: "14px solid #D9A441", background: "#9E3B2C" }}>
              <div style={{ position: "absolute", inset: 30, border: "4px solid #2A1C14", opacity: 0.4 }} />
            </div>
          ))}
          {window ? (
            <div style={{ position: "absolute", left: 1320, top: 200, width: 420, height: 420, borderRadius: "210px 210px 0 0", overflow: "hidden", border: "16px solid #C9B391" }}>
              <svg width={420} height={420}>
                <rect width={420} height={420} fill="#F2C78A" />
                <rect y={260} width={420} height={160} fill="#3E7F9A" />
                <path d="M 120 260 L 230 140 Q 250 130 270 140 L 380 260 Z" fill="#9A8C9E" />
              </svg>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: "repeating-linear-gradient(90deg, #D8C8A6 0 60px, #C9B48D 60px 120px)" }} />
        </Layer>
        <Layer depth={0.8}>
          <div style={{ position: "absolute", left: 560, top: 720, width: 760, height: 40, background: "#6B4426", borderRadius: 6, boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }} />
          <div style={{ position: "absolute", left: 600, top: 760, width: 30, height: 200, background: "#5A3A22" }} />
          <div style={{ position: "absolute", left: 1250, top: 760, width: 30, height: 200, background: "#5A3A22" }} />
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <rect x={900} y={692} width={180} height={30} rx={4} fill="#EAD8AE" stroke="#2A1C14" strokeWidth={3} />
            <rect x={1110} y={680} width={26} height={42} rx={6} fill="#EAD8AE" stroke="#2A1C14" strokeWidth={3} />
            <rect x={1140} y={680} width={26} height={42} rx={6} fill="#E0CC9E" stroke="#2A1C14" strokeWidth={3} />
            <path d="M 700 716 Q 720 690 760 700 L 780 716 Z" fill="#8A5A30" stroke="#2A1C14" strokeWidth={3} />
            <ellipse cx={782} cy={696} rx={8 * flick} ry={14 * flick} fill="#FFC45A" />
            <circle cx={782} cy={696} r={160} fill="#FFB24A" opacity={0.16 * flick} />
          </svg>
          <Character
            x={who === "vitruvius" ? 860 : 1080}
            y={960}
            height={300}
            costume={who === "vitruvius" ? "architect" : "scholar"}
            hair={who === "vitruvius" ? "short" : "grey"}
            pose={who === "vitruvius" ? "hold" : "point"}
            prop={who === "vitruvius" ? "scroll" : "none"}
            expression={who === "vitruvius" ? "thinking" : "proud"}
            seed={who === "vitruvius" ? 2 : 4}
            facing={who === "vitruvius" ? 1 : -1}
            talking
          />
        </Layer>
      </Camera>
    </Graded>
  );
};

/** Building harbour concrete: formwork sunk in the sea, workers pouring from a platform. */
export const MarineBuildShot: React.FC<{ fill: number }> = ({ fill }) => (
  <Graded grade="sea">
    <Sfx name="river" volume={0.3} />
    <Camera from={{ x: -40, zoom: 1.03 }} to={{ x: 40, zoom: 1.1 }} dur={400}>
      <Layer depth={0.05}>
        <Sky kind="golden" horizon={HORIZON - 40} sunX={1500} sunY={240} />
      </Layer>
      <Layer depth={0.15}>
        <Hills y={HORIZON - 30} color="#A9A2A6" />
      </Layer>
      <Layer depth={0.4}>
        <Sea top={HORIZON - 40} />
        <RomanShip x={1300} y={HORIZON + 60} w={260} />
      </Layer>
      <Layer depth={0.8}>
        <Formwork x={520} y={900} w={760} h={280} fill={fill} />
        <div style={{ position: "absolute", left: 360, top: 600, width: 1100, height: 30, background: "#7A5230", border: "3px solid #2A1C14" }} />
        <Character x={560} y={600} height={210} costume="worker" pose="pour" prop="basket" seed={1} />
        <Character x={820} y={600} height={210} costume="worker" pose="carry" prop="basket" seed={2} phase={8} />
        <Character x={1100} y={600} height={210} costume="sailor" pose="push" seed={3} />
        <Character x={1330} y={600} height={220} costume="architect" pose="point" seed={0} facing={-1} expression="thinking" />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={-100} y={880} width={2200} height={300} fill="#1F5D74" opacity={0.55} />
        </svg>
      </Layer>
    </Camera>
  </Graded>
);

/* ------------------------------------------------------------------ */
/* Modern world                                                         */
/* ------------------------------------------------------------------ */

export const ModernCityShot: React.FC<{ smoke?: boolean; engineer?: boolean }> = ({ smoke = false, engineer = true }) => {
  const frame = useCurrentFrame();
  return (
    <Graded grade="lab">
      <Camera from={{ x: -40, zoom: 1.0 }} to={{ x: 40, zoom: 1.06 }} dur={360}>
        <Layer depth={0.05}>
          <Sky kind="day" horizon={700} sun={false} />
        </Layer>
        <Layer depth={0.2}>
          {Array.from({ length: 12 }).map((_, i) => {
            const h = 260 + ((i * 37) % 5) * 70;
            return (
              <div key={i} style={{ position: "absolute", left: -100 + i * 180, top: 720 - h, width: 150, height: h, background: i % 2 ? "#8D9AA8" : "#A3AEBA" }}>
                {Array.from({ length: Math.floor(h / 50) }).map((_, k) => (
                  <div key={k} style={{ position: "absolute", left: 20, right: 20, top: 20 + k * 50, height: 18, background: "#C9D6E2", opacity: 0.6 }} />
                ))}
              </div>
            );
          })}
          <Haze top={520} height={240} color="#E6EEF2" opacity={0.6} />
        </Layer>
        <Layer depth={0.5}>
          {smoke ? (
            <>
              <div style={{ position: "absolute", left: 1200, top: 340, width: 70, height: 420, background: "#7C848C", border: "3px solid #2A1C14" }} />
              <div style={{ position: "absolute", left: 1320, top: 400, width: 60, height: 360, background: "#7C848C", border: "3px solid #2A1C14" }} />
              <div style={{ position: "absolute", left: 1000, top: 560, width: 520, height: 200, background: "#9AA2AA", border: "3px solid #2A1C14" }} />
              {Array.from({ length: 14 }).map((_, i) => {
                const k = ((frame + i * 14) % 196) / 196;
                const base = i % 2 ? 1235 : 1350;
                return <div key={i} style={{ position: "absolute", left: base - 40 + k * 260, top: (i % 2 ? 330 : 390) - k * 360, width: 80 + k * 220, height: 80 + k * 220, borderRadius: 999, background: "#8C9096", opacity: (1 - k) * 0.6, filter: "blur(10px)" }} />;
              })}
            </>
          ) : (
            <>
              <div style={{ position: "absolute", left: 1100, top: 120, width: 26, height: 640, background: "#E8B23A", border: "3px solid #2A1C14" }} />
              <div style={{ position: "absolute", left: 800, top: 120, width: 700, height: 22, background: "#E8B23A", border: "3px solid #2A1C14" }} />
              <div style={{ position: "absolute", left: 1000 + Math.sin(frame / 50) * 80, top: 142, width: 4, height: 260, background: "#2A1C14" }} />
              <div style={{ position: "absolute", left: 960, top: 300, width: 300, height: 460, background: "#B9BBB7", border: "3px solid #2A1C14" }} />
            </>
          )}
        </Layer>
        <Layer depth={0.8}>
          <div style={{ position: "absolute", left: -300, right: -300, top: 860, bottom: -300, background: "#77808A" }} />
          {engineer ? <Character x={560} y={960} height={280} costume="engineer" pose="point" seed={4} expression="proud" talking /> : null}
        </Layer>
      </Camera>
    </Graded>
  );
};

/** Modern lab: window light, shelves, bench, microscope, scientists. */
export const LabShot: React.FC<{ people?: "jackson" | "mit" | "engineers"; cam?: { from?: object; to?: object; dur?: number } }> = ({ people = "mit", cam = { from: { zoom: 1.0 }, to: { zoom: 1.08 }, dur: 360 } }) => (
  <Graded grade="lab">
    <Camera {...cam}>
      <Layer depth={0.3}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #DCE5EC, #C3CFD9)" }} />
        <div style={{ position: "absolute", left: 1260, top: 140, width: 480, height: 460, background: "linear-gradient(180deg, #F4FAFF, #CFE4F2)", border: "16px solid #E9EEF2" }}>
          <div style={{ position: "absolute", left: 220, top: 0, width: 12, height: "100%", background: "#E9EEF2" }} />
          <div style={{ position: "absolute", top: 210, left: 0, width: "100%", height: 12, background: "#E9EEF2" }} />
        </div>
        <GodRays x={1500} y={300} color="#FFFFFF" opacity={0.12} />
        {[0, 1].map((r) => (
          <div key={r} style={{ position: "absolute", left: 120, top: 220 + r * 170, width: 900, height: 16, background: "#8A97A4" }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: 30 + i * 86, top: -70 - (i % 3) * 10, width: 40, height: 70 + (i % 3) * 10, borderRadius: "6px 6px 10px 10px", background: ["#9ED8F5", "#E9F2F7", "#F2C26B", "#B6E3C6"][i % 4], border: "3px solid #2A1C14", opacity: 0.9 }} />
            ))}
          </div>
        ))}
      </Layer>
      <Layer depth={0.85}>
        <div style={{ position: "absolute", left: -200, right: -200, top: 780, height: 40, background: "#2F3A4C" }} />
        <div style={{ position: "absolute", left: -200, right: -200, top: 820, bottom: -200, background: "#C9D2DA" }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(1180 600)">
            <rect x={0} y={150} width={160} height={30} fill="#3A4656" stroke="#2A1C14" strokeWidth={3} />
            <rect x={60} y={20} width={30} height={140} fill="#E9EEF2" stroke="#2A1C14" strokeWidth={3} />
            <rect x={20} y={-30} width={40} height={90} rx={8} fill="#E9EEF2" stroke="#2A1C14" strokeWidth={3} transform="rotate(-25 40 15)" />
            <rect x={30} y={110} width={90} height={14} fill="#3A4656" />
          </g>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={1460 + i * 70} y={720} width={44} height={60} rx={8} fill="#9A8F7C" stroke="#2A1C14" strokeWidth={3} />
          ))}
        </svg>
        {people === "jackson" ? (
          <>
            <Character x={560} y={960} height={300} costume="scientist" hair="long" pose="hold" prop="core" seed={4} expression="happy" talking />
            <Character x={880} y={960} height={290} costume="scientist" hair="short" pose="think" seed={1} expression="thinking" />
          </>
        ) : people === "mit" ? (
          <>
            <Character x={560} y={960} height={295} costume="scientist" hair="bun" pose="hold" prop="beaker" seed={2} expression="surprised" />
            <Character x={900} y={960} height={300} costume="scientist" hair="curly" pose="point" seed={3} expression="happy" talking />
          </>
        ) : (
          <>
            <Character x={560} y={960} height={290} costume="engineer" pose="hold" prop="tablet" seed={4} expression="happy" />
            <Character x={880} y={960} height={295} costume="scientist" hair="short" pose="point" seed={1} talking />
          </>
        )}
      </Layer>
    </Camera>
  </Graded>
);

/** Research vessel drilling a core out of a Roman harbour structure. */
export const DrillShot: React.FC<{ drill: number }> = ({ drill }) => {
  const frame = useCurrentFrame();
  return (
    <Graded grade="sea">
      <Sfx name="river" volume={0.25} />
      <Camera from={{ zoom: 1.0 }} to={{ zoom: 1.06 }} dur={300}>
        <Layer depth={0.05}>
          <Sky kind="day" horizon={500} sunX={1600} sunY={200} />
        </Layer>
        <Layer depth={0.3}>
          <Sea top={500} />
        </Layer>
        <Layer depth={0.7}>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={760} width={1920} height={320} fill="#1F5D74" opacity={0.6} />
            <rect x={400} y={840} width={1100} height={240} fill="#8C8070" stroke="#2A1C14" strokeWidth={4} />
            {Array.from({ length: 80 }).map((_, i) => (
              <ellipse key={i} cx={420 + ((i * 97) % 1060)} cy={860 + ((i * 53) % 200)} rx={8} ry={5} fill={i % 7 === 0 ? "#EDE7DA" : "#6E6558"} />
            ))}
            <path d="M 700 520 L 760 280 L 820 520" fill="none" stroke="#C0392B" strokeWidth={10} />
            <rect x={600} y={520} width={420} height={70} rx={10} fill="#E9EEF2" stroke="#2A1C14" strokeWidth={4} />
            <rect x={754} y={590} width={12} height={250 * drill + 10} fill="#5A5F66" />
            <rect x={746} y={590 + 250 * drill} width={28} height={40} fill="#8C8070" opacity={drill > 0.9 ? 1 : 0} />
            <path d={`M 560 590 Q 810 ${640 + Math.sin(frame / 10) * 4} 1060 590 L 1040 640 L 580 640 Z`} fill="#D9DEE2" stroke="#2A1C14" strokeWidth={4} />
          </svg>
          <Character x={960} y={520} height={180} costume="scientist" hair="long" pose="point" seed={4} facing={-1} talking />
        </Layer>
      </Camera>
    </Graded>
  );
};

/** Aqueduct at dusk (ending). */
export const AqueductShot: React.FC<{ draw?: number }> = ({ draw = 1 }) => (
  <Graded grade="dusk">
    <Sfx name="wind" volume={0.3} />
    <Camera from={{ x: -60, zoom: 1.0 }} to={{ x: 60, zoom: 1.08 }} dur={420}>
      <Layer depth={0.04}>
        <Sky kind="dusk" horizon={700} sunX={1400} sunY={440} />
        <GodRays x={1500} y={540} color="#FFC89A" opacity={0.2} />
      </Layer>
      <Layer depth={0.15}>
        <Hills y={720} color="#6E4E78" vesuvius={false} />
        <Haze top={560} height={240} color="#F7A98A" opacity={0.5} />
      </Layer>
      <Layer depth={0.5}>
        <Aqueduct x={-100} y={820} w={2100} h={420} draw={draw} color="#B88A6A" />
        <Cypress x={300} y={840} h={260} color="#3A3046" />
        <Cypress x={1600} y={840} h={300} color="#3A3046" />
      </Layer>
      <Layer depth={0.8}>
        <Dirt top={840} color="#6E5048" />
        <Character x={760} y={960} height={220} costume="worker" pose="walk" seed={1} />
        <Character x={980} y={960} height={210} costume="citizen" pose="walk" seed={3} phase={9} />
      </Layer>
    </Camera>
  </Graded>
);

/** Easing helper used by the episode. */
export const t01 = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
