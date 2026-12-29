import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "./App.css";
import "./styles/portfolioDark.css";
import "./styles/lightTheme.css";
import ThemeProvider from "./components/ThemeProvider";
import HomePage from "./pages/HomePage";
import ResumeLayout from "./components/route/ResumeLayout";
import RouteDetailLayout from "./components/route/RouteDetailLayout";
import NotFoundPage from "./pages/NotFoundPage";
import { legacyRedirects, paths } from "./routes";
import { getHashTarget } from "./utils/text";

const ResumePage = lazy(() => import("./pages/ResumePage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ReleasePage = lazy(() => import("./pages/ReleasePage"));

/**
 * 포트폴리오의 화면 경로를 연결합니다.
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
            <Route path={`${paths.legacyBlog}/*`} element={<TechBlogRedirect />} />

            <Route path={paths.release} element={<ReleasePage />} />
            <Route path={paths.home} element={<HomePage />} />

            <Route element={<RouteDetailLayout />}>
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            </Route>

            <Route element={<ResumeLayout />}>
              <Route path={paths.resume} element={<ResumePage />} />
              <Route path={paths.resumeCareer} element={<ResumePage careerOnly />} />
            </Route>

            {legacyRedirects.map(({ from, to }) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

/**
 * 옛 포트폴리오 블로그 주소(/blog, /blog/:slug)를 새 기술 블로그 주소로 옮깁니다.
 * @returns {null} 화면에 요소를 렌더링하지 않습니다.
 */
function TechBlogRedirect() {
  const { pathname } = useLocation();

  useEffect(() => {
    const slug = pathname.slice(paths.legacyBlog.length).replace(/^\/+|\/+$/g, "");
    window.location.replace(slug ? paths.techBlogPost(slug) : paths.techBlog);
  }, [pathname]);

  return null;
}

/**
 * 경로가 바뀔 때 문서 제목을 갱신하고 주소의 해시 대상에 맞춰 화면을 이동합니다.
 * @see "./utils/text.js"
 * @returns {null} 화면에 요소를 렌더링하지 않습니다.
 */
function ScrollAndTitleManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === paths.resume) {
      document.title = "길태형_이력_경력기술서";
    } else if (pathname === paths.resumeCareer) {
      document.title = "길태형_경력기술서";
    } else if (pathname === paths.release) {
      document.title = "Release | 길태형";
    } else {
      document.title = "길태형 포트폴리오 | Java/Spring 백엔드 개발자";
    }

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

export default App;
