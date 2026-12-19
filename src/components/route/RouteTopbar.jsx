import { Link } from "react-router-dom";
import { paths } from "../../routes";
import BrandSignature from "../BrandSignature";

/**
 * 새 홈과 프로젝트 상세가 함께 쓰는 흑백 상단 바입니다.
 * @returns {import("react").ReactElement} 상단 바
 */
export default function RouteTopbar() {
  return (
    <header className="route-topbar">
      <Link to={paths.home} className="route-brand" aria-label="슬개 포트폴리오 처음으로">
        <BrandSignature />
      </Link>
      <nav className="route-topnav" aria-label="주요 메뉴">
        <Link to={paths.resume}>이력서</Link>
        <Link to={paths.resumeCareer}>경력기술서</Link>
      </nav>
    </header>
  );
}
