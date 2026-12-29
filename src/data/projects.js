import { careerCases, publicServiceTasks, billingTasks } from "./careerContent";

export const abacusPortfolioCompany = "(주)지이씨랩 · 애버커스 통신사업본부";

// 프로젝트 경력의 단일 출처(single source of truth).
//
// slug        : 프로젝트 고유 식별자 (#project-<slug> 앵커 및 아키텍처 다이어그램 매핑 키)
// affiliation : 소속 회사 및 부서/팀 표기
// title       : 홈·이력서에 쓰는 정식 프로젝트 명칭
// achievements: { caseId?, title, detail, result, compactSummary?, routeSummary?, relatedPosts?, references?, hideInRoute? }
//               hideInRoute가 true이면 새 홈(노선도)의 주요 성과 목록에서 뺍니다.

function careerOutcome(caseId) {
  const { title, points } = careerCases[caseId];
  return { title, result: points.at(-1).replaceAll("**", "") };
}

function careerActions(caseId) {
  return careerCases[caseId].points.slice(0, -1).map((point) => point.replaceAll("**", "")).join("\n");
}

const projects = [
  {
    slug: "jeonse-support-system",
    companyId: "microservice",
    company: "(주)마이크로 서비스",
    team: "SI 본부",
    affiliation: "(주)마이크로 서비스 | SI 본부",
    companyPeriod: "2025.09 ~ 2026.09",
    companySummary:
      "공공 행정 시스템 기능 개선, 조회 성능·보안 취약점 조치 및 서버 점검 자동화 수행",
    title: "전세사기 피해자 지원관리시스템 개발·운영",
    shortTitle: "전세사기 피해자 지원관리시스템 개발·운영",
    description:
      "국토교통부 전세사기 피해 신청 및 공공기관 업무 처리 시스템",
    period: "2025.09 ~ 2026.09",
    stackPreview: "Java · Spring · MyBatis · CUBRID",
    role: "Full-Stack Engineer",
    stackNotes: {
      client: "대민·행정 업무 화면",
      application: "업무 기능과 망간 동기화",
      server: "로컬 Tomcat · 운영 JBoss",
      storage: "접수 목록 조회와 연계 데이터 저장",
    },
    skills: [
      { label: "핵심 기술", value: "Java, Spring, eGovFrame 4.1, MyBatis, CUBRID, Quartz" },
      { label: "개발 환경", value: "JSP/JSTL, JavaScript/jQuery, Apache Tomcat 9, JBoss, Linux(Fedora), Apache MINA SSHD" },
      { label: "개발 도구", value: "Maven, SVN" },
      { label: "품질·보안 분석", value: "CodeRay" },
      { label: "AI 활용 도구", value: "Claude, ChatGPT, Gemini" },
    ],
    mainTasks: publicServiceTasks,
    achievements: [
      {
        caseId: "security",
        ...careerOutcome("security"),
        detail:
          "CodeRay 결과를 CWE 유형별로 분류하고 Claude 세션을 나눠 분석·조치안 검토·구현·디버깅에 활용.\n시큐어코딩·미사용 코드 정리 및 Jasypt로 이중화 WEB·WAS 4대의 계정정보 17건 암호화.\n브라우저 재테스트와 SAST 4회 재검증으로 반영 결과 확인",
        relatedPosts: [
          { slug: "claude-assisted-security-remediation", label: "Claude 세션 분리와 취약점 조치·검증 과정" },
          { slug: "cwe-79-xss-remediation", label: "CWE-79 XSS 200건 조치" },
          { slug: "cwe-476-null-dereference", label: "CWE-476 NPE 공통 유틸 해결" },
          { slug: "cwe-330-489-dead-code-removal", label: "CWE-330·489 미사용 코드 제거" },
          { slug: "cwe-209-error-message-exposure", label: "CWE-209 오류 메시지 노출 방지" },
          { slug: "cwe-615-sensitive-comments", label: "CWE-615 주석 민감정보 제거" },
        ],
      },
      {
        caseId: "query-tuning",
        ...careerOutcome("query-tuning"),
        anchorId: "achievement-query-index-tuning",
        detail: careerActions("query-tuning"),
        relatedPosts: [
          { slug: "cubrid-query-plan-index-tuning", label: "53초 조회 CUBRID 복합 인덱스 설계" },
        ],
      },
      {
        caseId: "server-monitoring",
        ...careerOutcome("server-monitoring"),
        architectureSlug: "jeonse-support-system",
        architectureFigures: ["public-monitoring"],
        architectureLabel: "서버 점검 수집",
        detail: careerActions("server-monitoring"),
        relatedPosts: [
          { slug: "jsch-to-mina-sshd", label: "JSch 협상 실패와 MINA SSHD 전환" },
        ],
      },
      {
        caseId: "static-sync",
        ...careerOutcome("static-sync"),
        detail: careerActions("static-sync"),
        relatedPosts: [
          { slug: "dynamic-to-static-sync-query", label: "망간 동기화 정적 쿼리 전환기" },
        ],
      },
      {
        title: "Markdown 기반 AI 유지보수 자동화 체계 구축",
        detail:
          "전세사기피해 도메인 업무를 Markdown 기반 템플릿으로 정형화하고 AI 활용 개발 프로세스를 적용하여 자동화 기능 개발 속도 및 업무 처리 효율을 개선",
        result: "유지보수 시간 30~40% 단축, 업무 효율 60% 향상",
        routeSummary: "반복 유지보수 업무를 Markdown 템플릿으로 정리해 AI 작업에 적용",
        hideInRoute: true,
      },
      {
        title: "웹 접근성 품질 개선 및 인증마크 획득",
        detail:
          "WAI-ARIA 표준 준수 기반 접근성 부적합 항목을 전수 개선하고, UI 가시성 및 사용성 향상을 통해 웹 접근성 품질 개선 수행",
        result: "접근성 준수율 99.7% 달성, 웹 접근성 품질인증마크 획득",
        routeSummary: "웹 접근성 점검 항목 개선과 품질인증 대응",
        hideInRoute: true,
      },
    ],
  },
  {
    slug: "lgu-billing-gw",
    companyId: "abacus",
    company: "(주)지이씨랩",
    team: "빌링시스템팀",
    affiliation: `${abacusPortfolioCompany} | 빌링시스템팀`,
    companyPeriod: "2022.11 ~ 2025.05",
    companySummary:
      "LG U+ 빌링·GW 연계 시스템 유지보수 및 CloudXper 기업별 청구 관리 기능 개선",
    trackBadge: "개발·운영",
    title: "빌링 서비스·GW 연계 시스템 개발 및 운영",
    shortTitle: "빌링 서비스·GW 연계 시스템 개발 및 운영",
    description:
      "LG U+ 빌링 디지털 서비스 시스템 및 Kafka 기반 GW 연동 시스템",
    period: "2022.11 ~ 2025.05",
    stackPreview: "Kafka · Spring Boot · Oracle · Redis",
    role: "Backend Engineer · SM/SI 서비스 개발 및 연동 시스템 유지보수",
    stackNotes: {
      messaging: "원천 시스템의 이벤트 수신",
      application: "이벤트 변환·매핑과 청구 배치",
      storage: "청구·연동 데이터 저장",
      cache: "연동 컬럼 매핑과 DTO 조립",
    },
    skills: [
      { label: "핵심 기술", value: "Java, Spring Boot(2.x.x), Spring Batch(4.x.x), MyBatis, JPA, Oracle, Redis, Kafka" },
      { label: "개발 환경", value: "Linux(CentOS)" },
      { label: "개발 도구", value: "Maven, GitLab, Swagger" },
      { label: "모니터링", value: "WhaTap" },
    ],
    mainTasks: billingTasks.slice(0, 2),
    achievements: [
      {
        caseId: "gw-error-reporting",
        ...careerOutcome("gw-error-reporting"),
        detail:
          "WhaTap 히트맵 기반 실패 패턴 분석, 오류 유형별 대응 시나리오 매뉴얼화 및 데이터 보정 스크립트 정비로 즉시 대응 절차 마련.\n파트별 오류를 종합·공유하는 일일 메일 보고 체계 구축으로 운영자 대응·PL 검토 지원",
        relatedPosts: [
          { slug: "kafka-gw-data-integrity", label: "Kafka 도메인 GW 데이터 정합성 지키기" },
          { slug: "gw-daily-error-reporting-workflow", label: "일일 오류 보고와 담당 파트 조치 연결" },
        ],
      },
      {
        caseId: "gw-validation",
        ...careerOutcome("gw-validation"),
        architectureSlug: "lgu-billing-gw",
        detail:
          "유큐브 화면(MS949)과 응용 DB의 인코딩 차이로 생긴 바이트 길이 초과를 Java 변환 로직과 Subscriber 검증으로 개선\n연동 검증 로직을 공통 모듈로 표준화하여 신규 연동 추가 시 자동 적용",
        relatedPosts: [
            { slug: "gw-encoding-byte-length-validation", label: "문자셋 차이와 Java 바이트 길이 보정" },
        ],
      },
    ],
  },
  {
    slug: "cloudxper-billing",
    companyId: "abacus",
    company: "(주)지이씨랩",
    team: "빌링시스템팀",
    affiliation: `${abacusPortfolioCompany} | 빌링시스템팀`,
    companyPeriod: "2022.11 ~ 2025.05",
    companySummary:
      "LG U+ 빌링·GW 연계 시스템 유지보수 및 CloudXper 기업별 청구 관리 기능 개선",
    trackBadge: "SI 프로젝트",
    title: "CloudXper 플랫폼 고도화",
    shortTitle: "CloudXper 플랫폼 고도화",
    description:
      "기업별 클라우드 컴퓨팅 인스턴스 이용 내역 및 과금 관리 플랫폼",
    period: "2024.10 ~ 2025.02",
    stackPreview: "Spring Boot · MyBatis · MySQL · Redis",
    role: "플랫폼 서버 백엔드 개발",
    stackNotes: {
      client: "기업별 대여·청구 관리 화면",
      application: "청구 API와 권한 기반 단계 조회",
      storage: "청구 그룹과 청구 내역 조회",
      cache: "전체 권한 목록 캐시 · TTL 12시간",
    },
    skills: [
      { label: "핵심 기술", value: "Java, Spring Boot(3.x.x), MyBatis, MySQL, Redis, React" },
      { label: "개발 환경", value: "Linux(Ubuntu)" },
      { label: "개발 도구", value: "Gradle, GitLab, Swagger" },
      { label: "품질·보안 분석", value: "SonarQube" },
    ],
    mainTasks: [
      "가입·청구·상품·공통 조회 REST API 구현 및 청구 산정 결과 조회 SQL 작성",
      "프로젝트 구조 표준 정의 및 코드 리팩토링 후 팀 공유 및 적용",
      "청구 그룹 필터링에 쓰는 전체 권한 목록을 Redis에 캐싱하는 모듈 개발",
    ],
    summaryTasks: [
      "백엔드 모듈 구조 설계·표준화 및 코드 리팩토링",
      "가입·청구·상품 REST API 개발, Redis 권한 캐시 적용 및 대용량 청구 목록 조회 최적화",
    ],
    achievements: [
      {
        caseId: "permission-cache",
        ...careerOutcome("permission-cache"),
        architectureSlug: "cloudxper-billing",
        detail:
          "권한 데이터 저장소를 DB에서 Redis 캐시(TTL 12h, Cache-Aside)로 전환",
        relatedPosts: [
          { slug: "redis-permission-cache-ttl", label: "Redis 권한 캐시와 TTL·무효화" },
        ],
      },
      {
        caseId: "billing-query",
        ...careerOutcome("billing-query"),
        detail:
          "권한 키 목록을 IN 쿼리 일괄 조회로 전환(N+1 제거) 및 결과 가공 병렬화",
        relatedPosts: [
          { slug: "mybatis-builder-parallel-refactoring", label: "사용자 권한 키로 청구 명단 조회 개선" },
        ],
      },
    ],
  },
];

// 새 홈에서 독립적으로 보여 주는 빌링·청구 업무 범위입니다.
export const billingOperationsProject = {
  slug: "lgu-billing-operations",
  companyId: "abacus",
  affiliation: `${abacusPortfolioCompany} | 빌링시스템팀`,
  title: "빌링 디지털 서비스 시스템 운영·개발",
  shortTitle: "빌링 디지털 서비스 시스템 운영·개발",
  period: "2022–2024",
  stackPreview: "Spring Boot · Spring Batch · Oracle",
  role: "빌링·청구 API 및 배치 개발·운영",
  mainTasks: [
      billingTasks[2],
    "Spring Batch 기반 청구 데이터 일괄 처리 및 리포팅 자동화 개발·운영",
  ],
  skills: [
    { label: "화면 기술", value: "WebSquare" },
    { label: "핵심 기술", value: "Java, Spring Boot(2.x.x), Spring Batch(4.x.x), MyBatis, Oracle" },
    { label: "개발 환경", value: "Linux(CentOS)" },
    { label: "개발 도구", value: "Maven, GitLab, Swagger, Nexus" },
    { label: "모니터링", value: "WhaTap" },
  ],
  stackNotes: {
    client: "유큐브 업무 화면",
    application: "빌링·청구 API와 배치 처리",
    storage: "청구 업무 데이터 적재",
    dependencies: "공통 JAR",
  },
  achievements: [
    {
      caseId: "billing-batch",
      ...careerOutcome("billing-batch"),
      relatedPosts: [
        { slug: "vcoloring-billing-chunk", label: "대용량 CSV 분류·적재 자동화" },
      ],
    },
  ],
};

export function projectCases(project) {
  return project.achievements.filter(({ caseId }) => caseId);
}

export function findProjectBySlug(slug) {
  if (slug === billingOperationsProject.slug) return billingOperationsProject;
  return projects.find((project) => project.slug === slug);
}

export default projects;
