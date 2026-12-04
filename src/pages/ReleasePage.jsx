/**
 * 릴리스(Release) 화면 — 블로그와 따로 관리하는 문서(src/data/releases.js)를 모아 보여주는 단독 화면입니다.
 * 지금은 화면 구조만 있고 문서는 비어 있습니다. 문서마다 A4 크기 웹페이지를 만들어 연결할 예정입니다.
 *
 * 화면 구성
 *   - 가운데: 원(hub) 위에 문서 한 편당 종이 한 장을 부채꼴로 펼칩니다.
 *       · 마우스를 올리면 그 종이만 크게 확대되고, 누르면 선택되어 미리보기가 나옵니다. 더블클릭하면 바로 엽니다.
 *   - 열기: 미리보기의 열기를 누르면 A4 문서 팝업(ReleaseModal)이 뜨고, 팝업 안에서 스크롤해 봅니다.
 *   - 오른쪽: 카테고리 목록(누르면 해당 종이만 강조, 아래에 그 분류의 문서 목록)과 선택한 문서의 미리보기.
 *   - 960px 이하: 원 대신 문서 목록(.release-list)으로 보여 줍니다.
 *
 * 포트폴리오 헤더·푸터 없이 표시되도록 App.jsx에서 PortfolioLayout 밖에 라우트를 둡니다.
 * 색상은 styles/release.css에서 이 화면에만 흑백 토큰을 덮어씁니다.
 *
 * @author seulgae
 * @version 2.0, 블로그 글 연결을 걷어내고 화면 구조만 남김
 * @see "../data/releases.js" — 문서 목록과 분류
 * @see "../styles/release.css"
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import releases, { releaseGroups } from "../data/releases";
import { useTheme } from "../hooks/useTheme";
import BrandSignature from "../components/BrandSignature";
import { paths } from "../routes";
import "../styles/release.css";
import "../styles/releaseDoc.css";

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
 * 오른쪽 카테고리 목록에 쓸 [분류 이름, 문서 수] 목록을 만듭니다.
 * 문서가 없어도 releaseGroups의 모든 분류를 순서대로 보여 줍니다.
 * @param {object[]} items 릴리스 문서 목록
 * @returns {Array<[string, number]>} 분류별 문서 수
 */
export function categoryCounts(items) {
  return releaseGroups.map((label) => [label, items.filter((item) => item.group === label).length]);
}

/**
 * 열기를 누르면 뜨는 팝업입니다. 화면 위에 겹쳐 뜨고, 문서는 팝업 안에서 스크롤해 봅니다.
 * A4 크기(210 × 297mm 비율) 종이에 문서를 그립니다. 지금은 제목·분류·날짜·요약만 있는 자리이며,
 * 문서별 A4 웹페이지가 만들어지면 이 종이 안에 연결합니다.
 * 오른쪽 위 PDF 인쇄: 브라우저 인쇄 창을 열어 A4 종이만 쪽마다 인쇄·PDF 저장합니다.
 * 닫기: 닫기 버튼, 바깥(어두운 배경) 클릭, Esc 키. 열려 있는 동안 뒤 화면은 스크롤되지 않습니다.
 * @param {object} props 컴포넌트 속성
 * @param {object} props.doc 열린 문서
 * @param {() => void} props.onClose 닫기 처리
 * @returns {import("react").ReactElement} 문서 팝업
 */
function ReleaseModal({ doc, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="release-modal" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="release-modal-window" role="dialog" aria-modal="true" aria-label={doc.title}>
        <div className="release-modal-bar">
          <span>{doc.group}</span>
          <div className="release-modal-actions">
            {/* 브라우저 인쇄 창을 엽니다. 대상에서 "PDF로 저장"을 고르면 A4 PDF가 됩니다 (인쇄 스타일: releaseDoc.css) */}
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
  );
}

/**
 * 릴리스 화면 전체를 조립합니다.
 * 상태는 두 가지입니다.
 *   - category: 오른쪽에서 고른 분류 (null이면 전체). 다른 분류의 종이는 흐리게 표시
 *   - selectedSlug: 누른 종이 → 미리보기에 표시
 * @returns {import("react").ReactElement} 릴리스 화면
 */
export default function ReleasePage() {
  // 포트폴리오와 같은 다크/라이트 설정을 따릅니다. (테스트처럼 Provider가 없으면 dark)
  const theme = useTheme()?.[0] ?? "dark";
  const posts = releases;
  const angles = useMemo(() => fanAngles(posts.length), [posts.length]);
  const categories = useMemo(() => categoryCounts(posts), [posts]);
  const [category, setCategory] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [openSlug, setOpenSlug] = useState(null);
  // 닫히는 중인 서랍. 닫힘 애니메이션(release.css release-drawer-close)이 끝날 때까지 서랍 속을 남겨 둡니다
  const [closingDrawer, setClosingDrawer] = useState(null);

  useEffect(() => {
    if (!closingDrawer) return undefined;
    const timer = setTimeout(() => setClosingDrawer(null), 320);
    return () => clearTimeout(timer);
  }, [closingDrawer]);

  /** 분류 선택. 열려 있던 서랍은 닫힘 애니메이션을 거칩니다. 같은 분류를 다시 고르면 전체(null)로 */
  const chooseCategory = (label) => {
    if (category) setClosingDrawer(category);
    setCategory(category === label ? null : label);
  };
  const opened = posts.find((post) => post.slug === openSlug) ?? null;
  const selected = posts.find((post) => post.slug === selectedSlug) ?? null;
  const dimmed = (post) => category !== null && post.group !== category;

  // 종이(또는 목록)를 고르면 오른쪽 카테고리도 그 글의 분류로 자동으로 바뀝니다.
  const select = (post) => {
    setSelectedSlug(post.slug);
    setCategory(post.group);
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
                onClick={() => (post.slug === selectedSlug ? setOpenSlug(post.slug) : select(post))}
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
            {/* 카테고리: 서랍장. 분류 하나가 서랍 하나이고, 고르면 서랍이 앞으로 빠지며 안의 문서 폴더가 보입니다.
                같은 분류를 다시 누르면 서랍이 닫히고 전체로 돌아갑니다. (release.css "서랍장" 참고) */}
            <nav className="release-categories release-cabinet" aria-label="카테고리">
              <button type="button" className="release-drawer-front" aria-pressed={category === null} onClick={() => chooseCategory(null)}>
                <span className="release-drawer-label">전체</span>
                <span className="release-drawer-handle" aria-hidden="true" />
                <span className="release-drawer-count">{posts.length}</span>
              </button>
              {categories.map(([label, count]) => (
                <div key={label} className={`release-drawer${category === label && count > 0 ? " is-open" : ""}${closingDrawer === label && category !== label ? " is-closing" : ""}`}>
                  <button type="button" className="release-drawer-front" aria-pressed={category === label} onClick={() => chooseCategory(label)}>
                    <span className="release-drawer-label">{label}</span>
                    <span className="release-drawer-handle" aria-hidden="true" />
                    <span className="release-drawer-count">{count}</span>
                  </button>
                  {/* 서랍 안: 문서마다 탭이 달린 폴더 한 장. 번호는 종이 번호와 같습니다 */}
                  {(category === label || closingDrawer === label) && count > 0 && (
                    <ol className="release-category-posts" aria-label={`${label} 글 목록`}>
                      {posts.map((post, index) => post.group === label && (
                        <li key={post.slug}>
                          <button type="button" title={post.title} aria-current={post.slug === selectedSlug ? "true" : undefined} onClick={() => select(post)}>
                            <span>{String(index + 1).padStart(2, "0")}</span>
                            <span>{post.title}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              ))}
            </nav>

            {/* 미리보기: key가 바뀔 때마다 오른쪽에서 밀려 들어오는 애니메이션이 다시 재생됩니다 */}
            <div className="release-preview" aria-live="polite">
              {posts.length === 0 && <p className="release-preview-summary">문서를 준비하고 있습니다.</p>}
              {selected && (
                <div className="release-preview-card" key={selected.slug}>
                  <p className="release-kicker">{selected.group}</p>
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
      </main>
      {opened && <ReleaseModal doc={opened} onClose={() => setOpenSlug(null)} />}
    </div>
  );
}
