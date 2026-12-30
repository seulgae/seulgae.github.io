function CareerPoint({ text }) {
  return (
    <li>
      {text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
        index % 2 === 1 ? <strong key={index}>{part}</strong> : part
      )}
    </li>
  );
}

function CareerTasks({ tasks }) {
  return (
    <section className="resume-career-tasks" aria-label="주요 담당 업무">
      <h4 className="resume-career-subheading">주요 담당 업무</h4>
      <ul>{tasks.map((task) => <li key={task}>{task}</li>)}</ul>
    </section>
  );
}

function ProjectIntroduction({ entry }) {
  const { project, title, stack, tasks } = entry;
  return (
    <>
      <header className="resume-project-header">
        <h4 className="resume-career-title">{title}</h4>
        <p className="resume-project-meta resume-career-period">
          <strong>프로젝트 기간</strong>
          <span>{project.period}</span>
        </p>
        <p className="resume-project-meta">
          <strong>프로젝트 개요</strong>
          <span>{project.description}</span>
        </p>
        <p className="resume-project-meta resume-inline-stack">
          <strong>기술 스택</strong>
          <span>
            {stack.map((group) => (
              <span key={group[0]}>{group.join(" · ")}</span>
            ))}
          </span>
        </p>
      </header>
      <CareerTasks tasks={tasks} />
    </>
  );
}

function CareerEntry({ entry, continued, introductionOnly }) {
  return (
    <article className="resume-career-entry">
      {continued ? (
        <h4 className="resume-career-title">{entry.title} <small>계속</small></h4>
      ) : <ProjectIntroduction entry={entry} />}
      {!introductionOnly && (
        <div className="resume-career-achievements">
          <h4 className="resume-career-subheading">주요 업무 성과</h4>
          {entry.cases.map((item) => (
            <section key={item.title}>
              <h5>{item.title}</h5>
              <ul>
                {item.points.map((point) => <CareerPoint key={point} text={point} />)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </article>
  );
}

export function CareerCompany({ entries, continued = false, introductionOnly = false }) {
  const { project, tenure, position, responsibility } = entries[0];
  const { companyId, company, companyPeriod, team } = project;
  const titleId = `resume-company-${companyId}${continued ? "-continued" : ""}`;
  return (
    <section className="resume-career-company" aria-labelledby={titleId}>
      <header className="resume-career-company-header">
        <h3 id={titleId}>{company}</h3>
        <div className="resume-company-meta">
          <span className="resume-career-period">
            {companyPeriod}{tenure && ` (${tenure})`}
          </span>
          <span>{position ? `${team.replace("SI 본부", "SI본부")} | ${position}` : team}</span>
          <span className="resume-company-role">{responsibility}</span>
        </div>
      </header>
      <div className="resume-career-projects">
        {entries.map((entry, index) => (
          <CareerEntry key={entry.project.slug} entry={entry} continued={continued && index === 0} introductionOnly={introductionOnly} />
        ))}
      </div>
    </section>
  );
}
