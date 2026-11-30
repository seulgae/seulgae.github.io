import { useEffect, useRef } from "react";
import "../styles/lightbox.css";

/**
 * 선택한 증빙 이미지를 전체 화면 팝업으로 확대하고 닫기 동작을 제공합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../hooks/useLightbox.js"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.src 이미지 주소
 * @param {string} [props.alt] 이미지 대체 문구
 * @param {function} props.onClose 확대 화면 닫기 콜백
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function Lightbox({ src, alt = "", onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="lightbox" role="presentation" onClick={onClose}>
      <div
        className="lightbox-panel"
        role="dialog"
        aria-modal="true"
        aria-label={alt || "이미지 확대 보기"}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          ref={closeButtonRef}
          className="lightbox-close"
          aria-label="닫기"
          onClick={onClose}
        >
          &times;
        </button>
        <img src={src} alt={alt} />
      </div>
    </div>
  );
}

export default Lightbox;
