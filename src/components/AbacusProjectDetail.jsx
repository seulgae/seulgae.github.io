import { Fragment } from "react";
import { Link } from "react-router-dom";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectRelatedPosts from "./ProjectRelatedPosts";
import ProjectSummaryTable from "./ProjectSummaryTable";
import ProjectDetailActions from "./ProjectDetailActions";
import { paths } from "../routes";
import abacusProjectDetails from "../data/abacusProjectDetails";

/**
 * 애버커스 프로젝트의 담당 업무, 아키텍처와 개선 결과를 표시합니다.
 * @author seulgae
 * @version 1.1, 프로젝트별 문장과 그림 배치를 데이터 파일로 분리
 * @see "../data/projects.js"
 * @see "../data/abacusProjectDetails.js"
 * @param {object} props 컴포넌트 속성
 * @param {object} props.project 프로젝트 정보
 * @param {boolean} [props.showMobileBack=false] 모바일 하단 뒤로가기 표시 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function AbacusProjectDetail({ project, showMobileBack = false }) {
  const detail = abacusProjectDetails[project.slug];

  return (
    <article className="project-detail-page project-case-page">
      <Link className="project-detail-back" to={paths.projectAnchor(project.slug)}>← 프로젝트 목록</Link>
      <header className="project-detail-header">
        <p className="project-detail-eyebrow">BILLING SERVICE · 운영 및 개선</p>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
        <dl className="project-detail-meta">
          <div><dt>소속</dt><dd>{project.affiliation}</dd></div>
          <div><dt>기간</dt><dd>{project.period}</dd></div>
          <div><dt>역할</dt><dd>{project.role}</dd></div>
        </dl>
      </header>

      <ProjectSummaryTable project={project} metrics={detail.metrics} />

      <section className="project-case-section" id="overview" aria-labelledby="overview-title">
        <p className="project-case-kicker">01 · OVERVIEW</p><h2 id="overview-title">{detail.overviewTitle}</h2>
        {detail.overview.map((line) => <p key={line}>{line}</p>)}
      </section>

      <section className="project-case-section" id="features" aria-labelledby="features-title">
        <p className="project-case-kicker">02 · FEATURES</p><h2 id="features-title">주요 기능</h2>
        <div className="project-case-service-areas">
          {detail.features.map((feature) => <div key={feature.title}><h3>{feature.title}</h3>{feature.paragraphs.map((line) => <p key={line}>{line}</p>)}</div>)}
        </div>
      </section>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <p className="project-case-kicker">03 · ARCHITECTURE</p>
        <div className="project-case-section-heading"><PosterHeading titleId="architecture-title" title={detail.sectionTitle} helpText="구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다." /></div>
        <div className="project-case-studies" id="cases">{project.achievements.map((achievement, index) => {
          const context = detail.cases[achievement.title];
          return <Fragment key={achievement.title}>
            {context.figureBefore && <InlineProjectArchitecture slug={project.slug} label={context.figureBefore.label} figureIds={context.figureBefore.figureIds} showHelp={false} />}
            <article className="project-case-study">
            <header><span>CASE 0{index + 1} · {context.label}</span><h3>{context.title}</h3></header>
            {context.figureInside && <InlineProjectArchitecture slug={project.slug} label={context.figureInside.label} figureIds={context.figureInside.figureIds} showHelp={false} />}
            <div className="project-case-step"><h4>발생한 문제</h4>{context.problem.map((line) => <p key={line}>{line}</p>)}</div>
            <div className="project-case-step"><h4>해결 과정</h4>
              <ProjectRelatedPosts layout="actions" posts={achievement.relatedPosts} />
              {context.actions.map((line) => <p key={line}>{line}</p>)}
            </div>
            {context.note && <p className="project-case-note">{context.note}</p>}
            <div className="project-case-outcome"><h4>개선 결과</h4><p>{achievement.result}</p></div>
          </article></Fragment>;
        })}</div>
      </section>

      <section className="project-case-section" id="results" aria-labelledby="results-title">
        <p className="project-case-kicker">04 · RESULTS</p><h2 id="results-title">결과 및 성과</h2>
        <ul className="project-detail-results">{project.achievements.map((achievement) => <li key={achievement.title}><h3>{achievement.title}</h3><p>{achievement.result}</p></li>)}</ul>
      </section>
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
