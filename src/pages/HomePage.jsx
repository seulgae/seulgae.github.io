import useRouteView from "../hooks/useRouteView";
import useRouteProgress from "../hooks/useRouteProgress";
import RouteSummary from "../components/route/RouteSummary";
import RouteStop from "../components/route/RouteStop";
import RouteTopbar from "../components/route/RouteTopbar";
import homeStops from "../data/homeStops";
import profile from "../data/profile";
import "../styles/route.css";
import "../styles/routeSummary.css";

function HomePage() {
  const { background, work, goal } = profile.intro;
  const { pageRef, compact, toggleSummary } = useRouteView();
  const { routeRef, activeStop, lastVisited } = useRouteProgress(pageRef, compact);

  return (
    <div className="route-page route-home" data-compact={compact || undefined} ref={pageRef}>
      <RouteTopbar compact={compact} onAssemble={toggleSummary} />

      <main id="route-main" className="route-main">
        {compact && <RouteSummary />}
        <section className="route-intro" aria-labelledby="route-title">
          <h1 id="route-title" className="route-title" data-piece="identity">
            {profile.resumeCover.tagline}<br />{" "}
            {profile.resumeCover.role} {profile.name}입니다.
          </h1>
          {background.map((line, index) => <p key={line} data-piece={index === 0 ? "about" : undefined} className="route-intro-copy">{line}</p>)}
          <div className="route-intro-topics route-reveal">
            <div data-piece="skills">
              <p className="route-intro-label">주요 작업 방식</p>
              <h2>문제의 원인을 분석하고, 개선 효과를 검증합니다.</h2>
              <p className="route-intro-copy">{work}</p>
            </div>
            <div>
              <p className="route-intro-label">커리어 최종 목표</p>
              <h2>서비스의 성능과 안정성을 높이는 시니어 백엔드 엔지니어</h2>
              <p className="route-intro-copy">{goal}</p>
            </div>
          </div>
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
