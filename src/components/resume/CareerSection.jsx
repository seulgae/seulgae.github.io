import profile from "../../data/profile";

/**
 * 이력서에 프로젝트의 역할, 사용 기술, 주요 성과를 한 항목으로 표시합니다.
 * @see "../../data/projects.js"
 * @param {object} props.project 경력 프로젝트 정보
 * @param {number} props.number 이력서에서의 표시 순서
 * @param {boolean} [props.includeTools=false] 개발 도구 포함 여부
 * @param {boolean} [props.showAllAchievements=false] hideInResume 성과까지 모두 표시할지 여부 (경력기술서 전용 화면)
 */
export function CareerEntry({ project, number, includeTools = false, showAllAchievements = false }) {
  const stack = project.skills
    .filter((group) => includeTools || group.label !== "개발 도구")
    .map((group) => group.value)
    .join(", ")
    .split(",")
    .map((token) => token.trim())
    .join(" · ");
  return (
    <article className="resume-career-entry">
      <div className="resume-career-title">
        <span className="resume-career-number">{String(number).padStart(2, "0")}</span>
        <h3>{project.title}</h3>
      </div>
      <div className="resume-career-meta">
        <strong>{project.company}</strong>
        <span>{project.period}</span>
        <span>{project.role}{project.team ? ` | ${project.team}` : ""}</span>
      </div>
      <p className="resume-career-stack"><strong>STACK</strong><span>{stack}</span></p>
      <p className="resume-career-description">{project.description}</p>
      <div className="resume-career-key-result">
        <strong>KEY RESULT</strong><p>{project.resumeKeyResult || project.achievements[0]?.result}</p>
      </div>
      <ul className="resume-career-achievements">
        {project.achievements.filter((achievement) => showAllAchievements || !achievement.hideInResume).map((achievement) => (
          <li key={achievement.title}>
            <h4>{achievement.title}</h4>
            <p>{achievement.detail}</p>
            <p className="resume-career-result"><span aria-hidden="true">→ </span>{achievement.result}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * 경력기술서 머리말(이름·생년월일·총 경력)과 경력 사항 제목을 표시합니다.
 */
export function CareerHeader() {
  return (
    <>
      <header className="resume-career-header">
        <h2>경력기술서</h2>
        <p className="resume-career-person"><strong>{profile.name}</strong><span>{profile.role}</span></p>
        <p className="resume-career-person-meta">생년월일 {profile.birthDate.replaceAll("-", ".")}<span aria-hidden="true"> | </span>총 경력 {profile.careerSummary.replace(/^약\s*/, "")}</p>
      </header>
      <h2 className="resume-work-title" id="resume-work-title">WORK EXPERIENCE <span>경력 사항</span></h2>
    </>
  );
}
