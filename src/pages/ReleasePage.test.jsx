import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReleasePage, { fanAngles } from "./ReleasePage";
import { getAllPosts, getReleasePosts } from "../lib/posts";

describe("Release", () => {
  it("release: true 글만 골라 냅니다", () => {
    const released = getReleasePosts();
    expect(released.length).toBeGreaterThanOrEqual(5);
    expect(released.length).toBeLessThan(getAllPosts().length);
    expect(released.every((post) => post.release)).toBe(true);
  });

  it("종이를 원 위에 대칭으로 펼칩니다", () => {
    expect(fanAngles(1)).toEqual([0]);
    const angles = fanAngles(5);
    expect(angles[0]).toBe(-angles[4]);
    expect(angles[2]).toBe(0);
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

    fireEvent.click(screen.getByRole("button", { name: new RegExp(first.category.subLabel) }));
    expect(papers[0]).not.toHaveClass("is-dimmed");
    expect([...papers].some((paper) => paper.classList.contains("is-dimmed"))).toBe(true);

    fireEvent.click(papers[0]);
    expect(papers[0]).toHaveAttribute("aria-pressed", "true");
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
