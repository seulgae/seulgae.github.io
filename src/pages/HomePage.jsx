import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { paths } from "../routes";
import { highlights } from "../data/careerContent";
import projects, { projectCases } from "../data/projects";
import useRouteView from "../hooks/useRouteView";
import useRouteProgress from "../hooks/useRouteProgress";
import { useTheme } from "../hooks/useTheme";
import RouteSummary from "../components/route/RouteSummary";
import TechnologyInventory from "../components/TechnologyInventory";
import RouteStop from "../components/route/RouteStop";
import RouteTopbar from "../components/route/RouteTopbar";
import homeStops from "../data/homeStops";
import profile from "../data/profile";
import "../styles/route.css";
import "../styles/routeSummary.css";

const featuredCases = highlights.map(({ caseId, ...item }) => {
  const project = projects.find((p) => projectCases(p).some((entry) => entry.caseId === caseId));
  const index = projectCases(project).findIndex((entry) => entry.caseId === caseId);
  return { ...item, to: paths.projectCase(project.slug, index) };
});

function HomePage() {
  const [theme, toggleTheme] = useTheme();
  const { name, resumeCover, careerSummary } = profile;
  const { pageRef, compact, toggleSummary } = useRouteView();
  const { routeRef, activeStop, lastVisited } = useRouteProgress(pageRef, compact);

  return (
    <div className="route-page route-home" data-theme={theme} data-compact={compact || undefined} ref={pageRef}>
      <RouteTopbar compact={compact} onAssemble={toggleSummary} theme={theme} onToggleTheme={toggleTheme} />

      <main id="route-main" className="route-main">
        {compact && <RouteSummary />}
        <section className="route-intro" aria-labelledby="route-title">
          <div className="route-identity" data-piece="identity">
            <h1 id="route-title" className="route-title">{name}</h1>
            <p>{resumeCover.jobTitle} <span>경력 {careerSummary}</span></p>
          </div>
          <p className="route-intro-copy" data-piece="about">
            {resumeCover.tagline} <strong>{resumeCover.role}</strong>
          </p>
          <nav className="route-highlights" aria-label="대표 성과">
            {featuredCases.map(({ label, metric, to }) => (
              <Link key={to} to={to}>
                <span>{label} <FiArrowUpRight aria-hidden="true" /></span>
                <strong>{metric}</strong>
              </Link>
            ))}
          </nav>
          <a className="route-recent" href="#microservice">최근 경력 바로가기 ↓</a>
          {!compact && (
            <div className="route-summary">
              <div className="route-inventory" data-piece="skills">
                <TechnologyInventory />
              </div>
            </div>
          )}
        </section>
        <div className="route-line-wrap" ref={routeRef}>
          <span className="route-line" aria-hidden="true"><span className="route-line-fill" /></span>
          {homeStops.map((stop, index) => (
            <RouteStop key={stop.id} {...stop} current={!compact && index === activeStop} visited={index <= lastVisited} />
          ))}
          <div className="route-end route-reveal" aria-hidden="true">
            <span className="route-end-mark" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
