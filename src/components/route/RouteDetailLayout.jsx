import { Outlet } from "react-router-dom";
import RouteTopbar from "./RouteTopbar";
import { siteConfig } from "../../siteConfig";
import "../../styles/route.css";
import "../../styles/routeDetail.css";

/**
 * 프로젝트 상세를 새 홈과 같은 흑백 화면(상단 바, 검정 배경)으로 감쌉니다.
 * portfolio-dark를 함께 두어 기존 상세 스타일의 어두운 테마 규칙을 그대로 받고,
 * route-detail이 그 색을 흑백으로 덮어씁니다.
 * @returns {import("react").ReactElement} 프로젝트 상세 레이아웃
 */
export default function RouteDetailLayout() {
  const showSideProjects = siteConfig.sideProjects === "ON";

  return (
    <div className="route-page route-detail portfolio-dark">
      <RouteTopbar />
      <main className="route-detail-main">
        <Outlet context={{ showSideProjects }} />
      </main>
    </div>
  );
}
