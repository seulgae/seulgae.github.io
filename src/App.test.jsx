import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";
import projects, { billingOperationsProject } from "./data/projects";
import sideProjects, { sideProjectInfrastructure } from "./data/sideProjects";
import awards from "./data/awards";
import { careerPages } from "./data/resumeCareer";
import education from "./data/education";
import licenses from "./data/licenses";
import profile from "./data/profile";
import { paths } from "./routes";
import { siteConfig } from "./siteConfig";

vi.mock("./siteConfig", () => ({
  siteConfig: { sideProjects: "OFF", techBlogUrl: "https://seulgae-lab.tail2fcf41.ts.net:10000" },
}));

async function renderAt(path) {
  window.history.pushState({}, "", path);

  let result;
  await act(async () => {
    result = render(<App />);
  });
  await waitFor(() => expect(screen.queryByText("페이지를 불러오는 중입니다.")).not.toBeInTheDocument());
  return result;
}

beforeEach(() => {
  siteConfig.sideProjects = "OFF";
  window.history.pushState({}, "", "/");
  Object.defineProperty(window, "scrollY", {
    value: 0,
    writable: true,
    configurable: true,
  });
});

test.each([paths.home, paths.projectDetail("lgu-billing-operations"), paths.resume])(
  "%s 상단에 홈으로 연결되는 gth. 로고를 표시한다",
  async (path) => {
    await renderAt(path);
    const logo = await screen.findByRole("link", { name: "슬개 포트폴리오 처음으로" });
    expect(logo).toHaveTextContent(/^gth\.$/);
    expect(logo).toHaveAttribute("href", paths.home);
    expect(within(logo).getByText(".")).toBeVisible();
  },
);

test("간단히 보기를 눌러도 홈의 노선도와 상세 링크가 같은 화면에 남는다", async () => {
  await renderAt(paths.home);
  const main = screen.getByRole("main");
  const education = within(main).getByRole("heading", { name: "LG CNS U-CAMP 36기" });
  const projectLink = within(main).getByRole("link", {
    name: "프로젝트 상세 보기 · 빌링 디지털 서비스 시스템 운영·개발",
  });
  const open = screen.getByRole("button", { name: "간단히 보기" });
  const inventory = within(main).getByRole("region", { name: "기술 인벤토리" });
  expect(within(main).getByRole("link", { name: /최근 경력 바로가기/ }).nextElementSibling).toContainElement(inventory);
  await userEvent.click(open);

  expect(main.querySelectorAll("#skills")).toHaveLength(1);
  expect(window.location.pathname).toBe(paths.home);
  expect(screen.getByRole("main")).toBe(main);
  expect(main).toContainElement(education);
  expect(main).toContainElement(projectLink);
  expect(open).toHaveFocus();
  const summary = within(screen.getByRole("article", { name: "포트폴리오 요약" }));
  expect(summary.getByRole("heading", { name: "기술 인벤토리" })).toBeInTheDocument();
  expect(summary.getAllByRole("link", { name: "상세 보기" })).toHaveLength(4);
  expect(summary.getAllByRole("heading", { level: 5 })).toHaveLength(9);
  expect(screen.getByRole("link", { name: "출력용 이력서 (A4)" })).toHaveAttribute("href", paths.resume);
  expect(summary.getByText("웹 디자인 개발기능사")).toBeInTheDocument();
  expect(summary.getByText("컴퓨터공학과 학사")).toBeInTheDocument();
  expect(within(main).getByText("2022.11–2025.05")).toBeInTheDocument();
  expect(summary.getByRole("heading", { name: "대용량 데이터 처리 및 운영 업무 자동화" })).toBeInTheDocument();
  expect(summary.getByText(/CSV 업로드 이후 4개 요금 유형 분류·적재 자동화/)).toBeInTheDocument();
  expect(summary.queryByText(/실패 시 JobPass/)).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "노선도 보기" }));
  expect(within(main).getByRole("heading", { name: "(주)지이씨랩 입사" })).toBeInTheDocument();
  expect(within(main).queryByText(/CSV 약 10만 건을 4개 요금 유형으로 분류/)).not.toBeInTheDocument();
});

test("포트폴리오 테마는 간단히 보기와 프로젝트 상세에서 이어진다", async () => {
  const { container } = await renderAt(paths.home);
  expect(container.querySelector(".route-home")).toHaveAttribute("data-theme", "light");
  await userEvent.click(screen.getByRole("button", { name: "어두운 테마로 전환" }));
  expect(container.querySelector(".route-home")).toHaveAttribute("data-theme", "dark");
  await userEvent.click(screen.getByRole("button", { name: "간단히 보기" }));
  const summary = within(screen.getByRole("article", { name: "포트폴리오 요약" }));
  await userEvent.click(summary.getAllByRole("link", { name: "상세 보기" })[0]);
  await waitFor(() => expect(container.querySelector(".route-detail")).toHaveAttribute("data-theme", "dark"));
  await userEvent.click(screen.getByRole("button", { name: "밝은 테마로 전환" }));
  expect(container.querySelector(".route-detail")).toHaveAttribute("data-theme", "light");
});

test.each(["/old", "/old#projects", "/#%", "/#%E0%A4%A"])("%s에서 현재 홈을 표시한다", async (path) => {
  await renderAt(path);
  expect(window.location.pathname).toBe(paths.home);
  expect(screen.getByRole("button", { name: "간단히 보기" })).toBeInTheDocument();
});

test("출력용 이력서는 두 장에 경력과 수상·자격·학력을 배치한다", async () => {
  await renderAt(paths.resume);
  expect(document.title).toBe("길태형_이력_경력기술서");

  const cover = screen.getByRole("region", { name: "이력서 첫 장" });
  expect(within(cover).getByRole("heading", { level: 1, name: "길태형" })).toBeInTheDocument();
  expect(within(cover).getByRole("img", { name: "길태형 증명사진" })).toHaveAttribute("src", "/resume-portrait.jpg");
  expect(within(cover).queryByRole("heading", { name: "ABOUT" })).not.toBeInTheDocument();
  expect(within(cover).queryByRole("heading", { name: "TECH STACK", exact: true })).not.toBeInTheDocument();
  expect(within(cover).getByText(profile.resumeCover.tagline)).toBeInTheDocument();
  expect(within(cover).getByText(profile.resumeCover.role)).toBeInTheDocument();
  expect(within(cover).getByRole("link", { name: profile.email })).toHaveAttribute("href", `mailto:${profile.email}`);
  expect(document.querySelectorAll(".resume-paper")).toHaveLength(2);
  const latestCompany = within(cover).getByRole("region", { name: projects[0].company });
  expect(within(latestCompany).getByRole("heading", { level: 3, name: projects[0].company })).toBeInTheDocument();
  expect(within(latestCompany).getByRole("heading", { level: 4, name: careerPages[0][0].title })).toBeInTheDocument();
  expect(within(cover).queryByRole("region", { name: projects[1].company })).not.toBeInTheDocument();
  const achievements = within(latestCompany).getAllByRole("heading", { level: 5 });
  expect(achievements).toHaveLength(3);
  const security = achievements[1].closest("section");
  expect(security).toHaveTextContent("AI와 기술 자료로 시큐어코딩 방안 검토");
  expect(security).toHaveTextContent("Claude 세션별로 역할을 나눠");
  expect(security).toHaveTextContent("취약점 358건 → 4건으로 감소");
  expect(security).toHaveTextContent("SQL Injection 14건 해소");
  expect(achievements[0]).toHaveTextContent("운영 행정망 Slow Query 분석 및 인덱스 튜닝");
  expect(within(latestCompany).getByText("SQL Injection 14건 해소")).toBeInTheDocument();
  expect(within(latestCompany).getByText("Full-Stack Engineer")).toBeInTheDocument();
  expect(within(latestCompany).getByRole("region", { name: "주요 담당 업무" })).toHaveTextContent(/Maven으로 JAR 패키징/);

  const lastPage = screen.getByRole("region", { name: "이력서 두 번째 장" });
  const previousCompany = within(lastPage).getByRole("region", { name: projects[1].company });
  expect(within(previousCompany).getByRole("heading", { level: 3, name: projects[1].company })).toBeInTheDocument();
  expect(within(previousCompany).getAllByRole("heading", { level: 5 })).toHaveLength(5);
  expect(within(previousCompany).getByRole("heading", { name: "대용량 데이터 처리 및 운영 업무 자동화" })).toBeInTheDocument();
  expect(within(previousCompany).getByText("4개 요금 유형 분류·적재 자동화")).toBeInTheDocument();
  expect(within(previousCompany).getByText(/WebSquare/)).toBeInTheDocument();
  const awardsSection = within(cover).getByRole("region", { name: "수상 이력" });
  expect(awardsSection.compareDocumentPosition(latestCompany) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  awards.forEach((item) => expect(awardsSection).toHaveTextContent(`${item.resumeTitle} ${item.date}`));
  const certifications = within(cover).getByRole("region", { name: "보유 자격" });
  licenses.forEach((item) => {
    expect(certifications).toHaveTextContent(`${item.title} ${item.date.slice(0, 7)}`);
  });
  const degree = education.find((item) => item.id === "hycu-bachelor");
  const academic = within(cover).getByRole("region", { name: "학력·교육" });
  expect(academic).toHaveTextContent(degree.degree);
  education.forEach(({ school, period }) => {
    expect(academic).toHaveTextContent(`${school} | ${period}`);
  });
  expect(academic).toHaveTextContent(degree.summary);
  expect(within(lastPage).queryByRole("heading", { name: /^(수상 이력|보유 자격|학력·교육)$/ })).not.toBeInTheDocument();
});

test("간단히 보기에서 프로젝트 상세와 문제 해결 사례를 열 수 있다", async () => {
  await renderAt(paths.home);
  await userEvent.click(screen.getByRole("button", { name: "간단히 보기" }));
  const summary = screen.getByRole("article", { name: "포트폴리오 요약" });
  const link = within(summary).getAllByRole("link", { name: "상세 보기" })
    .find((item) => item.getAttribute("href") === paths.projectDetail(projects[0].slug));
  await userEvent.click(link);
  await screen.findByRole("heading", { level: 1, name: projects[0].title });
  expect(window.location.pathname).toBe(paths.projectDetail(projects[0].slug));
  // 노선도와 겹치는 요약 표·결과 목록은 상세에 두지 않습니다.
  expect(screen.queryByRole("table", { name: "프로젝트 요약" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { level: 2, name: "결과 및 성과" })).not.toBeInTheDocument();
  ["프로젝트 소개", "주요 기능", "시스템 아키텍처", "주요 문제 해결 사례"].forEach((name) => {
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
  });
  projects[0].achievements[0].detail.split("\n").forEach((line) => expect(screen.getByText(line)).toBeInTheDocument());
  expect(screen.getAllByText(projects[0].achievements[0].result)).toHaveLength(1);
  expect(document.getElementById("case-1")).toHaveClass("project-case-study");
  // 해결 과정 버튼은 블로그로 이동하지 않고 릴리스 A4 문서 팝업을 엽니다
  expect(screen.queryByRole("link", { name: /Claude 세션 분리/ })).not.toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /CWE-79·476·209·330·489·615/ })).toHaveLength(1);
  await userEvent.click(screen.getByRole("button", { name: /Claude 세션 분리/ }));
  const releaseDialog = screen.getByRole("dialog", { name: /Claude와 검토하고/ });
  expect(within(releaseDialog).getByRole("button", { name: "PDF 인쇄" })).toBeInTheDocument();
  await userEvent.click(within(releaseDialog).getByRole("button", { name: "닫기" }));
  expect(screen.queryByRole("dialog", { name: /Claude와 검토하고/ })).not.toBeInTheDocument();
  const overview = await screen.findByRole("region", { name: "전체 시스템 구성 시스템 아키텍처 및 데이터 흐름" });
  expect(within(overview).getByRole("heading", { name: "01 / 망 분리 환경과 데이터 동기화" })).toBeInTheDocument();
  expect(within(overview).queryByRole("heading", { name: "02 / SSH 기반 서버 점검과 이력 조회" })).not.toBeInTheDocument();
  const publicSkills = screen.getByRole("region", { name: "사용 기술" });
  expect(publicSkills).toHaveTextContent("CUBRID");
  expect(within(publicSkills).queryByRole("heading", { name: "캐시" })).not.toBeInTheDocument();
  const infrastructure = screen.getByRole("heading", { name: "인프라 자원 모니터링 시스템 구축 및 운영 자동화" }).closest("article");
  expect(within(infrastructure).getByRole("region", { name: "서버 점검 수집 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.queryByRole("img", { name: /공개 메인 화면/ })).not.toBeInTheDocument();
  expect(screen.getByRole("list", { name: "피해 신청 및 행정 처리 흐름" })).toBeInTheDocument();
  expect(screen.queryByText("S · 상황")).not.toBeInTheDocument();
  expect(screen.getAllByRole("heading", { name: "02 / SSH 기반 서버 점검과 이력 조회" })).toHaveLength(1);
  expect(screen.queryByRole("button", { name: /크게 보기/ })).not.toBeInTheDocument();
  expect(document.querySelector(".arch-help")).not.toBeInTheDocument();
  const architectureHelp = screen.getByRole("button", { name: "시스템 아키텍처 도움말" });
  fireEvent.click(architectureHelp);
  expect(screen.getByRole("tooltip")).toHaveTextContent("구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다.");
  fireEvent.click(architectureHelp);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  document.querySelectorAll(".project-inline-architecture details").forEach((detail) => {
    expect(detail).toHaveAttribute("open");
  });
  await userEvent.click(screen.getByRole("link", { name: "← 경력 타임라인" }));
  expect(window.location.pathname).toBe(paths.home);
  expect(window.location.hash).toBe("#project-jeonse-support-system");
});

test("상세 목차는 스크롤 위치를 표시하고 클릭해도 현재 프로젝트 경로를 유지한다", async () => {
  await renderAt(paths.projectDetail("jeonse-support-system"));
  const navigation = screen.getByRole("navigation", { name: "프로젝트 상세 목차" });
  ["overview", "features", "architecture", "cases", "stack"].forEach((id, index) => {
    document.getElementById(id).getBoundingClientRect = () => ({ top: index < 2 ? 80 : 2000 });
  });
  fireEvent.scroll(window);
  await waitFor(() => expect(within(navigation).getByRole("link", { name: /주요 기능/ })).toHaveAttribute("aria-current", "location"));
  const architecture = document.getElementById("architecture");
  architecture.scrollIntoView = vi.fn();
  await userEvent.click(within(navigation).getByRole("link", { name: /시스템 아키텍처/ }));
  expect(architecture.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  expect(window.location.pathname).toBe(paths.projectDetail("jeonse-support-system"));
  expect(window.location.hash).toBe("#architecture");
  expect(within(navigation).getByRole("link", { name: /시스템 아키텍처/ })).toHaveAttribute("aria-current", "location");
});

test("상세 하단 뒤로가기는 이전 화면으로 돌아가고 직접 접속 시에는 홈 타임라인의 해당 프로젝트로 이동한다", async () => {
  const { unmount } = await renderAt(paths.home);
  await userEvent.click(screen.getByRole("link", { name: /프로젝트 상세 보기 · 전세사기/ }));
  await userEvent.click(await screen.findByRole("button", { name: "뒤로가기" }));
  await waitFor(() => expect(window.location.pathname).toBe(paths.home));
  unmount();
  await renderAt(paths.projectDetail("cloudxper-billing"));
  await userEvent.click(screen.getByRole("button", { name: "뒤로가기" }));
  await waitFor(() => expect(window.location.pathname).toBe(paths.home));
  expect(window.location.hash).toBe("#project-cloudxper-billing");
});

test("GW 상세 페이지는 해당 프로젝트의 성과와 아키텍처만 표시한다", async () => {
  await renderAt(paths.projectDetail("lgu-billing-gw"));
  expect(screen.getByRole("heading", { level: 1, name: "빌링 서비스·GW 연계 시스템 개발 및 운영" })).toBeInTheDocument();
  projects[1].achievements.forEach((item) => {
    expect(screen.getAllByText(item.result)).toHaveLength(1);
  });
  expect(document.querySelectorAll(".project-case-study")).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "주요 기능" })).toBeInTheDocument();
  const gwSkills = screen.getByRole("region", { name: "사용 기술" });
  expect(within(gwSkills).getByRole("heading", { name: "의존성 관리" }).closest(".stack-zone")).toHaveTextContent(/공통 JAR\s*Nexus/);
  expect(within(gwSkills).getByRole("heading", { name: "메시징" }).closest(".stack-zone")).toHaveTextContent("Kafka");
  const gwStorage = within(gwSkills).getByRole("heading", { name: "데이터 저장소" }).closest(".stack-zone");
  expect(gwStorage).toHaveTextContent("원천·응용 연동 데이터 DB");
  expect(gwStorage).toHaveTextContent("Oracle");
  expect(gwStorage).not.toHaveTextContent("MySQL");
  const gwMetadata = within(gwSkills).getByRole("heading", { name: "연동 메타데이터" }).closest(".stack-zone");
  expect(gwMetadata).toHaveTextContent("매핑 규칙과 연동 DB 형상");
  expect(gwMetadata).toHaveTextContent("Redis");
  expect(gwSkills).not.toHaveTextContent(/Spring Batch|MyBatis/);
  expect(within(gwSkills).queryByRole("heading", { name: "캐시" })).not.toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Kafka GW 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "플랫폼 고도화 시스템 아키텍처 및 데이터 흐름" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /크게 보기/ })).not.toBeInTheDocument();
  expect(screen.queryByText("S · 상황")).not.toBeInTheDocument();
});

test("빌링·청구 상세는 배치 개선 사례와 노선도 복귀 링크를 표시한다", async () => {
  const { slug, title, achievements } = billingOperationsProject;
  await renderAt(paths.projectCase(slug, 0));
  expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  const cases = document.querySelectorAll(".project-case-study");
  expect([...cases].map((item) => item.id)).toEqual(["case-1"]);
  achievements.forEach(({ result }, index) => expect(cases[index]).toHaveTextContent(result));
  expect(within(cases[0]).getByRole("heading", { name: "대용량 데이터 처리 및 운영 업무 자동화" })).toBeInTheDocument();
  expect(within(cases[0]).getByRole("heading", { name: "Chunk 방식을 선택한 이유" })).toBeInTheDocument();
  expect(within(cases[0]).getByRole("heading", { name: "운영 배치 실행과 재처리" })).toBeInTheDocument();
  expect(cases[0]).toHaveTextContent("마지막으로 DB 적재가 완료된 Chunk 다음부터 처리");
  expect(cases[0]).toHaveTextContent("기존 JSch 모듈의 SSH 연결과 SFTP 접근 흐름을 파악");
  const billingComparison = within(cases[0]).getByRole("figure", { name: "파일 처리 배치 전환 전후 구조도" });
  expect(within(billingComparison).getByRole("list", { name: "AS-IS · 단일 요금제 처리" })).toHaveTextContent("파일당 요금제 유형 하나");
  expect(within(billingComparison).getByRole("list", { name: "TO-BE · 4개 요금제 유형 분류·적재" })).toHaveTextContent("A·B·C·D로 분류하고 적재 형식으로 변환");
  const billingSkills = screen.getByRole("region", { name: "사용 기술" });
  const billingBuild = within(billingSkills).getByRole("heading", { name: "빌드와 개발" }).closest("section");
  for (const tool of ["GitLab", "Maven", "Nexus", "Swagger"]) expect(billingBuild).toHaveTextContent(tool);
  const billingQuality = within(billingSkills).getByRole("heading", { name: "품질과 운영" }).closest("section");
  expect(billingQuality).toHaveTextContent("WhaTap");
  expect(within(billingSkills).getByRole("heading", { name: "의존성 관리" }).closest(".stack-zone")).toHaveTextContent(/공통 JAR\s*Nexus/);
  const billingClient = within(billingSkills).getByRole("heading", { name: "화면", exact: true }).closest(".stack-zone");
  expect(billingClient).toHaveTextContent("유큐브 업무 화면");
  expect(billingClient).toHaveTextContent("WebSquare");
  expect(billingSkills).toHaveTextContent("Spring Batch");
  expect(billingSkills).toHaveTextContent("MyBatis");
  const billingStorage = within(billingSkills).getByRole("heading", { name: "데이터 저장소" }).closest(".stack-zone");
  expect(billingStorage).toHaveTextContent("Oracle");
  expect(billingStorage).toHaveTextContent("청구 업무 데이터 적재");
  expect(billingSkills).not.toHaveTextContent("Kafka");
  expect(screen.getByRole("region", { name: "사용 기술" })).toHaveTextContent("Spring Batch");
  expect(screen.getByRole("link", { name: "← 경력 타임라인" })).toHaveAttribute("href", paths.projectStop(slug));
  await userEvent.click(within(cases[0]).getByRole("button", { name: "대용량 CSV 분류·적재 자동화" }));
  const dialog = screen.getByRole("dialog", { name: "대용량 CSV를 4개 유형으로 분류해 DB 적재를 자동화하다" });
  expect(dialog.querySelectorAll(".release-a4")).toHaveLength(2);
  expect(within(dialog).getByRole("figure", { name: "파일 처리 배치 전환 전후 구조도" })).toBeInTheDocument();
  expect(within(dialog).getByRole("heading", { name: /JobPass에서 실패한 배치 이어서 실행/ })).toBeInTheDocument();
  expect(within(dialog).getByText(/이후 A·B·C·D 네 유형의 분류와 DB 적재는 배치가 수행/)).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: "PDF 인쇄" })).toBeInTheDocument();
});

test("CloudXper 상세 페이지는 플랫폼 성과와 아키텍처만 표시한다", async () => {
  await renderAt(paths.projectDetail("cloudxper-billing"));
  expect(screen.getByRole("heading", { level: 1, name: projects[2].title })).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "프로젝트 상세 목차" })).toBeInTheDocument();
  expect(document.querySelectorAll(".project-case-study")).toHaveLength(2);
  expect(screen.queryByRole("region", { name: "Kafka GW 시스템 아키텍처 및 데이터 흐름" })).not.toBeInTheDocument();
  const cloudSkills = screen.getByRole("region", { name: "사용 기술" });
  expect(within(cloudSkills).getByRole("heading", { name: "데이터 저장소" }).closest(".stack-zone")).toHaveTextContent("MySQL");
  expect(within(cloudSkills).getByRole("heading", { name: "캐시" }).closest(".stack-zone")).toHaveTextContent("Redis");
  expect(cloudSkills).not.toHaveTextContent("Kafka");
  expect(screen.getByRole("region", { name: "권한 캐시 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "단계 조회 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  // 병렬 스트림만의 성과로 단정하지 않는다는 안내와, 개선 전·후 수치가 함께 표시된다.
  expect(screen.getByText("조회 방식과 결과 가공을 함께 변경해 각 기법의 효과는 따로 측정하지 않았습니다.")).toBeInTheDocument();
  expect(screen.queryByText(/SQL 호출 수를 줄인 성과가 아니라/)).not.toBeInTheDocument();
});

test("기존 개별 페이지 경로(/education, /ProjectsList2 등)로 접속하면 현재 노선도로 리다이렉트된다", async () => {
  const { unmount } = await renderAt("/education");
  expect(window.location.pathname).toBe(paths.home);
  expect(window.location.hash).toBe("#ucamp");
  unmount();

  await renderAt("/ProjectsList2");
  expect(window.location.pathname).toBe(paths.home);
  expect(window.location.hash).toBe("#project-cloudxper-billing");
});

test("없는 프로젝트 slug는 404 화면을 보여준다", async () => {
  await renderAt("/projects/does-not-exist");

  expect(screen.getByText("404")).toBeInTheDocument();
});

test("이력서는 인쇄 직전에 색상 모드를 적용하고 인쇄 종료 후 초기화한다", async () => {
  const modes = [];
  const print = vi.spyOn(window, "print").mockImplementation(() => {
    modes.push(document.querySelector(".resume-print-page").dataset.printMode);
  });
  try {
    await renderAt(paths.resume);
    const page = document.querySelector(".resume-print-page");
    await userEvent.click(screen.getByRole("button", { name: "흑백으로 인쇄" }));
    expect(modes).toEqual(["monochrome"]);
    fireEvent(window, new Event("afterprint"));
    expect(page).toHaveAttribute("data-print-mode", "color");
    await userEvent.click(screen.getByRole("button", { name: "인쇄하기", exact: true }));
    expect(modes).toEqual(["monochrome", "color"]);
  } finally {
    print.mockRestore();
  }
});

test("경력기술서 전용 주소(/resume/career)는 소개·자격 없이 경력기술서 두 장만 표시한다", async () => {
  await renderAt(paths.resumeCareer);
  expect(document.title).toBe("길태형_경력기술서");
  expect(document.querySelectorAll(".resume-paper")).toHaveLength(2);
  expect(screen.queryByRole("region", { name: "이력서 첫 장" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "수상 이력" })).not.toBeInTheDocument();
  const first = screen.getByRole("region", { name: "경력기술서 첫 장" });
  const second = screen.getByRole("region", { name: "경력기술서 둘째 장" });
  const billing = careerPages[1][0];
  const overview = within(first).getByRole("region", { name: billing.project.company });
  expect(overview).toHaveTextContent(billing.project.companyPeriod);
  expect(overview).toHaveTextContent(billing.title);
  expect(overview).toHaveTextContent(billing.project.period);
  expect(within(overview).queryByRole("heading", { level: 5 })).toBeNull();
  for (const task of billing.tasks) {
    expect(overview).toHaveTextContent(task);
    expect(second).not.toHaveTextContent(task);
  }
  [first, second].forEach((page, index) => {
    const entries = careerPages[index];
    const { company, companyPeriod } = entries[0].project;
    const region = within(page).getByRole("region", { name: company });
    if (index === 0) expect(region.querySelector("header")).toHaveTextContent(companyPeriod);
    else expect(region.querySelector("header")).not.toHaveTextContent(companyPeriod);
    expect(within(region).getAllByRole("heading", { level: 5 }))
      .toHaveLength(entries.reduce((count, entry) => count + entry.cases.length, 0));
    for (const entry of entries) {
      const article = within(region).getByRole("heading", { name: entry.title }).closest("article");
      if (entry !== billing) expect(article.querySelector(".resume-project-header")).toHaveTextContent(entry.project.period);
      for (const item of entry.cases) {
        const section = within(article).getByRole("heading", { name: item.title }).closest("section");
        const points = within(section).getAllByRole("listitem");
        expect(points.map((point) => point.textContent)).toEqual(item.points.map((text) => text.replaceAll("**", "")));
      }
    }
  });
  expect(screen.getByRole("link", { name: "전체 이력서 보기" })).toHaveAttribute("href", paths.resume);
});

test.each([paths.sideProjectDetail(), paths.projectDetail("seulgae-odyssey")])(
  "사이드 프로젝트가 OFF이면 상세 주소 %s를 열어도 404를 표시한다",
  async (path) => {
    await renderAt(path);
    expect(await screen.findByRole("heading", { name: "요청한 프로젝트를 찾을 수 없습니다." })).toBeInTheDocument();
  },
);

test.each(["seulgae-tech-lab", "seulgae-odyssey"])("%s 기존 상세 주소는 통합 상세의 해당 서비스로 이동한다", async (slug) => {
  siteConfig.sideProjects = "ON";
  await renderAt(paths.projectDetail(slug));
  const activeProject = sideProjects.find((project) => project.slug === slug);
  expect(await screen.findByRole("heading", { level: 1, name: sideProjectInfrastructure.title })).toBeInTheDocument();
  expect(window.location.pathname + window.location.hash).toBe(paths.sideProjectDetail(slug));
  const toc = screen.getByRole("navigation", { name: "프로젝트 상세 목차" });
  expect(within(toc).getByRole("link", { name: activeProject.shortTitle })).toHaveAttribute("aria-current", "location");

  const infrastructure = screen.getByRole("table", { name: "서비스별 운영 구성 비교" });
  expect(screen.getByRole("heading", { name: "공통 배포 흐름" })).toBeInTheDocument();
  sideProjects.forEach((project) => {
    expect(within(infrastructure).getByRole("columnheader", { name: project.shortTitle })).toBeInTheDocument();
    const service = screen.getByRole("region", { name: project.shortTitle });
    expect(within(service).getByRole("heading", { level: 3, name: "구현 기능" })).toBeInTheDocument();
    expect(within(service).getAllByRole("button", { name: "Tailscale Funnel 역할 보기" })).toHaveLength(2);
    project.implementations.forEach((group) => {
      expect(within(service).getByRole("heading", { level: 4, name: group.category })).toBeInTheDocument();
      expect(within(service).getByText(group.detail)).toBeInTheDocument();
      expect(within(service).getByText(group.result, { exact: false })).toBeInTheDocument();
    });
  });
  await userEvent.click(screen.getByRole("link", { name: /경력 타임라인/ }));
  expect(window.location.pathname).toBe(paths.home);
});

test("서비스 체험 창은 버튼을 누른 서비스만 불러오고 닫을 때 프레임을 제거한다", async () => {
  siteConfig.sideProjects = "ON";
  await renderAt(paths.sideProjectDetail());

  for (const project of sideProjects) {
    const service = within(screen.getByRole("region", { name: project.shortTitle }));
    const title = `${project.shortTitle} 서비스 체험`;
    expect(service.queryByTitle(title)).not.toBeInTheDocument();
    await userEvent.click(service.getByRole("button", { name: "이 페이지에서 체험하기" }));
    const externalLink = service.getByRole("link", { name: /서비스 바로가기/ });
    expect(service.getByTitle(title)).toHaveAttribute("src", externalLink.getAttribute("href"));
    await userEvent.click(service.getByRole("button", { name: "체험 창 닫기" }));
    expect(service.queryByTitle(title)).not.toBeInTheDocument();
  }
});

test("새 홈(/)은 경력 노선을 시간순으로 보여주고 이력서와 사례 문서를 연결한다", async () => {
  await renderAt(paths.home);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(profile.name);
  expect(screen.getByText(/백엔드 개발자/)).toHaveTextContent(profile.careerSummary);
  const highlights = within(screen.getByRole("navigation", { name: "대표 성과" }));
  expect(highlights.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
    paths.projectCase("jeonse-support-system", 1),
    paths.projectCase("lgu-billing-gw", 0),
    paths.projectCase("jeonse-support-system", 0),
  ]);
  expect(screen.queryByRole("region", { name: "사용 기술" })).not.toBeInTheDocument();
  expect(document.querySelector(".route-page")).not.toBeNull();
  expect(document.querySelector(".portfolio-shell")).toBeNull();
  const stops = document.querySelectorAll(".route-stop");
  expect([...stops].map((stop) => stop.querySelector("h2").textContent)).toEqual([
    "LG CNS U-CAMP 36기", "(주)지이씨랩 입사", "(주)지이씨랩 퇴사", "SQLD 취득",
    "마이크로 서비스 입사", "마이크로 서비스 퇴사", "정보처리기사 취득",
  ]);
  expect(stops[2]).toHaveTextContent("2025.05");
  expect(stops[3]).toHaveTextContent("2025.06.27");
  const sqldPhoto = within(stops[3]).getByRole("button", { name: "제57회 SQLD 합격 결과 확대" });
  expect(within(sqldPhoto).getByRole("img")).toHaveAttribute("src", "/portfolio-evidence/sqld-pass.png");
  expect(within(stops[3]).queryByRole("heading", { name: "쿼리 최적화 학습" })).not.toBeInTheDocument();
  expect(stops[stops.length - 1]).toHaveTextContent("2026.12.18");
  const engineerPhoto = within(stops[stops.length - 1]).getByRole("button", { name: "정보처리기사 실기 합격 결과 확대" });
  expect(within(engineerPhoto).getByRole("img")).toHaveAttribute("src", "/portfolio-evidence/information-processing-engineer-pass.png");
  expect(stops[0]).toHaveTextContent("LG CNS 중소기업 상생 협력사 교육");
  const ucampReference = within(stops[0]).getByRole("link", { name: "LG CNS 협력사 상생 교육 소개" });
  expect(ucampReference).toHaveAttribute("href", "https://www.lg.co.kr/media/release/3933");
  expect(ucampReference.querySelector("img")).toHaveAttribute("src", "/portfolio-evidence/lg-cns.png");
  expect(stops[1]).toHaveTextContent("애버커스 통신사업본부 빌링시스템팀 합류");
  const cloudEntry = screen.getByRole("heading", { name: "CloudXper 플랫폼 고도화" }).closest("li");
  const cloudTasks = within(cloudEntry).getByRole("list", { name: "주요 업무" });
  expect(within(cloudTasks).getAllByRole("listitem")).toHaveLength(2);
  const billingEntry = screen.getByRole("heading", { name: "빌링 디지털 서비스 시스템 운영·개발" }).closest("li");
  const gwEntry = screen.getByRole("heading", { name: "빌링 GW 시스템 운영·개발" }).closest("li");
  const gwProject = within(gwEntry);
  expect(billingEntry).toHaveTextContent("2022–2024");
  expect(billingEntry.nextElementSibling).toBe(cloudEntry);
  const abacusAwardEntry = cloudEntry.nextElementSibling;
  expect(abacusAwardEntry).toHaveTextContent("통신사업본부 우수사원");
  expect(abacusAwardEntry.nextElementSibling).toBe(gwEntry);
  const billingTasks = within(billingEntry).getByRole("list", { name: "주요 업무" });
  expect(within(billingTasks).getAllByRole("listitem")).toHaveLength(2);
  expect(billingTasks).toHaveTextContent("Spring Batch 기반 청구 데이터 일괄 처리 및 리포팅 자동화");
  const billingAchievements = within(billingEntry).getByRole("list", { name: "주요 성과" });
  expect(within(billingAchievements).getAllByRole("link").map((link) => link.getAttribute("href")))
    .toEqual([paths.projectCase(billingOperationsProject.slug, 0)]);
  expect(billingAchievements).toHaveTextContent("4개 요금 유형 분류·적재 자동화");
  expect(await within(billingAchievements).findByRole("button", { name: "대용량 CSV 분류·적재 자동화" })).toBeInTheDocument();
  expect(within(billingEntry).getByRole("link", { name: /프로젝트 상세 보기/ }))
    .toHaveAttribute("href", paths.projectDetail(billingOperationsProject.slug));
  expect(gwEntry.nextElementSibling).toBeNull();
  expect(gwEntry.closest(".route-stop").nextElementSibling).toBe(stops[2]);
  const gwTasks = gwProject.getByRole("list", { name: "주요 업무" });
  expect(gwTasks).toHaveTextContent("Kafka 토픽 이벤트 구독 로직 설계·구현 및 연동 시스템 운영");
  expect(gwTasks).toHaveTextContent("Kafka 연계 시스템 송수신 건수를 매일 대조해 데이터 정합성 점검");
  expect(gwProject.getByRole("link", { name: "Kafka 기반 GW 연동 안정화 및 장애 대응 체계 개선 사례 보기" }))
    .toHaveAttribute("href", paths.projectCase("lgu-billing-gw", 0));
  expect(within(within(stops[4]).getByRole("list", { name: "주요 업무" })).getAllByRole("listitem")).toHaveLength(2);
  expect(within(stops[4]).getByRole("link", { name: /대민 서비스 바로가기/ })).toHaveAttribute("href", "https://jeonse.kgeop.go.kr/");
  // 상세에 사례 글이 없는 성과(4·5번째)는 사례 링크를 붙이지 않습니다.
  expect(within(stops[4]).getAllByRole("link", { name: /사례 보기$/ })).toHaveLength(4);
  expect(within(stops[4]).queryByRole("heading", { name: "웹 접근성 품질 개선 및 인증마크 획득" })).not.toBeInTheDocument();
  projects.forEach((project) => {
    const link = screen.getByRole("link", { name: `프로젝트 상세 보기 · ${project.shortTitle}` });
    expect(link).toHaveAttribute("href", paths.projectDetail(project.slug));
    const achievements = within(link.closest(".route-entry")).getByRole("list", { name: "주요 성과" });
    expect(within(achievements).getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent))
      .toEqual(project.achievements.filter(({ hideInRoute }) => !hideInRoute).map(({ title }) => title));
  });
  expect(within(stops[0]).getByRole("heading", { name: "팀 프로젝트 최우수상" })).toBeInTheDocument();
  expect(stops[0]).toHaveTextContent(/사전 평가 시험 반 2등.*2팀 팀장.*팀원 4명/);
  expect(within(stops[0]).getByRole("img", { name: /U-CAMP 프로젝트 최우수상 시상식/ }))
    .toHaveAttribute("src", "/portfolio-evidence/ucamp-excellence.jpg");
  expect(within(stops[1]).getByRole("img", { name: "애버커스 통신사업본부 우수사원 표창장" }))
    .toHaveAttribute("src", "/portfolio-evidence/abacus-award.jpg");
  expect(stops[3]).toHaveAttribute("id", "sqld");
  expect(screen.queryByRole("link", { name: "이력서", exact: true })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "경력기술서", exact: true })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "기존 포트폴리오" })).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "연락처" })).toBeNull();
  expect(screen.queryByRole("link", { name: "릴리스 전체 보기" })).toBeNull();
  const resumeLink = screen.getByRole("link", { name: "출력용 이력서 (A4)" });
  expect(screen.getByRole("banner")).toContainElement(resumeLink);
  expect(resumeLink).toHaveAttribute("href", paths.resume);

  await userEvent.click(await screen.findByRole("button", { name: "53초 조회 CUBRID 복합 인덱스 설계" }));
  const release = screen.getByRole("dialog", { name: /53초짜리 목록 조회/ });
  await userEvent.click(within(release).getByRole("button", { name: "닫기" }));
  expect(release).not.toBeInTheDocument();
});
