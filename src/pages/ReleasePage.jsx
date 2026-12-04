/**
 * 릴리스(Release) 화면 — 블로그 글 중 정리를 마친 글만 모아 보여주는 단독 화면입니다.
 *
 * 화면 구성
 *   - 가운데: 원(hub) 위에 글 한 편당 종이 한 장을 부채꼴로 펼칩니다.
 *       · 마우스를 올리면 그 종이만 크게 확대되고, 떼면 다시 접힙니다.
 *       · 누르면 선택되어 살짝 올라온 채로 남고, 오른쪽 카테고리가 그 글의 분류로 바뀌며 미리보기가 나옵니다.
 *       · 더블클릭하면 바로 본문을 엽니다.
 *   - 오른쪽: 카테고리 목록(누르면 해당 종이만 강조)과 선택한 글의 미리보기·열기 버튼.
 *   - 아래: 열기를 누르면 본문이 블로그 글처럼 펼쳐집니다(ReleaseReader).
 *   - 960px 이하: 원 대신 글 목록(.release-list)으로 보여 줍니다.
 *
 * 글 추가 방법
 *   src/posts/*.md 글의 frontmatter에 `release: true` 한 줄을 넣으면 자동으로 종이가 한 장 늘어납니다.
 *   (자세한 절차는 README의 "릴리스(Release) 글 추가" 참고)
 *
 * 포트폴리오 헤더·푸터 없이 표시되도록 App.jsx에서 PortfolioLayout 밖에 라우트를 둡니다.
 * 색상은 styles/release.css에서 이 화면에만 흑백 토큰을 덮어씁니다.
 *
 * @author seulgae
 * @version 1.0, 원·종이·미리보기·본문 펼침으로 구성한 릴리스 화면
 * @see "../lib/posts.js" getReleasePosts — 릴리스 글 선별
 * @see "../styles/release.css"
 */
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { getReleasePosts, loadPostBody } from "../lib/posts";
import { useTheme } from "../hooks/useTheme";
import BrandSignature from "../components/BrandSignature";
import { paths } from "../routes";
import "../styles/release.css";

// 본문 제목에 id를 붙입니다. 블로그(post-)와 겹치지 않게 release- 접두사를 씁니다.
const headingPlugins = [[rehypeSlug, { prefix: "release-" }]];

// 본문 링크 처리: 블로그 글 링크는 SPA 이동, 외부 링크는 새 탭으로 엽니다.
const markdownComponents = {
  a({ href = "", children, ...props }) {
    if (href === paths.blog || href.startsWith(`${paths.blog}/`)) {
      return <Link to={href} {...props}>{children}</Link>;
    }
    if (/^https?:\/\//.test(href)) {
      return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
    }
    return <a href={href} {...props}>{children}</a>;
  },
};

/**
 * 원 위에 종이를 부채꼴로 펼칠 각도를 계산합니다.
 * 0°가 정위쪽이며, 종이 사이 간격은 26°로 두되 전체 폭이 200°를 넘지 않게 좁힙니다.
 * 글이 많아질수록 간격이 자동으로 줄어듭니다. (예: 5편 → -52°, -26°, 0°, 26°, 52°)
 * @param {number} count 종이(글) 수
 * @returns {number[]} 종이별 회전 각도(deg)
 */
export function fanAngles(count) {
  if (count <= 1) return [0];
  const spread = Math.min(26 * (count - 1), 200);
  return Array.from({ length: count }, (_, index) => -spread / 2 + (spread * index) / (count - 1));
}

/**
 * 릴리스 화면의 분류 순서입니다. 여기에 없는 분류는 뒤에 등장 순서대로 붙습니다.
 * 분류 이름은 글 frontmatter의 releaseGroup 값과 같아야 합니다.
 */
export const RELEASE_GROUP_ORDER = ["전세사기 지원관리시스템", "LGU+ 빌링 GW", "CloudXper 고도화", "기업 면접 준비"];

/**
 * 글이 속한 릴리스 분류 이름을 돌려줍니다.
 * frontmatter의 releaseGroup을 먼저 쓰고, 없으면 블로그 카테고리 라벨(subLabel)을 씁니다.
 * @param {object} post 글 메타데이터
 * @returns {string} 분류 이름
 */
export function releaseGroupOf(post) {
  return post.releaseGroup || post.category?.subLabel || "기타";
}

/**
 * 오른쪽 카테고리 목록에 쓸 [분류 이름, 글 수] 목록을 만듭니다.
 * 분류 이름은 releaseGroupOf로 정하고, RELEASE_GROUP_ORDER 순서로 정렬합니다.
 * @param {object[]} posts 릴리스 글 목록
 * @returns {Array<[string, number]>} 등장 순서대로 정렬된 분류별 글 수
 */
function categoryCounts(posts) {
  const counts = new Map();
  posts.forEach((post) => {
    const label = releaseGroupOf(post);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  const rank = (label) => {
    const index = RELEASE_GROUP_ORDER.indexOf(label);
    return index === -1 ? RELEASE_GROUP_ORDER.length : index;
  };
  return [...counts.entries()].sort((a, b) => rank(a[0]) - rank(b[0]));
}

/**
 * 열기를 누르면 아래로 펼쳐지는 본문 영역입니다.
 * 닫혀 있을 때도 DOM에는 남겨 두고 grid-template-rows(0fr → 1fr)로 높이를 애니메이션합니다.
 * 닫힌 동안은 inert로 포커스·클릭을 막습니다.
 * 본문은 처음 열 때만 loadPostBody로 받아 옵니다(글마다 별도 청크).
 * @param {object} props 컴포넌트 속성
 * @param {object|null} props.post 열린 글 (없으면 null)
 * @param {boolean} props.open 펼침 여부
 * @param {() => void} props.onClose 접기 버튼 처리
 * @returns {import("react").ReactElement} 본문 영역
 */
function ReleaseReader({ post, open, onClose }) {
  // 마지막으로 불러온 글의 slug와 본문. slug가 같으면 다시 받지 않습니다.
  const [state, setState] = useState({ slug: null, body: "", error: false });
  const sectionRef = useRef(null);

  // 열린 글의 본문 불러오기. 도중에 다른 글로 바뀌면 이전 응답은 버립니다(cancelled).
  useEffect(() => {
    if (!open || !post || state.slug === post.slug) return undefined;
    let cancelled = false;
    loadPostBody(post.slug)
      .then((body) => !cancelled && setState({ slug: post.slug, body, error: false }))
      .catch(() => !cancelled && setState({ slug: post.slug, body: "", error: true }));
    return () => {
      cancelled = true;
    };
  }, [open, post, state.slug]);

  // 펼치는 즉시 본문 위치로 스크롤합니다. (CSS의 min-height가 스크롤할 자리를 먼저 확보)
  useEffect(() => {
    if (open) sectionRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [open, post?.slug]);

  const ready = post && state.slug === post.slug;

  return (
    <section
      ref={sectionRef}
      className={`release-reader${open ? " is-open" : ""}`}
      aria-label="릴리스 글 읽기"
      aria-hidden={!open}
      inert={!open}
    >
      <div className="release-reader-clip">
        {post && (
          <article className="release-reader-sheet">
            <header className="release-reader-head">
              <div>
                <p className="release-kicker">{releaseGroupOf(post)}</p>
                <h2>{post.title}</h2>
                <p className="release-reader-date">{post.date}</p>
              </div>
              <div className="release-reader-actions">
                <Link to={paths.blogPost(post.slug)}>블로그에서 보기</Link>
                <button type="button" onClick={onClose}>접기</button>
              </div>
            </header>
            {!ready && <p className="release-reader-status">글을 펼치는 중…</p>}
            {ready && state.error && <p className="release-reader-status">글을 불러오지 못했습니다.</p>}
            {ready && !state.error && (
              <div className="release-prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={headingPlugins} components={markdownComponents}>
                  {state.body}
                </ReactMarkdown>
              </div>
            )}
          </article>
        )}
      </div>
    </section>
  );
}

/**
 * 릴리스 화면 전체를 조립합니다.
 * 상태는 세 가지입니다.
 *   - category: 오른쪽에서 고른 분류 (null이면 전체). 다른 분류의 종이는 흐리게 표시
 *   - selectedSlug: 누른 종이 → 미리보기에 표시
 *   - openSlug: 열기를 누른 글 → 아래에 본문 펼침
 * @returns {import("react").ReactElement} 릴리스 화면
 */
export default function ReleasePage() {
  // 포트폴리오와 같은 다크/라이트 설정을 따릅니다. (테스트처럼 Provider가 없으면 dark)
  const theme = useTheme()?.[0] ?? "dark";
  const posts = useMemo(() => getReleasePosts(), []);
  const angles = useMemo(() => fanAngles(posts.length), [posts.length]);
  const categories = useMemo(() => categoryCounts(posts), [posts]);
  const [category, setCategory] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [openSlug, setOpenSlug] = useState(null);
  const selected = posts.find((post) => post.slug === selectedSlug) ?? null;
  const opened = posts.find((post) => post.slug === openSlug) ?? null;
  const dimmed = (post) => category !== null && releaseGroupOf(post) !== category;

  // 종이(또는 목록)를 고르면 오른쪽 카테고리도 그 글의 분류로 자동으로 바뀝니다.
  // 다른 종이를 고르면 열려 있던 본문은 접습니다.
  const select = (post) => {
    setSelectedSlug(post.slug);
    setCategory(releaseGroupOf(post));
    if (openSlug && openSlug !== post.slug) setOpenSlug(null);
  };

  return (
    <div className={`app-shell portfolio-shell portfolio-${theme} release-shell`}>
      <main className="release-page">
        {/* 화면에는 보이지 않는 제목 (스크린 리더·문서 구조용) */}
        <h1 className="release-sr">Release</h1>
        {/* 헤더가 없으므로 왼쪽 위 로고로 포트폴리오에 돌아갑니다 */}
        <Link to={paths.home} className="release-home" aria-label="포트폴리오로 돌아가기">
          <BrandSignature context="release" />
        </Link>

        <section className="release-screen">
          {/* 원과 종이: 종이 위치는 CSS 변수 --angle(회전), --order(등장 순서)로 정합니다 */}
          <div className="release-stage" aria-label="릴리스 문서">
            <div className="release-hub" aria-hidden="true">
              <strong>{posts.length}</strong>
              <span>release</span>
            </div>
            {posts.map((post, index) => (
              <button
                key={post.slug}
                type="button"
                className={`release-paper${dimmed(post) ? " is-dimmed" : ""}`}
                style={{ "--angle": `${angles[index]}deg`, "--order": index }}
                aria-pressed={post.slug === selectedSlug}
                aria-label={post.title}
                onClick={() => select(post)}
                onDoubleClick={() => setOpenSlug(post.slug)}
              >
  {/* 버튼은 마우스 영역으로 고정, 안쪽 sheet만 떠오르고 커집니다 (release.css 참고) */}
                <span className="release-paper-sheet">
                  <span className="release-paper-no">{String(index + 1).padStart(2, "0")}</span>
                  <span className="release-paper-lines" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                  <span className="release-paper-title">{post.title}</span>
                </span>
              </button>
            ))}
          </div>

          {/* 좁은 화면(960px 이하)에서 원 대신 보이는 목록 */}
          <ul className="release-list">
            {posts.map((post, index) => (
              <li key={post.slug}>
                <button type="button" aria-pressed={post.slug === selectedSlug} onClick={() => select(post)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {post.title}
                </button>
              </li>
            ))}
          </ul>

          <aside className="release-side">
            {/* 카테고리: 같은 분류를 다시 누르면 전체로 돌아갑니다 */}
            <nav className="release-categories" aria-label="카테고리">
              <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>
                <span>전체</span>
                <span>{posts.length}</span>
              </button>
              {categories.map(([label, count]) => (
                <Fragment key={label}>
                  <button type="button" aria-pressed={category === label} onClick={() => setCategory(category === label ? null : label)}>
                    <span>{label}</span>
                    <span>{count}</span>
                  </button>
                  {/* 고른 분류 바로 아래에 그 분류의 글 목록을 펼칩니다. 번호는 종이 번호와 같습니다 */}
                  {category === label && (
                    <ol className="release-category-posts" aria-label={`${label} 글 목록`}>
                      {posts.map((post, index) => releaseGroupOf(post) === label && (
                        <li key={post.slug}>
                          <button type="button" title={post.title} aria-current={post.slug === selectedSlug ? "true" : undefined} onClick={() => select(post)}>
                            <span>{String(index + 1).padStart(2, "0")}</span>
                            <span>{post.title}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </Fragment>
              ))}
            </nav>

            {/* 미리보기: key가 바뀔 때마다 오른쪽에서 밀려 들어오는 애니메이션이 다시 재생됩니다 */}
            <div className="release-preview" aria-live="polite">
              {selected && (
                <div className="release-preview-card" key={selected.slug}>
                  <p className="release-kicker">{releaseGroupOf(selected)}</p>
                  <h2>{selected.title}</h2>
                  <p className="release-preview-summary">{selected.summary}</p>
                  <button type="button" className="release-open" onClick={() => setOpenSlug(selected.slug)}>
                    열기 <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          </aside>
        </section>

        <ReleaseReader post={opened} open={Boolean(opened)} onClose={() => setOpenSlug(null)} />
      </main>
    </div>
  );
}
