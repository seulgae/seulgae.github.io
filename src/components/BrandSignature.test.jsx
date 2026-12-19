import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import BrandSignature from "./BrandSignature";
import RouteTopbar from "./route/RouteTopbar";
import { paths } from "../routes";

test("포트폴리오 공통 로고는 gth. 워드마크를 표시한다", () => {
  const { container } = render(<BrandSignature />);
  const wordmark = container.querySelector(".brand-signature--wordmark");
  expect(wordmark.textContent).toBe("gth.");
  expect(wordmark.querySelector(".brand-signature-dot")).toHaveTextContent(".");
});

test("새 포트폴리오 헤더도 같은 로고와 홈 링크를 사용한다", () => {
  render(<MemoryRouter><RouteTopbar /></MemoryRouter>);
  const brand = screen.getByRole("link", { name: "슬개 포트폴리오 처음으로" });
  expect(brand).toHaveAttribute("href", paths.home);
  expect(brand).toHaveTextContent("gth.");
  expect(brand.querySelector(".brand-signature--wordmark")).toBeInTheDocument();
});

test("별도의 릴리스 로고는 기존 코드형 문구를 유지한다", () => {
  const { container } = render(<BrandSignature context="release" />);
  expect(container.querySelector(".brand-signature")).toHaveTextContent("gth(release);");
  expect(container.querySelector(".brand-signature--wordmark")).not.toBeInTheDocument();
});
