import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// 실제 문서 목록은 아직 비어 있으므로 예시 문서로 팝업 동작을 확인합니다.
vi.mock("../data/releases", () => ({
  releaseGroups: ["CloudXper 고도화", "기업 면접 준비"],
  default: [
    { slug: "a", title: "예시 문서 A", group: "CloudXper 고도화", summary: "요약 A", date: "2026-12-05" },
    { slug: "b", title: "예시 문서 B", group: "기업 면접 준비", summary: "요약 B", date: "2026-12-05" },
  ],
}));

const { default: ReleasePage } = await import("./ReleasePage");

describe("Release 팝업", () => {
  it("열기를 누르면 팝업이 뜨고, 닫기·Esc로 닫힙니다", () => {
    const { container } = render(
      <MemoryRouter>
        <ReleasePage />
      </MemoryRouter>,
    );
    fireEvent.click(container.querySelectorAll(".release-paper")[0]);
    fireEvent.click(within(container.querySelector(".release-preview")).getByRole("button", { name: /열기/ }));

    const dialog = screen.getByRole("dialog", { name: "예시 문서 A" });
    expect(dialog.querySelector(".release-a4")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(within(dialog).getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");

    fireEvent.doubleClick(container.querySelectorAll(".release-paper")[1]);
    expect(screen.getByRole("dialog", { name: "예시 문서 B" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("분류를 눌러도 문서가 없으면 빈 목록을 만들지 않습니다", () => {
    const { container } = render(
      <MemoryRouter>
        <ReleasePage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: (name) => name.includes("CloudXper 고도화") }));
    expect(container.querySelectorAll(".release-category-posts li")).toHaveLength(1);
  });
  it("선택된 종이를 한 번 더 누르면 팝업이 열린다", () => {
    const { container } = render(<MemoryRouter><ReleasePage /></MemoryRouter>);
    const paper = container.querySelectorAll(".release-paper")[0];
    fireEvent.click(paper);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(paper);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
