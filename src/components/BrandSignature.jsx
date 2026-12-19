import "../styles/brandSignature.css";

/**
 * 포트폴리오에는 미니멀한 워드마크를, 릴리스 화면에는 문맥별 브랜드 문구를 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./Header.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {string} [props.context] 별도 코드형 문구가 필요한 화면의 이름 (예: "release")
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function BrandSignature({ context }) {
  if (context == null) {
    return (
      <span className="brand-signature brand-signature--wordmark" aria-hidden="true">
        gth<span className="brand-signature-dot">.</span>
      </span>
    );
  }

  return (
    <span className="brand-signature" aria-hidden="true">
      <span>
        gth<span className="brand-signature-brackets">(</span><span className="brand-signature-context">{context}</span><span className="brand-signature-brackets">);</span>
      </span>
    </span>
  );
}

export default BrandSignature;
