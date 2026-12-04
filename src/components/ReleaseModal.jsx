/**
 * 릴리스 A4 문서 팝업입니다. 릴리스 화면의 "열기"와 프로젝트 상세의 "해결 과정" 버튼에서 함께 씁니다.
 *   - document.body 바로 아래(.release-portal)에 그려서 어느 화면에서 열어도 맨 위에 겹쳐 뜹니다.
 *     감싼 요소에 portfolio-dark / portfolio-light를 붙여 현재 테마 색을 따릅니다.
 *   - 문서는 팝업 안에서 스크롤해 봅니다. 열려 있는 동안 뒤 화면은 스크롤되지 않습니다.
 *   - 오른쪽 위 PDF 인쇄: 브라우저 인쇄 창을 열어 A4 종이만 쪽마다 인쇄·PDF 저장합니다. (releaseDoc.css 인쇄 규칙)
 *   - 닫기: 닫기 버튼, 바깥(어두운 배경) 클릭, Esc 키.
 *
 * @author seulgae
 * @version 1.1, 릴리스 화면에서 분리해 프로젝트 상세에서도 사용
 * @see "../data/releases.js"
 * @see "../styles/releaseModal.css"
 * @see "../styles/releaseDoc.css"
 */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "../hooks/useTheme";
import "../styles/releaseModal.css";
import "../styles/releaseDoc.css";

/**
 * @param {object} props 컴포넌트 속성
 * @param {object} props.doc 열 문서 (releases.js 항목)
 * @param {() => void} props.onClose 닫기 처리
 * @returns {import("react").ReactPortal} 문서 팝업
 */
export default function ReleaseModal({ doc, onClose }) {
  const theme = useTheme()?.[0] ?? "dark";
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    document.body.classList.add("release-modal-open");
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.body.classList.remove("release-modal-open");
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className={`release-portal portfolio-${theme}`}>
      <div className="release-modal" onClick={(event) => event.target === event.currentTarget && onClose()}>
        <div className="release-modal-window" role="dialog" aria-modal="true" aria-label={doc.title}>
          <div className="release-modal-bar">
            <span>{doc.group}</span>
            <div className="release-modal-actions">
              {/* 브라우저 인쇄 창을 엽니다. 대상에서 "PDF로 저장"을 고르면 A4 PDF가 됩니다 */}
              <button type="button" onClick={() => window.print()}>PDF 인쇄</button>
              <button ref={closeRef} type="button" onClick={onClose}>닫기</button>
            </div>
          </div>
          <div className="release-modal-scroll">
            {doc.Component ? <doc.Component /> : (
              <article className="release-a4">
                <p className="release-kicker">{doc.group}</p>
                <h2>{doc.title}</h2>
                {doc.date && <p className="release-a4-date">{doc.date}</p>}
                <p className="release-a4-summary">{doc.summary}</p>
              </article>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
