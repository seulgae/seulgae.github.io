import { useOutletContext } from "react-router-dom";
import AboutPoster from "../components/posters/AboutPoster";
import ProjectsPoster from "../components/posters/ProjectsPoster";
import SideProjectsPoster from "../components/posters/SideProjectsPoster";
import CredentialsPoster from "../components/posters/CredentialsPoster";
import BusStop from "../components/bus/BusStop";
import "../styles/pageShell.css";
import "../styles/posters.css";
import "../styles/bus.css";

/**
 * 포트폴리오 홈 — 릴리스 노트 형태의 "버스 노선"으로 섹션을 잇습니다.
 *   - 맨 위 원(허브)에서 왼쪽 세로선(버스)이 내려가고, 섹션마다 정류장 노드가 달립니다.
 *   - 노드에서 가지선이 섹션 카드로 이어지며, 화면에 들어올 때 노드가 켜집니다. (BusStop, bus.css)
 *   - 사이드 프로젝트는 설정이 켜졌을 때만 정류장이 생깁니다.
 * @author seulgae
 * @version 2.0, 릴리스 노트 형태(버스 노선)로 개편
 * @see "../App.jsx"
 * @returns {import("react").ReactElement} 포트폴리오 홈 화면
 */
function HomePage() {
  const { showSideProjects } = useOutletContext();

  return (
    <div className="page-shell portfolio-posters portfolio-bus">
      <div className="bus-hub" aria-hidden="true">
        <span className="bus-hub-circle"><b>gth</b><em>portfolio</em></span>
        <span className="bus-hub-caption">RELEASE · BACKEND</span>
      </div>
      <BusStop no="00" label="About"><AboutPoster /></BusStop>
      <BusStop no="01" label="Projects"><ProjectsPoster /></BusStop>
      {showSideProjects && <BusStop no="02" label="Side"><SideProjectsPoster /></BusStop>}
      <BusStop no={showSideProjects ? "03" : "02"} label="Credentials"><CredentialsPoster showSideProjects={showSideProjects} /></BusStop>
      <div className="bus-end" aria-hidden="true"><i /></div>
    </div>
  );
}

export default HomePage;
