// 사이드 프로젝트의 단일 출처.
// 메인 포트폴리오의 Side Projects 포스터와 프로젝트 상세(/projects/:slug)가 이 파일을 참조합니다.
// 경력 프로젝트(projects.js)와 분리해 출력용 이력서·About 기술 인벤토리에는 포함하지 않습니다.
//
// 사이드 프로젝트는 성과 수치 대신 "무엇을 구현해 봤는지"를 분야(category)별로 요약합니다.
// 내용의 출처: 각 저장소의 README와 docs(설계 문서·작업 기록).
//   - seulgae-tech-lab: README.md, docs/multiplayer.md, docs/rooms.md, docs/kakao-login.md, docs/sound.md, docs/network-latency.md
//   - seulgae-odyssey: README.md, docs/production-rebuild.md, docs/worklog/*

const sideProjects = [
  {
    slug: "seulgae-tech-lab",
    title: "슬개기술연구소 — 브라우저 2D 픽셀 연구소",
    shortTitle: "슬개기술연구소",
    description:
      "로비·연구실·사무실·회의실을 걸어 다니며 아이디어를 남기는 2D 픽셀 웹 게임. 회의실에서만 실시간으로 만나고 채팅합니다.",
    period: "2026.11 ~",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 실시간 웹 게임",
    lead: "브라우저 게임 화면과 실시간 멀티플레이 서버를 직접 만들고, 홈 서버에 컨테이너로 배포해 운영했습니다.",
    links: [
      { label: "GitHub", href: "https://github.com/seulgae/seulgae-tech-lab" },
      { label: "서비스 바로가기", href: "https://seulgae-lab.tail2fcf41.ts.net/" },
    ],
    skills: [
      { label: "핵심 기술", value: "Java, Spring Boot, WebSocket, PostgreSQL, Flyway" },
      { label: "화면", value: "React, Phaser, TypeScript, Vite" },
      { label: "인프라·배포", value: "Docker Compose, nginx, GitHub Actions, GHCR, Tailscale" },
      { label: "인증", value: "카카오 로그인(OAuth)" },
    ],
    mainTasks: [
      "React + Phaser 게임 화면과 방별 연출·소리 구현",
      "Spring Boot REST API와 회의실 전용 WebSocket 서버 개발",
      "Docker Compose·GitHub Actions 기반 홈 서버 배포와 DB 마이그레이션",
    ],
    overview: [
      "브라우저에서 돌아다니는 2D 픽셀 연구소입니다. 로비·개발 연구실·사무실·회의실·바깥 초원을 걸어 다니며 연구 아이디어를 남기고, 게시판에서 일하고, 낚시와 오락실을 즐깁니다.",
      "다른 사람과는 회의실에서만 실시간으로 만나 함께 움직이고 채팅합니다. 나머지 방은 서버 연결 없이 혼자 둘러봅니다.",
    ],
    implementations: [
      { category: "게임 화면 · 방 연출", items: ["React + Phaser(Arcade Physics) 캐릭터 이동·충돌", "방 이동과 문·장비 상호작용(E 키)", "방별 테마·연출과 픽셀 텍스처"] },
      { category: "실시간 멀티플레이", items: ["회의실 전용 WebSocket 연결·입장", "서버 20Hz 이동 검증(속도 제한·충돌)", "클라이언트 이동 예측과 서버 기준 보정", "같은 방 안 실시간 채팅"] },
      { category: "게시판 · 생활 기능", items: ["연구 아이디어 일지·회의 안건·업무 게시판", "방명록, 가방(동전·HP)", "폰 앱(은행 송금·캘린더·SNS) REST API", "관리자 쿼리 콘솔"] },
      { category: "로그인 · 회원", items: ["카카오 로그인(OAuth)과 첫 로그인 자동 가입", "HMAC 서명 쿠키 세션", "작성자 본인만 수정·삭제하는 글 소유 확인"] },
      { category: "소리", items: ["배경음악·환경음·효과음을 코드로 합성", "방별 사운드와 발걸음·거리 감쇠"] },
      { category: "인프라 · 배포", items: ["Docker Compose 홈 서버 배포", "GitHub Actions 이미지 빌드 → GHCR", "nginx gzip·캐시, /api·/ws 프록시", "Flyway 단계적 마이그레이션(Expand → Migrate → Use)"] },
    ],
    sharedNote: "방·문·가구·충돌 정보는 shared/lobby-world.json 하나에 두고 화면과 서버가 함께 읽습니다.",
    architectureFigures: ["lab-overview"],
    architectureNote: "브라우저의 게임 화면과 홈 서버의 API·실시간 서버, 그리고 둘이 함께 읽는 공유 맵 파일의 관계를 나타냈습니다.",
  },
  {
    slug: "seulgae-odyssey",
    title: "슬개오디세이 — 개발자 성장·취업 기록 서비스",
    shortTitle: "슬개오디세이",
    description:
      "할 일, 기술 학습, 채용 공고와 지원 이력을 한곳에서 관리하는 웹 서비스. ChatGPT 답변을 붙여넣어 기록을 한 번에 가져옵니다.",
    period: "2026.11 ~",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 웹 서비스",
    lead: "일상의 학습과 지원 과정을 기록하는 서비스를 만들고, 검증을 거친 이미지가 운영 서버에 올라가는 배포 흐름을 구성했습니다.",
    links: [
      { label: "GitHub", href: "https://github.com/seulgae/seulgae-odyssey" },
      { label: "서비스 바로가기", href: "https://seulgae-lab.tail2fcf41.ts.net:8443/" },
    ],
    skills: [
      { label: "핵심 기술", value: "Java, Spring Boot, Spring Security, PostgreSQL, Flyway" },
      { label: "화면", value: "React, Material UI, React Router, Vite" },
      { label: "인프라·배포", value: "Gradle, Docker Compose, Nginx, GitHub Actions, GHCR, Tailscale" },
      { label: "인증", value: "카카오 로그인(OAuth)" },
    ],
    mainTasks: [
      "할 일·학습·채용 공고·지원 현황·뽀모도로 화면과 도메인별 API 개발",
      "세션 로그인, 카카오 로그인, ChatGPT 답변 가져오기 구현",
      "CI 이미지 검증·게시, Tailscale 배포, Flyway 마이그레이션 구성",
    ],
    overview: [
      "개발자로서 정착지를 찾아가는 여정을 기록하는 웹 서비스입니다. 할 일, 기술 학습, 채용 공고와 지원 이력을 한곳에서 관리합니다.",
      "관심 있는 공고를 발견한 시점부터 지원 결과까지 이어서 관리하고, 면접 복기와 학습을 일상에 기록합니다.",
    ],
    implementations: [
      { category: "홈 · 일정", items: ["할 일·학습·지원 현황 요약 대시보드", "할 일과 공고 마감의 월간 달력", "할 일 마감일·중요도·메모, 주간·월간 보기"] },
      { category: "학습", items: ["문제집 등록·구독과 풀이", "책·강의 학습 진도 기록", "진도에서 계산하는 학습 상태"] },
      { category: "채용 · 지원", items: ["공용 채용 공고 검색·필터·정렬, 마감 확인", "공고에서 지원 현황으로 담기", "관심부터 최종 결과까지 단계별 지원 관리"] },
      { category: "ChatGPT 연동", items: ["화면에서 프롬프트 제공·복사", "답변 JSON 검증 → 미리보기 → 일괄 저장", "필터 조건으로 공고 검색 프롬프트 생성"] },
      { category: "로그인 · 보안", items: ["아이디 로그인·카카오 로그인", "HttpOnly 세션 쿠키·CSRF 토큰", "DB 세션 저장(Spring Session JDBC)"] },
      { category: "도구 · 배포", items: ["뽀모도로(집중·휴식·반복 회차)", "CI 격리 DB에서 Flyway·테스트 검증 → GHCR", "Tailscale 접속 배포와 DB 백업 스크립트"] },
    ],
    architectureFigures: ["odyssey-service", "odyssey-delivery"],
    architectureNote: "사용자 요청이 처리되는 서비스 구조와, 코드가 검증을 거쳐 운영 서버에 올라가는 배포 흐름을 나눠 나타냈습니다.",
  },
];

export function findSideProjectBySlug(slug) {
  return sideProjects.find((project) => project.slug === slug);
}

export default sideProjects;
