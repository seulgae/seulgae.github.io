import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectSummaryTable from "./ProjectSummaryTable";
import ProjectDetailActions from "./ProjectDetailActions";
import { paths } from "../routes";

/**
 * 사이드 프로젝트 상세. 경력 프로젝트 상세(JeonseProjectDetail)와 같은 다섯 구역
 * (소개 · 주요 기능 · 시스템 아키텍처 · 문제 해결 사례 · 결과)을 sideProjects.js 데이터로 그립니다.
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

      <ProjectSummaryTable project={project} metrics={project.metrics} />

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
        <p className="project-case-kicker">02 · FEATURES</p><h2 id="features-title">주요 기능</h2>
        <div className="project-case-service-areas">
          {project.features.map((feature) => (
            <div key={feature.title}><h3>{feature.title}</h3>{feature.lines.map((line) => <p key={line}>{line}</p>)}</div>
          ))}
        </div>
        <ol className="project-case-workflow" aria-label={`${project.shortTitle} 이용 흐름`}>
          {project.workflow.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <p className="project-case-kicker">03 · ARCHITECTURE</p>
        <div className="project-case-section-heading"><PosterHeading titleId="architecture-title" title="시스템 아키텍처" helpText="구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다." /></div>
        <p>{project.architectureNote}</p>
        <InlineProjectArchitecture slug={project.slug} label="전체 시스템 구성" figureIds={project.architectureFigures} showHelp={false} />
      </section>

      <section className="project-case-section" id="cases" aria-labelledby="cases-title">
        <p className="project-case-kicker">04 · PROBLEM SOLVING</p><h2 id="cases-title">주요 문제 해결 사례</h2>
        <div className="project-case-studies">{project.achievements.map((achievement, index) => (
          <article className="project-case-study" key={achievement.title}>
            <header><span>CASE 0{index + 1}</span><h3>{achievement.title}</h3></header>
            <div className="project-case-step"><h4>발생한 문제</h4>{achievement.problem.map((line) => <p key={line}>{line}</p>)}</div>
            <div className="project-case-step"><h4>해결 과정</h4>{achievement.detail.split("\n").map((line) => <p key={line}>{line}</p>)}</div>
            <div className="project-case-outcome"><h4>개선 결과</h4><p>{achievement.result}</p></div>
          </article>
        ))}</div>
      </section>

      <section className="project-case-section" id="results" aria-labelledby="results-title">
        <p className="project-case-kicker">05 · RESULTS</p><h2 id="results-title">결과 및 성과</h2>
        <ul className="project-detail-results">{project.achievements.map((achievement) => <li key={achievement.title}><h3>{achievement.title}</h3><p>{achievement.result}</p></li>)}</ul>
      </section>
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
