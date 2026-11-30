import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectSummaryTable from "./ProjectSummaryTable";
import ProjectDetailActions from "./ProjectDetailActions";
import { sideProjectInfrastructure } from "../data/sideProjects";
import { paths } from "../routes";

/**
 * 사이드 프로젝트의 소개, 구현 기능, 시스템 아키텍처를 표시합니다.
 * @author seulgae
 * @version 1.0, 공통 인프라와 서비스별 차이를 비교하는 표 추가
 * @see "../data/sideProjects.js"
 * @param {object} props 상세 화면 속성
 * @param {object} props.project 표시할 사이드 프로젝트
 * @param {boolean} [props.showMobileBack=false] 모바일 하단 탐색 버튼 표시 여부
 * @returns {import("react").ReactElement} 사이드 프로젝트 상세 화면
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
              <p>{group.detail}</p>
              <p><strong>구현 결과</strong> · {group.result}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <p className="project-case-kicker">03 · ARCHITECTURE</p>
        <div className="project-case-section-heading"><PosterHeading titleId="architecture-title" title="시스템 아키텍처" helpText="구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다." /></div>
        <p>{sideProjectInfrastructure.overview}</p>
        <table className="project-info-table side-project-infrastructure">
          <caption>공통 인프라와 서비스별 차이</caption>
          <thead>
            <tr>
              <th scope="col">구분</th>
              <th scope="col">슬개기술연구소</th>
              <th scope="col">슬개오디세이</th>
            </tr>
          </thead>
          <tbody>
            {sideProjectInfrastructure.comparison.map(({ label, lab, odyssey }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{lab}</td>
                <td>{odyssey}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <InlineProjectArchitecture slug={project.slug} label="전체 시스템 구성" figureIds={project.architectureFigures} showHelp={false} />
      </section>
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
