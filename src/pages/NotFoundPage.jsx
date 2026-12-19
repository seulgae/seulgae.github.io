import { Link } from "react-router-dom";
import { paths } from "../routes";
import "../styles/notFound.css";

/**
 * 누락된 경로에 대한 안내와 목록 또는 홈으로 돌아가는 링크를 표시합니다.
 * @see "../routes.js"
 * @param {string} [props.message] 오류 제목
 * @param {string} [props.backTo] 돌아갈 주소
 * @param {string} [props.backLabel] 이동 링크 문구
 */
function NotFoundPage({
  message = "요청한 페이지를 찾을 수 없습니다.",
  backTo = paths.home,
  backLabel = "홈으로 돌아가기",
}) {
  return (
    <div className="not-found-page">
      <span className="not-found-code">404</span>
      <h1>{message}</h1>
      <p>주소가 변경되었을 수 있습니다. 아래 링크로 이동해 주세요.</p>
      <Link to={backTo} className="not-found-link">
        {backLabel}
      </Link>
    </div>
  );
}

export default NotFoundPage;
