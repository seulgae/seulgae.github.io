import { flushSync } from "react-dom";
import { useEffect, useRef, useState } from "react";

const assemblyPieces = [
  "[data-piece]",
  ".summary-company > header",
  ".summary-project li",
  ".summary-project > a",
  ".summary-work > h2",
  ".summary-records > h2",
  ".summary-record",
  ".route-intro > .route-intro-copy",
  ".route-intro-topics > div",
  ".route-stop-copy",
  ".route-stop-reference",
  ".route-photo-thumb",
  ".route-entry-copy > *",
].join(", ");

export default function useRouteView() {
  const pageRef = useRef(null);
  const [compact, setCompact] = useState(false);
  const routeScroll = useRef(0);
  const animations = useRef([]);

  function toggleSummary() {
    const page = pageRef.current;
    const edge = page.querySelector(".route-topbar").getBoundingClientRect().bottom;
    const canAnimate = typeof page.animate === "function" &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // 실제 요소의 위치만 보간합니다. 글자와 이미지는 처음부터 최종 크기로 그립니다.
    function visiblePieces() {
      return [...page.querySelectorAll(assemblyPieces)]
        .map((element) => ({ element, rect: element.getBoundingClientRect() }))
        .filter(({ rect }) => rect.height > 0 && rect.bottom > edge && rect.top < window.innerHeight);
    }

    const origins = new Map();
    if (canAnimate) {
      for (const { element, rect } of visiblePieces()) {
        if (element.dataset.piece) origins.set(element.dataset.piece, rect);
      }
    }
    animations.current.forEach((animation) => animation.cancel());
    if (!compact) routeScroll.current = window.scrollY;
    flushSync(() => setCompact(!compact));
    window.scrollTo({ top: compact ? routeScroll.current : 0, behavior: "instant" });
    if (!canAnimate) return;

    const travel = Math.min(96, window.innerWidth * .12);
    animations.current = visiblePieces().map(({ element, rect }, index) => {
      const origin = origins.get(element.dataset.piece);
      const direction = index % 2 ? 1 : -1;
      const x = origin ? origin.left - rect.left : direction * travel;
      const y = origin ? origin.top - rect.top : 28;
      return element.animate([
        { transform: `translate(${x}px, ${y}px)`, opacity: origin ? .8 : 0 },
        { transform: `translate(${x * .45 + direction * 18}px, ${y * .45 - 10}px)`, offset: .35 },
        { transform: "none", opacity: 1 },
      ], {
        duration: 540,
        delay: Math.min(index, 8) * 16,
        easing: "cubic-bezier(.22,.72,.2,1)",
        fill: "backwards",
      });
    });
  }

  useEffect(() => () => {
    animations.current.forEach((animation) => animation.cancel());
  }, []);

  return { pageRef, compact, toggleSummary };
}
