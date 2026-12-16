import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiGithub, FiMail, FiPrinter } from "react-icons/fi";
import RouteStop from "../components/route/RouteStop";
import RouteTopbar from "../components/route/RouteTopbar";
import homeStops from "../data/homeStops";
import profile from "../data/profile";
import { paths } from "../routes";
import "../styles/route.css";

function HomePage() {
  const [background, work, goal] = profile.intro.split("\n\n");
  const pageRef = useRef(null);
  const routeRef = useRef(null);
  const [activeStop, setActiveStop] = useState(-1);
  const [lastVisited, setLastVisited] = useState(-1);

  useEffect(() => {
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
  }, []);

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

  return (
    <div className="route-page" ref={pageRef}>
      <RouteTopbar />

      <main className="route-main">
        <section className="route-intro" aria-labelledby="route-title">
          <h1 id="route-title" className="route-title">
            {profile.resumeCover.tagline}<br />{" "}
            {profile.resumeCover.role} {profile.name}입니다.
          </h1>
          {background.split("\n").map((line) => <p key={line} className="route-intro-copy">{line}</p>)}
          <div className="route-intro-topics route-reveal">
            <div>
              <p className="route-intro-label">주요 작업 방식</p>
              <h2>문제의 원인을 분석하고, 개선 효과를 검증합니다.</h2>
              <p className="route-intro-copy">{work}</p>
            </div>
            <div>
              <p className="route-intro-label">커리어 최종 목표</p>
              <h2>서비스의 성능과 안정성을 높이는 시니어 백엔드 엔지니어</h2>
              <p className="route-intro-copy">{goal}</p>
            </div>
          </div>
        </section>
        <div className="route-line-wrap" ref={routeRef}>
          <span className="route-line" aria-hidden="true"><span className="route-line-fill" /></span>
          {homeStops.map((stop, index) => (
            <RouteStop key={stop.id} {...stop} current={index === activeStop} visited={index <= lastVisited} />
          ))}
          <div className="route-end route-reveal" aria-hidden="true">
            <span className="route-end-mark" />
          </div>
        </div>
        <section id="contact" className="route-contact-bar route-reveal" aria-label="연락처와 이력서">
          <a href={`mailto:${profile.email}`}><FiMail aria-hidden="true" />{profile.email}</a>
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
            <FiGithub aria-hidden="true" />GitHub (@seulgae)<FiArrowUpRight aria-hidden="true" />
          </a>
          <Link to={paths.resume}><FiPrinter aria-hidden="true" />출력용 이력서 (A4)</Link>
        </section>
        <nav className="route-more route-reveal" aria-label="전체 자료">
          <Link to={paths.release}>릴리스 전체 보기</Link>
          <Link to={paths.old}>기존 포트폴리오</Link>
        </nav>
      </main>
    </div>
  );
}

export default HomePage;
