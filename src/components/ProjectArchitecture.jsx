import { paths } from "../routes";
import architectureBySlug from "../data/projectArchitecture";
import ArchitectureDiagrams from "./ArchitectureDiagrams";
import "../styles/billingArchitecture.css";

/**
 * 경력 프로젝트 구성도, 담당 범위와 관련 기술 글 링크를 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../data/projectArchitecture.js"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.slug 프로젝트 주소 식별자
 * @param {boolean} [props.expanded=false] 세부 설명을 모두 펼칠지 여부
 * @returns {import("react").ReactElement|null} 표시할 화면 또는 데이터가 없을 때 null
 */
export default function ProjectArchitecture({ slug, expanded = false }) {
  const data = architectureBySlug[slug];
  if (!data) return null;
  const headingId = `${slug}-architecture-title`;

  return (
    <div className="billing-overview">
      <section className="project-block billing-architecture" aria-labelledby={headingId}>
        <div className="billing-section-heading">
          <h3 id={headingId}>시스템 한눈에 보기</h3>
          <span className="billing-label">강조 영역: 담당 업무</span>
        </div>
        <p className="billing-intro">{data.headline}</p>
        <p className="billing-caption">{data.caption}</p>
        <ArchitectureDiagrams slug={slug} expandable={!expanded} />
        {data.details.map((detail) => (
          <details key={detail.title} className="billing-details" open={expanded || detail.open}>
            <summary>{detail.title}</summary>
            <div className="billing-columns">
              {detail.items.map((item) => (
                <div key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </details>
        ))}
        <div className="billing-source">
          <p>관련 기술 블로그</p>
          <ul className="architecture-source-list">
            {data.sources.map((source) => (
              <li key={source.slug}>
                <a
                  href={paths.techBlogPost(source.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {source.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
