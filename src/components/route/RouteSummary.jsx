import { Link } from "react-router-dom";
import TechnologyInventory from "../TechnologyInventory";
import { FiArrowUpRight } from "react-icons/fi";
import profile from "../../data/profile";
import homeStops from "../../data/homeStops";
import awards from "../../data/awards";
import licenses from "../../data/licenses";
import education from "../../data/education";
import { paths } from "../../routes";

const employers = homeStops.filter((stop) => stop.endDate).reverse();

function Records({ title, items }) {
  return (
    <section className="summary-records">
      <h2>{title}</h2>
      {items.map((item) => (
        <article className="summary-record" key={item.id}>
          <header>
            <h3>{item.title ?? item.degree}</h3>
            <span>{item.date ?? item.period}</span>
          </header>
          <p>{item.description ?? `${item.school} · ${item.summary}`}</p>
        </article>
      ))}
    </section>
  );
}

export default function RouteSummary() {
  return (
    <article className="route-summary" aria-label="포트폴리오 요약">
      <header className="summary-intro">
        <h1 data-piece="identity">{profile.name} <span>{profile.resumeCover.jobTitle} · {profile.careerSummary}</span></h1>
        <p data-piece="about">{profile.resumeCover.tagline} <strong>{profile.resumeCover.role}</strong></p>
        <div className="summary-links" data-piece="contact">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.links.github}>GitHub (@seulgae) ↗</a>
          <Link to={paths.resumeCareer}>경력기술서 (A4)</Link>
        </div>
      </header>

      <section className="summary-work" aria-label="프로젝트 경험">
        <h2>프로젝트 경험</h2>
        <div>
          {employers.map((stop) => {
            const entries = stop.entries.filter(({ project }) => project);
            const company = entries.find(({ project }) => project.team)?.project;
            return (
              <div key={stop.id} className="summary-company">
                <header>
                  <span className="route-date">{stop.date}–{stop.endDate}</span>
                  <h3>{stop.summaryTitle ?? company?.company}</h3>
                  <span>{company?.team}</span>
                </header>
                <div>
                  {entries.map(({ project, title }) => (
                    <article className="summary-project" key={project.slug}>
                      <h4 data-piece={project.slug}>{title}</h4>
                      <ul aria-label={`${title} 성과`}>
                        {project.achievements.filter((item) => !item.hideInRoute).map((item) => (
                          <li key={item.title}>
                            <h5>{item.title}</h5>
                            <p>{item.compactSummary ?? item.result}</p>
                          </li>
                        ))}
                      </ul>
                      <Link to={paths.projectDetail(project.slug)}>
                        상세 보기 <FiArrowUpRight aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="route-inventory" data-piece="skills">
        <TechnologyInventory />
      </div>

      <div className="summary-history">
        <Records title="수상 이력" items={awards} />
        <div className="summary-credentials">
          <Records title="자격증" items={licenses} />
          <Records title="교육 이력" items={education} />
        </div>
      </div>
    </article>
  );
}
