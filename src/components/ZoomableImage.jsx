/**
 * 이미지를 키보드로 확대하거나 외부 원본 링크로 이동할 수 있게 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./Lightbox.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.src 이미지 주소
 * @param {string} props.alt 이미지 대체 문구
 * @param {string} [props.className] 이미지 스타일 클래스
 * @param {string} [props.href] 외부 원본 주소
 * @param {function} props.onZoom 이미지 주소와 대체 문구를 받는 확대 콜백
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function ZoomableImage({ src, alt, className, href, onZoom }) {
  const image = <img src={src} alt={alt} className={className} loading="lazy" decoding="async" />;

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="image-link">
        {image}
      </a>
    );
  }

  return (
    <button
      type="button"
      className="image-zoom-button"
      aria-label={`${alt} 이미지 크게 보기`}
      onClick={() => onZoom(src, alt)}
    >
      {image}
    </button>
  );
}

export default ZoomableImage;
