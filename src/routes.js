import { siteConfig } from "./siteConfig";

const techBlogUrl = siteConfig.techBlogUrl;

export const sideProjectsSlug = "side-projects";

export const paths = {
  home: "/",
  // 새 홈 타임라인에서 해당 프로젝트 항목으로 바로 이동하는 주소입니다.
  projectStop: (slug) => `/#project-${slug}`,
  projectDetail: (slug) => `/projects/${slug}`,
  // 프로젝트 상세의 n번째 문제 해결 사례(0부터) 주소입니다.
  projectCase: (slug, index) => `/projects/${slug}#case-${index + 1}`,
  sideProjectDetail: (slug) => `/projects/${sideProjectsSlug}${slug ? `#${slug}` : ""}`,
  // 기술 블로그는 별도 서비스(seulgae-tech-blog)로 옮겼습니다. 글 링크는 새 블로그로 연결합니다.
  techBlog: techBlogUrl,
  techBlogPost: (slug) => `${techBlogUrl}/posts/${slug}`,
  legacyBlog: "/blog",
  resume: "/resume",
  resumeCareer: "/resume/career",
  release: "/release",
};

// 이전에 공유한 주소는 현재 노선도와 프로젝트 위치로 연결합니다.
export const legacyRedirects = [
  { from: "/old", to: paths.home },
  { from: "/projects", to: "/#abacus" },
  { from: "/education", to: "/#ucamp" },
  { from: "/EducationList", to: "/#ucamp" },
  { from: "/awards", to: "/#ucamp" },
  { from: "/licenses", to: "/#sqld" },
  { from: "/architecture", to: paths.home },
  { from: "/Inventory", to: paths.home },
  { from: "/ProjectsList", to: paths.projectStop("jeonse-support-system") },
  { from: "/ProjectsList2", to: paths.projectStop("cloudxper-billing") },
  { from: "/ProjectsList3", to: paths.projectStop("lgu-billing-gw") },
  { from: "/ResumePrint", to: paths.resume },
];
