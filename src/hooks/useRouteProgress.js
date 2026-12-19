import { useEffect, useRef, useState } from "react";

export default function useRouteProgress(pageRef, compact) {
  const routeRef = useRef(null);
  const [activeStop, setActiveStop] = useState(-1);
  const [lastVisited, setLastVisited] = useState(-1);

  useEffect(() => {
    if (compact) return;
    const route = routeRef.current;
    const line = route.querySelector(".route-line");
    const stops = [...route.querySelectorAll(".route-stop .route-dot")];
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = line.getBoundingClientRect();
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      const readingLine = Math.max(window.innerHeight * 0.45, window.innerHeight - remaining);
      const progress = Math.min(1, Math.max(0, (readingLine - rect.top) / Math.max(1, rect.height)));
      const current = stops.findLastIndex((stop) => stop.getBoundingClientRect().top <= readingLine);
      route.style.setProperty("--route-progress", progress.toFixed(4));
      setActiveStop(current);
      setLastVisited((previous) => Math.max(previous, current));
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleUpdate);
    observer?.observe(route);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [compact]);

  // 스크롤해 내려가며 항목이 처음 화면에 들어올 때 한 번만 드러냅니다. 다시 올려도 숨기지 않습니다.
  useEffect(() => {
    const page = pageRef.current;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // 상세에서 특정 항목(#project-...)으로 돌아올 때는 스크롤 이동 중 빈 화면이 보이지 않도록 효과를 생략합니다.
    if (typeof IntersectionObserver === "undefined" || reducedMotion || window.location.hash) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.classList.add("is-revealed");
          observer.unobserve(target);
        });
      },
      { threshold: 0.15 },
    );

    page.querySelectorAll(".route-reveal").forEach((target) => {
      if (target.classList.contains("is-revealed")) return;
      // 이미 지나왔거나 첫 화면에 보이는 항목(새로고침·앵커 이동)은 바로 표시합니다.
      if (target.getBoundingClientRect().top < window.innerHeight * 0.9) target.classList.add("is-revealed");
      else observer.observe(target);
    });
    page.classList.add("is-reveal-ready");

    return () => observer.disconnect();
  }, []);

  return { routeRef, activeStop, lastVisited };
}
