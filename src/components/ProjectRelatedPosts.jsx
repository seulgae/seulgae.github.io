import { useState } from "react";
import { FiArrowUpRight, FiFileText } from "react-icons/fi";
import { findReleaseBySource } from "../data/releases";
import { paths } from "../routes";
import ReleaseModal from "./ReleaseModal";

/**
 * 프로젝트 사례("해결 과정")의 근거 문서를 버튼으로 표시합니다.
 *   - 글을 바탕으로 만든 릴리스 A4 문서가 있으면(releases.js의 sources) 블로그로 이동하지 않고 그 문서를 팝업으로 엽니다.
 *     여러 글을 합친 문서는 버튼 하나로 묶습니다. (예: CWE 글 다섯 편 → 시큐어코딩 문서 하나)
 *   - 릴리스 문서가 없는 글은 기술 블로그 글을 새 탭으로 엽니다.
 * @author seulgae
 * @version 2.0, 블로그 링크를 릴리스 문서 팝업으로 교체
 * @see "../data/releases.js"
 * @param {object} props 컴포넌트 속성
 * @param {object[]} [props.posts=[]] 글 식별자와 라벨 목록
 * @param {string} [props.layout=links] 링크 목록 또는 액션 배치
 * @param {boolean} [props.featuredFirst=false] 첫 항목 강조 여부
 * @returns {import("react").ReactElement|null} 표시할 화면 또는 데이터가 없을 때 null
 */
export default function ProjectRelatedPosts({ posts = [], layout = "links", featuredFirst = false }) {
  const [openDoc, setOpenDoc] = useState(null);
  if (!posts.length) return null;

  // 같은 릴리스 문서로 이어지는 글은 첫 글 자리에 버튼 하나만 남깁니다
  const seen = new Set();
  const items = posts.flatMap((post) => {
    const doc = findReleaseBySource(post.slug);
    if (!doc) return [{ key: post.slug, post }];
    if (seen.has(doc.slug)) return [];
    seen.add(doc.slug);
    return [{ key: doc.slug, post, doc, label: doc.buttonLabel ?? post.label }];
  });

  return (
    <>
      <nav className={`project-case-related${layout === "actions" ? " project-case-related-actions" : ""}${featuredFirst ? " project-case-related-featured" : ""}`} aria-label="관련 문서">
        {items.map(({ key, post, doc, label }) => doc ? (
          <button key={key} type="button" aria-haspopup="dialog" onClick={() => setOpenDoc(doc)}>
            <FiFileText aria-hidden="true" />
            <span>{label}</span>
            <FiArrowUpRight aria-hidden="true" />
          </button>
        ) : (
          <a key={key} href={paths.techBlogPost(post.slug)} target="_blank" rel="noopener noreferrer">
            <FiFileText aria-hidden="true" />
            <span>{post.label}</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </nav>
      {openDoc && <ReleaseModal doc={openDoc} onClose={() => setOpenDoc(null)} />}
    </>
  );
}
