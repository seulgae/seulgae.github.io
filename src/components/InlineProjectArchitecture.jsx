import { lazy, Suspense } from "react";
import "../styles/architectureDark.css";
import ArchitectureDiagrams from "./ArchitectureDiagrams";

const BillingArchitecture = lazy(() => import("./BillingArchitecture"));
const ProjectArchitecture = lazy(() => import("./ProjectArchitecture"));

/**
 * 프로젝트 유형에 맞는 구성도를 상세 화면에 삽입합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./ArchitectureDiagrams.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.slug 프로젝트 주소 식별자
 * @param {string} props.label 구성도 영역에서 사용할 제목
 * @param {string[]} [props.figureIds] 직접 표시할 구성도 ID 목록
 * @param {boolean} [props.showHelp=true] 조작 도움말 표시 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function InlineProjectArchitecture({ slug, label, figureIds, showHelp = true }) {
  return (
    <section className="project-inline-architecture" aria-label={`${label} 시스템 아키텍처 및 데이터 흐름`}>
      <h3>{label === "전체 시스템 구성" ? "전체 시스템 구성도" : `${label} 시스템 아키텍처 · 데이터 흐름`}</h3>
      <Suspense fallback={<p role="status">다이어그램을 불러오는 중입니다.</p>}>
        {figureIds ? <ArchitectureDiagrams slug={slug} figureIds={figureIds} expandable={false} showContext={false} showHelp={showHelp} /> : slug === "lgu-billing-gw"
          ? <BillingArchitecture expanded />
          : <ProjectArchitecture slug={slug} expanded />}
      </Suspense>
    </section>
  );
}
