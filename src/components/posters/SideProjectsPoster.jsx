import { Link } from "react-router-dom";
import sideProjects from "../../data/sideProjects";
import { paths } from "../../routes";
import PosterHeading from "./PosterHeading";

/**
 * 사이드 프로젝트의 핵심 기술과 구현 기능을 요약하고 상세 화면으로 연결합니다.
 * @author seulgae
 * @version 1.0, 구현 결과를 3행씩 나누어 표시
 * @see "../../data/sideProjects.js"
 * @param {object} props 카드 속성
 * @param {object} props.project 표시할 사이드 프로젝트
 * @returns {import("react").ReactElement} 사이드 프로젝트 카드
 */
function SideProjectCard({ project }) {
  const featureColumns = [project.implementations.slice(0, 3), project.implementations.slice(3)];

  return (
    <article className="project-track-card side-project-card" id={`project-${project.slug}`}>
      <header className="project-track-header">
        <div className="project-track-badges">
          <span className="project-track-period">{project.period}</span>
          <span className="project-role-badge">{project.role}</span>
        </div>
        <h3 className="project-title-heading">{project.shortTitle}</h3>
        <p className="project-track-desc">{project.description}</p>
      </header>
      <ul className="project-skill-pills side-project-skills" aria-label={`${project.shortTitle} 핵심 기술`}>
        {project.skills[0].value.split(",").map((token) => <li key={token} className="project-skill-pill">{token.trim()}</li>)}
      </ul>
      <h4 className="project-summary-heading">구현 기능</h4>
      <div className="side-project-feature-columns">
        {featureColumns.filter((groups) => groups.length > 0).map((groups) => (
          <dl key={groups[0].category} className="side-project-features">
            {groups.map((group) => (
              <div key={group.category}>
                <dt>{group.category}</dt>
                <dd>{group.result}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
      <div className="side-project-actions">
        <Link className="project-detail-link" to={paths.projectDetail(project.slug)}>
          상세 보기 <span aria-hidden="true">→</span>
        </Link>
        {project.links.map((link) => (
          <a key={link.href} className="side-project-link" href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </article>
  );
}

/**
 * 메인 포트폴리오에서 사이드 프로젝트 카드를 한 열로 배치합니다.
 * @author seulgae
 * @version 1.0, 사이드 프로젝트 카드 세로 배치
 * @see "../../data/sideProjects.js"
 * @returns {import("react").ReactElement} 사이드 프로젝트 섹션
 */
function SideProjectsPoster() {
  return (
    <section id="side-projects" className="poster-section" aria-labelledby="side-projects-poster-title">
      <PosterHeading
        index="02"
        titleId="side-projects-poster-title"
        title="Side Projects"
        helpText="홈 서버에 배포해 운영 중인 개인 프로젝트입니다. 상세 보기에서 시스템 아키텍처를 확인할 수 있습니다."
      />
      <div className="side-project-grid">
        {sideProjects.map((project) => <SideProjectCard key={project.slug} project={project} />)}
      </div>
    </section>
  );
}

export default SideProjectsPoster;
