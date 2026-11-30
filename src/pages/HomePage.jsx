import { useOutletContext } from "react-router-dom";
import AboutPoster from "../components/posters/AboutPoster";
import ProjectsPoster from "../components/posters/ProjectsPoster";
import SideProjectsPoster from "../components/posters/SideProjectsPoster";
import CredentialsPoster from "../components/posters/CredentialsPoster";
import "../styles/pageShell.css";
import "../styles/posters.css";

/**
 * 포트폴리오 포스터를 조립하고 버튼으로 사이드 프로젝트를 펼치거나 접습니다.
 * @author seulgae
 * @version 1.0, 사이드 프로젝트 ON/OFF 버튼 추가
 * @see "../App.jsx"
 * @returns {import("react").ReactElement} 포트폴리오 홈 화면
 */
function HomePage() {
  const { showSideProjects, setShowSideProjects } = useOutletContext();

  return (
    <div className="page-shell portfolio-posters">
      <AboutPoster />
      <ProjectsPoster />
      <button
        type="button"
        className="side-project-link side-project-toggle"
        aria-expanded={showSideProjects}
        aria-controls={showSideProjects ? "side-projects" : undefined}
        onClick={() => setShowSideProjects((visible) => !visible)}
      >
        사이드 프로젝트 <span aria-hidden="true">{showSideProjects ? "ON" : "OFF"}</span>
      </button>
      {showSideProjects && <SideProjectsPoster />}
      <CredentialsPoster showSideProjects={showSideProjects} />
    </div>
  );
}

export default HomePage;
