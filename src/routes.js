import { siteConfig } from "./siteConfig";

const techBlogUrl = siteConfig.techBlogUrl;

export const sideProjectsSlug = "side-projects";

/**
 * 경로 및 포스터 섹션 정의의 단일 출처.
 * 포트폴리오 셸(스크롤 스파이 섹션 + 출력용 이력서)과 블로그 셸이 공유합니다.
 */
export const paths = {
  home: "/",
  section: (id) => (id === "about" ? "/" : `/#${id}`),
  projectAnchor: (slug) => `/#project-${slug}`,
  projectDetail: (slug) => `/projects/${slug}`,
  sideProjectDetail: (slug) => `/projects/${sideProjectsSlug}${slug ? `#${slug}` : ""}`,
  // 기술 블로그는 별도 서비스(seulgae-tech-blog)로 옮겼습니다. 글 링크는 새 블로그로 연결합니다.
  techBlog: techBlogUrl,
  techBlogPost: (slug) => `${techBlogUrl}/posts/${slug}`,
  legacyBlog: "/blog",
  resume: "/resume",
  release: "/release",
};

/**
 * 메인 포트폴리오(/) 원페이지에서 공개하는 포스터 섹션.
 * 스크롤 위치에 따라 상단 헤더·모바일 하단바의 활성 커서가 이 순서대로 이동합니다.
 */
export const portfolioSections = [
  { id: "about", label: "About", mobileLabel: "소개" },
  { id: "projects", label: "Projects", mobileLabel: "프로젝트" },
  { id: "side-projects", label: "Side Projects", mobileLabel: "사이드" },
  { id: "credentials", label: "Credentials", mobileLabel: "이력·자격" },
];


/**
 * 통합 전 개별 페이지 경로 및 구 버전 경로 리다이렉트.
 * 기존에 공유된 링크로 들어와도 메인 페이지의 해당 포스터 위치로 안내합니다.
 */
export const legacyRedirects = [
  { from: "/projects", to: paths.section("projects") },
  { from: "/education", to: paths.section("credentials") },
  { from: "/awards", to: paths.section("credentials") },
  { from: "/licenses", to: paths.section("credentials") },
  { from: "/architecture", to: paths.home },
  { from: "/ProjectsList", to: paths.projectAnchor("jeonse-support-system") },
  { from: "/ProjectsList2", to: paths.projectAnchor("cloudxper-billing") },
  { from: "/ProjectsList3", to: paths.projectAnchor("lgu-billing-gw") },
  { from: "/EducationList", to: paths.section("credentials") },
  { from: "/Awards", to: paths.section("credentials") },
  { from: "/Licenses", to: paths.section("credentials") },
  { from: "/ResumePrint", to: paths.resume },
  { from: "/Architecture", to: paths.home },
  { from: "/Inventory", to: paths.home },
];
