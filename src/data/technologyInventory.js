/**
 * 프로젝트 skills에는 없지만 홈 기술 인벤토리에 보여야 하는 기술입니다.
 * 프로젝트 상세의 "사용 기술"에는 영향을 주지 않습니다. 프로젝트에도 보여야 한다면 projects.js에 추가하세요.
 * label은 분류 규칙(AI·모니터링 판단)에만 쓰이며 화면에 표시되지 않습니다.
 */
export const inventoryOnlySkills = [
  { label: "개발 도구", value: "GitHub, GitHub Actions" },
  { label: "핵심 기술", value: "Jasypt" },
  // 쉼표로 나누면 별도 항목이 되므로, 한 항목으로 보이도록 "/"로 묶습니다. (JSP/JSTL과 같은 방식)
  { label: "개발 환경", value: "HTML/CSS" },
];

/**
 * 프로젝트 skills에는 있지만 홈 기술 인벤토리에서는 숨길 기술입니다.
 * 프로젝트 상세의 "사용 기술"에는 그대로 표시됩니다.
 *   - React: CloudXper에서 사용했지만 AI 의존도가 높고 생명주기·DOM을 설명하기 어려워 보유 기술에서는 제외
 *   - eGovFrame 4.1: Spring 기반 프레임워크라 인벤토리에서는 Spring으로 충분
 */
export const inventoryExcludedSkills = new Set(["SonarQube", "Swagger", "React", "eGovFrame 4.1", "Nexus", "WebSquare"]);

// 영역에 등록하지 않은 기술은 기타 도구로 표시합니다.
export const inventoryZones = {
  client: { detail: "웹 화면 분석 및 서버 데이터 연동", label: "화면", items: ["JSP/JSTL", "JavaScript/jQuery", "HTML/CSS"] },
  server: { label: "서버 · 인프라", items: ["Linux", "Apache Tomcat 9", "JBoss", "Apache MINA SSHD"] },
  application: { detail: "REST API 설계 및 업무 로직 구현", label: "애플리케이션", items: ["Java", "Spring", "MyBatis", "JPA", "Quartz"] },
  storage: { detail: "실행계획 분석과 인덱스 튜닝", label: "데이터 저장소", items: ["Oracle", "MySQL", "CUBRID"] },
  cache: { detail: "캐시 설계 · TTL 및 메모리 사용량 관리", label: "캐시", items: ["Redis"] },
  messaging: { detail: "Topic 구독 로직 작성 · 이벤트 연동 기능 개발", label: "메시징", items: ["Kafka"] },
  vcs: { label: "형상 관리", items: ["GitLab", "SVN", "GitHub"] },
  build: { label: "빌드", items: ["Maven", "Gradle"] },
  deploy: { label: "배포 자동화", items: ["GitHub Actions"] },
  analysis: { label: "보안 · 정적 분석", items: ["Jasypt", "CodeRay"] },
  monitoring: { label: "모니터링", items: ["WhaTap"] },
  ai: {
    label: "AI 어시스트",
    items: ["Claude", "ChatGPT", "Gemini"],
    usage: {
      Claude: "기능 구현 · 결함 원인 분석 · 브라우저 동작 검증",
      ChatGPT: "Markdown 문서 작성 및 개념·관계 정리",
      Gemini: "Google 문서와 연동해 산출물 작성",
    },
  },
};

export const projectInventoryZones = {
  ...inventoryZones,
  dependencies: { label: "의존성 관리", items: ["Nexus"] },
};
