import { Fragment } from "react";
import { Link } from "react-router-dom";
import BillingBatchComparison from "./BillingBatchComparison";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectRelatedPosts from "./ProjectRelatedPosts";
import ProjectDetailActions from "./ProjectDetailActions";
import { ProjectStackInventory } from "./TechnologyInventory";
import { paths } from "../routes";
import { projectCases } from "../data/projects";
import abacusProjectDetails from "../data/abacusProjectDetails";

/**
 * 애버커스 프로젝트의 담당 업무, 아키텍처와 개선 결과를 표시합니다.
 * @see "../data/projects.js"
 * @see "../data/abacusProjectDetails.js"
 * @param {object} props.project 프로젝트 정보
 * @param {boolean} [props.showMobileBack=false] 모바일 하단 뒤로가기 표시 여부
 */
export default function AbacusProjectDetail({ project, showMobileBack = false }) {
  const detail = abacusProjectDetails[project.slug];

  return (
    <article className="project-detail-page project-case-page">
      <Link className="project-detail-back" to={paths.projectStop(project.slug)}>← 경력 타임라인</Link>
      <header className="project-detail-header">
        <h1>{project.title}</h1>
        <p className="project-detail-meta-line">{project.affiliation} · {project.period} · {project.role}</p>
      </header>

      <section className="project-case-section" id="overview" aria-labelledby="overview-title">
        <p className="project-case-kicker">01 · OVERVIEW</p><h2 id="overview-title">{detail.overviewTitle}</h2>
        {project.description && <p><strong>{project.description}</strong></p>}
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
        <div className="project-case-section-heading">
          <PosterHeading titleId="architecture-title" title={detail.sectionTitle} helpText={!Object.values(detail.cases).some((item) => item.figureBefore || item.figureInside) ? undefined : "구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다."} />
        </div>
        <div className="project-case-studies" id="cases">{projectCases(project).map((achievement, index) => {
          const context = detail.cases[achievement.caseId];
          return <Fragment key={achievement.caseId}>
            {context.figureBefore && <InlineProjectArchitecture slug={project.slug} label={context.figureBefore.label} figureIds={context.figureBefore.figureIds} showHelp={false} />}
            <article className="project-case-study" id={`case-${index + 1}`}>
            <header><span>CASE 0{index + 1} · {context.label}</span><h3>{achievement.title}</h3></header>
            {context.figureInside && <InlineProjectArchitecture slug={project.slug} label={context.figureInside.label} figureIds={context.figureInside.figureIds} showHelp={false} />}
            <div className="project-case-step"><h4>발생한 문제</h4>{context.problem.map((line) => <p key={line}>{line}</p>)}</div>
            {context.rationale && (
              <div className="project-case-step"><h4>Chunk 방식을 선택한 이유</h4><p>{context.rationale}</p></div>
            )}
            <div className="project-case-step"><h4>해결 과정</h4>
              <ProjectRelatedPosts layout="actions" posts={achievement.relatedPosts} />
              {context.actions.map((line) => <p key={line}>{line}</p>)}
            </div>
            {achievement.caseId === "billing-batch" && <BillingBatchComparison />}
            {context.recovery && (
              <div className="project-case-step"><h4>운영 배치 실행과 재처리</h4><p>{context.recovery}</p></div>
            )}
            {context.note && <p className="project-case-note">{context.note}</p>}
            <div className="project-case-outcome"><h4>개선 결과</h4><p>{achievement.result}</p></div>
          </article></Fragment>;
        })}</div>
      </section>

      <ProjectStackInventory stack={project} number="04" />
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
