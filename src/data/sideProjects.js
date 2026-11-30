// 사이드 프로젝트의 단일 출처.
// 메인 포트폴리오의 Side Projects 포스터와 프로젝트 상세(/projects/:slug)가 이 파일을 참조합니다.
// 경력 프로젝트(projects.js)와 분리해 출력용 이력서·About 기술 인벤토리에는 포함하지 않습니다.
//
// 구현 항목은 담당 설계(detail)와 코드로 확인되는 결과(result)를 함께 기록합니다.
// 내용의 출처: 각 저장소의 README와 docs(설계 문서·작업 기록).
//   - seulgae-tech-lab: README.md, docs/multiplayer.md, docs/rooms.md, docs/kakao-login.md, docs/sound.md, docs/network-latency.md
//   - seulgae-odyssey: README.md, docs/production-rebuild.md, docs/worklog/*

const sharedInfrastructureStack = {
  label: "공통 인프라 · 배포",
  value: "Ubuntu, Tailscale Funnel, Nginx, Docker Compose, PostgreSQL, Flyway, GitHub Actions, GHCR",
};

export const sideProjectInfrastructure = {
  overview: "두 서비스는 같은 Ubuntu 홈 서버, Tailscale Funnel, PostgreSQL 인스턴스를 공유합니다. 별도의 Docker Compose 프로젝트에서 실행되며, 내부 네트워크 lab-infra를 통해 각 서비스의 DB에 연결합니다.",
  comparison: [
    { label: "공개 접속", lab: "Funnel HTTPS 443 → 호스트 18082", odyssey: "Funnel HTTPS 8443 → 호스트 18084" },
    { label: "Nginx 요청 처리", lab: "게임 화면 · REST API · 회의실 WebSocket", odyssey: "SPA · REST API" },
    { label: "PostgreSQL", lab: "연구소 DB (stlab)", odyssey: "오디세이 DB (odyssey) · JDBC 세션" },
    { label: "앱 복구 조건", lab: "이전 앱이 목표 DB 스키마와 호환", odyssey: "직전 릴리스와 SQL·스키마 버전 일치" },
  ],
};

const sideProjects = [
  {
    slug: "seulgae-tech-lab",
    title: "슬개기술연구소 — 브라우저 2D 픽셀 연구소",
    shortTitle: "슬개기술연구소",
    description:
      "연구 아이디어를 기록하고 회의실에서 실시간으로 만나는 2D 픽셀 웹 게임.",
    period: "2026.11.15 ~",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 실시간 웹 게임",
    lead: "브라우저 게임 화면과 실시간 멀티플레이 서버를 직접 만들고, 홈 서버에 컨테이너로 배포해 운영했습니다.",
    links: [
      { label: "GitHub", href: "https://github.com/seulgae/seulgae-tech-lab" },
      { label: "서비스 바로가기", href: "https://seulgae-lab.tail2fcf41.ts.net/" },
    ],
    skills: [
      { label: "핵심 기술", value: "React, Phaser, Spring Boot, WebSocket, PostgreSQL" },
      { label: "화면", value: "React, Phaser, TypeScript, Vite" },
      sharedInfrastructureStack,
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
      {
        category: "실시간 이동 동기화",
        detail: "회의실에서는 클라이언트가 이동 입력을 보내고 서버가 20Hz로 위치를 계산합니다. 브라우저는 입력을 즉시 반영하고 서버 상태로 예측 오차를 보정합니다.",
        result: "서버에서 속도와 충돌을 검증하면서 클라이언트 입력을 즉시 반영",
      },
      {
        category: "실시간 연결 범위",
        detail: "연구소 탐색은 브라우저에서 처리하고, 회의실에 입장한 사용자끼리만 이동 상태와 채팅을 WebSocket으로 교환합니다.",
        result: "WebSocket 연결과 멀티플레이 상태 전파를 회의실로 제한",
      },
      {
        category: "공유 맵 정합성",
        detail: "방·문·가구·충돌 경계를 공유 JSON으로 관리합니다. Phaser가 화면을 그릴 때와 서버가 회의실 이동을 검증할 때 같은 정의를 읽습니다.",
        result: "맵 정의를 한곳에 두어 화면과 서버의 충돌 기준 중복 제거",
      },
      {
        category: "인증 · 리소스 권한",
        detail: "카카오 로그인 이후 서명된 HttpOnly 쿠키로 로그인 상태를 유지하고, 게시글 수정·삭제 시 서버에서 작성자 소유권을 확인합니다.",
        result: "로그인 상태와 게시글 변경 권한을 서버에서 검증",
      },
      {
        category: "릴리스 추적",
        detail: "GitHub Actions에서 프런트·백엔드·운영 스크립트를 검증한 뒤, 커밋 SHA와 CI 실행 ID, 이미지 digest, DB 호환 범위를 릴리스 파일에 기록합니다.",
        result: "운영 이미지의 digest를 검증에 사용한 커밋과 CI 실행에 연결",
      },
      {
        category: "스키마 변경 · 복구",
        detail: "Flyway는 별도 이미지와 전용 DB 계정으로 실행합니다. 운영 배포에서는 스키마 호환성과 서비스 헬스를 확인하고 이전 이미지 복구 가능 여부를 판단합니다.",
        result: "DB 변경 권한을 앱 계정에서 분리하고 이미지 복구에 스키마 호환성 적용",
      },
    ],
    architectureFigures: ["lab-overview", "side-project-delivery"],
  },
  {
    slug: "seulgae-odyssey",
    title: "슬개오디세이 — 개발자 성장·취업 기록 서비스",
    shortTitle: "슬개오디세이",
    description:
      "개발자의 학습과 채용 공고, 지원 이력을 한곳에서 관리하는 웹 서비스.",
    period: "2026.11.26 ~",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 웹 서비스",
    lead: "일상의 학습과 지원 과정을 기록하는 서비스를 만들고, 검증을 거친 이미지가 운영 서버에 올라가는 배포 흐름을 구성했습니다.",
    links: [
      { label: "GitHub", href: "https://github.com/seulgae/seulgae-odyssey" },
      { label: "서비스 바로가기", href: "https://seulgae-lab.tail2fcf41.ts.net:8443/" },
    ],
    skills: [
      { label: "핵심 기술", value: "React, Spring Boot, Spring Security, PostgreSQL, Flyway, Apache Kafka" },
      { label: "화면", value: "React, Material UI, React Router, Vite" },
      { label: "알림 · 메시징", value: "Spring for Apache Kafka, Transactional Outbox, Firebase Cloud Messaging, Service Worker" },
      sharedInfrastructureStack,
      { label: "인증", value: "카카오 로그인(OAuth)" },
    ],
    mainTasks: [
      "할 일·학습·채용 공고·지원 현황·뽀모도로 화면과 도메인별 API 개발",
      "세션 로그인, 카카오 로그인, ChatGPT 답변 가져오기 구현",
      "Transactional Outbox와 Kafka를 기반으로 모바일 푸시 알림 구현",
      "CI 이미지 검증·게시, Tailscale 배포, Flyway 마이그레이션 구성",
    ],
    overview: [
      "개발자로서 정착지를 찾아가는 여정을 기록하는 웹 서비스입니다. 할 일, 기술 학습, 채용 공고와 지원 이력을 한곳에서 관리합니다.",
      "관심 있는 공고를 발견한 시점부터 지원 결과까지 이어서 관리하고, 면접 복기와 학습을 일상에 기록합니다.",
    ],
    implementations: [
      {
        category: "지원 이력 추적",
        detail: "검색한 공고를 내 지원 현황에 담고 관심 등록부터 최종 결과까지 단계를 갱신하도록 공고 조회와 개인 지원 기록을 연결했습니다.",
        result: "공고 탐색부터 최종 결과까지 하나의 지원 흐름에서 추적",
      },
      {
        category: "가져오기 정합성",
        detail: "붙여넣은 ChatGPT 답변에서 JSON을 추출하고 서버에서 검증합니다. 미리보기로 변경 대상을 확인한 뒤 확정한 배치를 한 트랜잭션으로 저장합니다.",
        result: "저장 전 변경 내용을 확인하고 일괄 반영 중 부분 저장 방지",
      },
      {
        category: "비동기 푸시 알림",
        detail: "앱 알림과 발행할 푸시 이벤트를 같은 DB 트랜잭션에 저장합니다. Outbox에서 Kafka로 발행한 이벤트를 소비해 FCM으로 전송하며, 기기별 발송 이력으로 재처리 시 중복 발송을 줄입니다. 재시도 한도를 넘긴 이벤트는 DLT로 보냅니다.",
        result: "알림 저장과 푸시 발송을 분리하고 실패 이벤트의 재시도·격리 경로 구성",
      },
      {
        category: "인증 · 세션 유지",
        detail: "아이디·카카오 로그인에 공통 세션 정책을 적용하고, 변경 요청에는 CSRF 토큰을 검증합니다. 로그인 세션은 Spring Session JDBC로 저장합니다.",
        result: "앱 컨테이너를 교체하거나 재시작해도 DB에 저장된 세션 유지",
      },
      {
        category: "DB 권한 · 검증",
        detail: "앱 계정과 Flyway 전용 계정을 분리했습니다. CI는 격리 PostgreSQL에서 스키마 적용과 앱 계정의 DB 권한을 확인합니다.",
        result: "운영 배포 전에 마이그레이션과 앱 DB 권한을 함께 검증",
      },
      {
        category: "릴리스 검증 · 복구",
        detail: "CI를 통과한 이미지의 digest를 릴리스에 기록합니다. Flyway가 실패하면 앱 교체를 중단하며, 교체 후 헬스 검증에 실패하면 직전 릴리스의 SQL과 스키마 버전이 같을 때 앱을 복원합니다.",
        result: "검증한 이미지로 배포하고 확인된 스키마 조건에서만 자동 복구",
      },
    ],
    architectureFigures: ["odyssey-service", "side-project-delivery"],
  },
];

export function findSideProjectBySlug(slug) {
  return sideProjects.find((project) => project.slug === slug);
}

export function isSideProjectAnchor(id) {
  return id === "side-projects" || sideProjects.some(({ slug }) => id === `project-${slug}`);
}

export default sideProjects;
