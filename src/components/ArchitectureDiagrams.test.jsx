import { fireEvent, render, within } from "@testing-library/react";
import { expect, test } from "vitest";
import ArchitectureDiagrams from "./ArchitectureDiagrams";

test.each([
  ["lgu-billing-gw", "Redis · DTO 조립", "Redis에서 원부·응용 컬럼 key 매핑을 조회해 양쪽 PK를 기준으로 DTO를 조립합니다."],
  ["cloudxper-billing", "Redis · 권한 캐시", "TTL 12시간이 지나 만료되면 다음 로그인에서 다시 적재합니다."],
  ["jeonse-support-system", "업무망 연계 배치 · sync", "업무망 배치가 60초마다 새 row_id로 대상 테이블을 조회해"],
])("%s의 노드를 키보드로 선택해 역할을 확인하고 해제한다", (slug, name, explanation) => {
  const { container } = render(<ArchitectureDiagrams slug={slug} />);
  const figure = container.querySelector(".arch-figure");
  const canvas = figure.querySelector(".arch-scroll");
  const button = within(canvas).getByRole("button", { name: `${name} 역할 보기` });
  fireEvent.keyDown(button, { key: "Enter" });
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(figure.querySelector("figcaption .arch-selection")).toHaveTextContent(explanation);
  expect(canvas.querySelector(".arch-dim")).not.toBeNull();
  fireEvent.keyDown(button, { key: " " });
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(figure.querySelector("figcaption .arch-selection")).toHaveTextContent("그림 읽는 순서");
  expect(canvas.querySelector(".arch-dim")).toBeNull();
});

test("모바일 구성도는 망간 연계·보안 노드와 연결 방향을 보존하고 역할을 펼친다", () => {
  const { container } = render(<ArchitectureDiagrams slug="jeonse-support-system" figureIds={["public-network"]} />);
  const mobile = container.querySelector(".arch-mobile-layout");
  const sync = within(mobile).getByRole("button", { name: "업무망 연계 배치 · sync 역할 보기" });
  expect(within(mobile).getByRole("button", { name: "보안 개선 지점 역할 보기" })).toBeInTheDocument();
  expect(within(mobile).getByRole("region", { name: "구성 요소 연결 흐름" })).toHaveTextContent("④ 조회·반영");
  expect(within(mobile).getAllByLabelText("양방향").length).toBeGreaterThan(0);
  fireEvent.click(sync);
  expect(sync).toHaveAttribute("aria-expanded", "true");
  expect(mobile.querySelector(".arch-mobile-detail")).toHaveTextContent("매일 23시에는 전체 데이터를 일괄로 다시 맞춥니다");
});
