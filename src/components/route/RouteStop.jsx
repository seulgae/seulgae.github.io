import { lazy, Suspense, useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { paths } from "../../routes";
import { ProjectStackInventory } from "../TechnologyInventory";
import { projectCases } from "../../data/projects";

const ProjectRelatedPosts = lazy(() => import("../ProjectRelatedPosts"));

function RouteProject({ project }) {
  const caseIds = projectCases(project).map(({ caseId }) => caseId);

  return (
    <>
      <ul className="route-achievements" aria-label="주요 성과">
        {project.achievements.map(({ caseId, title, routeSummary, result, relatedPosts, hideInRoute }) => !hideInRoute && (
          <li key={title} className="route-achievement">
            <h4>
              {caseId ? (
                <Link to={paths.projectCase(project.slug, caseIds.indexOf(caseId))} aria-label={`${title} 사례 보기`}>{title}</Link>
              ) : title}
            </h4>
            <p>{routeSummary ?? result}</p>
            {relatedPosts?.length > 0 && (
              <Suspense fallback={null}>
                <ProjectRelatedPosts posts={relatedPosts} />
              </Suspense>
            )}
          </li>
        ))}
      </ul>
      <Link
        className="route-project-link"
        to={paths.projectDetail(project.slug)}
        aria-label={`프로젝트 상세 보기 · ${project.shortTitle}`}
      >
        프로젝트 상세 보기
      </Link>
    </>
  );
}

function RoutePhoto({ image: { trimTop = 0, ...image } }) {
  const dialog = useRef(null);
  const thumbnail = useRef(null);
  const picture = <img {...image} loading="lazy" decoding="async" />;
  const content = trimTop > 0 ? (
    <span className="route-photo-crop" style={{ "--route-photo-trim": `${-100 * trimTop / image.width}%` }}>
      {picture}
    </span>
  ) : picture;

  return (
    <>
      <button
        type="button"
        ref={thumbnail}
        className={image.height > image.width ? "route-photo-thumb route-photo-thumb-portrait" : "route-photo-thumb"}
        aria-label={`${image.alt} 확대`}
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        {content}
      </button>
      <dialog
        ref={dialog}
        className="route-photo-dialog"
        aria-label={`${image.alt} 확대 보기`}
        onClose={() => thumbnail.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className="route-photo-view">
          <button type="button" onClick={() => dialog.current.close()}>닫기</button>
          {content}
        </div>
      </dialog>
    </>
  );
}

function RouteStop({ id, date, title, text, reference, image, entries, current, visited }) {
  return (
    <section
      id={id}
      className={`route-stop${visited ? " is-visited" : ""}`}
      aria-current={current ? "location" : undefined}
      aria-labelledby={`${id}-title`}
    >
      <span className="route-dot" aria-hidden="true" />
      <div className="route-stop-body">
        <div className="route-stop-head route-reveal">
          <div className="route-stop-copy">
            <p className="route-date">{date}</p>
            <h2 id={`${id}-title`} className="route-stop-title">{title}</h2>
            {text && <p className="route-stop-text">{text}</p>}
          </div>
          {reference && (
            <a className="route-stop-reference" href={reference.href} target="_blank" rel="noopener noreferrer" aria-label={reference.label}>
              <img src={reference.logo} width="96" height="44" alt="" />
              <span>교육 기사 ↗</span>
            </a>
          )}
          {image && <RoutePhoto image={image} />}
        </div>
        {entries && (
          <ol className="route-entries">
            {entries.map((entry) => (
              <li key={entry.title} id={entry.project ? `project-${entry.project.slug}` : undefined} className="route-entry route-reveal">
                <div className="route-entry-copy">
                  {entry.date && <p className="route-date">{entry.date}</p>}
                  <h3 data-piece={entry.project?.slug}>{entry.title}</h3>
                  {entry.text && <p>{entry.text}</p>}
                  {entry.tasks && (
                    <ul className="route-project-tasks" aria-label="주요 업무">
                      {entry.tasks.map((task) => <li key={task}>{task}</li>)}
                    </ul>
                  )}
                  {entry.link && (
                    <a className="route-entry-link" href={entry.link.href} target="_blank" rel="noopener noreferrer">
                      {entry.link.label}<FiArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                  {entry.project && (
                    <details className="route-stack">
                      <summary>기술 구성 <span>{entry.project.stackPreview}</span></summary>
                      <ProjectStackInventory stack={entry.stack ?? entry.project} />
                    </details>
                  )}
                  {entry.project && <RouteProject project={entry.project} />}
                </div>
                {entry.image && <RoutePhoto image={entry.image} />}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export default RouteStop;
