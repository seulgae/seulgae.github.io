import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";
import projects from "./data/projects";
import sideProjects, { sideProjectInfrastructure } from "./data/sideProjects";
import awards from "./data/awards";
import education from "./data/education";
import licenses, { getVisibleLicenses } from "./data/licenses";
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

test("처음에는 어두운 화면으로 시작하고 전환한 테마는 페이지 이동 동안 유지된다", async () => {
  const { unmount } = await renderAt(paths.home);
  expect(document.querySelector(".portfolio-shell")).toHaveClass("portfolio-dark");
  await userEvent.click(screen.getByRole("button", { name: "밝은 화면으로 전환" }));
  expect(document.querySelector(".portfolio-shell")).toHaveClass("portfolio-light");
  const project = screen.getByRole("heading", { name: projects[0].title }).closest("article");
  await userEvent.click(within(project).getByRole("link", { name: "상세 보기" }));
  expect(document.querySelector(".portfolio-shell")).toHaveClass("portfolio-light");
  // 해결 과정 문서 팝업도 바꾼 테마를 따른다
  await userEvent.click(await screen.findByRole("button", { name: /Claude 세션 분리/ }));
  expect(document.querySelector(".release-portal")).toHaveClass("portfolio-light");
  await userEvent.click(screen.getByRole("button", { name: "닫기" }));
  unmount();
  await renderAt(paths.home);
  expect(document.querySelector(".portfolio-shell")).toHaveClass("portfolio-dark");
});

test.each(["/#%", "/#%E0%A4%A"])("잘못 인코딩된 해시 %s로 접속해도 홈을 표시한다", async (path) => {
  await renderAt(path);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("개발자 길태형입니다.");
  expect(screen.getByRole("heading", { name: "기술 인벤토리" })).toBeInTheDocument();
});

test("About에 기술 인벤토리를 표시하고 별도 Skills 메뉴와 카드는 제거한다", async () => {
  await renderAt(paths.home);
  const about = screen.getByRole("region", { name: "개발자 소개" });
  const inventory = within(about).getByRole("region", { name: "기술 인벤토리" });
  expect(within(inventory).getByText("Java")).toBeInTheDocument();
  expect(within(inventory).getAllByText("Spring")).toHaveLength(1);
  expect(within(inventory).queryByText(/Spring (Boot|Batch)/)).not.toBeInTheDocument();
  expect(within(inventory).getByText("JSP/JSTL")).toBeInTheDocument();
  expect(within(inventory).queryByText("React")).toBeNull();
  expect(within(inventory).getByText("HTML/CSS")).toBeInTheDocument();
  expect(within(inventory).getByText("Claude")).toBeInTheDocument();
  expect(within(inventory).queryByRole("table")).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Core Skills & Competency" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Skills", exact: true })).not.toBeInTheDocument();
  expect(document.querySelectorAll(".portfolio-posters > section")).toHaveLength(2);
});

test("출력용 이력서는 소개 표지와 경력 상세를 분리하고 자격 날짜의 의미를 표시한다", async () => {
  await renderAt(paths.resume);
  expect(document.title).toBe("길태형_이력_경력기술서");

  const cover = screen.getByRole("region", { name: "이력서 첫 장" });
  expect(within(cover).getByRole("heading", { level: 1, name: "길태형" })).toBeInTheDocument();
  expect(within(cover).getByRole("img", { name: "길태형 증명사진" })).toHaveAttribute("src", "/resume-portrait.jpg");
  expect(within(cover).getByRole("heading", { name: "ABOUT", exact: true })).toBeInTheDocument();
  expect(within(cover).getByRole("heading", { name: "TECH STACK", exact: true })).toBeInTheDocument();
  expect(within(cover).queryByRole("heading", { name: "경력 기술서" })).not.toBeInTheDocument();
  expect(document.querySelectorAll(".resume-paper")).toHaveLength(3);
  const careerPage = screen.getByRole("region", { name: "이력서 두 번째 장" });
  expect(within(careerPage).getAllByRole("article")).toHaveLength(2);
  expect(within(careerPage).getByRole("heading", { name: projects[0].title })).toBeInTheDocument();
  expect(within(careerPage).getByRole("heading", { name: projects[1].title })).toBeInTheDocument();
  expect(within(careerPage).queryByRole("heading", { name: projects[2].title })).not.toBeInTheDocument();
  expect(within(careerPage).getByText(projects[1].achievements[0].result)).toBeInTheDocument();
  projects[0].achievements.forEach((item) => {
    const heading = within(careerPage).queryByRole("heading", { name: item.title });
    if (item.hideInResume) expect(heading).not.toBeInTheDocument();
    else expect(heading).toBeInTheDocument();
  });
  expect(careerPage.querySelectorAll(".resume-career-key-result")).toHaveLength(2);

  const lastPage = screen.getByRole("region", { name: "이력서 세 번째 장" });
  expect(within(lastPage).getByRole("heading", { name: projects[2].title })).toBeInTheDocument();
  projects[2].achievements.forEach((item) => {
    expect(within(lastPage).getByText(item.detail)).toBeInTheDocument();
    expect(within(lastPage).getAllByText(item.result).length).toBeGreaterThan(0);
  });
  awards.forEach((item) => {
    expect(within(lastPage).getByRole("heading", { name: item.title })).toBeInTheDocument();
    expect(within(lastPage).getByText(item.description)).toBeInTheDocument();
  });
  education.forEach((item) => {
    expect(within(lastPage).getByRole("heading", { name: item.degree })).toBeInTheDocument();
  });
  getVisibleLicenses().forEach((item) => {
    const entry = within(lastPage).getByRole("heading", { name: item.title, exact: true }).closest("article");
    expect(entry).toHaveTextContent(item.date);
    expect(entry).toHaveTextContent(item.description);
  });
  licenses.filter((item) => !getVisibleLicenses().includes(item)).forEach((item) => {
    expect(within(lastPage).queryByRole("heading", { name: item.title, exact: true })).not.toBeInTheDocument();
  });
  const sqldRow = within(lastPage).getByRole("heading", { name: "SQLD", exact: true }).closest("article");
  expect(sqldRow).not.toHaveTextContent("합격자 발표일");
});

test("메인(/) 탐색 메뉴는 기본 섹션과 이력서 링크를 표시한다", async () => {
  await renderAt(paths.home);

  const nav = screen.getByRole("navigation", { name: "주요 메뉴" });

  ["About", "Projects"].forEach((label) => {
    expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
  });
  expect(within(nav).queryByRole("link", { name: "Credentials" })).not.toBeInTheDocument();
  expect(within(nav).getByRole("link", { name: /Resume/ })).toBeInTheDocument();
  expect(within(nav).queryByRole("link", { name: "Blog" })).not.toBeInTheDocument();
  expect(within(nav).queryByRole("link", { name: "Side Projects" })).not.toBeInTheDocument();
  const mobile = screen.getByRole("navigation", { name: "모바일 메뉴" });
  expect(within(mobile).queryByRole("link", { name: "사이드" })).not.toBeInTheDocument();
});

test("메인(/)에서 스크롤하면 상단바 메뉴의 활성 커서가 해당 포스터 섹션으로 이동한다", async () => {
  siteConfig.sideProjects = "ON";
  await renderAt(paths.home);

  const nav = screen.getByRole("navigation", { name: "주요 메뉴" });
  const aboutLink = within(nav).getByRole("link", { name: "About" });
  const projectsLink = within(nav).getByRole("link", { name: "Projects" });
  const sideProjectsLink = within(nav).getByRole("link", { name: "Side Projects" });

  // 초기 최상단에서는 About이 활성화된다
  expect(aboutLink).toHaveAttribute("aria-current", "location");

  const sectionOffsets = {
    about: -500,
    projects: 80,
    "side-projects": 900,
  };

  ["about", "projects", "side-projects"].forEach((id) => {
    const el = document.getElementById(id);
    el.getBoundingClientRect = () => ({
      top: sectionOffsets[id],
      bottom: sectionOffsets[id] + 500,
      left: 0,
      right: 1000,
      width: 1000,
      height: 500,
    });
  });

  // Projects 포스터 구간으로 스크롤
  act(() => {
    window.scrollY = 480;
    fireEvent.scroll(window);
  });
  expect(projectsLink).toHaveAttribute("aria-current", "location");
  expect(aboutLink).not.toHaveAttribute("aria-current");

  sectionOffsets.projects = -600;
  sectionOffsets["side-projects"] = 40;
  act(() => {
    window.scrollY = 1300;
    fireEvent.scroll(window);
  });
  expect(sideProjectsLink).toHaveAttribute("aria-current", "location");
});

test("상단바 포스터 메뉴를 클릭하면 커서가 즉시 해당 메뉴로 이동하고 해시가 갱신된다", async () => {
  await renderAt(paths.home);

  const nav = screen.getByRole("navigation", { name: "주요 메뉴" });
  const projectsLink = within(nav).getByRole("link", { name: "Projects" });

  await userEvent.click(projectsLink);

  expect(projectsLink).toHaveAttribute("aria-current", "location");
  expect(window.location.hash).toBe("#projects");
});

test("메인은 프로젝트를 요약하고 상세 보기에서 STAR 사례와 펼쳐진 아키텍처를 제공한다", async () => {
  await renderAt(paths.home);
  ["about", "skills", "projects"].forEach((id) => {
    expect(document.getElementById(id)).toBeInTheDocument();
  });
  const summary = screen.getByRole("heading", { level: 3, name: projects[0].title }).closest("article");
  expect(within(within(summary).getByRole("list", { name: "대표 성과" })).getAllByRole("listitem")).toHaveLength(projects[0].achievements.length);
  const billingSummary = screen.getByRole("heading", { level: 3, name: "빌링 서비스·GW 연계 시스템 유지보수" }).closest("article");
  expect(within(within(billingSummary).getByRole("list", { name: "대표 성과" })).getAllByRole("listitem")).toHaveLength(2);
  const platformSummary = screen.getByRole("heading", { level: 3, name: projects[2].title }).closest("article");
  expect(within(platformSummary).getByRole("link", { name: "상세 보기" })).toHaveAttribute("href", paths.projectDetail("cloudxper-billing"));
  expect(within(billingSummary).getByRole("link", { name: "상세 보기" })).toHaveAttribute("href", paths.projectDetail("lgu-billing-gw"));
  expect(within(summary).queryByRole("region", { name: "사용 기술" })).not.toBeInTheDocument();
  expect(within(platformSummary).getByText("로그인 권한 조회 Redis 캐시 전환 및 응답 단축")).toBeInTheDocument();
  expect(within(billingSummary).queryByText("로그인 권한 조회 Redis 캐시 전환 및 응답 단축")).not.toBeInTheDocument();
  expect(within(summary).queryByText(projects[0].achievements[0].detail.replace(/\s+/g, " "))).not.toBeInTheDocument();
  expect(within(summary).queryByRole("link", { name: /技術|기술 블로그/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /시스템 아키텍처/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "컴퓨터공학과 학사" })).not.toBeInTheDocument();
  expect(document.querySelector(".portfolio-posters img[src$='.png'], .portfolio-posters img[src$='.jpg']")).toBeNull();

  await userEvent.click(within(summary).getByRole("link", { name: "상세 보기" }));
  await screen.findByRole("heading", { level: 1, name: projects[0].title });
  expect(window.location.pathname).toBe(paths.projectDetail(projects[0].slug));
  const overviewTable = screen.getByRole("table", { name: "프로젝트 요약" });
  expect(within(overviewTable).getByRole("region", { name: "사용 기술" })).toBeInTheDocument();
  expect(within(overviewTable).getByRole("rowheader", { name: "주요 담당 업무" })).toBeInTheDocument();
  ["프로젝트 소개", "주요 기능", "시스템 아키텍처", "주요 문제 해결 사례", "결과 및 성과"].forEach((name) => {
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
  });
  projects[0].achievements[0].detail.split("\n").forEach((line) => expect(screen.getByText(line)).toBeInTheDocument());
  expect(screen.getAllByText(projects[0].achievements[0].result)).toHaveLength(2);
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
  const infrastructure = screen.getByText(projects[0].achievements[2].detail).closest("article");
  expect(within(infrastructure).getByRole("region", { name: "서버 점검 수집 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.queryByRole("img", { name: /공개 메인 화면/ })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: /서비스 바로가기/ })).toHaveAttribute("href", "https://jeonse.kgeop.go.kr/");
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
  await userEvent.click(screen.getByRole("link", { name: "← 프로젝트 목록" }));
  expect(window.location.pathname).toBe("/");
  expect(window.location.hash).toBe("#project-jeonse-support-system");
});

test("상세 목차는 스크롤 위치를 표시하고 클릭해도 현재 프로젝트 경로를 유지한다", async () => {
  await renderAt(paths.projectDetail("jeonse-support-system"));
  const navigation = screen.getByRole("navigation", { name: "프로젝트 상세 목차" });
  ["overview", "features", "architecture", "cases", "results"].forEach((id, index) => {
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

test("상세 하단 뒤로가기는 이전 화면으로 돌아가고 직접 접속 시에는 프로젝트 목록으로 이동한다", async () => {
  const { unmount } = await renderAt(paths.home);
  const project = screen.getByRole("heading", { name: projects[0].title }).closest("article");
  await userEvent.click(within(project).getByRole("link", { name: "상세 보기" }));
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
  expect(screen.getByRole("heading", { level: 1, name: "빌링 서비스·GW 연계 시스템 유지보수" })).toBeInTheDocument();
  projects[1].achievements.forEach((item) => {
    expect(screen.getAllByText(item.result)).toHaveLength(2);
  });
  expect(document.querySelectorAll(".project-case-study")).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "주요 기능" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Kafka GW 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "플랫폼 고도화 시스템 아키텍처 및 데이터 흐름" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /크게 보기/ })).not.toBeInTheDocument();
  expect(screen.queryByText("S · 상황")).not.toBeInTheDocument();
});

test("CloudXper 상세 페이지는 플랫폼 성과와 아키텍처만 표시한다", async () => {
  await renderAt(paths.projectDetail("cloudxper-billing"));
  expect(screen.getByRole("heading", { level: 1, name: projects[2].title })).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "프로젝트 상세 목차" })).toBeInTheDocument();
  expect(document.querySelectorAll(".project-case-study")).toHaveLength(2);
  expect(screen.queryByRole("region", { name: "Kafka GW 시스템 아키텍처 및 데이터 흐름" })).not.toBeInTheDocument();
  expect(screen.getByRole("region", { name: "권한 캐시 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "단계 조회 시스템 아키텍처 및 데이터 흐름" })).toBeInTheDocument();
  // 병렬 스트림만의 성과로 단정하지 않는다는 안내와, 개선 전·후 수치가 함께 표시된다.
  expect(screen.getByText("IN 조회와 병렬 스트림의 효과를 따로 나눠 측정한 기록은 없어, 개선 폭을 병렬 스트림만의 성과로 설명하지 않습니다.")).toBeInTheDocument();
  expect(screen.queryByText(/SQL 호출 수를 줄인 성과가 아니라/)).not.toBeInTheDocument();
});

test("포스터 섹션 제목 옆 도움말(?) 버튼에 마우스를 올리면 안내 툴팁이 보이고 떼면 사라진다", async () => {
  await renderAt(paths.home);

  const helpBtn = screen.getByRole("button", {
    name: "Project Experience 도움말",
  });
  expect(helpBtn).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

  await userEvent.hover(helpBtn);
  const tooltip = screen.getByRole("tooltip");
  expect(tooltip).toHaveTextContent(
    "회사별 프로젝트의 담당 역할, 사용 기술과 대표 성과를 요약했습니다. 각 카드의 상세 보기에서 주요 기능, 아키텍처와 문제 해결 사례를 확인할 수 있습니다.",
  );
  expect(helpBtn).toHaveAttribute("aria-expanded", "true");

  await userEvent.unhover(helpBtn);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(helpBtn).toHaveAttribute("aria-expanded", "false");
});

test("기존 개별 페이지 경로(/education, /ProjectsList2 등)로 접속하면 메인 원페이지 해당 포스터로 리다이렉트된다", async () => {
  const { unmount } = await renderAt("/education");
  expect(window.location.pathname).toBe("/");
  expect(window.location.hash).toBe("");
  unmount();

  await renderAt("/ProjectsList2");
  expect(window.location.pathname).toBe("/");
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
  expect(screen.queryByRole("heading", { name: "AWARDS" })).not.toBeInTheDocument();
  const first = screen.getByRole("region", { name: "경력기술서 첫 장" });
  expect(within(first).getByRole("heading", { name: projects[0].title })).toBeInTheDocument();
  expect(within(first).queryByRole("heading", { name: projects[1].title })).not.toBeInTheDocument();
  const second = screen.getByRole("region", { name: "경력기술서 둘째 장" });
  expect(within(second).getByRole("heading", { name: projects[1].title })).toBeInTheDocument();
  expect(within(second).getByRole("heading", { name: projects[2].title })).toBeInTheDocument();
  projects[0].achievements.filter((item) => item.hideInResume).forEach((item) => {
    expect(screen.queryByRole("heading", { name: item.title })).not.toBeInTheDocument();
  });
  expect(screen.getByRole("link", { name: "전체 이력서 보기" })).toHaveAttribute("href", paths.resume);
});

test("사이드 프로젝트가 ON이면 별도 버튼 없이 카드와 탐색 메뉴를 표시한다", async () => {
  siteConfig.sideProjects = "ON";
  await renderAt(paths.home);
  expect(screen.queryByRole("button", { name: "사이드 프로젝트" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Side Projects" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "사이드" })).toBeInTheDocument();
  const poster = screen.getByRole("region", { name: "Side Projects" });
  expect(within(poster).getByRole("link", { name: /통합 상세 보기/ })).toHaveAttribute("href", paths.sideProjectDetail());
  sideProjects.forEach((project) => {
    const card = poster.querySelector(`#project-${project.slug}`);
    expect(within(card).getByRole("heading", { name: project.shortTitle })).toBeInTheDocument();
    expect(within(card).getByRole("heading", { name: "구현 기능" })).toBeInTheDocument();
    expect(within(card).queryByRole("heading", { name: "요약 성과" })).not.toBeInTheDocument();
    const columns = [...card.querySelectorAll(".side-project-features")];
    expect(columns.map((column) => column.querySelectorAll("dt").length)).toEqual([3, 3]);
    project.implementations.forEach((group) => {
      expect(within(card).getByText(group.category)).toBeInTheDocument();
      expect(within(card).getByText(group.result)).toBeInTheDocument();
    });
    expect(within(card).getByRole("link", { name: /상세 보기/ })).toHaveAttribute("href", paths.sideProjectDetail(project.slug));
  });
});

test.each([paths.home, paths.projectAnchor("seulgae-odyssey")])(
  "사이드 프로젝트가 OFF이면 홈 주소 %s에서 카드와 탐색 메뉴를 숨긴다",
  async (path) => {
    await renderAt(path);
    expect(screen.queryByRole("button", { name: "사이드 프로젝트" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Side Projects" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Side Projects" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "사이드" })).not.toBeInTheDocument();
  },
);

test.each([paths.sideProjectDetail(), paths.projectDetail("seulgae-odyssey")])(
  "사이드 프로젝트가 OFF이면 상세 주소 %s를 열어도 404를 표시한다",
  async (path) => {
    await renderAt(path);
    expect(await screen.findByRole("heading", { name: "요청한 프로젝트를 찾을 수 없습니다." })).toBeInTheDocument();
  },
);

test("사이드 프로젝트가 ON이면 카드 해시로 접속했을 때 해당 메뉴가 활성화된다", async () => {
  siteConfig.sideProjects = "ON";
  await renderAt(paths.projectAnchor("seulgae-odyssey"));
  expect(screen.getByRole("region", { name: "Side Projects" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Side Projects" })).toHaveAttribute("aria-current", "location");
});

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
  await userEvent.click(screen.getByRole("link", { name: /프로젝트 목록/ }));
  expect(window.location.hash).toBe("#side-projects");
  expect(screen.getByRole("link", { name: "Side Projects" })).toHaveAttribute("aria-current", "location");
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
