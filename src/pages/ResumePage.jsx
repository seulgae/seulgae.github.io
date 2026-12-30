import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { careerPages, resumePages } from "../data/resumeCareer";
import ResumeCover from "../components/resume/ResumeCover";
import ResumeCredentials from "../components/resume/ResumeCredentials";
import profile from "../data/profile";
import { CareerCompany } from "../components/resume/CareerSection";
import { paths } from "../routes";
import "../styles/resume.css";

const pageLabels = {
  career: ["경력기술서 첫 장", "경력기술서 둘째 장"],
  resume: ["이력서 첫 장", "이력서 두 번째 장"],
};

/**
 * 프로필과 경력 데이터로 A4 이력서를 구성하고 컬러·흑백 인쇄 후 기본 모드로 돌아갑니다.
 * careerOnly이면 소개·수상·자격·학력 없이 경력기술서 두 장만 표시합니다. (/resume/career)
 * @see "../data/profile.js"
 * @param {boolean} [props.careerOnly=false] 경력기술서만 표시할지 여부
 */
function ResumePage({ careerOnly = false }) {
  const labels = careerOnly ? pageLabels.career : pageLabels.resume;
  const pages = careerOnly ? careerPages.map((entries) => [entries]) : resumePages;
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
          <span>A4 2장으로 인쇄하거나 PDF로 저장할 수 있습니다.</span>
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

      {pages.map((companies, index) => {
        return (
          <section
            key={labels[index]}
            className={`resume-paper resume-career-page${index === 0 ? " resume-career-first-page" : ""}${careerOnly ? " resume-career-only-page" : ""}`}
            aria-label={labels[index]}
          >
            {index === 0 && !careerOnly && (
              <section className="resume-profile" aria-label="프로필">
                <ResumeCover />
              </section>
            )}
            {(careerOnly || index === 0) && (
              <header className="resume-career-label">
                <h2>경력기술서</h2>
                <span>총 경력 {profile.careerSummary}</span>
              </header>
            )}
            {companies.map((entries) => (
              <CareerCompany key={entries[0].project.slug} entries={entries} />
            ))}
            {!careerOnly && index === pages.length - 1 && <ResumeCredentials />}
            <div className="resume-page-number">{index + 1} / {pages.length}</div>
          </section>
        );
      })}
    </div>
  );
}

export default ResumePage;
