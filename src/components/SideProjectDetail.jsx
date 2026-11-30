import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectSummaryTable from "./ProjectSummaryTable";
import ProjectDetailActions from "./ProjectDetailActions";
import { paths } from "../routes";

/**
 * 사이드 프로젝트 상세. 경력 상세와 같은 머리말·요약 표·구역 형식을 쓰되,
 * 성과 대신 소개 · 구현 기능(분야별) · 시스템 아키텍처 세 구역으로 구성합니다.
 */
export default function SideProjectDetail({ project, showMobileBack = false }) {
  return (
    <article className="project-detail-page project-case-page">
      <Link className="project-detail-back" to={paths.projectAnchor(project.slug)}>← 프로젝트 목록</Link>
      <header className="project-detail-header">
        <p className="project-detail-eyebrow">{project.eyebrow}</p>
        <h1>{project.title}</h1>
        <p>{project.lead}</p>
        <dl className="project-detail-meta">
          <div><dt>구분</dt><dd>개인 프로젝트</dd></div>
          <div><dt>기간</dt><dd>{project.period}</dd></div>
          <div><dt>역할</dt><dd>{project.role}</dd></div>
        </dl>
      </header>

      <ProjectSummaryTable project={project} />

      <section className="project-case-section" id="overview" aria-labelledby="overview-title">
        <p className="project-case-kicker">01 · OVERVIEW</p><h2 id="overview-title">프로젝트 소개</h2>
        {project.overview.map((line, index) => index === 0 ? <p key={line}><strong>{line}</strong></p> : <p key={line}>{line}</p>)}
        <p className="side-project-detail-links">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <FiArrowUpRight aria-hidden="true" /></a>
          ))}
        </p>
      </section>

      <section className="project-case-section" id="features" aria-labelledby="features-title">
        <p className="project-case-kicker">02 · FEATURES</p><h2 id="features-title">구현 기능</h2>
        <div className="project-case-service-areas">
          {project.implementations.map((group) => (
            <div key={group.category}>
              <h3>{group.category}</h3>
              <ul className="side-project-feature-list">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
        {project.sharedNote && <p className="project-case-note">{project.sharedNote}</p>}
      </section>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <p className="project-case-kicker">03 · ARCHITECTURE</p>
        <div className="project-case-section-heading"><PosterHeading titleId="architecture-title" title="시스템 아키텍처" helpText="구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다." /></div>
        <p>{project.architectureNote}</p>
        <InlineProjectArchitecture slug={project.slug} label="전체 시스템 구성" figureIds={project.architectureFigures} showHelp={false} />
      </section>
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
