import { Link } from "react-router-dom";
import { FiGrid, FiMoon, FiPrinter, FiSun } from "react-icons/fi";
import BrandSignature from "../BrandSignature";
import { paths } from "../../routes";

/**
 * 새 홈, 프로젝트 상세, 출력 화면의 공용 상단 바입니다.
 * @param {{onAssemble?: () => void, compact?: boolean, theme?: "dark" | "light", onToggleTheme?: () => void}} props
 * @returns {import("react").ReactElement} 상단 바
 */
export default function RouteTopbar({ onAssemble, compact, theme, onToggleTheme }) {
  const themeLabel = theme === "dark" ? "밝은 테마로 전환" : "어두운 테마로 전환";
  return (
    <header className="route-topbar">
      <Link to={paths.home} className="route-brand" aria-label="슬개 포트폴리오 처음으로">
        <BrandSignature />
      </Link>
      {(onAssemble || onToggleTheme) && (
        <div className="route-actions">
          {onAssemble && (
            <>
              <Link className="route-resume-link" to={paths.resume}>
                <FiPrinter aria-hidden="true" />출력용 이력서 (A4)
              </Link>
              <button type="button" className="route-view-button" aria-controls="route-main" onClick={onAssemble}>
                <FiGrid aria-hidden="true" />{compact ? "노선도 보기" : "간단히 보기"}
              </button>
            </>
          )}
          {onToggleTheme && (
            <button type="button" className="route-view-button route-theme-button" aria-label={themeLabel} title={themeLabel} onClick={onToggleTheme}>
              {theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
