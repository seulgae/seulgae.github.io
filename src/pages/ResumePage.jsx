import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import profile from "../data/profile";
import projects from "../data/projects";
import education from "../data/education";
import awards from "../data/awards";
import { useVisibleLicenses } from "../hooks/useVisibleLicenses";
import { assetUrl } from "../utils/text";
import { paths } from "../routes";
import "../styles/resume.css";

// 전체 이력서(/resume, A4 3장): 경력 첫 장에 전세사기·빌링, 마지막 장에 CloudXper와 수상·자격·학력을 배치합니다.
const RESUME_PROJECTS_ON_FIRST_PAGE = 2;
// 경력기술서(/resume/career, A4 2장): 첫 장에 전세사기만, 둘째 장에 빌링·CloudXper를 배치합니다.
const CAREER_PROJECTS_ON_FIRST_PAGE = 1;

/**
 * 이력서에 프로젝트의 역할, 사용 기술, 주요 성과를 한 항목으로 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../data/projects.js"
 * @param {object} props 컴포넌트 속성
 * @param {object} props.project 경력 프로젝트 정보
 * @param {number} props.number 이력서에서의 표시 순서
 * @param {boolean} [props.includeTools=false] 개발 도구 포함 여부
 * @param {boolean} [props.showAllAchievements=false] hideInResume 성과까지 모두 표시할지 여부 (경력기술서 전용 화면)
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function CareerEntry({ project, number, includeTools = false, showAllAchievements = false }) {
  const stack = project.skills
    .filter((group) => includeTools || group.label !== "개발 도구")
    .map((group) => group.value)
    .join(", ")
    .split(",")
    .map((token) => token.trim())
    .join(" · ");
  return (
    <article className="resume-career-entry">
      <div className="resume-career-title">
        <span className="resume-career-number">{String(number).padStart(2, "0")}</span>
        <h3>{project.title}</h3>
      </div>
      <div className="resume-career-meta">
        <strong>{project.company}</strong>
        <span>{project.period}</span>
        <span>{project.role}{project.team ? ` | ${project.team}` : ""}</span>
      </div>
      <p className="resume-career-stack"><strong>STACK</strong><span>{stack}</span></p>
      <p className="resume-career-description">{project.description}</p>
      <div className="resume-career-key-result">
        <strong>KEY RESULT</strong><p>{project.resumeKeyResult || project.achievements[0]?.result}</p>
      </div>
      <ul className="resume-career-achievements">
        {project.achievements.filter((achievement) => showAllAchievements || !achievement.hideInResume).map((achievement) => (
          <li key={achievement.title}>
            <h4>{achievement.title}</h4>
            <p>{achievement.detail}</p>
            <p className="resume-career-result"><span aria-hidden="true">→ </span>{achievement.result}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * 경력기술서 머리말(이름·생년월일·총 경력)과 경력 사항 제목을 표시합니다.
 * @author seulgae
 * @version 1.1, 전체 이력서와 경력기술서 전용 화면에서 함께 사용
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function CareerHeader() {
  return (
    <>
      <header className="resume-career-header">
        <h2>경력기술서</h2>
        <p className="resume-career-person"><strong>{profile.name}</strong><span>Developer</span></p>
        <p className="resume-career-person-meta">생년월일 {profile.birthDate.replaceAll("-", ".")}<span aria-hidden="true"> | </span>총 경력 {profile.careerSummary.replace(/^약\s*/, "")}</p>
      </header>
      <h2 className="resume-work-title" id="resume-work-title">WORK EXPERIENCE <span>경력 사항</span></h2>
    </>
  );
}

/**
 * 프로필과 경력 데이터로 A4 이력서를 구성하고 컬러·흑백 인쇄 후 기본 모드로 돌아갑니다.
 * careerOnly이면 소개·수상·자격·학력 없이 경력기술서 두 장만 표시합니다. (/resume/career)
 * @author seulgae
 * @version 1.1, 경력기술서 단독 출력 경로 추가
 * @see "../data/profile.js"
 * @param {object} props 컴포넌트 속성
 * @param {boolean} [props.careerOnly=false] 경력기술서만 표시할지 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function ResumePage({ careerOnly = false }) {
  const licenses = useVisibleLicenses();
  const cover = profile.resumeCover;
  const [printMode, setPrintMode] = useState("color");

  useEffect(() => {
    const resetPrintMode = () => setPrintMode("color");
    window.addEventListener("afterprint", resetPrintMode);
    return () => window.removeEventListener("afterprint", resetPrintMode);
  }, []);

  /**
   * 선택한 출력 모드를 화면에 적용한 뒤 브라우저 인쇄 창을 엽니다.
   * @param {"color"|"monochrome"} mode 인쇄 색상 모드
   */
  const printResume = (mode) => {
    flushSync(() => setPrintMode(mode));
    window.print();
  };

  return (
    <div className="resume-print-page" data-print-mode={printMode}>
      <div className="resume-print-toolbar">
        <div>
          <strong>{careerOnly ? "출력용 경력기술서" : "출력용 이력서"}</strong>
          <span>
            {careerOnly
              ? "경력기술서만 A4 2장으로 정리했습니다. 인쇄하거나 PDF로 저장할 수 있습니다."
              : "소개와 경력기술서를 A4 3장으로 정리했습니다. 인쇄하거나 PDF로 저장할 수 있습니다."}
          </span>
        </div>
        <div className="resume-print-actions">
          <button
            type="button"
            className="resume-print-button"
            onClick={() => printResume("color")}
          >
            인쇄하기
          </button>
          <button
            type="button"
            className="resume-print-button resume-print-button-monochrome"
            onClick={() => printResume("monochrome")}
          >
            흑백으로 인쇄
          </button>
          <Link className="resume-print-button resume-print-button-career" to={careerOnly ? paths.resume : paths.resumeCareer}>
            {careerOnly ? "전체 이력서 보기" : "경력기술서만 보기"}
          </Link>
        </div>
      </div>

      {careerOnly ? (
        <>
          <section className="resume-paper resume-career-page" aria-label="경력기술서 첫 장">
            <CareerHeader />
            {projects.slice(0, CAREER_PROJECTS_ON_FIRST_PAGE).map((project, index) => (
              <CareerEntry key={project.slug} project={project} number={index + 1} showAllAchievements />
            ))}
            <footer className="resume-page-number">1 / 2</footer>
          </section>
          <section className="resume-paper resume-career-page page-break" aria-label="경력기술서 둘째 장">
            {projects.slice(CAREER_PROJECTS_ON_FIRST_PAGE).map((project, index) => (
              <CareerEntry key={project.slug} project={project} number={CAREER_PROJECTS_ON_FIRST_PAGE + index + 1} includeTools showAllAchievements />
            ))}
            <footer className="resume-page-number">2 / 2</footer>
          </section>
        </>
      ) : (
        <>
          <section className="resume-paper resume-cover" aria-label="이력서 첫 장">
            <header className="resume-cover-header">
              <div className="resume-cover-identity">
                <p className="resume-cover-eyebrow">Wise Developer</p>
                <h1>{profile.name}</h1>
                <div className="resume-cover-message">
                  <p className="resume-cover-tagline">{cover.tagline}</p>
                  <p className="resume-cover-role">{cover.role}</p>
                </div>
              </div>
              <div className="resume-cover-portrait-frame">
                <img className="resume-cover-portrait" src={assetUrl(cover.image)}
                  alt={`${profile.name} 증명사진`} width="160" height="214" />
              </div>
            </header>

            <dl className="resume-cover-meta">
              <div><dt>BIRTH</dt><dd>{profile.birthDate.replaceAll("-", ".")}</dd></div>
              <div><dt>EXPERIENCE</dt><dd>{profile.careerSummary.replace(/^약\s*/, "")}</dd></div>
              <div><dt>PORTFOLIO</dt><dd><a href={profile.links.portfolio}>{profile.links.portfolio.replace(/^https?:\/\//, "")}</a></dd></div>
            </dl>

            <section className="resume-cover-section" aria-labelledby="resume-about-title">
              <h2 id="resume-about-title">ABOUT</h2>
              <h3>{cover.heading}</h3>
              <div className="resume-cover-prose">
                {cover.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>

            <section className="resume-cover-section resume-cover-stack" aria-labelledby="resume-stack-title">
              <h2 id="resume-stack-title">TECH STACK</h2>
              <dl>
                {cover.techStack.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </section>
            <footer className="resume-page-number">1 / 3</footer>
          </section>

          <section className="resume-paper resume-career-page page-break" aria-label="이력서 두 번째 장">
            <CareerHeader />
            {projects.slice(0, RESUME_PROJECTS_ON_FIRST_PAGE).map((project, index) => (
              <CareerEntry key={project.slug} project={project} number={index + 1} />
            ))}
            <footer className="resume-page-number">2 / 3</footer>
          </section>

          <section className="resume-paper resume-career-page resume-credentials-page page-break" aria-label="이력서 세 번째 장">
            {projects.slice(RESUME_PROJECTS_ON_FIRST_PAGE).map((project, index) => (
              <CareerEntry key={project.slug} project={project} number={RESUME_PROJECTS_ON_FIRST_PAGE + index + 1} includeTools />
            ))}

            <section className="resume-record-section resume-awards" aria-labelledby="resume-awards-title">
              <h2 id="resume-awards-title">AWARDS</h2>
              {awards.map((item) => (
                <article className="resume-record-entry" key={item.id}>
                  <div className="resume-record-title"><h3>{item.title}</h3><span>{item.date}</span></div>
                  <p>{item.description}</p>
                </article>
              ))}
            </section>

            <div className="resume-credentials-grid">
              <section className="resume-record-section" aria-labelledby="resume-certification-title">
                <h2 id="resume-certification-title">CERTIFICATION</h2>
                {licenses.map((item) => (
                  <article className="resume-record-entry" key={item.id}>
                    <div className="resume-record-title"><h3>{item.title}</h3><span>{item.date}</span></div>
                    <p>{item.description}</p>
                  </article>
                ))}
              </section>
              <section className="resume-record-section" aria-labelledby="resume-education-title">
                <h2 id="resume-education-title">EDUCATION</h2>
                {education.map((item) => (
                  <article className="resume-record-entry" key={item.id}>
                    <div className="resume-record-title"><h3>{item.degree}</h3><span>{item.period}</span></div>
                    <p>{item.school} · {item.summary}</p>
                  </article>
                ))}
              </section>
            </div>

            <footer className="resume-portfolio-footer">
              <strong>PORTFOLIO</strong>
              <a href={profile.links.portfolio}>{profile.links.portfolio.replace(/^https?:\/\//, "")}</a>
              <span>{profile.name} · {profile.role}</span>
            </footer>
            <div className="resume-page-number">3 / 3</div>
          </section>
        </>
      )}
    </div>
  );
}

export default ResumePage;
