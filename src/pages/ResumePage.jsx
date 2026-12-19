import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import projects from "../data/projects";
import ResumeCover from "../components/resume/ResumeCover";
import ResumeCredentials from "../components/resume/ResumeCredentials";
import { CareerEntry, CareerHeader } from "../components/resume/CareerSection";
import { paths } from "../routes";
import "../styles/resume.css";

// 전체 이력서(/resume, A4 3장): 경력 첫 장에 전세사기·빌링, 마지막 장에 CloudXper와 수상·자격·학력을 배치합니다.
const RESUME_PROJECTS_ON_FIRST_PAGE = 2;
// 경력기술서(/resume/career, A4 2장): 첫 장에 전세사기만, 둘째 장에 빌링·CloudXper를 배치합니다.
const CAREER_PROJECTS_ON_FIRST_PAGE = 1;

/**
 * 프로필과 경력 데이터로 A4 이력서를 구성하고 컬러·흑백 인쇄 후 기본 모드로 돌아갑니다.
 * careerOnly이면 소개·수상·자격·학력 없이 경력기술서 두 장만 표시합니다. (/resume/career)
 * @see "../data/profile.js"
 * @param {boolean} [props.careerOnly=false] 경력기술서만 표시할지 여부
 */
function ResumePage({ careerOnly = false }) {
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
          <ResumeCover />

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

            <ResumeCredentials />
            <div className="resume-page-number">3 / 3</div>
          </section>
        </>
      )}
    </div>
  );
}

export default ResumePage;
