import { lazy, Suspense, useEffect, useMemo } from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "./App.css";
import "./styles/portfolioDark.css";
import "./styles/portfolioMono.css";
import "./styles/lightTheme.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BottomNav from "./components/BottomNav";
import ThemeProvider from "./components/ThemeProvider";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import { legacyRedirects, paths, portfolioSections } from "./routes";
import { useScrollSpy } from "./hooks/useScrollSpy";
import { useTheme } from "./hooks/useTheme";
import { getHashTarget } from "./utils/text";
import { siteConfig } from "./siteConfig";

const BlogLayout = lazy(() => import("./pages/BlogLayout"));
const BlogListPage = lazy(() => import("./pages/BlogListPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const ResumePage = lazy(() => import("./pages/ResumePage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ReleasePage = lazy(() => import("./pages/ReleasePage"));
const Portfolio1Page = lazy(() => import("./pages/Portfolio1Page"));

/**
 * 포트폴리오와 기술 블로그의 화면 경로를 연결합니다.
 * @author seulgae
 * @version 1.0, 공통 설정에 따른 사이드 프로젝트 경로 연결
 * @see "./routes.js"
 * @returns {import("react").ReactElement} 사이트의 최상위 화면
 */
function App() {
  return (
    <ThemeProvider>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollAndTitleManager />
      <Suspense
        fallback={
          <p className="loading-status" role="status">페이지를 불러오는 중입니다.</p>
        }
      >
        <Routes>
          {/* 독립된 블루 테마 기술 블로그 공간 (/blog, /blog/:slug) */}
          <Route path={paths.blog} element={<BlogLayout />}>
            <Route index element={<BlogListPage />} />
            <Route path=":slug" element={<BlogPostPage />} />
            <Route
              path="*"
              element={
                <NotFoundPage
                  message="요청한 블로그 페이지를 찾을 수 없습니다."
                  backTo={paths.blog}
                  backLabel="글 목록으로 돌아가기"
                />
              }
            />
          </Route>

          {/* 메인 포트폴리오 공간 (/ 원페이지 포스터 스트림 + /resume 인쇄용 이력서) */}
          {/* 릴리스는 헤더·푸터 없이 원이 중심인 단독 화면 */}
          <Route path={paths.release} element={<ReleasePage />} />

          <Route element={<PortfolioLayout />}>
            <Route path={paths.home} element={<HomePage />} />
            {/* 개편 시안: 릴리스 노트 형태(흑백·버스 노선) 포트폴리오 */}
            <Route path={paths.portfolio1} element={<Portfolio1Page />} />
            <Route path={paths.resume} element={<ResumePage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />

            {/* 통합 전 개별 메뉴 경로 및 옛 경로로 들어온 방문자를 해당 포스터 섹션으로 연결 */}
            {legacyRedirects.map((redirect) => (
              <Route
                key={redirect.from}
                path={redirect.from}
                element={<Navigate to={redirect.to} replace />}
              />
            ))}

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
    </ThemeProvider>
  );
}

/**
 * 경로가 바뀔 때 문서 제목을 갱신하고 주소의 해시 대상에 맞춰 화면을 이동합니다.
 * @author seulgae
 * @version 1.0, 경로 및 해시 이동 동작 문서화
 * @see "./utils/text.js"
 * @returns {null} 화면에 요소를 렌더링하지 않습니다.
 */
function ScrollAndTitleManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === paths.blog) {
      document.title = "길태형 기술 블로그 | Backend Engineering";
    } else if (pathname === paths.resume) {
      document.title = "길태형_이력_경력기술서";
    } else if (pathname === paths.release) {
      document.title = "Release | 길태형";
    } else if (!pathname.startsWith(`${paths.blog}/`)) {
      document.title = "길태형 포트폴리오 | Developer";
    }

    // 블로그 본문은 글 청크가 렌더링된 뒤 상세 화면에서 이동합니다.
    if (hash && pathname.startsWith(`${paths.blog}/`)) return undefined;

    if (hash) {
      const targetId = getHashTarget(hash);
      const frame = window.requestAnimationFrame(() => {
        const element = document.getElementById(targetId);
        if (element && typeof element.scrollIntoView === "function") {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }

    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);

  return null;
}

/**
 * 포트폴리오 공통 화면을 구성하고 사이트 설정에 맞춰 사이드 프로젝트 탐색 항목을 표시합니다.
 * @author seulgae
 * @version 1.0, 공통 설정으로 사이드 프로젝트 표시 여부 결정
 * @see "./pages/HomePage.jsx"
 * @returns {import("react").ReactElement} 포트폴리오 공통 레이아웃
 */
function PortfolioLayout() {
  const location = useLocation();
  const [theme, toggleTheme] = useTheme();
  const showSideProjects = siteConfig.sideProjects === "ON";
  const sections = useMemo(() => portfolioSections.filter(
    (section) => showSideProjects || section.id !== "side-projects",
  ), [showSideProjects]);
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections]);
  const [activeSection, navigateToSection] = useScrollSpy(
    sectionIds,
    location.pathname === paths.home,
  );

  return (
    <div className={`app-shell portfolio-shell${location.pathname !== paths.resume ? ` portfolio-${theme}` : ""}${location.pathname === paths.portfolio1 ? " portfolio-v1" : ""}`}>
      <Header sections={sections} activeSection={activeSection} navigateToSection={navigateToSection} theme={theme} toggleTheme={toggleTheme} />

      {/* pathname이 바뀔 때만 진입 애니메이션 재생 (해시 스크롤 시에는 끊김 없이 유지) */}
      <main className="app-main page-enter" key={location.pathname}>
        <Outlet context={{ showSideProjects }} />
      </main>

      <Footer />

      {/* 모바일(768px 이하) 전용 포트폴리오 하단 탭바 */}
      <BottomNav sections={sections} activeSection={activeSection} navigateToSection={navigateToSection} />
    </div>
  );
}

export default App;
