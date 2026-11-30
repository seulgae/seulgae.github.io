// 사이드 프로젝트의 단일 출처.
// 메인 포트폴리오의 Side Projects 포스터와 프로젝트 상세(/projects/:slug)가 이 파일을 참조합니다.
// 경력 프로젝트(projects.js)와 분리해 출력용 이력서·About 기술 인벤토리에는 포함하지 않습니다.
//
// 내용의 출처: 각 저장소의 README와 docs(설계 문서·작업 기록).
//   - seulgae-tech-lab: README.md, docs/multiplayer.md, docs/movement-stability.md, docs/network-latency.md,
//     docs/rooms.md, docs/kakao-login.md, docs/operations.md
//   - seulgae-odyssey: README.md, docs/production-rebuild.md, docs/worklog/*
// 수치는 문서에 기록된 측정 조건과 함께 적고, 문서에 없는 성과는 만들지 않습니다.

const sideProjects = [
  {
    slug: "seulgae-tech-lab",
    title: "슬개기술연구소 — 브라우저 2D 픽셀 연구소",
    shortTitle: "슬개기술연구소",
    description:
      "로비·연구실·사무실·회의실을 걸어 다니며 아이디어를 남기는 2D 픽셀 웹 게임. 회의실에서만 실시간으로 만나고 채팅합니다.",
    period: "2026.11",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 실시간 웹 게임",
    lead: "브라우저 게임 화면과 실시간 멀티플레이 서버를 직접 만들고, 홈 서버에 컨테이너로 배포해 운영했습니다.",
    links: [
      { label: "GitHub", href: "https://github.com/seulgae/seulgae-tech-lab" },
    ],
    skills: [
      { label: "핵심 기술", value: "Java, Spring Boot, WebSocket, PostgreSQL, Flyway" },
      { label: "화면", value: "React, Phaser, TypeScript, Vite" },
      { label: "인프라·배포", value: "Docker Compose, nginx, GitHub Actions, GHCR, Tailscale" },
      { label: "인증", value: "카카오 로그인(OAuth)" },
    ],
    mainTasks: [
      "React + Phaser 게임 화면, 방별 테마·소리(코드로 합성) 구현",
      "Spring Boot REST API와 회의실 전용 WebSocket 멀티플레이 서버 개발",
      "Docker Compose·GitHub Actions 기반 홈 서버 배포와 Flyway 스키마 운영",
    ],
    metrics: [
      ["이동 보정", "반대 방향 튐 1 → 0프레임"],
      ["첫 로드 번들", "1.5MB → 약 420KB(gzip)"],
      ["스키마 변경", "Expand → Migrate → Use"],
    ],
    overview: [
      "브라우저에서 돌아다니는 2D 픽셀 연구소입니다. 로비·개발 연구실·사무실·회의실·바깥 초원을 걸어 다니며 연구 아이디어를 남기고, 게시판에서 일하고, 낚시와 오락실을 즐깁니다.",
      "다른 사람과는 회의실에서만 실시간으로 만나 함께 움직이고 채팅합니다. 나머지 방은 서버 연결 없이 혼자 둘러봅니다.",
    ],
    features: [
      { title: "게임 화면 · 방 이동", lines: ["React + Phaser(Arcade Physics)로 방마다 다른 테마와 연출을 그립니다.", "문과 장비는 E 키로 사용하고, 방·문·가구 배치는 공유 맵 파일 하나로 관리합니다."] },
      { title: "회의실 · 실시간 멀티플레이", lines: ["회의실 문을 열 때만 WebSocket에 연결해 다른 방문자와 함께 움직이고 채팅합니다.", "서버가 위치를 결정하고, 브라우저는 예측한 위치를 서버 기준으로 보정합니다."] },
      { title: "연구 기록 · 업무 게시판", lines: ["연구 아이디어 일지, 회의 안건, 업무 게시판, 방명록을 REST API로 읽고 씁니다.", "로그인 회원이 쓴 글은 작성자 본인만 수정·삭제할 수 있습니다."] },
      { title: "소리 · 픽셀 아트", lines: ["배경음악·환경음·효과음을 외부 음원 없이 브라우저에서 코드로 합성합니다.", "라이선스 걱정 없이 내려받을 음원 용량도 0입니다."] },
    ],
    workflow: ["로비 둘러보기", "방 이동 · 기록 남기기", "회의실 입장(WebSocket)", "함께 이동 · 채팅"],
    architectureFigures: ["lab-overview"],
    architectureNote: "브라우저의 게임 화면과 홈 서버의 API·실시간 서버, 그리고 둘이 함께 읽는 공유 맵 파일의 관계를 나타냈습니다.",
    achievements: [
      {
        title: "회의실 실시간 멀티플레이와 이동 보정",
        problem: [
          "서버가 위치를 결정하는 구조에서, 내 캐릭터가 이동 중 진동하거나 입력과 반대 방향으로 튀었습니다.",
          "서버 응답 콜백에서 물리 Body를 reset하면서 속도·충돌 상태와 발밑 기준점이 초기화되는 것이 원인이었습니다.",
        ],
        detail:
          "브라우저는 좌표 없이 입력과 순번만 보내고, 서버가 20Hz로 이동·속도 제한·충돌을 검증합니다.\n클라이언트는 보낸 입력의 예측 위치를 최대 256개 기록하고, 서버가 확인한 순번(ack)의 과거 위치와 비교해 아직 확인되지 않은 이동을 보존합니다.\n보정은 물리 갱신이 끝난 뒤(POST_UPDATE) 한 번만, 초당 최대 60px로 적용해 body.reset()을 쓰지 않도록 바꿨습니다.",
        result:
          "150ms 지연 재현에서 반대 방향 튐 1 → 0프레임, 브라우저 2개·RTT 150ms 2분 이동에서 60fps·강제 재동기화 0회",
      },
      {
        title: "운영 네트워크 지연 진단과 전송 최적화",
        problem: [
          "운영에서 방을 옮길 때 연결이 끊기고 전체적으로 버퍼링이 생겼습니다.",
          "측정해 보니 nginx가 직접 주는 정적 파일도 1초 안팎이 걸렸고, TLS 연결에 4.7초가 걸렸습니다. 백엔드가 아니라 공개 중계 경로의 지연이었습니다.",
        ],
        detail:
          "느린 경로에서 정상 지연까지 끊김으로 처리하던 한도를 찾아 조정했습니다. 방 이동 응답 대기 5 → 15초, 업로드 대기열 4 → 16KB, 서버 단일 송신 제한 1 → 5초입니다.\nnginx에 gzip과 해시 파일 장기 캐시를 적용하고, Phaser·React를 별도 청크로 나눠 재배포 때는 앱 코드만 새로 받게 했습니다.\n지연을 견디는지 확인하는 프런트·백엔드 테스트를 추가했습니다.",
        result: "JS 번들 1.5MB(비압축) → 약 420KB(gzip), 재배포 시 앱 코드 약 30KB만 다시 받도록 분리",
      },
      {
        title: "공유 맵 파일과 단계적 DB 배포",
        problem: [
          "화면의 벽·가구와 서버의 이동 검증이 서로 다른 데이터를 보면 캐릭터가 보이는 곳과 실제 막히는 곳이 어긋납니다.",
          "운영 DB는 배포가 자동으로 마이그레이션하지 않아, 스키마 변경과 코드 배포의 순서를 맞춰야 했습니다.",
        ],
        detail:
          "방·문·가구·충돌 정보를 shared/lobby-world.json 하나에 두고 프런트(그리기·충돌·상호작용)와 백엔드(회의실 이동 검증)가 같은 파일을 읽게 했습니다.\nmain 병합 시 GitHub Actions가 이미지를 만들어 GHCR에 올리고 홈 서버 Docker Compose로 배포합니다.\n스키마는 확장 PR → 마이그레이션 → 사용 PR 세 단계로 나누고, 마이그레이션 계정과 앱 계정을 분리했습니다. 카카오 로그인은 HMAC 서명 쿠키로 서버 메모리 없이 재배포 후에도 유지됩니다.",
        result: "화면과 서버가 같은 맵 파일로 동작, 스키마 변경을 Expand → Migrate → Use 3단계로 배포",
      },
    ],
  },
  {
    slug: "seulgae-odyssey",
    title: "슬개오디세이 — 개발자 성장·취업 기록 서비스",
    shortTitle: "슬개오디세이",
    description:
      "할 일, 기술 학습, 채용 공고와 지원 이력을 한곳에서 관리하는 웹 서비스. ChatGPT 답변을 붙여넣어 기록을 한 번에 가져옵니다.",
    period: "2026.11 ~ 운영 중",
    role: "개인 프로젝트 · 풀스택 개발·운영",
    eyebrow: "SIDE PROJECT · 웹 서비스",
    lead: "일상의 학습과 지원 과정을 기록하는 서비스를 만들고, 검증된 이미지만 운영 서버에 올라가는 배포 체계를 갖췄습니다.",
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
      "세션 기반 로그인, 카카오 로그인, ChatGPT 답변 가져오기 기능 설계",
      "CI 검증 이미지 배포, Flyway 마이그레이션, 운영 DB 백업 스크립트 구성",
    ],
    metrics: [
      ["로그인 세션", "배포·재시작 후에도 유지"],
      ["기록 가져오기", "미리보기 후 한 트랜잭션 저장"],
      ["운영 배포", "CI 검증 이미지만 반영"],
    ],
    overview: [
      "개발자로서 정착지를 찾아가는 여정을 기록하는 웹 서비스입니다. 할 일, 기술 학습, 채용 공고와 지원 이력을 한곳에서 관리합니다.",
      "관심 있는 공고를 발견한 시점부터 지원 결과까지 이어서 관리하고, 면접 복기와 학습을 일상에 기록합니다.",
    ],
    features: [
      { title: "홈 · 해야 할 일", lines: ["할 일·학습·지원 현황을 요약하고, 할 일과 채용 공고 마감을 월간 달력으로 봅니다.", "할 일은 마감일·중요도·메모를 기록하고 주간·월간으로 봅니다."] },
      { title: "학습 목록 · 학습 진도", lines: ["문제집을 등록·구독해 풀고, 책·강의의 진도를 기록합니다.", "학습 상태는 저장하지 않고 진도에서 계산해 값이 어긋나지 않게 했습니다."] },
      { title: "채용 공고 · 회사 지원 현황", lines: ["공용 채용 공고를 검색·필터·정렬하고, 지원 현황에 담습니다.", "지원은 관심부터 지원 완료, 서류 합격, 면접, 최종 결과까지 단계별로 관리합니다."] },
      { title: "ChatGPT 가져오기 · 뽀모도로", lines: ["화면이 주는 프롬프트로 ChatGPT에 묻고, 답변을 붙여넣어 기록을 한 번에 가져옵니다.", "뽀모도로는 집중·휴식 시간과 반복 횟수를 정해 회차별로 자동 휴식합니다."] },
    ],
    workflow: ["공고 발견", "지원 현황에 담기", "학습 · 면접 복기 기록", "최종 결과 관리"],
    architectureFigures: ["odyssey-service", "odyssey-delivery"],
    architectureNote: "사용자 요청이 처리되는 서비스 구조와, 코드가 검증을 거쳐 운영 서버에 올라가는 배포 흐름을 나눠 나타냈습니다.",
    achievements: [
      {
        title: "세션 기반 인증과 카카오 로그인",
        problem: [
          "프런트와 백엔드가 같은 Origin을 쓰는 구조에서 로그인 방식과 공격 방어를 정해야 했습니다.",
          "처음에는 세션이 서버 메모리에 있어, CI/CD 배포나 재시작 때마다 모든 사용자가 로그아웃됐습니다.",
        ],
        detail:
          "JWT 대신 HttpOnly 세션 쿠키를 쓰고, CSRF 토큰(XSRF-TOKEN 쿠키 → 헤더)과 로그인 직후 세션 ID 재발급으로 CSRF와 세션 고정 공격을 막았습니다.\n카카오 로그인은 서버가 카카오와 직접 주고받아 키·토큰이 브라우저에 노출되지 않게 하고, state 값을 HttpOnly 쿠키와 대조해 로그인 CSRF를 막았습니다.\n세션 저장소를 Spring Session JDBC로 바꿔 세션을 DB에 보관했습니다.",
        result: "배포·재시작 후에도 로그인 유지, 아이디·카카오 로그인이 같은 세션·권한 규칙을 사용",
      },
      {
        title: "ChatGPT 답변 가져오기와 조건별 프롬프트 생성",
        problem: [
          "학습 진도, 지원 결과처럼 매일 생기는 기록을 화면에서 하나씩 입력하기 번거로웠습니다.",
          "AI가 만든 답변은 형식이 틀리거나 값이 어긋날 수 있어, 그대로 저장하면 데이터가 망가질 수 있었습니다.",
        ],
        detail:
          "ChatGPT 답변에서 JSON을 추출해 값을 검증·정형화하고, 테이블별로 신규·수정·변경 없음을 미리 보여준 뒤 저장합니다.\n저장은 한 트랜잭션으로 처리해 전부 성공하거나 전부 취소되며, 붙여넣은 원문은 별도 이력 테이블에 남깁니다.\n채용 공고는 필터 하나(JobFilterDTO)로 GPT 프롬프트와 목록 조회 SQL 조건을 함께 만들어, 조건을 추가할 때 두 곳이 어긋나지 않게 했습니다.",
        result: "답변을 미리보기 후 한 트랜잭션으로 저장, 필터 하나로 GPT 프롬프트와 SQL 조건을 함께 생성",
      },
      {
        title: "검증된 이미지만 올리는 배포와 DB 백업",
        problem: [
          "운영 서버에 무엇이 배포됐는지, 스키마 변경이 실패하면 어떻게 되돌릴지 기준이 필요했습니다.",
          "운영 DB에는 처음에 백업이 없었습니다.",
        ],
        detail:
          "main 푸시 CI가 격리 PostgreSQL에서 Flyway와 권한을 검증하고 테스트·린트·빌드를 통과한 이미지 3개만 GHCR에 게시합니다. 릴리스에는 커밋·CI 실행 ID·이미지 digest를 기록합니다.\n배포는 Tailscale OIDC로 접속해 지정된 명령만 허용된 SSH로 실행하고, 서버가 릴리스를 검증한 뒤 Flyway → 컨테이너 교체 → 헬스 확인 순으로 진행합니다. Flyway가 실패하면 교체를 멈춥니다.\n운영 DB 백업 스크립트는 pg_dump 결과를 pg_restore --list로 읽어 본 뒤 통과한 파일만 남기고 체크섬을 기록합니다. 홈 서버가 24시간 켜져 있지 않아 매일 예약 실행 대신 필요할 때 실행하는 수동 백업으로 바꿨습니다.",
        result: "CI가 검증한 이미지 digest만 운영에 반영, 마이그레이션 실패 시 교체 중단, 복원 가능 여부를 확인하는 백업 스크립트 구성",
      },
    ],
  },
];

export function findSideProjectBySlug(slug) {
  return sideProjects.find((project) => project.slug === slug);
}

export default sideProjects;
