import { useOutletContext } from "react-router-dom";
import AboutPoster from "../components/posters/AboutPoster";
import ProjectsPoster from "../components/posters/ProjectsPoster";
import SideProjectsPoster from "../components/posters/SideProjectsPoster";
import CredentialsPoster from "../components/posters/CredentialsPoster";
import "../styles/pageShell.css";
import "../styles/posters.css";

/**
 * 포트폴리오 포스터를 조립하고 사이트 설정에 따라 사이드 프로젝트를 표시합니다.
 * @author seulgae
 * @version 1.0, 공통 설정에 따른 사이드 프로젝트 표시
 * @see "../App.jsx"
 * @returns {import("react").ReactElement} 포트폴리오 홈 화면
 */
function HomePage() {
  const { showSideProjects } = useOutletContext();

  return (
    <div className="page-shell portfolio-posters">
      <AboutPoster />
      <ProjectsPoster />
      {showSideProjects && <SideProjectsPoster />}
      <CredentialsPoster showSideProjects={showSideProjects} />
    </div>
  );
}

export default HomePage;
