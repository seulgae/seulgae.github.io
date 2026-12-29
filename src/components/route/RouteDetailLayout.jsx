import { Outlet } from "react-router-dom";
import RouteTopbar from "./RouteTopbar";
import { siteConfig } from "../../siteConfig";
import { useTheme } from "../../hooks/useTheme";
import "../../styles/route.css";
import "../../styles/routeDetail.css";

/**
 * 프로젝트 상세에 홈과 같은 테마 및 상단 바를 적용합니다.
 * @returns {import("react").ReactElement} 프로젝트 상세 레이아웃
 */
export default function RouteDetailLayout() {
  const [theme, toggleTheme] = useTheme();
  const showSideProjects = siteConfig.sideProjects === "ON";

  return (
    <div className={`route-page route-detail portfolio-${theme}`} data-theme={theme}>
      <RouteTopbar theme={theme} onToggleTheme={toggleTheme} />
      <main className="route-detail-main">
        <Outlet context={{ showSideProjects }} />
      </main>
    </div>
  );
}
