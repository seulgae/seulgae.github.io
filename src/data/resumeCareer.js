// 이력서와 경력기술서의 공통 인쇄용 문안. 소속과 기간은 프로젝트 원본을 사용합니다.
import { findProjectBySlug } from "./projects";
import { careerCases, publicServiceTasks, billingTasks } from "./careerContent";

const jeonseProject = findProjectBySlug("jeonse-support-system");
const cloudProject = findProjectBySlug("cloudxper-billing");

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
  cases: [careerCases["query-tuning"], careerCases["security"], careerCases["static-sync"], careerCases["server-monitoring"]],
};

const billing = {
  project: findProjectBySlug("lgu-billing-gw"),
  title: "빌링 서비스·GW 연계 시스템 개발 및 운영",
  tenure: "2년 7개월",
  position: "사원",
  responsibility: "Backend Engineer",
  stack: [
    ["Java", "Spring Boot 2.x", "Spring Batch 4.x", "WebSquare"],
    ["MyBatis", "JPA", "Oracle", "Redis", "Kafka", "WhaTap"],
  ],
  tasks: billingTasks,
  cases: [careerCases["gw-error-reporting"], careerCases["billing-batch"], careerCases["gw-validation"]],
};

const cloud = {
  project: cloudProject,
  title: "CloudXper 플랫폼 고도화",
  stack: [["Java", "Spring Boot 3.x", "React", "MyBatis", "MySQL", "Redis"]],
  tasks: cloudProject.summaryTasks,
  cases: [careerCases["permission-cache"], careerCases["billing-query"]],
};

export const careerPages = [[publicService], [billing, cloud]];
