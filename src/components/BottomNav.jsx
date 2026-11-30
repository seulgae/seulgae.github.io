import { Link, NavLink, useLocation } from "react-router-dom";
import {
  FaAward,
  FaFileAlt,
  FaFlask,
  FaFolderOpen,
  FaUser,
} from "react-icons/fa";
import { paths } from "../routes";
import "../styles/bottomNav.css";


const SECTION_ICONS = {
  about: FaUser,
  projects: FaFolderOpen,
  "side-projects": FaFlask,
  credentials: FaAward,
};

/**
 * 모바일(768px 이하) 전용 포트폴리오 하단 탭바.
 * 공개된 포스터 섹션과 출력용 이력서 탭을 표시합니다.
 * @author seulgae
 * @version 1.0, 사이드 프로젝트 표시 상태에 따른 탭 갱신
 * @see "../App.jsx"
 * @param {object} props 탐색 메뉴 속성
 * @param {object[]} props.sections 현재 탐색에 표시할 포스터 섹션
 * @param {string} props.activeSection 현재 활성화된 포스터 섹션 ID
 * @param {(sectionId: string) => void} props.navigateToSection 섹션으로 이동하는 콜백
 * @returns {import("react").ReactElement} 모바일 하단 탐색 메뉴
 */
function BottomNav({ sections, activeSection, navigateToSection }) {
  const location = useLocation();
  const isHome = location.pathname === paths.home;

  const handleSectionClick = (event, sectionId) => {
    if (!isHome) {
      return;
    }
    event.preventDefault();
    navigateToSection(sectionId);
  };

  return (
    <nav className="bottom-nav" aria-label="모바일 메뉴">
      {sections.map((section) => {
        const Icon = SECTION_ICONS[section.id] || FaUser;
        const isActive = isHome && activeSection === section.id;

        return (
          <Link
            key={section.id}
            to={paths.section(section.id)}
            className={`bottom-nav-item ${isActive ? "active" : ""}`}
            aria-current={isActive ? "location" : undefined}
            onClick={(event) => handleSectionClick(event, section.id)}
          >
            <Icon aria-hidden="true" />
            <span>{section.mobileLabel}</span>
          </Link>
        );
      })}

      <NavLink
        to={paths.resume}
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? "active" : ""}`
        }
      >
        <FaFileAlt aria-hidden="true" />
        <span>이력서</span>
      </NavLink>
    </nav>
  );
}

export default BottomNav;
