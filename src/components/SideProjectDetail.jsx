import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import ArchitectureDiagrams from "./ArchitectureDiagrams";
import ProjectSummaryTable from "./ProjectSummaryTable";
import ProjectDetailActions from "./ProjectDetailActions";
import sideProjects, { sideProjectInfrastructure } from "../data/sideProjects";
import { paths, sideProjectsSlug } from "../routes";

/**
 * 서비스의 역할과 구현 결과를 표시하고 서비스 전용 구성도로 연결합니다.
 * @author seulgae
 * @version 1.0, 상세 화면에서 운영 서비스를 열고 닫는 체험 창 추가
 * @see "../data/sideProjects.js"
 * @param {object} props 서비스 상세 속성
 * @param {object} props.project 표시할 사이드 프로젝트
 * @returns {import("react").ReactElement} 서비스 상세 섹션
 */
function SideProjectService({ project }) {
  const titleId = `${project.slug}-title`;
  const previewId = `${project.slug}-preview`;
  const previewLink = project.links.find((link) => link.preview);
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <section className="project-case-section" id={project.slug} aria-labelledby={titleId}>
      <h2 id={titleId}>{project.shortTitle}</h2>
      <p>{project.description}</p>
      <dl className="project-detail-meta">
        <div><dt>기간</dt><dd>{project.period}</dd></div>
        <div><dt>역할</dt><dd>{project.role}</dd></div>
      </dl>
      {project.overview.map((line) => <p key={line}>{line}</p>)}
      <div className="side-project-detail-links">
        {project.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label} <FiArrowUpRight aria-hidden="true" />
          </a>
        ))}
        {previewLink && (
          <button
            type="button"
            className="side-project-link side-project-preview-toggle"
            aria-expanded={previewOpen}
            aria-controls={previewOpen ? previewId : undefined}
            onClick={() => setPreviewOpen((open) => !open)}
          >
            {previewOpen ? "체험 창 닫기" : "이 페이지에서 체험하기"}
          </button>
        )}
      </div>
      {previewOpen && previewLink && (
        <div id={previewId} className="side-project-preview">
          <p>창이 열리지 않거나 로그인이 필요한 경우 서비스 바로가기를 이용해 주세요.</p>
          <iframe
            title={`${project.shortTitle} 서비스 체험`}
            src={previewLink.href}
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts"
          />
        </div>
      )}

      <ProjectSummaryTable project={project} />

      <h3>구현 기능</h3>
      <div className="project-case-service-areas">
        {project.implementations.map((group) => (
          <div key={group.category}>
            <h4>{group.category}</h4>
            <p>{group.detail}</p>
            <p><strong>구현 결과</strong> · {group.result}</p>
          </div>
        ))}
      </div>

      <div className="project-inline-architecture">
        <ArchitectureDiagrams slug={project.slug} figureIds={project.architectureFigures} showContext={false} showHelp={false} />
      </div>
    </section>
  );
}

/**
 * 공통 운영 구조를 한 번 설명하고 연구소와 오디세이의 상세 섹션을 함께 표시합니다.
 * @author seulgae
 * @version 1.0, 통합 상세 구성과 서비스 이름 표기 통일
 * @see "../data/sideProjects.js"
 * @param {object} props 상세 화면 속성
 * @param {boolean} [props.showMobileBack=false] 모바일 하단 탐색 버튼 표시 여부
 * @returns {import("react").ReactElement} 사이드 프로젝트 통합 상세 화면
 */
export default function SideProjectDetail({ showMobileBack = false }) {
  return (
    <article className="project-detail-page project-case-page side-project-detail">
      <Link className="project-detail-back" to={paths.section(sideProjectsSlug)}>← 프로젝트 목록</Link>
      <header className="project-detail-header">
        <p className="project-detail-eyebrow">SIDE PROJECTS</p>
        <h1>{sideProjectInfrastructure.title}</h1>
        <p>{sideProjects.map(({ shortTitle }) => shortTitle).join(" · ")}의 공통 배포 구조와 서비스별 구현을 정리했습니다.</p>
      </header>

      <section className="project-case-section" id="architecture" aria-labelledby="architecture-title">
        <h2 id="architecture-title">공통 인프라 · 배포</h2>
        <p>{sideProjectInfrastructure.overview}</p>
        <p>{sideProjectInfrastructure.stack}</p>
        <table className="project-info-table side-project-infrastructure">
          <caption>서비스별 운영 구성 비교</caption>
          <thead>
            <tr>
              <th scope="col">구분</th>
              {sideProjects.map((project) => <th key={project.slug} scope="col">{project.shortTitle}</th>)}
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
        <div className="project-inline-architecture">
          <ArchitectureDiagrams slug={sideProjectsSlug} figureIds={sideProjectInfrastructure.figureIds} showContext={false} />
        </div>
      </section>

      {sideProjects.map((project) => <SideProjectService key={project.slug} project={project} />)}
      {showMobileBack && <ProjectDetailActions slug={sideProjectsSlug} />}
    </article>
  );
}
