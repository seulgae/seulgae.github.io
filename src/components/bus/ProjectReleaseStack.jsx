import { useState } from "react";
import { getReleasesForProject } from "../../data/releases";
import ReleaseModal from "../ReleaseModal";

/**
 * 프로젝트 카드에 붙는 릴리스 문서 종이 묶음입니다. 릴리스 화면의 종이를 작게 줄여 부채꼴로 겹쳐 놓습니다.
 * 종이에 마우스를 올리면 위로 뽑히며 제목이 보이고, 누르면 A4 문서 팝업이 열립니다.
 * @author seulgae
 * @version 1.0, 릴리스 노트 형태 포트폴리오 개편
 * @see "../../data/releases.js" — projectReleaseGroups
 * @param {object} props 컴포넌트 속성
 * @param {string} props.projectSlug 프로젝트 slug
 * @returns {import("react").ReactElement|null} 종이 묶음, 문서가 없으면 null
 */
export default function ProjectReleaseStack({ projectSlug }) {
  const [openDoc, setOpenDoc] = useState(null);
  const items = getReleasesForProject(projectSlug);
  if (!items.length) return null;
  const middle = (items.length - 1) / 2;

  return (
    <div className="project-release-stack">
      <span className="project-release-stack-label">사례 문서 {items.length}</span>
      <ul aria-label="사례 문서">
        {items.map(({ doc, no }, index) => (
          <li key={doc.slug} style={{ "--tilt": `${(index - middle) * 5}deg`, "--order": index }}>
            <button type="button" aria-haspopup="dialog" title={doc.title} onClick={() => setOpenDoc(doc)}>
              <span className="project-release-no">{String(no).padStart(2, "0")}</span>
              <span className="project-release-lines" aria-hidden="true"><i /><i /><i /></span>
              <span className="project-release-title">{doc.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {openDoc && <ReleaseModal doc={openDoc} onClose={() => setOpenDoc(null)} />}
    </div>
  );
}
