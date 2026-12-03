import { cloneElement, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "../styles/projectDetailNav.css";
import ProjectDetailActions from "./ProjectDetailActions";
import sideProjects from "../data/sideProjects";
import abacusProjectDetails from "../data/abacusProjectDetails";
import { sideProjectsSlug } from "../routes";
import { getHashTarget } from "../utils/text";

const overview = { id: "overview", label: "프로젝트 소개" };
const features = { id: "features", label: "주요 기능" };
const results = { id: "results", label: "결과 및 성과" };
const jeonseSections = [overview, features, { id: "architecture", label: "시스템 아키텍처" }, { id: "cases", label: "문제 해결 사례" }, results];
const sideSections = [
  { id: "architecture", label: "공통 인프라 · 배포" },
  ...sideProjects.map(({ slug, shortTitle }) => ({ id: slug, label: shortTitle })),
];
const sectionsFor = (slug) => {
  if (slug === "jeonse-support-system") return jeonseSections;
  if (slug === sideProjectsSlug) return sideSections;
  const detail = abacusProjectDetails[slug];
  const overviewSection = detail?.overviewTitle ? { ...overview, label: detail.overviewTitle } : overview;
  return [overviewSection, features, { id: "architecture", label: detail?.navLabel ?? "시스템 구조·문제 해결 사례" }, results];
};

/**
 * 프로젝트 종류별 목차를 만들고 스크롤 위치에 맞춰 활성 항목과 뒤로가기 위치를 조정합니다.
 * @author seulgae
 * @version 1.0, 사이드 프로젝트 통합 목차 및 직접 진입 위치 연결
 * @see "./ProjectDetailActions.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.slug 프로젝트 주소 식별자
 * @param {import('react').ReactElement} props.children 상세 프로젝트 내용
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function ProjectDetailLayout({ slug, children }) {
  const sections = sectionsFor(slug);
  const { hash } = useLocation();
  const [active, setActive] = useState(sections[0].id);
  const lockUntil = useRef(0);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia?.("(max-width: 1024px)").matches ?? false);

  useEffect(() => {
    if (slug !== sideProjectsSlug) return;
    const id = getHashTarget(hash);
    const target = sections.some((section) => section.id === id) && document.getElementById(id);
    if (!target) return;
    lockUntil.current = Date.now() + 700;
    setActive(id);
    target.scrollIntoView?.({ block: "start" });
  }, [hash, sections, slug]);

  useEffect(() => {
    const query = window.matchMedia?.("(max-width: 1024px)");
    if (!query) return undefined;
    const update = () => setIsCompact(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < lockUntil.current) return;
      const trigger = window.innerWidth <= 1024 ? 160 : 130;
      let current = sections[0].id;
      sections.forEach(({ id }) => {
        if (document.getElementById(id)?.getBoundingClientRect().top <= trigger) current = id;
      });
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (end > 0 && window.scrollY >= end - 20) current = sections.at(-1).id;
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  /**
   * 목차 선택을 즉시 반영하고 해당 본문으로 이동합니다.
   * @param {import("react").MouseEvent<HTMLAnchorElement>} event 목차 클릭 이벤트
   * @param {string} id 이동할 본문 섹션 ID
   */
  const navigate = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActive(id);
    lockUntil.current = Date.now() + 700;
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#${id}`);
    target.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="project-detail-layout">
      <aside className="project-detail-sidebar">
        <p className="project-detail-nav-label">이 프로젝트</p>
        <nav aria-label="프로젝트 상세 목차">
          {sections.map(({ id, label }, index) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={(event) => navigate(event, id)}><span aria-hidden="true">0{index + 1}</span>{label}</a>)}
        </nav>
        {!isCompact && <ProjectDetailActions slug={slug} />}
      </aside>
      {cloneElement(children, { showMobileBack: isCompact })}
    </div>
  );
}
