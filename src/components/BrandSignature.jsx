import "../styles/brandSignature.css";

/**
 * 포트폴리오와 기술 블로그의 헤더에 각 공간에 맞는 브랜드 문구를 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./BlogHeader.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {boolean} [props.blog=false] 블로그 브랜드 표시 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function BrandSignature({ blog = false }) {
  return (
    <span className="brand-signature" aria-hidden="true">
      <span>
        gth<span className="brand-signature-brackets">(</span><span className="brand-signature-context">{blog ? "blog" : "portfolio"}</span><span className="brand-signature-brackets">);</span>
      </span>
    </span>
  );
}

export default BrandSignature;
