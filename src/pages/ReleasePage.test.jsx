import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReleasePage, { fanAngles, releaseGroupOf, RELEASE_GROUP_ORDER } from "./ReleasePage";
import { CATEGORY_DEFINITIONS, getAllPosts, getReleasePosts } from "../lib/posts";

// 분류 이름에 "+" 같은 정규식 기호가 있어도 글자 그대로 찾도록 포함 여부로 비교합니다.
const nameOf = (label) => (accessibleName) => accessibleName.includes(label);

// frontmatter의 category 원문을 직접 확인하기 위한 원본 (태그로 추론된 값에 가려지는 오타를 잡기 위함)
const rawPosts = import.meta.glob("../posts/*.md", { query: "?raw", import: "default", eager: true });
const categoryIds = new Set(CATEGORY_DEFINITIONS.flatMap((group) => group.subs.map((sub) => sub.id)));

function rawCategoryOf(slug) {
  const raw = rawPosts[`../posts/${slug}.md`] ?? "";
  return raw.match(/^category:\s*(.+)$/m)?.[1].trim() ?? "";
}

describe("Release", () => {
  it("release: true 글만 골라 냅니다", () => {
    const released = getReleasePosts();
    expect(released.length).toBeGreaterThanOrEqual(5);
    expect(released.length).toBeLessThan(getAllPosts().length);
    expect(released.every((post) => post.release)).toBe(true);
  });

  // 글을 추가할 때 빠뜨리기 쉬운 항목을 막습니다. (README "릴리스(Release) 글 추가" 참고)
  it("릴리스 글은 미리보기에 쓸 요약과 등록된 카테고리를 갖습니다", () => {
    getReleasePosts().forEach((post) => {
      expect(post.summary, `${post.slug}: summary가 비어 있습니다`).not.toBe("");
      expect(categoryIds.has(rawCategoryOf(post.slug)), `${post.slug}: category "${rawCategoryOf(post.slug)}"가 CATEGORY_DEFINITIONS에 없습니다`).toBe(true);
      if (post.releaseGroup) {
        expect(RELEASE_GROUP_ORDER, `${post.slug}: releaseGroup "${post.releaseGroup}"가 RELEASE_GROUP_ORDER에 없습니다`).toContain(post.releaseGroup);
      }
    });
  });

  it("종이를 원 위에 대칭으로 펼칩니다", () => {
    expect(fanAngles(1)).toEqual([0]);
    const angles = fanAngles(5);
    expect(angles[0]).toBe(-angles[4]);
    expect(angles[2]).toBe(0);
  });

  it("분류를 고르면 그 아래에 분류의 글 목록이 펼쳐지고, 목록에서 글을 고를 수 있습니다", () => {
    const posts = getReleasePosts();
    const label = releaseGroupOf(posts[0]);
    const members = posts.filter((post) => releaseGroupOf(post) === label);
    const { container } = render(
      <MemoryRouter>
        <ReleasePage />
      </MemoryRouter>,
    );

    expect(container.querySelector(".release-category-posts")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: nameOf(label) }));
    const list = screen.getByRole("list", { name: `${label} 글 목록` });
    expect(within(list).getAllByRole("button")).toHaveLength(members.length);

    const target = members[members.length - 1];
    fireEvent.click(within(list).getByRole("button", { name: nameOf(target.title) }));
    expect(within(list).getByRole("button", { name: nameOf(target.title) })).toHaveAttribute("aria-current", "true");
    const preview = container.querySelector(".release-preview");
    expect(within(preview).getByRole("heading", { name: target.title })).toBeInTheDocument();

    // 같은 분류를 다시 누르면 전체로 돌아가며 목록이 접힙니다.
    fireEvent.click(screen.getByRole("button", { name: nameOf(label) }));
    expect(container.querySelector(".release-category-posts")).toBeNull();
  });

  it("종이를 누르면 미리보기, 열기를 누르면 본문을 펼칩니다", async () => {
    const [first] = getReleasePosts();
    const { container } = render(
      <MemoryRouter>
        <ReleasePage />
      </MemoryRouter>,
    );

    const papers = container.querySelectorAll(".release-paper");
    expect(papers).toHaveLength(getReleasePosts().length);

    fireEvent.click(screen.getByRole("button", { name: nameOf(releaseGroupOf(first)) }));
    expect(papers[0]).not.toHaveClass("is-dimmed");
    expect([...papers].some((paper) => paper.classList.contains("is-dimmed"))).toBe(true);

    fireEvent.click(papers[0]);
    expect(papers[0]).toHaveAttribute("aria-pressed", "true");

    // 다른 분류를 골라 둔 상태에서 종이를 누르면 카테고리가 그 종이의 분류로 자동으로 바뀝니다.
    const other = getReleasePosts().find((post) => releaseGroupOf(post) !== releaseGroupOf(first));
    const otherIndex = getReleasePosts().indexOf(other);
    fireEvent.click(screen.getByRole("button", { name: nameOf(releaseGroupOf(other)) }));
    expect(papers[0]).toHaveClass("is-dimmed");
    fireEvent.click(papers[0]);
    expect(screen.getByRole("button", { name: nameOf(releaseGroupOf(first)) })).toHaveAttribute("aria-pressed", "true");
    expect(papers[0]).not.toHaveClass("is-dimmed");
    expect(papers[otherIndex]).toHaveClass("is-dimmed");
    const preview = container.querySelector(".release-preview");
    expect(within(preview).getByRole("heading", { name: first.title })).toBeInTheDocument();

    fireEvent.click(within(preview).getByRole("button", { name: /열기/ }));
    const reader = container.querySelector(".release-reader");
    expect(reader).toHaveClass("is-open");
    expect(await within(reader).findByRole("link", { name: "블로그에서 보기" })).toHaveAttribute("href", `/blog/${first.slug}`);
    await within(reader).findByText((_, element) => element?.classList?.contains("release-prose"));

    fireEvent.click(within(reader).getByRole("button", { name: "접기" }));
    expect(reader).not.toHaveClass("is-open");
  });
});
