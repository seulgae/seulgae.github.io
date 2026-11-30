import { Link } from "react-router-dom";
import { FiArrowUpRight, FiFileText } from "react-icons/fi";
import { paths } from "../routes";

/**
 * 프로젝트 사례의 근거가 되는 기술 블로그 글을 링크로 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../routes.js"
 * @param {object} props 컴포넌트 속성
 * @param {object[]} [props.posts=[]] 글 식별자와 라벨 목록
 * @param {string} [props.layout=links] 링크 목록 또는 액션 배치
 * @param {boolean} [props.featuredFirst=false] 첫 글 강조 여부
 * @returns {import("react").ReactElement|null} 표시할 화면 또는 데이터가 없을 때 null
 */
export default function ProjectRelatedPosts({ posts = [], layout = "links", featuredFirst = false }) {
  if (!posts.length) return null;
  return (
    <nav className={`project-case-related${layout === "actions" ? " project-case-related-actions" : ""}${featuredFirst ? " project-case-related-featured" : ""}`} aria-label="관련 기술 글">
      {posts.map((post) => (
        <Link key={post.slug} to={paths.blogPost(post.slug)}>
          <FiFileText aria-hidden="true" />
          <span>{post.label}</span>
          <FiArrowUpRight aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}
