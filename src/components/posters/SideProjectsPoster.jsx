import { Link } from "react-router-dom";
import sideProjects from "../../data/sideProjects";
import { paths } from "../../routes";
import PosterHeading from "./PosterHeading";

/**
 * 메인 포트폴리오의 Side Projects 포스터.
 * Project Experience 카드(project-track-card)와 같은 구성으로 기간·역할·요약 성과·상세 보기를 보여주고,
 * 저장소·서비스 링크를 함께 둡니다.
 */
function SideProjectCard({ project }) {
  return (
    <article className="project-track-card side-project-card" id={`project-${project.slug}`}>
      <header className="project-track-header">
        <div className="project-track-badges">
          <span className="project-track-badge primary">Side Project</span>
          <span className="project-track-period">{project.period}</span>
          <span className="project-role-badge">{project.role}</span>
        </div>
        <h3 className="project-title-heading">{project.shortTitle}</h3>
        <p className="project-track-desc">{project.description}</p>
      </header>
      <ul className="project-skill-pills side-project-skills" aria-label={`${project.shortTitle} 핵심 기술`}>
        {project.skills[0].value.split(",").map((token) => <li key={token} className="project-skill-pill">{token.trim()}</li>)}
      </ul>
      <h4 className="project-summary-heading">요약 성과</h4>
      <ul className="project-summary-results" aria-label="대표 성과">
        {project.achievements.map((achievement) => (
          <li key={achievement.title} className="project-achievement-card">
            <strong>{achievement.title}</strong>
            <span>{achievement.result}</span>
          </li>
        ))}
      </ul>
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

function SideProjectsPoster() {
  return (
    <section id="side-projects" className="poster-section" aria-labelledby="side-projects-poster-title">
      <PosterHeading
        index="02"
        titleId="side-projects-poster-title"
        title="Side Projects"
        helpText="직접 기획·개발하고 홈 서버에 배포해 운영한 개인 프로젝트입니다. 상세 보기에서 주요 기능, 아키텍처와 문제 해결 사례를 확인할 수 있습니다."
      />
      <div className="side-project-grid">
        {sideProjects.map((project) => <SideProjectCard key={project.slug} project={project} />)}
      </div>
    </section>
  );
}

export default SideProjectsPoster;
