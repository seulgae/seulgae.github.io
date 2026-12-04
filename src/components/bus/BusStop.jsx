import { useEffect, useRef, useState } from "react";

/**
 * 버스 노선 위의 정류장 하나. 왼쪽 세로선(버스)에 노드 점과 번호·이름을 달고, 가지선으로 섹션 카드와 잇습니다.
 * 화면에 들어오면 is-active가 붙어 노드가 채워지고 가지선이 그려집니다. (bus.css)
 * IntersectionObserver가 없는 환경(테스트 등)에서는 처음부터 켜진 상태로 둡니다.
 * @author seulgae
 * @version 1.0, 릴리스 노트 형태 포트폴리오 개편
 * @param {object} props 컴포넌트 속성
 * @param {string} props.no 정류장 번호 (예: "01")
 * @param {string} props.label 정류장 이름 (예: "About")
 * @param {import("react").ReactNode} props.children 정류장에 붙는 섹션
 * @returns {import("react").ReactElement} 정류장
 */
export default function BusStop({ no, label, children }) {
  const ref = useRef(null);
  const [active, setActive] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setActive(true);
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -20% 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`bus-stop${active ? " is-active" : ""}`}>
      <span className="bus-node" aria-hidden="true">
        <i className="bus-dot" />
        <b className="bus-label"><em>{no}</em>{label}</b>
      </span>
      {children}
    </div>
  );
}
