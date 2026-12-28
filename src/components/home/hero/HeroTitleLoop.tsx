"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { cancelFrame, frame, motion, useInView, useMotionValue, wrap } from "motion/react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { heroProfessionalTitles } from "@/lib/content/hero-content";

const DRIFT = -22; // CSS pixels per second
const EDGE_FADE =
  "linear-gradient(to right, transparent, #000 14%, #000 86%, transparent)";

type Drag = {
  id: number;
  x: number;
  started: number;
  time: number;
  moved: boolean;
};

export function HeroTitleLoop() {
  const button = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLSpanElement>(null);
  const width = useRef(0);
  const speed = useRef(DRIFT);
  const drag = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);
  const x = useMotionValue(0);
  const visible = useInView(button);
  const autoplay = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const [playOverride, setPlayOverride] = useState<boolean | null>(null);
  const playing = playOverride ?? autoplay;

  useLayoutEffect(() => {
    const titles = group.current!;
    const measure = () => {
      const nextWidth = titles.getBoundingClientRect().width;
      if (!nextWidth) return;
      if (width.current) {
        x.set(x.get() * nextWidth / width.current);
      } else if (button.current!.clientWidth < nextWidth * 0.8) {
        // On phones, start with the first title centered under the name.
        x.set((nextWidth - titles.firstElementChild!.getBoundingClientRect().width) / 2);
      }
      width.current = nextWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(titles);
    return () => observer.disconnect();
  }, [x]);

  // The copies on either side make a full title group's displacement invisible.
  const move = useCallback((distance: number) => {
    const half = width.current / 2;
    if (half) x.set(wrap(-half, half, x.get() + distance));
  }, [x]);

  useEffect(() => {
    if (!visible || !playing) return;
    const tick = ({ delta }: { delta: number }) => {
      if (drag.current) return;
      speed.current = DRIFT + (speed.current - DRIFT) * Math.exp(-delta / 360);
      move(speed.current * delta / 1000);
    };
    frame.update(tick, true);
    return () => cancelFrame(tick);
  }, [move, playing, visible]);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    ignoreClick.current = false;
    speed.current = DRIFT;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      started: event.timeStamp,
      time: event.timeStamp,
      moved: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    const distance = event.clientX - pointer.x;
    if (!pointer.moved && Math.abs(distance) < 5) return;
    const velocity = distance * 1000 / Math.max(8, event.timeStamp - pointer.time);
    speed.current = Math.max(-800, Math.min(800, velocity));
    move(distance);
    pointer.moved = true;
    pointer.x = event.clientX;
    pointer.time = event.timeStamp;
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    ignoreClick.current = pointer.moved || event.timeStamp - pointer.started > 300;
    if (!playing || event.type !== "pointerup" || event.timeStamp - pointer.time > 80) {
      speed.current = DRIFT;
    }
    drag.current = null;
  }

  return (
    <button
      ref={button}
      type="button"
      aria-label={`${heroProfessionalTitles.join(", ")}. ${playing ? "Pause" : "Play"} scrolling`}
      className="-my-2.5 w-full min-w-0 max-w-[38rem] cursor-grab select-none rounded-md py-2.5 active:cursor-grabbing focus-visible:outline-offset-2 [touch-action:pan-y_pinch-zoom] [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent]"
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onClick={(event) => {
        if (event.detail && ignoreClick.current) return;
        speed.current = DRIFT;
        setPlayOverride(!playing);
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? 64 : -64);
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none flex justify-center overflow-hidden"
        style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}
      >
        <motion.span className="flex shrink-0 whitespace-nowrap" style={{ x }}>
          {[0, 1, 2].map((copy) => (
            <span key={copy} ref={copy === 1 ? group : undefined} className="flex items-center">
              {heroProfessionalTitles.map((title) => (
                <span key={title} className="relative px-5">
                  {title}
                  <span className="absolute right-0 top-1/2 size-1 -translate-y-1/2 translate-x-1/2 rounded-full bg-current opacity-60" />
                </span>
              ))}
            </span>
          ))}
        </motion.span>
      </span>
    </button>
  );
}
