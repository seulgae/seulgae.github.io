import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { paths, sideProjectsSlug } from "../routes";

/**
 * 브라우저 방문 기록을 사용해 뒤로 이동하고, 이전 기록이 없으면 프로젝트 카드로 안내합니다.
 * @see "../routes.js"
 * @param {string} props.slug 돌아갈 카드의 프로젝트 식별자
 */
export default function ProjectDetailActions({ slug }) {
  const navigate = useNavigate();
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(slug === sideProjectsSlug ? paths.home : paths.projectStop(slug));
  };
  return (
    <div className="project-detail-actions">
      <button type="button" onClick={goBack}><FiArrowLeft aria-hidden="true" />뒤로가기</button>
    </div>
  );
}
