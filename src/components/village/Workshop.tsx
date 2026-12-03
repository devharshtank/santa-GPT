"use client";

import { At, PixelStage } from "@/components/game/PixelStage";
import { Sprite } from "@/components/game/Sprite";
import { magicMachine, workshopInterior, giftBox, GIFT_PALETTES } from "@/lib/pixel/sprites";
import { SantaCharacter } from "./SantaCharacter";
import { ElfCharacter } from "./ElfCharacter";
import { Snowfall } from "@/components/game/Snowfall";

/** Interior of Santa's workshop. `active` makes the machine sparkle and presents ride the belt. */
export function Workshop({ active }: { active: boolean }) {
  return (
    <div className="px-panel overflow-hidden !p-0">
      <PixelStage w={160} h={90} label={active ? "Santa's workshop, the magic machine is running" : "Santa's workshop"}>
        <At x={0} y={0}>
          <Sprite sprite={workshopInterior} />
        </At>
        {/* gently falling snow seen through the window */}
        <At x={14} y={12} className="h-[22px] w-[26px] overflow-hidden">
          <div className="relative h-[22px] w-[26px]">
            <Snowfall count={8} fall="26px" />
          </div>
        </At>
        <At x={58} y={22} z={2}>
          <Sprite sprite={magicMachine} animate={active} frame={0} duration={0.5} label="Magic gift machine" />
        </At>
        {active && (
          <>
            {[0, 1, 2].map((i) => (
              <At key={i} x={64 + i * 10} y={14} z={3} className="anim-smoke" style={{ ["--d" as string]: `${i * 0.9}s` }}>
                <div className="h-[3px] w-[3px] bg-snow" />
              </At>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <At key={`s${i}`} x={72 + i * 6} y={34 + (i % 2) * 4} z={4} className="anim-twinkle" style={{ ["--d" as string]: `${i * 0.25}s`, ["--t" as string]: "0.8s" }}>
                <div className="h-[2px] w-[2px] bg-gold" />
              </At>
            ))}
          </>
        )}
        <At x={46} y={67} z={3} className={active ? "anim-bob" : ""}>
          <Sprite sprite={giftBox} scale={0.5} frame={0} palette={GIFT_PALETTES[1]} />
        </At>
        <At x={104} y={66} z={3}>
          <Sprite sprite={giftBox} scale={0.5} frame={0} palette={GIFT_PALETTES[2]} />
        </At>
        <At x={22} y={52} z={3}>
          <SantaCharacter />
        </At>
        <At x={122} y={56} z={3}>
          <ElfCharacter />
        </At>
      </PixelStage>
    </div>
  );
}
