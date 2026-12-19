// 프로젝트 경력의 단일 출처(single source of truth).
// 메인 포트폴리오의 Projects 포스터(소속 회사·팀 그룹 구조)와 출력용 이력서(/resume)가 모두 이 파일만 참조합니다.
//
// slug        : 프로젝트 고유 식별자 (#project-<slug> 앵커 및 아키텍처 다이어그램 매핑 키)
// affiliation : 소속 회사 및 부서/팀 표기
// title       : 포스터·이력서에 쓰는 정식 프로젝트 명칭
// achievements: { title, detail, result, routeSummary?, relatedPosts?, references?, hideInResume?, hideInRoute? }
//               hideInResume이 true이면 전체 이력서(/resume)에서만 빼고 포트폴리오·경력기술서(/resume/career)에는 표시합니다.
//               hideInRoute가 true이면 새 홈(노선도)의 주요 성과 목록에서 뺍니다.
//               result는 출력용 이력서의 성과 한 줄로 그대로 재사용됩니다.

const projects = [
  {
    slug: "jeonse-support-system",
    companyId: "microservice",
    company: "(주)마이크로 서비스",
    team: "SI 본부",
    affiliation: "(주)마이크로 서비스 | SI 본부",
    companyPeriod: "2025.09 ~ 2026.08",
    companySummary:
      "공공 행정 시스템 기능 개선, 조회 성능·보안 취약점 조치 및 서버 점검 자동화 수행",
    title: "전세사기 피해자 지원관리시스템 개발·운영 유지보수",
    shortTitle: "전세사기 피해자 지원관리시스템 개발·운영 유지보수",
    description:
      "전세사기 피해자 관리 시스템 레거시 고도화, 성능 최적화, 보안 강화, 운영 안정화 및 신규 기능 개발",
    period: "2025.09 ~ 2026.08",
    role: "시스템 운영·기능 개발",
    resumeKeyResult: "SAST 358건 → 4건 · 조회 53초 → 1초 미만 · 서버 점검 4시간 주기 자동화",
    stackNotes: {
      client: "대민·행정 업무 화면",
      application: "업무 기능과 망간 동기화",
      server: "로컬 Tomcat · 운영 JBoss",
      storage: "접수 목록 조회와 연계 데이터 저장",
    },
    skills: [
      { label: "핵심 기술", value: "Java, Spring, eGovFrame 4.1, MyBatis, CUBRID" },
      { label: "개발 환경", value: "JSP/JSTL, JavaScript/jQuery, Apache Tomcat 9, JBoss, Linux(Fedora)" },
      { label: "개발 도구", value: "Maven, SVN" },
      { label: "품질·보안 분석", value: "CodeRay" },
      { label: "AI 활용 도구", value: "Claude, ChatGPT, Gemini" },
    ],
    mainTasks: [
      "요청 기반 개선 대응 및 오류 분석, 기능 유지보수·자동화 수행",
      "서버 용량 점검, 파일 관리, 리소스 모니터링 등 인프라 운영",
      "SVN 기반 JAR 패키징 및 SFTP/SSH 활용 운영 환경 배포",
    ],
    achievements: [
      {
        title: "CodeRay SAST · 웹 취약점 조치 및 연계 SQL 개선",
        detail:
          "CodeRay 결과를 CWE 유형별로 분류하고 Claude 세션을 나눠 분석·조치안 검토·구현·디버깅에 활용.\n시큐어코딩·미사용 코드 정리, 망간 동기화 정적 SQL 재설계(9개 테이블·97개 컬럼) 및 Jasypt 기반 4개 환경 계정 설정 암호화 수행.\n브라우저 동작 확인 후 직접 재테스트·AS-IS 데이터 대조로 반영 여부 판단",
        result:
          "SAST 취약점 358건 → 4건 감축, 웹 취약점 16건·SQL Injection 14건 해소 및 계정정보 17건 암호화",
        routeSummary: "CodeRay 검출 358건 → 4건 · 망간 동기화 SQL 정적 전환 및 데이터 대조",
        relatedPosts: [
          { slug: "claude-assisted-security-remediation", label: "Claude 세션 분리와 취약점 조치·검증 과정" },
          { slug: "dynamic-to-static-sync-query", label: "망간 동기화 정적 쿼리 전환기" },
          { slug: "cwe-79-xss-remediation", label: "CWE-79 XSS 200건 조치" },
          { slug: "cwe-476-null-dereference", label: "CWE-476 NPE 공통 유틸 해결" },
          { slug: "cwe-330-489-dead-code-removal", label: "CWE-330·489 미사용 코드 제거" },
          { slug: "cwe-209-error-message-exposure", label: "CWE-209 오류 메시지 노출 방지" },
          { slug: "cwe-615-sensitive-comments", label: "CWE-615 주석 민감정보 제거" },
        ],
      },
      {
        title: "운영 행정망 Slow Query 분석 및 인덱스 튜닝",
        anchorId: "achievement-query-index-tuning",
        detail:
          "실행계획을 기반으로 Full Scan 및 병목 구간을 분석하고, 조회 패턴에 맞는 인덱스 설계와 SQL 조건 개선을 수행하여 반복 발생하는 Slow Query를 최적화",
        result: "조회 53초 → 1초 미만, 이후 월간 점검에서 주요 업무 화면 조회 Slow Query 관련 특이사항 0건",
        routeSummary: "복합 인덱스 적용 · 접수 목록 SQL 약 53초 → 1초 미만",
        relatedPosts: [
          { slug: "cubrid-query-plan-index-tuning", label: "53초 조회 CUBRID 복합 인덱스 설계" },
        ],
      },
      {
        title: "인프라 용량 관리 모니터링 자동화 및 점검 프로세스 표준화",
        architectureSlug: "jeonse-support-system",
        architectureFigures: ["public-monitoring"],
        architectureLabel: "서버 점검 수집",
        detail:
          "Apache SSHD 의존성을 적용하여 SSH 기반 서버 접속 기능을 구현하고, CPU·메모리·디스크 사용률 정보를 주기 수집해 화면에서 시각적으로 확인 가능한 기능 개발",
        result:
          "서버 용량 정보를 4시간마다 수집하고 화면에서 조회하도록 구현해 수동 점검·월말 보고 업무 개선",
        routeSummary: "월말 수기 점검을 SSH 4시간 주기 수집으로 자동화",
        relatedPosts: [
          { slug: "jsch-to-mina-sshd", label: "JSch 협상 실패와 MINA SSHD 전환" },
        ],
      },
      {
        title: "Markdown 기반 AI 유지보수 자동화 체계 구축",
        detail:
          "전세사기피해 도메인 업무를 Markdown 기반 템플릿으로 정형화하고 AI 활용 개발 프로세스를 적용하여 자동화 기능 개발 속도 및 업무 처리 효율을 개선",
        result: "유지보수 시간 30~40% 단축, 업무 효율 60% 향상",
        routeSummary: "반복 유지보수 업무를 Markdown 템플릿으로 정리해 AI 작업에 적용",
        hideInResume: true,
        hideInRoute: true,
      },
      {
        title: "웹 접근성 품질 개선 및 인증마크 획득",
        detail:
          "WAI-ARIA 표준 준수 기반 접근성 부적합 항목을 전수 개선하고, UI 가시성 및 사용성 향상을 통해 웹 접근성 품질 개선 수행",
        result: "접근성 준수율 99.7% 달성, 웹 접근성 품질인증마크 획득",
        routeSummary: "웹 접근성 점검 항목 개선과 품질인증 대응",
        hideInResume: true,
        hideInRoute: true,
      },
    ],
  },
  {
    slug: "lgu-billing-gw",
    companyId: "abacus",
    company: "(주)애버커스",
    team: "빌링시스템팀",
    affiliation: "(주)애버커스 | 빌링시스템팀",
    companyPeriod: "2022.11 ~ 2025.05",
    companySummary:
      "LG U+ 빌링·GW 연계 시스템 유지보수 및 CloudXper 기업별 청구 관리 기능 개선",
    trackBadge: "개발·운영",
    title: "빌링 서비스·GW 연계 시스템 유지보수",
    shortTitle: "빌링 서비스·GW 연계 시스템 유지보수",
    description:
      "Kafka 기반 청구·빌링 GW 시스템의 개발 및 운영, 이기종 시스템 연동 및 데이터 흐름 표준화",
    period: "2022.11 ~ 2025.05",
    role: "SM/SI 서비스 개발 및 연동 시스템 유지보수",
    resumeKeyResult: "주간 연동 오류 약 70건 → 5건 · 인코딩 오류 95% 감소",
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
    mainTasks: [
      "Kafka Topic 기반 데이터 처리 로직 설계·구현 및 연동 시스템 모니터링·장애 대응",
      "빌링 요금·위약금 조회 및 전자세금계산서·청구 API 설계·개발",
      "Spring Batch 기반 배치 처리 및 리포팅 자동화 시스템 개발·운영",
    ],
    achievements: [
      {
        title: "GW 연동 오류 분석 및 대응 체계 개선",
        detail:
          "WhaTap 히트맵 기반 실패 패턴 분석, 오류 유형별 대응 시나리오 매뉴얼화 및 데이터 보정 스크립트 정비로 즉시 대응 절차 마련.\n파트별 오류를 종합·공유하는 일일 메일 보고 체계 구축으로 운영자 대응·PL 검토 지원",
        result: "주간 Kafka 연동 오류 약 70건 → 5건",
        routeSummary: "오류 분류와 담당 파트 일일 보고 · 평소 주간 오류 약 70건 → 5건 수준",
        relatedPosts: [
          { slug: "kafka-gw-data-integrity", label: "Kafka 도메인 GW 데이터 정합성 지키기" },
          { slug: "gw-daily-error-reporting-workflow", label: "일일 오류 보고와 담당 파트 조치 연결" },
        ],
      },
      {
        title: "GW 연동 데이터 검증 공통화 및 정합성 대응",
        architectureSlug: "lgu-billing-gw",
        detail:
          "유큐브 화면(MS949)과 응용 DB의 인코딩 차이로 생긴 바이트 길이 초과를 Java 변환 로직과 Subscriber 검증으로 개선\n연동 검증 로직을 공통 모듈로 표준화하여 신규 연동 추가 시 자동 적용",
        result: "인코딩 오류 95% 감소, 신규 연동 실패율 5% 미만 유지",
        routeSummary: "인코딩 차이에 따른 바이트 길이 오류 보정 및 검증 로직 공통화",
        relatedPosts: [
            { slug: "gw-encoding-byte-length-validation", label: "문자셋 차이와 Java 바이트 길이 보정" },
        ],
      },
    ],
  },
  {
    slug: "cloudxper-billing",
    companyId: "abacus",
    company: "(주)애버커스",
    team: "빌링시스템팀",
    affiliation: "(주)애버커스 | 빌링시스템팀",
    companyPeriod: "2022.11 ~ 2025.05",
    companySummary:
      "LG U+ 빌링·GW 연계 시스템 유지보수 및 CloudXper 기업별 청구 관리 기능 개선",
    trackBadge: "SI 프로젝트",
    title: "CloudXper 플랫폼 고도화 프로젝트",
    shortTitle: "CloudXper 플랫폼 고도화 프로젝트",
    description:
      "클라우드 저장소 대여 내역과 기업별 청구 정보를 관리하는 서비스의 백엔드 기능 개선 및 대용량 조회 최적화",
    period: "2024.10 ~ 2025.02",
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
    achievements: [
      {
        title: "로그인 권한 조회 Redis 캐시 전환 및 응답 단축",
        architectureSlug: "cloudxper-billing",
        detail:
          "권한 데이터 저장소를 DB에서 Redis 캐시(TTL 12h, Cache-Aside)로 전환",
        result:
          "로그인 권한 조회 약 99% 단축 (10분 이상 → 5초 이내, 최초 적재 1분 15초)",
        routeSummary: "10분 이상 → 캐시 적중 시 5초 이내 · 최초 적재 1분 15초",
        relatedPosts: [
          { slug: "redis-permission-cache-ttl", label: "Redis 권한 캐시와 TTL·무효화" },
        ],
      },
      {
        title: "청구 목록 조회 N+1 제거 및 응답 시간 단축",
        detail:
          "권한 키 목록을 IN 쿼리 일괄 조회로 전환(N+1 제거) 및 결과 가공 병렬화",
        result: "청구 목록 조회 약 70% 단축 (10초 → 3초 이내) · 화면 렌더링 대기 개선",
        routeSummary: "IN 일괄 조회와 결과 가공 병렬화 · API 응답 약 10초 → 3초 이내",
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
  affiliation: "(주)애버커스 | 통신사업본부 빌링시스템팀",
  title: "빌링 디지털 서비스 시스템 운영·개발",
  shortTitle: "빌링 디지털 서비스 시스템 운영·개발",
  period: "2022–2024",
  role: "빌링·청구 API 및 배치 개발·운영",
  mainTasks: [
    "빌링·청구 시스템 및 API 개발·유지보수",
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
      title: "Spring Batch 단일 요금제 배치를 4개 유형으로 확장",
      routeSummary: "CSV 분류·적재 자동화로 운영 업무 시간 단축",
      result: "한 요금제 유형을 처리하던 배치를 A·B·C·D 네 유형에 대응하도록 확장했습니다. 운영자가 받은 CSV를 그대로 업로드하면 배치가 유형을 자동으로 분류해 DB에 적재하고, 실패 시 JobPass에서 마지막 적재 성공 지점 다음부터 이어서 처리할 수 있습니다.",
      relatedPosts: [
        { slug: "vcoloring-billing-chunk", label: "대용량 CSV 분류·적재 자동화" },
      ],
    },
  ],
};

/** 소속 회사·부서 단위로 프로젝트를 묶어서 반환합니다. */
export function getCareerGroups({ splitProjects = false } = {}) {
  const groups = [];
  const map = new Map();

  projects.forEach((project) => {
    let group = map.get(project.companyId);
    if (!group) {
      group = {
        companyId: project.companyId,
        company: project.company,
        team: project.team,
        affiliation: project.affiliation,
        period: project.companyPeriod || project.period,
        summary: project.companySummary,
        projects: [],
      };
      map.set(project.companyId, group);
      groups.push(group);
    }
    group.projects.push(project);
  });

  return groups.map((group) => {
    if (group.companyId !== "abacus" || splitProjects) return group;
    const workScopes = group.projects;
    const combined = {
      ...workScopes[0],
      title: "빌링 서비스·GW 연계 시스템 유지보수",
      shortTitle: "빌링 서비스·GW 연계 시스템 유지보수",
      description: "청구·요금 관리 등 빌링 비즈니스 기능과 공통 모듈 개발, 대내외 데이터 연계 및 운영 안정화 수행",
      period: group.period,
      role: "시스템 운영·기능 개발",
      trackBadge: null,
      workScopes,
      skills: [...new Set(workScopes.flatMap((scope) => scope.skills.map((skill) => skill.label)))].map((label) => ({
        label,
        value: [...new Set(workScopes.flatMap((scope) => scope.skills)
          .filter((skill) => skill.label === label)
          .flatMap((skill) => skill.value.split(","))
          .map((token) => token.trim())
          .filter(Boolean)
          .map((token) => {
            if (/^Spring Boot\(/.test(token)) return "Spring Boot";
            if (/^Linux\(/.test(token)) return "Linux(CentOS·Ubuntu)";
            return token;
          }))].join(", "),
      })),
      mainTasks: [
        "Kafka 기반 GW 연동 시스템 모니터링 및 장애 대응, 로그 분석을 통한 원인 분석 및 조치",
        "SI 프로젝트 모듈 설계 및 빌링 서비스 개발",
        "도메인(빌링-청구) 시스템, Spring 기반 배치, API 서비스 개발 및 유지보수",
      ],
      achievements: workScopes.flatMap((scope) => scope.achievements),
    };
    return { ...group, projects: [combined] };
  });
}

export function findProjectBySlug(slug) {
  if (slug === billingOperationsProject.slug) return billingOperationsProject;
  return projects.find((project) => project.slug === slug);
}

export default projects;
