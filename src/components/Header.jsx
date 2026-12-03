import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { paths } from "../routes";
import BrandSignature from "./BrandSignature";
import ThemeToggle from "./ThemeToggle";
import "../styles/header.css";


/**
 * 포트폴리오 상단에서 현재 표시 중인 섹션과 이력서 탐색을 제공합니다.
 * @author seulgae
 * @version 1.0, 사이드 프로젝트 표시 상태에 따른 메뉴 갱신
 * @see "../App.jsx"
 * @param {object} props 상단 탐색 메뉴 속성
 * @param {object[]} props.sections 현재 탐색에 표시할 포스터 섹션
 * @param {string} props.activeSection 현재 활성화된 섹션 ID
 * @param {(sectionId: string) => void} props.navigateToSection 섹션 이동 콜백
 * @param {string} props.theme 현재 테마
 * @param {() => void} props.toggleTheme 테마 전환 콜백
 * @returns {import("react").ReactElement} 포트폴리오 상단 헤더
 */
function Header({ sections, activeSection, navigateToSection, theme, toggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === paths.home;

  const itemRefs = useRef({});
  const [cursorMetrics, setCursorMetrics] = useState(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // 활성 메뉴 엘리먼트의 위치·폭을 측정해 슬라이딩 커서를 이동시킵니다.
  useLayoutEffect(() => {
    const updateCursor = () => {
      if (!isHome) {
        setCursorMetrics(null);
        return;
      }

      const activeEl = itemRefs.current[activeSection];
      if (activeEl && activeEl.offsetWidth > 0) {
        setCursorMetrics({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
        });
      } else {
        setCursorMetrics(null);
      }
    };

    updateCursor();
    window.addEventListener("resize", updateCursor);
    return () => window.removeEventListener("resize", updateCursor);
  }, [activeSection, isHome, sections]);

  const cursorStyle = useMemo(() => {
    if (!cursorMetrics) {
      return { opacity: 0 };
    }
    return {
      opacity: 1,
      width: `${cursorMetrics.width}px`,
      transform: `translateX(${cursorMetrics.left}px)`,
    };
  }, [cursorMetrics]);

  const handleSectionClick = (event, sectionId) => {
    if (!isHome) {
      return;
    }
    event.preventDefault();
    setMenuOpen(false);
    navigateToSection(sectionId);
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          to={paths.home}
          className="site-brand"
          aria-label="길태형 포트폴리오"
          onClick={(event) => handleSectionClick(event, "about")}
        >
          <BrandSignature />
        </Link>

        <nav
          id="site-nav"
          className={`site-nav ${menuOpen ? "open" : ""}`}
          aria-label="주요 메뉴"
        >
          <div className="site-nav-track">
            <span
              className="site-nav-cursor"
              aria-hidden="true"
              style={cursorStyle}
            />
            <ul>
              {sections.map((item) => {
                const isActive = isHome && activeSection === item.id;

                return (
                  <li key={item.id}>
                    <Link
                      ref={(el) => {
                        itemRefs.current[item.id] = el;
                      }}
                      to={paths.section(item.id)}
                      className={isActive ? "active" : undefined}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(event) => handleSectionClick(event, item.id)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <NavLink to={paths.release} className={({ isActive }) => (isActive ? "active" : undefined)}>
                  Release
                </NavLink>
              </li>
            </ul>
          </div>

          <span className="site-nav-divider" aria-hidden="true" />

          <NavLink
            to={paths.resume}
            className={({ isActive }) =>
              `site-resume-button ${isActive ? "active" : ""}`
            }
          >
            🖨️ Resume
          </NavLink>
        </nav>

        {location.pathname !== paths.resume && (
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        )}

        <button
          type="button"
          className="site-menu-button"
          aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="site-menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>
    </header>
  );
}

export default Header;
