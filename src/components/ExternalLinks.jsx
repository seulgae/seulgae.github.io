import { assetUrl } from "../utils/text";
import "../styles/externalLinks.css";

/**
 * 외부 주소와 공개 정적 파일을 새 탭에서 여는 링크 목록을 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../utils/text.js"
 * @param {object} props 컴포넌트 속성
 * @param {object[]} [props.links=[]] 라벨과 주소를 가진 링크 목록
 * @param {string} [props.label] 목록 제목
 * @returns {import("react").ReactElement|null} 표시할 화면 또는 데이터가 없을 때 null
 */
function ExternalLinks({ links = [], label = "" }) {
  if (!links.length) {
    return null;
  }

  return (
    <div className="external-links">
      {label ? <p className="external-links-label">{label}</p> : null}
      <div className="external-links-row">
        {links.map((link) => {
          const href = /^https?:\/\//.test(link.href)
            ? link.href
            : assetUrl(link.href);

          return (
            <a
              key={link.href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="external-link"
            >
              {link.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default ExternalLinks;
