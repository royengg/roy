import { useEffect, useState, type RefObject } from "react";

type ProjectScrollSliderProps = {
  viewportRef: RefObject<HTMLDivElement | null>;
  viewportId: string;
  axis: "horizontal" | "vertical";
  label: string;
};

export function ProjectScrollSlider({ viewportRef, viewportId, axis, label }: ProjectScrollSliderProps) {
  const horizontal = axis === "horizontal";
  const [scroll, setScroll] = useState({ offset: 0, max: 0 });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const syncScroll = () => {
      const size = horizontal ? viewport.clientWidth : viewport.clientHeight;
      const total = horizontal ? viewport.scrollWidth : viewport.scrollHeight;
      const position = horizontal ? viewport.scrollLeft : viewport.scrollTop;
      const max = size > 0 ? Math.max(0, total - size) : 0;
      const offset = Math.max(0, Math.min(max, Math.round(position)));

      setScroll((previous) =>
        previous.offset === offset && previous.max === max ? previous : { offset, max },
      );
    };
    const observer = new ResizeObserver(syncScroll);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    viewport.addEventListener("scroll", syncScroll, { passive: true });

    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", syncScroll);
    };
  }, [horizontal, viewportRef]);

  if (scroll.max === 0) return null;

  function scrollTo(position: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (horizontal) viewport.scrollLeft = position;
    else viewport.scrollTop = position;
  }

  const previousKey = horizontal ? "ArrowLeft" : "ArrowUp";
  const nextKey = horizontal ? "ArrowRight" : "ArrowDown";

  return (
    <input
      className="project-scroll-slider"
      data-axis={axis}
      type="range"
      min={0}
      max={scroll.max}
      value={scroll.offset}
      aria-label={label}
      aria-controls={viewportId}
      aria-orientation={axis}
      aria-valuetext={`${Math.round((scroll.offset / scroll.max) * 100)}%`}
      onChange={(event) => {
        const offset = event.currentTarget.valueAsNumber;
        setScroll({ ...scroll, offset });
        scrollTo(offset);
      }}
      onKeyDown={(event) => {
        if (event.key !== previousKey && event.key !== nextKey) return;
        event.preventDefault();
        scrollTo(scroll.offset + (event.key === previousKey ? -48 : 48));
      }}
    />
  );
}
