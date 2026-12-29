import { ProjectStackInventory } from "./TechnologyInventory";
import { Link } from "react-router-dom";
import InlineProjectArchitecture from "./InlineProjectArchitecture";
import PosterHeading from "./posters/PosterHeading";
import ProjectRelatedPosts from "./ProjectRelatedPosts";
import ProjectDetailActions from "./ProjectDetailActions";
import { paths } from "../routes";
import { projectCases } from "../data/projects";
import { jeonseCases } from "../data/projectCases";

const securityPostOrder = [
  "claude-assisted-security-remediation", "cwe-79-xss-remediation", "cwe-476-null-dereference",
  "cwe-330-489-dead-code-removal", "cwe-209-error-message-exposure",
  "cwe-615-sensitive-comments",
];

/**
 * 전세사기 피해자 관리 시스템의 담당 업무, 아키텍처, 개선 사례와 결과를 표시합니다.
 * @param {object} props.project 프로젝트 정보
 * @param {boolean} [props.showMobileBack=false] 모바일 하단 뒤로가기 표시 여부
 */
export default function JeonseProjectDetail({ project, showMobileBack = false }) {
  return (
    <article className="project-detail-page project-case-page">
      <Link className="project-detail-back" to={paths.projectStop(project.slug)}>← 경력 타임라인</Link>
      <header className="project-detail-header">
        <h1>{project.title}</h1>
        <p className="project-detail-meta-line">{project.affiliation} · {project.period} · {project.role}</p>
      </header>

      <section className="project-case-section" id="overview" aria-labelledby="overview-title">
        <p className="project-case-kicker">01 · OVERVIEW</p><h2 id="overview-title">프로젝트 소개</h2>
        <p><strong>{project.description}</strong></p>
        <p>대민·행정 서비스의 기능 개선과 운영을 맡아 조회 지연, 보안 취약점, 망간 데이터 연계 문제를 해결했습니다.</p>
      </section>

      <section className="project-case-section" id="features" aria-labelledby="features-title">
        <p className="project-case-kicker">02 · FEATURES</p><h2 id="features-title">주요 기능</h2>
        <div className="project-case-service-areas">
          <div><h3>인터넷망 · 피해 신청</h3>
            <p>신청자는 계약서 등 증빙을 등록하고 접수·조사·심의 진행 상황을 확인합니다.</p>
          </div>
          <div><h3>업무망 · 조사와 심의</h3>
            <p>광역시·도가 접수 건을 조사하고 국토교통부 위원회가 심의·의결합니다.</p>
          </div>
          <div><h3>인터넷망 · 결정문 발급</h3>
            <p>신청자는 본인 확인 후 결정문을 조회하고 출력합니다.</p>
          </div>
          <div><h3>지원기관 · 결정 진위 확인</h3>
            <p>승인된 기관 사용자는 성명과 결정번호로 경정·철회가 반영된 최종 결과를 확인합니다.</p>
          </div>
        </div>
        <ol className="project-case-workflow" aria-label="피해 신청 및 행정 처리 흐름">
          {["피해 신청", "광역시·도 접수·조사", "국토부 위원회 심의·의결", "결정문 조회·출력"].map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <p className="project-case-kicker">03 · ARCHITECTURE</p>
        <div className="project-case-section-heading"><PosterHeading titleId="architecture-title" title="시스템 아키텍처" helpText="구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다." /></div>
        <InlineProjectArchitecture slug={project.slug} label="전체 시스템 구성" figureIds={["public-network"]} showHelp={false} />
      </section>

      <section className="project-case-section" id="cases" aria-labelledby="cases-title">
        <p className="project-case-kicker">04 · PROBLEM SOLVING</p><h2 id="cases-title">주요 문제 해결 사례</h2>
        <div className="project-case-studies">{projectCases(project).map((achievement, index) => {
          const context = jeonseCases[achievement.caseId];
          const isSecurity = achievement.caseId === "security";
          return (
            <article className="project-case-study" id={`case-${index + 1}`} key={achievement.caseId}>
              <header><span>CASE 0{index + 1}</span><h3>{achievement.title}</h3></header>
              {achievement.architectureSlug && <InlineProjectArchitecture slug={achievement.architectureSlug} label={achievement.architectureLabel} figureIds={achievement.architectureFigures} showHelp={false} />}
              <div className="project-case-step"><h4>발생한 문제</h4>{context.problem.map((line) => <p key={line}>{line}</p>)}</div>
              <div className="project-case-step"><h4>해결 과정</h4>
                <ProjectRelatedPosts layout="actions" featuredFirst={isSecurity} posts={isSecurity ? [...achievement.relatedPosts].sort((a, b) => securityPostOrder.indexOf(a.slug) - securityPostOrder.indexOf(b.slug)) : achievement.relatedPosts} />
                {achievement.detail.split("\n").map((line) => <p key={line}>{line}</p>)}
              </div>
              {context.note && <p className="project-case-note">{context.note}</p>}
              <div className="project-case-outcome"><h4>개선 결과</h4><p>{achievement.result}</p></div>
            </article>
          );
        })}</div>
      </section>

      <ProjectStackInventory stack={project} number="05" />
      {showMobileBack && <ProjectDetailActions slug={project.slug} />}
    </article>
  );
}
