import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { getReleasePosts, loadPostBody } from "../lib/posts";
import { paths } from "../routes";
import "../styles/release.css";

const headingPlugins = [[rehypeSlug, { prefix: "release-" }]];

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

/** 원 위에 종이를 부채꼴로 펼칠 각도(0° = 위쪽)를 계산합니다. */
export function fanAngles(count) {
  if (count <= 1) return [0];
  const spread = Math.min(26 * (count - 1), 200);
  return Array.from({ length: count }, (_, index) => -spread / 2 + (spread * index) / (count - 1));
}

function categoryCounts(posts) {
  const counts = new Map();
  posts.forEach((post) => {
    const label = post.category?.subLabel ?? "기타";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return [...counts.entries()];
}

function ReleaseReader({ post, open, onClose }) {
  const [state, setState] = useState({ slug: null, body: "", error: false });
  const sectionRef = useRef(null);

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
                <p className="release-kicker">{post.category?.subLabel}</p>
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

export default function ReleasePage() {
  const posts = useMemo(() => getReleasePosts(), []);
  const angles = useMemo(() => fanAngles(posts.length), [posts.length]);
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [openSlug, setOpenSlug] = useState(null);
  const selected = posts.find((post) => post.slug === selectedSlug) ?? null;
  const opened = posts.find((post) => post.slug === openSlug) ?? null;

  const select = (slug) => {
    setSelectedSlug(slug);
    if (openSlug && openSlug !== slug) setOpenSlug(null);
  };

  return (
    <main className="release-page">
      <header className="release-hero">
        <p className="release-kicker">RELEASE</p>
        <h1>Release</h1>
        <p>블로그에 쌓인 글 중, 직접 겪고 다시 정리해 내 것으로 만든 글만 모았습니다.</p>
      </header>

      <div className="release-layout">
        <div className="release-stage" aria-label="릴리스 문서">
          <div className="release-hub" aria-hidden="true">
            <strong>{posts.length}</strong>
            <span>released</span>
          </div>
          {posts.map((post, index) => (
            <button
              key={post.slug}
              type="button"
              className="release-paper"
              style={{ "--angle": `${angles[index]}deg`, "--order": index }}
              aria-pressed={post.slug === selectedSlug}
              aria-label={post.title}
              onClick={() => select(post.slug)}
              onDoubleClick={() => setOpenSlug(post.slug)}
            >
              <span className="release-paper-no">{String(index + 1).padStart(2, "0")}</span>
              <span className="release-paper-lines" aria-hidden="true"><i /><i /><i /><i /><i /></span>
              <span className="release-paper-title">{post.title}</span>
            </button>
          ))}
        </div>

        <ul className="release-list">
          {posts.map((post, index) => (
            <li key={post.slug}>
              <button type="button" aria-pressed={post.slug === selectedSlug} onClick={() => select(post.slug)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {post.title}
              </button>
            </li>
          ))}
        </ul>

        <aside className="release-side">
          <div className="release-preview" aria-live="polite">
            {selected ? (
              <div className="release-preview-card" key={selected.slug}>
                <p className="release-kicker">{selected.category?.subLabel}</p>
                <h2>{selected.title}</h2>
                <p className="release-preview-summary">{selected.summary}</p>
                <p className="release-preview-date">{selected.date}</p>
                <button type="button" className="release-open" onClick={() => setOpenSlug(selected.slug)}>
                  열기
                </button>
              </div>
            ) : (
              <p className="release-preview-empty">종이를 누르면 여기에서 미리 볼 수 있습니다.</p>
            )}
          </div>
          <dl className="release-counts">
            {categoryCounts(posts).map(([label, count]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <ReleaseReader post={opened} open={Boolean(opened)} onClose={() => setOpenSlug(null)} />
    </main>
  );
}
