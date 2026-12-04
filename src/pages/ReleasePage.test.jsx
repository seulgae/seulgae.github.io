import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReleasePage, { categoryCounts, fanAngles } from "./ReleasePage";
import releases, { releaseGroups } from "../data/releases";
import { getAllPosts } from "../lib/posts";

describe("Release", () => {
  it("블로그 글과 연결되지 않습니다", () => {
    expect(getAllPosts().some((post) => "release" in post || "releaseGroup" in post)).toBe(false);
  });

  it("릴리스 문서의 분류는 releaseGroups 중 하나입니다", () => {
    releases.forEach((item) => {
      expect(releaseGroups, `${item.slug}: group "${item.group}"가 releaseGroups에 없습니다`).toContain(item.group);
    });
  });

  it("종이를 원 위에 대칭으로 펼칩니다", () => {
    expect(fanAngles(1)).toEqual([0]);
    const angles = fanAngles(5);
    expect(angles[0]).toBe(-angles[4]);
    expect(angles[2]).toBe(0);
  });

  it("문서가 없어도 원과 분류 목록 구조를 보여 줍니다", () => {
    const { container } = render(
      <MemoryRouter>
        <ReleasePage />
      </MemoryRouter>,
    );
    expect(container.querySelector(".release-hub")).toHaveTextContent(String(releases.length));
    expect(container.querySelectorAll(".release-paper")).toHaveLength(releases.length);
    expect(categoryCounts(releases).map(([label]) => label)).toEqual(releaseGroups);
    releaseGroups.forEach((label) => {
      expect(screen.getByRole("button", { name: (name) => name.includes(label) })).toBeInTheDocument();
    });
  });
});
