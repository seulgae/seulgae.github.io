import { useOutletContext } from "react-router-dom";
import AboutPoster from "../../components/posters/AboutPoster";
import ProjectsPoster from "../../components/posters/ProjectsPoster";
import SideProjectsPoster from "../../components/posters/SideProjectsPoster";
import "../../styles/pageShell.css";
import "../../styles/posters.css";

/**
 * 개편 전 포트폴리오(/old) — 포스터를 조립하고 사이트 설정에 따라 사이드 프로젝트를 표시합니다.
 * @author seulgae
 * @version 1.1, 새 홈(/) 개편으로 /old 경로로 이동
 * @see "../../App.jsx"
 * @returns {import("react").ReactElement} 포트폴리오 홈 화면
 */
function OldHomePage() {
  const { showSideProjects } = useOutletContext();

  return (
    <div className="page-shell portfolio-posters">
      <AboutPoster />
      <ProjectsPoster />
      {showSideProjects && <SideProjectsPoster />}
    </div>
  );
}

export default OldHomePage;
