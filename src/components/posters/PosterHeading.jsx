import { useEffect, useId, useRef, useState } from "react";

/**
 * 포스터 제목·번호와 키보드로 열고 닫을 수 있는 도움말을 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../../pages/HomePage.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {string} [props.index] 포스터 표시 번호
 * @param {string} props.titleId 섹션 제목의 요소 ID
 * @param {string} props.title 제목 문구
 * @param {string} [props.helpText] 도움말 내용
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function PosterHeading({ index, titleId, title, helpText }) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();
  const wrapRef = useRef(null);

  // 모바일 등에서 외부 영역을 탭했을 때 툴팁을 닫도록 처리
  useEffect(() => {
    if (!visible) return;

    function handlePointerDownOutside(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setVisible(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDownOutside);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [visible]);

  return (
    <div className="poster-heading">
      {index && <span className="poster-index">{index}</span>}
      <div className="poster-title-row">
        <h2 id={titleId}>{title}</h2>

        {helpText ? (
          <span
            ref={wrapRef}
            className="poster-help-wrap"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
          >
            <button
              type="button"
              className={`poster-help-btn ${visible ? "active" : ""}`}
              aria-label={`${title} 도움말`}
              aria-describedby={visible ? tooltipId : undefined}
              aria-expanded={visible}
              onClick={(e) => {
                e.stopPropagation();
                setVisible((prev) => !prev);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setVisible(false);
                }
              }}
            >
              ?
            </button>

            <span
              id={tooltipId}
              role="tooltip"
              aria-hidden={!visible}
              className={`poster-help-tooltip ${visible ? "visible" : ""}`}
              onClick={(e) => e.stopPropagation()}
            >
              {helpText}
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default PosterHeading;
