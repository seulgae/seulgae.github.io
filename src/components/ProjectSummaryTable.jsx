import ProjectTechnologies from "./ProjectTechnologies";

/**
 * 프로젝트의 담당 업무, 제공된 성과 지표와 기술 스택을 요약 표로 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./ProjectTechnologies.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {object} props.project 프로젝트 요약 데이터
 * @param {Array<Array<string>>} [props.metrics] 라벨과 값으로 구성된 성과 지표
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function ProjectSummaryTable({ project, metrics }) {
  return (
    <table className="project-overview-table">
      <caption>프로젝트 요약</caption>
      <colgroup><col className="project-overview-label-column" /><col /></colgroup>
      <tbody>
        <tr><th scope="row">주요 담당 업무</th><td><ul className="project-overview-tasks">{project.mainTasks.map((task) => <li key={task}>{task}</li>)}</ul></td></tr>
        {metrics?.length > 0 && <tr><th scope="row">주요 성과</th><td><dl className="project-overview-metrics">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></td></tr>}
        <tr><th scope="row">사용 기술</th><td><ProjectTechnologies skills={project.skills} showHeading={false} /></td></tr>
      </tbody>
    </table>
  );
}
