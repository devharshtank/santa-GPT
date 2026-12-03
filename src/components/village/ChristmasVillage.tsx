"use client";

import { useEffect, useRef, useState } from "react";
import { At, PixelStage } from "@/components/game/PixelStage";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { CoffeeElf } from "@/components/support/CoffeeElf";
import {
  GIFT_PALETTES,
  candyCane,
  elf,
  giftBox,
  groundSnow,
  hillsFar,
  hillsNear,
  moon,
  pineTree,
  reindeer,
  santaHouse,
  sleighSprite,
  snowman,
  sparkle,
  workshopBuilding,
  wreath,
  xmasTree,
} from "@/lib/pixel/sprites";
import { sfx } from "@/lib/game/audio";
import { CHARACTER_NAMES, JOKES, SKY, countdownLabel, daysToChristmas, timeOfDayFor, type Character, type TimeOfDay } from "@/lib/game/village";
import { GlobeSnow } from "./GlobeSnow";
import { SantaCharacter } from "./SantaCharacter";
import { Tappable } from "./Tappable";

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 53 + 11) % 252,
  y: (i * 29 + 3) % 52,
  d: ((i * 7) % 20) / 10,
}));

const BULB = ["#c62828", "#ffd23f", "#8ecae6", "#2e9d52"];

function Lights({ x, y, count, step = 4, offset = 0 }: { x: number; y: number; count: number; step?: number; offset?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <At key={i} x={x + i * step} y={y + (i % 2)} z={9} className="anim-bulb" style={{ ["--d" as string]: `${((i + offset) % 4) * 0.35}s` }}>
          <div className="h-[2px] w-[2px]" style={{ background: BULB[(i + offset) % 4], boxShadow: `0 0 2px ${BULB[(i + offset) % 4]}` }} />
        </At>
      ))}
    </>
  );
}

function Glow({ x, y, w, h, d = 0 }: { x: number; y: number; w: number; h: number; d?: number }) {
  return (
    <At x={x} y={y} z={8} className="anim-glow" style={{ ["--d" as string]: `${d}s` }}>
      <div style={{ width: w, height: h, background: "#ffe9a0", boxShadow: "0 0 4px #ffe9a0" }} />
    </At>
  );
}

export function ChristmasVillage({
  decor,
  resumePhase,
  onStart,
  onContinue,
}: {
  decor: string[];
  resumePhase: string | null;
  onStart: () => void;
  onContinue: () => void;
}) {
    const has = (id: string) => decor.includes(id);
  const [now, setNow] = useState(() => new Date());
  const [manualTod, setManualTod] = useState<TimeOfDay | null>(null);
  const [speech, setSpeech] = useState<{ who: Character; text: string } | null>(null);
  const taps = useRef<Record<Character, number>>({ santa: 0, reindeer: 0, snowman: 0, elf: 0 });
  const speechTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => {
      clearInterval(id);
      if (speechTimer.current) clearTimeout(speechTimer.current);
    };
  }, []);
  const tod = manualTod ?? timeOfDayFor(now);
  const night = tod === "night";
  const days = daysToChristmas(now);
  /** Plays the character's sound and shows its next joke for a few seconds. */
  const tap = (who: Character) => {
    sfx(who === "santa" ? "hoho" : who === "reindeer" ? "jingle" : who === "elf" ? "giggle" : "boing");
    const list = JOKES[who];
    const text = list[taps.current[who]++ % list.length];
    setSpeech({ who, text });
    if (speechTimer.current) clearTimeout(speechTimer.current);
    speechTimer.current = setTimeout(() => setSpeech(null), 5000);
  };
  return (
    <section className="mx-auto w-full max-w-6xl" aria-label="Santa's Village">
      <div className="px-panel relative overflow-hidden !p-0">
        <PixelStage interactive w={256} h={144} label="A snowy pixel-art Christmas village with Santa's house, the workshop, a decorated tree, a snowman and reindeer">
          {/* sky bands */}
          <div className="absolute inset-0" style={{ background: SKY[tod] }} />
          {night && has("aurora") && (
            <>
              <At x={0} y={4} z={1} className="anim-aurora">
                <div style={{ width: 256, height: 14, background: "linear-gradient(90deg, transparent, #2e9d52 25%, #8ecae6 55%, #b388ff 80%, transparent)" }} />
              </At>
              <At x={0} y={18} z={1} className="anim-aurora" style={{ animationDelay: "-3s" }}>
                <div style={{ width: 256, height: 8, background: "linear-gradient(90deg, transparent, #8ecae6 30%, #2e9d52 60%, transparent)" }} />
              </At>
            </>
          )}
          {!night && (
            <At x={214} y={10} z={1}>
              <div style={{ width: 12, height: 12, background: "#ffd23f", boxShadow: "0 0 0 2px #ffe9a0, 0 0 8px 3px #ffe9a0" }} />
            </At>
          )}
          {night && STARS.map((s, i) => (
            <At key={i} x={s.x} y={s.y} z={1} className="anim-twinkle" style={{ ["--d" as string]: `${s.d}s`, ["--t" as string]: `${1.6 + (i % 3) * 0.7}s` }}>
              <div className="bg-snow" style={{ width: i % 5 === 0 ? 2 : 1, height: i % 5 === 0 ? 2 : 1 }} />
            </At>
          ))}
                    {night && (
            <At x={214} y={10} z={1}>
              <Sprite sprite={moon} />
            </At>
          )}
          {/* shooting stars */}
          {night && (
            <>
          <At x={200} y={6} z={2} className="anim-shooting" style={{ ["--d" as string]: "2s", ["--t" as string]: "9s" }}>
            <Sprite sprite={sparkle} frame={1} />
          </At>
          <At x={140} y={2} z={2} className="anim-shooting" style={{ ["--d" as string]: "7s", ["--t" as string]: "13s" }}>
            <Sprite sprite={sparkle} frame={0} />
          </At>
          {has("gold_pile") && (
            <At x={60} y={8} z={2} className="anim-shooting" style={{ ["--d" as string]: "4s", ["--t" as string]: "8s" }}>
                            <Sprite sprite={sparkle} frame={1} />
            </At>
          )}
            </>
          )}
          {/* flying sleigh with reindeer */}
          <At x={0} y={36} z={3} className="anim-sleigh">
            <div className="relative h-[20px] w-[70px]">
              <Sprite sprite={sleighSprite} className="absolute left-0 top-0" />
              <Sprite sprite={reindeer} flip animate duration={0.5} className="absolute top-[2px]" style={{ left: 38, transform: "scaleX(-1) scale(0.8)" }} />
            </div>
          </At>

          {/* landscape */}
          <At x={0} y={48} z={2}>
            <Sprite sprite={hillsFar} />
          </At>
          <At x={0} y={62} z={3}>
            <Sprite sprite={hillsNear} />
          </At>
          <At x={0} y={84} z={4}>
            <Sprite sprite={groundSnow} />
          </At>

          {/* background trees */}
          {[ [72, 62], [88, 66], [176, 62], [246, 66] ].map(([x, y]) => (
            <At key={`${x}${y}`} x={x} y={y} z={5}>
              <Sprite sprite={pineTree} />
            </At>
          ))}
          {has("bonus_trees") &&
            [ [-4, 70], [58, 70], [100, 62] ].map(([x, y]) => (
              <At key={`b${x}`} x={x} y={y} z={5}>
                <Sprite sprite={pineTree} />
              </At>
            ))}

          {/* Santa's house */}
          <At x={12} y={46} z={6}>
            <Sprite sprite={santaHouse} label="Santa's house" />
          </At>
          <Glow x={21} y={70} w={8} h={8} />
          <Glow x={43} y={70} w={8} h={8} d={1.2} />
          {[0, 1, 2].map((i) => (
            <At key={i} x={46} y={44} z={7} className="anim-smoke" style={{ ["--d" as string]: `${i * 1.05}s` }}>
              <div className="bg-snow" style={{ width: 4 - i, height: 4 - i, opacity: 0.85 }} />
            </At>
          ))}
          {has("wreath") && (
            <At x={32} y={73} z={8}>
              <Sprite sprite={wreath} />
            </At>
          )}
          {has("lights") && <Lights x={13} y={58} count={10} step={4} />}
          <Lights x={14} y={84} count={9} step={4} offset={2} />

          {/* Workshop */}
          <At x={192} y={44} z={6}>
            <Sprite sprite={workshopBuilding} label="Santa's Christmas workshop" />
          </At>
          <Glow x={201} y={69} w={9} h={9} d={0.6} />
          <Glow x={234} y={69} w={9} h={9} d={1.8} />
          <Lights x={194} y={64} count={13} step={4} offset={1} />

          {/* centre path props */}
          <At x={158} y={70} z={7}>
            <Sprite sprite={xmasTree} animate duration={1.4} scale={1} label="Christmas tree with blinking lights" />
          </At>
          {has("star") && (
            <At x={160} y={62} z={9}>
              <Sprite sprite={sparkle} animate duration={1} />
            </At>
          )}
                    {has("tree_gifts") &&
            [ [146, 88, 1], [172, 90, 3] ].map(([x, y, p]) => (
              <At key={`t${x}`} x={x} y={y} z={8}>
                <Sprite sprite={giftBox} frame={0} palette={GIFT_PALETTES[p % GIFT_PALETTES.length]} />
              </At>
            ))}
          <At x={76} y={94} z={8}>
            <Tappable label="Snowman: tap to hear a joke" anim="anim-wiggle-once" onTap={() => tap("snowman")}>
              <Sprite sprite={snowman} label="Snowman" />
            </Tappable>
          </At>
          {has("snow_family") && (
            <At x={28} y={102} z={8}>
              <Tappable label="Snowman friend: tap to hear a joke" anim="anim-wiggle-once" onTap={() => tap("snowman")}>
                <Sprite sprite={snowman} label="Snowman friend" />
              </Tappable>
            </At>
          )}
          <At x={96} y={96} z={8}>
            <Tappable label="Reindeer: tap to hear a joke" onTap={() => tap("reindeer")}>
              <Sprite sprite={reindeer} animate duration={1.2} label="Reindeer" />
            </Tappable>
          </At>
          <At x={140} y={100} z={8}>
            <Tappable label="Elf: tap to hear a joke" onTap={() => tap("elf")}>
              <Sprite sprite={elf} animate duration={1} label="Elf" />
            </Tappable>
          </At>
          {has("elf_helper") && (
            <At x={204} y={104} z={8}>
              <Tappable label="Helper elf: tap to hear a joke" onTap={() => tap("elf")}>
                <Sprite sprite={elf} animate duration={1.2} flip label="Helper elf" />
              </Tappable>
            </At>
          )}
          <At x={118} y={92} z={9}>
            <Tappable label="Santa: tap to hear a Ho Ho Ho" anim="anim-wiggle-once" onTap={() => tap("santa")}>
              <SantaCharacter bubble />
            </Tappable>
          </At>

          {/* gifts */}
          {[ [104, 116, 0], [120, 119, 1], [88, 120, 2], [138, 117, 3], [152, 112, 4] ].map(([x, y, p]) => (
            <At key={`${x}${y}`} x={x} y={y} z={10}>
              <Sprite sprite={giftBox} frame={0} palette={has("gold_pile") && p % 2 === 0 ? { A: "#ffd23f", a: "#d99a1a" } : GIFT_PALETTES[p % GIFT_PALETTES.length]} />
            </At>
          ))}
          {has("candy") &&
            [ [64, 100], [176, 100] ].map(([x, y]) => (
              <At key={`c${x}`} x={x} y={y} z={9}>
                <Sprite sprite={candyCane} />
              </At>
            ))}

          {/* foreground pines */}
          <At x={2} y={106} z={11}>
            <Sprite sprite={pineTree} />
          </At>
          <At x={238} y={108} z={11}>
            <Sprite sprite={pineTree} />
          </At>
        </PixelStage>

        {/* swirling, mixed snow over the whole scene */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <GlobeSnow count={60} />
        </div>

        {/* title overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-[5%] z-30 text-center">
          <h2 className="font-pixel text-lg text-snow sm:text-3xl md:text-4xl" style={{ textShadow: "3px 3px 0 #c62828, 6px 6px 0 #1b1f2e" }}>
            SANTA GPT
          </h2>
          <p className="font-pixel mt-1 text-[0.45rem] text-gold sm:mt-3 sm:text-xs" style={{ textShadow: "2px 2px 0 #1b1f2e" }}>
            SANTA&apos;S VILLAGE
          </p>
          <p className="font-pixel mt-1 text-[0.4rem] text-snow sm:mt-2 sm:text-[0.65rem]" style={{ textShadow: "2px 2px 0 #c62828" }}>
            {countdownLabel(days)}
          </p>
        </div>

                {/* joke from a tapped character */}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-30 flex justify-center" role="status" aria-live="polite">
          {speech && (
            <p className="px-panel max-w-md !border-4 px-3 py-2 text-xs font-bold leading-snug sm:text-base">
              <span className="font-pixel mr-2 text-[0.5rem] text-christmas sm:text-[0.6rem]">{CHARACTER_NAMES[speech.who].toUpperCase()}</span>
              {speech.text}
            </p>
          )}
        </div>
        {/* centred start button */}
        <div className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
          <PixelButton tone="gold" onClick={onStart} className="anim-pulse whitespace-nowrap !px-5 !py-3 !text-xs sm:!px-8 sm:!py-5 sm:!text-lg">
            Secret Santa
          </PixelButton>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 px-3 text-center">
                <PixelButton tone="ice" size="sm" aria-pressed={night} onClick={() => setManualTod(night ? "day" : "night")}>
          {night ? "Switch to daytime" : "Switch to night"}
        </PixelButton>
        {resumePhase && (
          <PixelButton tone="cream" size="sm" onClick={onContinue}>
            {resumePhase === "gifts" ? "Back to your gifts" : "Continue your quest"}
          </PixelButton>
        )}
        <p className="max-w-xl text-sm font-medium text-cream">
          Five short quests. Santa&apos;s AI workshop builds personal gift ideas that fit your budget. Nothing to pay, nothing to unlock.
        </p>
      </div>

      <div className="mt-8 px-3">
        <CoffeeElf />
      </div>
    </section>
  );
}
