// 이력서와 경력기술서의 공통 인쇄용 문안. 소속과 기간은 프로젝트 원본을 사용합니다.
import { findProjectBySlug } from "./projects";
import { careerCases, publicServiceTasks, billingTasks } from "./careerContent";

const jeonseProject = findProjectBySlug("jeonse-support-system");
const cloudProject = findProjectBySlug("cloudxper-billing");

const securityAndIntegration = {
  title: "웹 보안 취약점 개선 및 대민·행정망 데이터 연계 구조 개편",
  points: [
    ...careerCases.security.points.slice(0, -1),
    "대민·행정망 연계 SQL에 MyBatis 파라미터 바인딩을 적용하고 누락 테이블 연계 복구",
    careerCases["static-sync"].points.at(-1),
    careerCases.security.points.at(-1),
  ],
};

const publicService = {
  project: jeonseProject,
  title: "전세사기 피해자 지원관리시스템 개발·운영",
  tenure: "1년 1개월",
  position: "주임",
  responsibility: "Full-Stack Engineer",
  stack: [
    ["Java", "Spring", "eGovFrame 4.1", "JSP/JSTL", "JavaScript/jQuery", "MyBatis", "CUBRID"],
    ["Quartz", "Apache Tomcat 9", "JBoss", "Linux (Fedora)", "Apache MINA SSHD", "CodeRay"],
  ],
  tasks: publicServiceTasks,
  cases: [careerCases["query-tuning"], securityAndIntegration, careerCases["server-monitoring"]],
};

const billingEmployment = {
  title: "빌링 서비스·GW 연계 시스템 개발 및 운영",
  tenure: "2년 7개월",
  position: "사원",
  responsibility: "Backend Engineer",
};

const billing = {
  ...billingEmployment,
  project: findProjectBySlug("lgu-billing-gw"),
  stack: [
    ["Java", "Spring Boot 2.x", "Spring Batch 4.x", "WebSquare"],
    ["MyBatis", "JPA", "Oracle", "Redis", "Kafka", "WhaTap"],
  ],
  tasks: billingTasks,
  cases: [careerCases["gw-error-reporting"], careerCases["billing-batch"], careerCases["gw-validation"]],
};

const cloud = {
  ...billingEmployment,
  project: cloudProject,
  title: "CloudXper 플랫폼 고도화",
  stack: [["Java", "Spring Boot 3.x", "React", "MyBatis", "MySQL", "Redis"]],
  tasks: cloudProject.summaryTasks,
  cases: [careerCases["permission-cache"], careerCases["billing-query"]],
};

export const careerPages = [[publicService], [billing, cloud]];
export const resumePages = [
  [[publicService], [billing]],
  [[cloud]],
];
