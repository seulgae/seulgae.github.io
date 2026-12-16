// 인물 정보의 단일 출처(SSOT).
// 포트폴리오 About 포스터와 출력용 이력서(/resume)가 모두 이 파일만 참조합니다.
// 만 나이는 birthDate에서 계산하므로 해가 바뀌어도 손댈 필요가 없습니다.

const profile = {
  name: "길태형",
  role: "Developer",
  badge: "Operations · Performance · Architecture",
  birthDate: "1996-08-16",
  careerSummary: "약 3년 7개월",
  email: "r1605866@gmail.com",
  resumeCover: {
    image: "resume-portrait.jpg",
    tagline: "결과를 단순히 구현하는 데 그치지 않고,",
    role: "측정 가능한 성과로 검증하는 개발자",
    heading: "문제를 해결하는 운영, 가치를 만드는 개선",
    paragraphs: [
      "운영은 장애를 처리하는 일을 넘어, 같은 문제가 반복되지 않는 시스템을 만들어 가는 과정이라고 생각합니다.",
      "업무 중 발생하는 장애와 성능 저하의 원인을 처리 흐름과 데이터에서 찾고, 로직과 구조를 개선해 왔습니다. Kafka 연계 오류의 대응 절차와 일일 보고가 자리 잡도록 노력했고, 실행계획 기반 SQL 튜닝과 조회 병렬화, 권한 캐싱, 웹 취약점 조치를 통해 서비스의 안정성과 운영 효율을 높였습니다.",
      "반복 업무를 자동화하고 확보한 시간을 품질 개선과 예방 활동에 쓰는 일을 중요하게 생각합니다. 운영에서 쌓은 문제 해결 경험을 바탕으로 요구사항을 구체화하고 기능을 완성하며, 안정성과 확장성을 함께 고려하는 개발자로 성장하고자 합니다.",
    ],
    // 출력용 이력서(/resume) 1장의 TECH STACK 표입니다.
    // 기술 항목은 About 기술 인벤토리(TechnologyInventory.jsx)와 같아야 합니다. 행 이름(Backend 등)과 묶는 방식은 이력서 전용입니다.
    // 인벤토리 기술을 추가·삭제·이름 변경했다면 여기도 같이 고치세요. TechnologyInventory.test.jsx가 두 목록의 차이를 검사합니다.
    // 항목 구분자는 " · "입니다.
    techStack: [
      ["Backend", "Java · Spring · MyBatis · JPA · Jasypt"],
      ["Messaging", "Kafka"],
      ["Database", "Oracle · MySQL · CUBRID · Redis"],
      ["DevOps", "Linux · Apache Tomcat 9 · JBoss · GitHub Actions · WhaTap"],
      ["Tools", "Maven · Gradle · GitHub · GitLab · SVN · CodeRay"],
      ["Frontend", "JSP/JSTL · JavaScript/jQuery · HTML/CSS"],
      ["AI Tools", "Claude · ChatGPT · Gemini"],
    ],
  },
  links: {
    portfolio: "https://seulgae.github.io",
    github: "https://github.com/seulgae",
    blog: "https://seulgae-lab.tail2fcf41.ts.net:10000",
  },
  intro:
    "성능·보안·데이터 정합성 문제를 개선하고, AI를 활용한 코드 분석과 검증을 수행해 왔습니다.\n기술적 근거를 바탕으로 동료들과 협업하며, 서비스의 성능과 안정성을 높이는 개발자로 성장하고자 합니다.\n\n운영 중 발생하는 문제를 로그와 데이터, 처리 흐름을 분석하고 개선해 왔습니다. 성능과 안정성 개선은 전후 지표를 통해 효과를 확인하며, 재발 방지를 위한 구조 개선과 기술적 근거를 중요하게 생각합니다.\n\n기존 시스템을 깊이 이해하고, 복잡한 기술적 문제를 근거에 기반해 해결하는 개발자로 성장하고자 합니다. 동료들과 기술적 판단을 검토하고 지식을 공유하며, 서비스 품질을 지속적으로 개선하는 핵심 엔지니어가 되는 것이 목표입니다.",
};

/** birthDate 기준 만 나이. 생일이 지나지 않았으면 1을 뺍니다. */
export function getAge(today = new Date()) {
  const birth = new Date(profile.birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age;
}

/** "1996년 8월 16일생 (만 29세)" 형태의 표기 */
export function getBirthLabel(today = new Date()) {
  const birth = new Date(profile.birthDate);

  return `${birth.getFullYear()}년 ${birth.getMonth() + 1}월 ${birth.getDate()}일생 (만 ${getAge(today)}세)`;
}

export default profile;
