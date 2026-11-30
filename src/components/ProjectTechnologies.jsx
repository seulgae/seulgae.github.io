import { groupProjectTechnologies } from "../utils/projectTechnologies";
import ProjectTechnologyItem from "./ProjectTechnologyItem";
import "../styles/projectTechnologies.css";

/**
 * 프로젝트 기술을 역할별로 분류하고 이름과 아이콘을 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../utils/projectTechnologies.js"
 * @param {object} props 컴포넌트 속성
 * @param {object[]} props.skills 프로젝트 기술 목록
 * @param {boolean} [props.showHeading=true] 사용 기술 제목 표시 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function ProjectTechnologies({ skills, showHeading = true }) {
  return (
    <section className="project-technology-section" aria-label="사용 기술">
      {showHeading && <h4>사용 기술</h4>}
      <div className="project-technology-groups-inline">
        {groupProjectTechnologies(skills).map((group) => (
          <div key={group.id} className="project-technology-group-inline">
            <h5>{group.label}</h5>
            <ul className="project-technology-items">{group.items.map((name) => (
              <ProjectTechnologyItem key={name} name={name} category={group.id} />
            ))}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
