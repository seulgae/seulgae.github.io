import { Outlet } from "react-router-dom";
import RouteTopbar from "./RouteTopbar";
import "../../styles/route.css";

/**
 * 출력용 이력서(/resume)와 경력기술서(/resume/career)를 새 홈과 같은 상단 바로 감쌉니다.
 * 상단 바는 화면에서만 보이고 인쇄에서는 숨깁니다.
 * @returns {import("react").ReactElement} 이력서 레이아웃
 */
export default function ResumeLayout() {
  return (
    <>
      <div className="route-page route-resume-bar" data-theme="light">
        <RouteTopbar />
      </div>
      <Outlet />
    </>
  );
}
