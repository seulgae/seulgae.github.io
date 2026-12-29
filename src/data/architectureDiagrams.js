// 좌표는 읽기 쉬운 논리 구성도를 위한 배치이며 실제 서버 위치·망 경로가 아니다.
// 출처: projects.js의 보유 기술 + 각 프로젝트에 연결한 기술 블로그.
const node = (id, x, y, w, title, lines, logo, detail, owned = false, kind = "service") =>
  ({ id, x, y, w, h: 108, title, lines, logo, detail, owned, kind });
const edge = (from, to, d, label, x, y, type = "data", both = false) =>
  ({ from, to, d, label, x, y, type, both });

const sideProjectDelivery = {
  id: "side-project-delivery", title: "공통 배포 흐름", height: 280,
  summary: "각 서비스의 GitHub Actions가 main 변경을 검증하고 GHCR에 이미지를 게시합니다. 배포 작업은 Tailscale을 통해 공유 Ubuntu 서버에 접속해 해당 서비스만 갱신합니다.",
  zones: [
    { x: 20, y: 24, w: 648, h: 225, label: "서비스별 GitHub 저장소" },
    { x: 695, y: 24, w: 245, h: 225, label: "공유 Ubuntu 홈 서버" },
  ],
  nodes: [
    node("ci", 40, 86, 175, "GitHub Actions CI", ["테스트 · 설정 검증", "main 변경 확인"], null, "각 저장소의 CI에서 백엔드 테스트, 프런트 빌드와 운영 설정을 검증합니다."),
    node("release", 252, 86, 175, "GHCR · Release", ["이미지 3종 · digest", "커밋 · CI 실행 ID"], null, "프런트·백엔드·Flyway 이미지를 게시하고 릴리스에 커밋, CI 실행 ID와 이미지 digest를 기록합니다."),
    node("deploy", 464, 86, 185, "배포 워크플로", ["성공한 main CI 대상", "Tailscale · 제한 SSH"], null, "배포 작업이 Tailscale을 거쳐 접속하고, 제한된 SSH 명령으로 CI 실행 ID와 커밋 SHA를 전달합니다."),
    node("apply", 725, 86, 195, "릴리스 적용", ["릴리스 검증 → Flyway", "앱 교체 → 헬스 확인"], null, "서버가 릴리스와 이미지 digest를 확인한 뒤 서비스별 DB에 Flyway를 적용하고 해당 Compose 프로젝트의 앱을 교체합니다."),
  ],
  edges: [
    edge("ci", "release", "M215 140 H252", "①", 233, 124),
    edge("release", "deploy", "M427 140 H464", "②", 445, 124),
    edge("deploy", "apply", "M649 140 H725", "③ SSH", 687, 124),
  ],
  notes: ["① 이미지 게시", "② 성공한 CI 실행 연결", "③ 운영 적용"],
  guide: [
    ["공개 접속과 배포 접속", "사용자는 Funnel의 공개 HTTPS로 접속합니다. 배포 워크플로는 별도 Tailscale 네트워크에서 SSH로 서버에 접속합니다."],
    ["DB 변경과 앱 복구", "Flyway가 실패하면 기존 앱을 유지합니다. 앱 교체 후 헬스 검증에 실패하면 서비스별 스키마 조건을 확인해 이전 앱 이미지를 복구합니다."],
  ],
};

const diagrams = {
  "lgu-billing-gw": {
    theme: "event",
    intro: "원부 시스템에서 발행한 변경 이벤트를 GW가 청구·과금 데이터로 변환합니다.",
    figures: [{
      id: "gw-events", title: "01 / Kafka 이벤트 수신과 응용 DB 반영", height: 495,
      summary: "Kafka는 이벤트를 전달하고, GW는 Redis와 메타데이터에서 변환 규칙을 읽어 응용 DB에 반영합니다.",
      zones: [{ x: 443, y: 22, w: 502, h: 450, label: "담당 영역 · Spring Boot 2.x 연동 서비스", owned: true }],
      nodes: [
        node("publisher", 16, 88, 155, "원부 시스템", ["원천 데이터 변경", "이벤트 발행"], null, "유큐브에서 입력한 데이터가 변경되면 발행 파트가 해당 이벤트를 Kafka로 보냅니다."),
        node("kafka", 235, 88, 143, "Kafka", ["도메인별 토픽", "변경 이벤트 전달"], "apachekafka", "GW는 담당 도메인의 토픽을 구독합니다."),
        node("gw", 466, 88, 197, "GW 구독 서비스", ["이벤트 유형 분기", "이력 형식으로 변환"], "spring", "Dispatcher가 MNO와 MVNO를 구분하고 담당 서비스가 원천 데이터를 응용 시스템의 이력 형식으로 변환합니다.", true),
        node("gwtable", 745, 88, 180, "GW 이력 테이블", ["gw_table", "변환 이력 저장"], null, "원부 데이터를 응용 시스템의 이력 구조에 맞춰 저장합니다.", true, "database"),
        node("transform", 466, 292, 197, "GW 매핑 서비스", ["키 매핑 · DTO 조립", "컬럼별 Java 함수 실행"], "java", "양쪽 기본 키를 기준으로 DTO를 조립합니다. 필요한 컬럼에만 메타데이터에 등록한 보정 함수를 적용합니다.", true),
        node("redis", 745, 256, 180, "Redis", ["원부·응용 컬럼 매핑", "키 대응 정보"], "redis", "GW가 Redis에서 원부와 응용 컬럼의 대응 정보를 읽어 DTO를 조립합니다.", false, "database"),
        node("metadata", 188, 346, 184, "매핑 메타데이터", ["조인 조건 · 대상 컬럼", "변환 함수명"], null, "테이블 간 관계와 조인 조건, 바이트 길이 보정 등 컬럼별 변환 함수명을 관리합니다.", false, "database"),
        node("target", 16, 218, 170, "응용 DB", ["Oracle", "청구·과금·정산"], "oracle", "GW가 이벤트 유형에 맞춰 대상 테이블에 변경 사항을 반영합니다.", false, "database"),
      ],
      edges: [
        edge("publisher", "kafka", "M171 142 H235", "① 발행", 203, 130),
        edge("kafka", "gw", "M378 142 H466", "② 수신", 422, 130),
        edge("gw", "gwtable", "M663 142 H745", "③ 적재", 704, 130),
        edge("gw", "transform", "M565 196 V292", "④ 데이터 변환", 565, 248),
        edge("transform", "redis", "M663 310 H745", "키 조회", 704, 297, "lookup"),
        edge("transform", "metadata", "M466 384 H372", "규칙 조회", 419, 371, "lookup"),
        edge("transform", "target", "M466 316 H301 V272 H186", "⑤ DB 반영", 385, 301),
      ],
      notes: ["실선 · 이벤트와 데이터 처리", "점선 · 매핑 정보 조회"],
      guide: [
        ["①–③ 수신과 적재", "사업 유형에 따라 처리 경로를 정하고 변환한 이력을 저장합니다."],
        ["④ 컬럼 매핑", "GW가 원부와 응용 시스템의 키를 맞추고 대상 컬럼의 바이트 제한을 검사합니다."],
        ["⑤ 반영과 확인", "응용 DB에 반영한 뒤 송수신 건수를 대조해 누락을 확인합니다."],
      ],
    }],
    supporting: [
      { title: "연동 운영", tools: [["WhaTap", null], ["GW 모니터링", null]], text: "GW 오류 확인·WhaTap 분석 → 대응 매뉴얼·보정 스크립트 정비 → 일일 메일 보고 체계 구축·운영" },
      { title: "병행 개발 업무", tools: [["Spring Batch 4.x", "spring"], ["REST API · Swagger", null]], text: "배치·리포팅 자동화, 요금·위약금 조회 API 개발" },
      { title: "빌드·운영 환경", tools: [["GitLab", "gitlab"], ["Maven", "maven"], ["CentOS", "linux"]], text: "연동 서비스 빌드·배포 및 운영 도구" },
    ],
  },
  "cloudxper-billing": {
    theme: "cloud",
    intro: "로그인 시 권한을 확인하고, 사용자가 선택한 항목에 따라 청구 목록을 좁혀 갑니다.",
    figures: [{
      id: "cloud-request", title: "01 / 사용자 권한 확인과 공통 목록 캐싱", height: 462,
      summary: "사용자 권한 코드는 로그인마다 확인합니다. 전체 권한 목록은 캐시가 비었을 때만 다시 받습니다.",
      zones: [{ x: 315, y: 24, w: 306, h: 413, label: "Spring Boot 3.x · 권한 처리", owned: true }],
      nodes: [
        node("react", 18, 88, 192, "React 관리 화면", ["로그인 요청", "청구 그룹 선택"], "react", "사용자가 조회할 수 있는 청구 그룹만 표시합니다."),
        node("permission", 345, 88, 246, "권한 조회 서비스", ["사용자 권한 코드 확인", "공통 목록 캐시 관리"], "spring", "로그인 사용자에게 부여된 권한 코드를 받고 전체 목록의 캐시 상태를 확인합니다.", true),
        node("user-api", 732, 40, 210, "사용자 권한 API", ["OAuth 서버", "로그인마다 호출"], null, "현재 사용자에게 부여된 권한 코드만 반환합니다."),
        node("external", 732, 184, 210, "전체 권한 목록 API", ["OAuth 서버", "캐시가 없을 때만 호출"], null, "캐시가 만료되면 다음 로그인에서 공통 목록을 다시 요청합니다."),
        node("redis", 732, 328, 210, "Redis · 권한 캐시", ["공통 목록 · TTL 12시간", "권한 코드별 정보"], "redis", "전체 목록을 Redis 해시에 저장합니다. TTL 12시간이 지나 만료되면 다음 로그인에서 다시 적재합니다.", false, "database"),
        node("extract", 345, 315, 246, "청구 그룹 필터링", ["사용자 권한 코드로 조회", "허용된 그룹만 표시"], "java", "HMGET으로 해당 사용자의 권한 정보만 읽고 청구 그룹 조회 조건으로 사용합니다.", true),
      ],
      edges: [
        edge("react", "permission", "M210 142 H345", "① 로그인", 277, 128),
        edge("permission", "user-api", "M591 94 H732", "② 권한 조회", 661, 80, "data", true),
        edge("permission", "redis", "M591 175 H616 V350 H732", "③ 캐시 확인·적재", 674, 338, "lookup", true),
        edge("permission", "external", "M591 135 H640 V238 H732", "없을 때만", 686, 224, "lookup", true),
        edge("permission", "extract", "M468 196 V315", "④ 권한 코드", 468, 262),
        edge("extract", "redis", "M591 398 H732", "⑤ HMGET", 661, 386, "lookup", true),
        edge("extract", "react", "M345 369 H114 V196", "⑥ 조회 결과", 229, 354),
      ],
      notes: ["실선 · 사용자 요청과 응답", "점선 · 공통 권한 목록 조회·적재"],
      guide: [
        ["①–② 로그인", "외부 API에서 사용자에게 부여된 권한 코드를 받습니다."],
        ["③ 캐시 확인", "Redis에 목록이 없으면 서비스가 전체 목록을 받아 12시간 동안 저장합니다."],
        ["④–⑥ 조회 범위 결정", "권한 코드에 맞는 항목만 읽어 화면에 표시할 그룹을 결정합니다."],
      ],
    }, {
      id: "cloud-performance", title: "02 / 선택한 키를 묶어 하위 목록 조회", height: 410,
      summary: "세 단계를 각각 조회합니다. 같은 단계에서 선택한 키는 IN 조건으로 한 번에 전달합니다.",
      zones: [{ x: 10, y: 24, w: 940, h: 360, label: "ServiceImpl · MyBatis · MySQL", owned: true }],
      nodes: [
        node("perms", 20, 90, 200, "사용자 권한", ["로그인 시 확인한 권한", "조회할 권한 키 선택"], "redis", "사용자 권한 코드로 Redis에서 읽은 항목 중 선택한 키를 첫 조회에 사용합니다."),
        node("group", 260, 90, 200, "청구 그룹", ["① 권한 키로 조회", "IN + foreach"], "mysql", "선택한 권한 키에 속한 청구 그룹을 조회합니다.", true, "database"),
        node("detail", 500, 90, 200, "청구 상세 그룹", ["② 그룹 키로 조회", "IN + foreach"], "mysql", "선택한 청구 그룹에 속한 상세 그룹을 조회합니다.", true, "database"),
        node("sub", 740, 90, 200, "청구 세부 그룹", ["③ 상세 그룹 키로 조회", "IN + foreach"], "mysql", "선택한 상세 그룹의 세부 목록을 반환합니다.", true, "database"),
        node("improve", 260, 250, 680, "세 단계에 공통으로 적용한 처리", ["MyBatis foreach로 IN 조건 구성", "조회한 결과는 Java 병렬 스트림으로 가공"], "java", "쿼리 실행 후 결과를 가공하는 단계에 병렬 스트림을 적용했습니다.", true),
      ],
      edges: [
        edge("perms", "group", "M220 144 H260", "선택", 240, 126),
        edge("group", "detail", "M460 144 H500", "선택", 480, 126),
        edge("detail", "sub", "M700 144 H740", "조회", 720, 126),
        edge("improve", "group", "M360 250 V198", "적용", 388, 226, "lookup"),
        edge("improve", "detail", "M600 250 V198", "적용", 628, 226, "lookup"),
        edge("improve", "sub", "M840 250 V198", "적용", 868, 226, "lookup"),
      ],
      notes: ["실선 · 다음 단계로 전달할 키", "점선 · 공통 개선 범위"],
      guide: [
        ["기존 방식", "선택한 키가 늘어날수록 같은 조회를 반복했습니다."],
        ["개선 방식", "키 개수와 관계없이 해당 단계의 하위 목록을 한 번에 가져옵니다."],
      ],
    }],
    supporting: [
      { title: "빌드·품질 도구", tools: [["GitLab", "gitlab"], ["Gradle", "gradle"], ["SonarQube", "sonarqube"]], text: "프로젝트 빌드·배포·코드 품질 점검에 사용한 도구" },
      { title: "개발·검증", tools: [["Swagger", null], ["DBeaver", null], ["Ubuntu", "linux"]], text: "API 성능 반복 확인 · DTO/Model/Service 컨벤션 작성·팀 공유" },
    ],
  },
  "jeonse-support-system": {
    theme: "public",
    intro: "인터넷망과 업무망의 데이터 동기화, 보안 개선, SSH 기반 서버 점검 흐름입니다.",
    figures: [{
      id: "public-network", title: "01 / 망 분리 환경과 데이터 동기화", height: 605,
      summary: "업무망 배치가 두 DB를 연결합니다. 신청 정보는 업무망으로, 결정 결과는 인터넷망으로 보냅니다.",
      zones: [{ x: 20, y: 24, w: 270, h: 555, label: "인터넷망 · 대민 서비스" }, { x: 670, y: 24, w: 270, h: 555, label: "업무망 · 내부 업무" }],
      nodes: [
        node("publicweb", 46, 84, 218, "WEB · 인터넷망", ["대민 웹 요청 진입", "Linux 서버"], "linux", "신청과 결과 조회 요청을 인터넷망 WAS로 전달합니다."),
        node("publicwas", 46, 266, 218, "WAS · 대민 서비스", ["eGovFrame 4.1 · JSP", "JSTL · jQuery · MyBatis"], "java", "JSP·jQuery 화면과 eGovFrame 기반 업무 서비스입니다. 운영 WAS는 JBoss이고, 로컬 개발 환경에서는 Tomcat 9로 구동했습니다.", true),
        node("publicdb", 46, 446, 218, "CUBRID · 인터넷망", ["게시물 · 첨부 · 결정문 등", "sync 테이블 · 연계 결과 반영"], null, "망간 연계 대상 데이터와 sync 테이블이 있는 DB입니다. 인터넷망 데이터는 업무망으로 넘어가고, 결정문 같은 업무망 결과는 연계 배치로 이곳에 INSERT·UPDATE됩니다. 원본이 있을 때만 MERGE해 빈 원본으로 인한 NULL 덮어쓰기를 방지합니다.", false, "database"),
        node("internalweb", 696, 84, 218, "WEB · 업무망", ["내부 업무 요청 진입", "Linux 서버"], "linux", "업무망의 내부 요청을 받아 업무 서비스로 전달합니다."),
        node("internalwas", 696, 266, 218, "WAS · 업무 서비스", ["eGovFrame 4.1 · JSP", "Jasypt · MyBatis"], "java", "기능 개발·오류 분석·보안 조치를 수행한 업무 계층입니다. 운영 WAS는 JBoss이며, Jasypt 공통 유틸은 환경별 계정 정보 보호에 사용했습니다.", true),
        node("internaldb", 696, 446, 218, "CUBRID · 업무망", ["업무 데이터 · 동기화 이력", "Damo 개인정보 암호화"], null, "업무 데이터와 동기화 이력을 저장하며, 조회 실행계획 분석과 인덱스 튜닝을 수행했습니다.", false, "database"),
        node("sync", 364, 446, 232, "업무망 연계 배치 · sync", ["60초 주기 · 23시 일괄", "row_id로 조회 → 반대편 반영"], "java", "업무망 배치가 60초마다 새 row_id로 대상 테이블을 조회해 반대편 DB에 반영합니다. 매일 23시에는 전체 데이터를 일괄로 다시 맞춥니다.", true),
        node("security", 364, 206, 232, "보안 개선 지점", ["CodeRay SAST → 재검증", "SQL 바인딩 · Jasypt · Damo"], null, "CodeRay 358→4건, 웹 취약점과 SQL Injection 개선, 계정 정보 보호 및 개인정보 암호화를 수행했습니다. 운영 데이터 흐름과 구분된 개선 범위입니다.", true),
      ],
      edges: [
        edge("publicweb", "publicwas", "M155 192 V266", "① HTTP 요청·응답", 155, 232, "data", true),
        edge("publicwas", "publicdb", "M155 374 V446", "② MyBatis / SQL", 155, 415, "data", true),
        edge("internalweb", "internalwas", "M805 192 V266", "① HTTP 요청·응답", 805, 232, "data", true),
        edge("internalwas", "internaldb", "M805 374 V446", "② MyBatis / SQL", 805, 415, "data", true),
        edge("sync", "publicdb", "M364 500 H264", "③ 조회·반영", 314, 484, "data", true),
        edge("sync", "internaldb", "M596 500 H696", "④ 조회·반영", 646, 484, "data", true),
        edge("security", "sync", "M480 314 V446", "정적 SQL · 값 바인딩", 480, 389, "lookup"),
      ],
      notes: ["실선 · 요청과 데이터 동기화", "점선 · 보안 조치 적용 범위"],
      guide: [
        ["①–② 망별 요청 처리", "각 망의 WAS가 MyBatis로 해당 망의 CUBRID에 접근합니다."],
        ["③–④ 양방향 연계", "변경된 테이블과 행 식별자(row_id)를 sync 테이블에 기록하고 배치가 원본 행을 읽습니다."],
        ["누락·오반영 방지", "원본이 없으면 MERGE를 건너뛰고 로그를 남깁니다. 야간 일괄 배치로 차이를 보정합니다."],
      ],
    }, {
      id: "public-monitoring", title: "02 / SSH 기반 서버 점검과 이력 조회", height: 505,
      summary: "대표 WAS가 4시간마다 서버 자원을 수집합니다. 관리자 화면은 저장된 이력을 읽습니다.",
      zones: [{ x: 20, y: 22, w: 545, h: 216, label: "대표 WAS · 직접 개발한 수집 기능", owned: true }, { x: 20, y: 282, w: 545, h: 188, label: "CUBRID · 수집 설정과 이력" }],
      nodes: [
        node("quartz", 40, 92, 190, "Quartz 스케줄러", ["4시간 주기 · 대표 1대", "개발 환경 수집 차단"], "java", "WAS 2대의 이중 수집을 막기 위해 대표 1대에서 수집했습니다. 1번 중단 시 2번에서 수집을 이어갔으며 개발 환경은 별도로 차단합니다."),
        node("ssh", 325, 92, 220, "Apache MINA SSHD", ["SSH EXEC · 명령 결과 파싱", "timeout · stdout/stderr 분리"], "java", "JSch의 알고리즘 협상 실패를 분석한 뒤 MINA SSHD로 전환했습니다. 접속·인증·명령 실행에 제한 시간을 두고 자원을 정리합니다.", true),
        node("servers", 690, 92, 230, "운영 서버 12대", ["인터넷망·업무망", "WEB · WAS · DB"], "linux", "SSH 명령 결과에서 CPU·메모리·디스크 사용량을 추출합니다."),
        node("connections", 40, 320, 190, "접속 정보 테이블", ["호스트 · 계정 · 수집 대상", "비밀번호 DB 암호화"], null, "접속 정보는 DB 테이블로 관리하고 비밀번호 컬럼은 암호화했습니다. 서버 추가는 데이터 등록으로 반영합니다.", false, "database"),
        node("history", 325, 320, 220, "CUBRID · 수집 이력", ["서버별 CPU·메모리·디스크", "주기별 데이터 누적"], null, "SSH 수집 결과를 파싱해 이력으로 저장합니다. 관리자 화면은 서버별 최신 1건을 조회하며, 실시간 스트리밍 수집이 아닙니다.", false, "database"),
        node("admin", 690, 320, 230, "관리자 화면", ["Controller → JSP / jQuery", "최신 이력 조회 · 월말 보고"], "jquery", "서버별 최신 이력을 화면에서 확인하고 누적 데이터를 월말 보고에 활용합니다. 수집 주기는 4시간입니다.", true),
      ],
      edges: [
        edge("quartz", "ssh", "M230 145 H325", "① 실행", 278, 128),
        edge("ssh", "servers", "M545 145 H690", "② SSH / 명령 결과", 617, 126, "data", true),
        edge("ssh", "history", "M435 200 V320", "③ 파싱·저장", 435, 265),
        edge("ssh", "connections", "M354 200 V258 H135 V320", "접속 정보 조회", 234, 249, "lookup"),
        edge("admin", "history", "M690 374 H545", "④ 최신 이력 조회", 617, 355, "data", true),
      ],
      notes: ["실선 · 수집과 이력 조회", "점선 · 접속 설정 조회"],
      guide: [["①–② 수집", "대표 WAS가 4시간마다 SSH로 명령을 실행하고 결과를 받습니다. 별도 에이전트 설치 없이 수집하도록 구현했습니다."], ["③–④ 활용", "서버별 최신 수집 이력을 조회하고, 누적 데이터를 월말 용량 보고에 활용합니다."]],
    }],
    supporting: [
      { title: "공통 서비스 스택", tools: [["JBoss", null], ["Tomcat 9", "tomcat"], ["eGovFrame 4.1", null], ["JSP · JSTL", "java"], ["Fedora", "linux"]], text: "운영 WAS는 JBoss, 로컬 개발은 Tomcat 9 · 서버 OS는 Linux(Fedora)" },
      { title: "배포·보안 도구", tools: [["SVN", null], ["Maven", "maven"], ["SFTP / SSH", null], ["CodeRay", null], ["Damo · Jasypt", null]], text: "패키징·운영 배포 / SAST 분석 / 계정·개인정보 암호화" },
    ],
  },
  // 운영 토폴로지는 각 프로젝트의 Compose, CI/CD 및 운영 문서를 기준으로 표시합니다.
  "side-projects": {
    theme: "cloud",
    figures: [sideProjectDelivery],
  },
  "seulgae-tech-lab": {
    theme: "event",
    intro: "공개 요청은 Tailscale Funnel을 거쳐 홈 서버에 도달하고, 배포 워크플로는 별도 Tailscale 경로로 운영 릴리스를 적용합니다.",
    supporting: [],
    figures: [{
      id: "lab-overview", title: "연구소 서비스 요청 흐름", height: 440,
      summary: "브라우저 → Funnel HTTPS 443 → 호스트 루프백 18082 → Nginx → Spring Boot. 서버는 내부 네트워크로 PostgreSQL에 연결합니다.",
      zones: [
        { x: 470, y: 24, w: 470, h: 390, label: "Ubuntu 홈 서버 · 연구소 Compose와 공유 DB" },
      ],
      nodes: [
        node("game", 20, 84, 180, "React + Phaser", ["맵 렌더링 · 입력 예측", "회의실 상태 수신"], "react", "브라우저가 화면을 그리며, 회의실에 들어가면 WebSocket으로 이동 입력과 채팅을 주고받습니다."),
        node("funnel", 247, 84, 175, "Tailscale Funnel", ["공개 HTTPS 443", "호스트 루프백 전달"], null, "공개 HTTPS 요청을 호스트의 루프백 포트 18082로 전달합니다."),
        node("nginx", 490, 84, 173, "Nginx", ["정적 파일 제공", "/api · /ws 프록시"], null, "프런트 컨테이너에서 게임 파일을 제공하고 내부 앱 네트워크로 API와 WebSocket 요청을 넘깁니다."),
        node("backend", 725, 84, 195, "Spring Boot", ["REST API · WebSocket", "서버 20Hz 이동 검증"], "spring", "서버가 이동과 충돌을 판정하고 회의실에 상태를 전파합니다. API는 카카오 로그인, 게시판과 연구 기록을 처리합니다."),
        node("map", 245, 270, 180, "공유 맵 JSON", ["저장소 공용 파일", "방 · 가구 · 충돌 정의"], null, "프런트와 백엔드가 같은 소스 파일을 각자의 빌드에 포함해 사용합니다."),
        node("db", 725, 270, 195, "공유 PostgreSQL", ["연구소 전용 DB", "앱 · Flyway 권한 분리"], null, "앱은 내부 네트워크에서 연구소 DB에 접근합니다. 스키마 변경은 별도의 Flyway 계정이 담당합니다.", false, "database"),
      ],
      edges: [
        edge("game", "funnel", "M200 138 H247", "HTTPS", 223, 122, "data", true),
        edge("funnel", "nginx", "M422 138 H490", "18082", 456, 122, "data", true),
        edge("nginx", "backend", "M663 138 H725", "API · WS", 694, 122, "data", true),
        edge("backend", "db", "M822 192 V270", "SQL", 822, 233, "data", true),
        edge("map", "game", "M245 323 H110 V192", "프런트 빌드", 174, 308, "lookup"),
        edge("map", "backend", "M425 290 H690 V166 H725", "백엔드 빌드", 552, 275, "lookup"),
      ],
      notes: ["실선 · 운영 통신", "점선 · 빌드 시 공유 맵 참조"],
      guide: [
        ["공개 접속", "Funnel은 프런트의 루프백 포트로 전달합니다. Nginx 뒤의 Spring Boot와 PostgreSQL은 내부 경로로 통신합니다."],
        ["실시간 처리", "서버가 회의실의 위치를 판정하고 브라우저는 예측한 위치를 보정합니다. 공유 맵 정의가 화면과 서버의 충돌 기준을 맞춥니다."],
      ],
    }],
  },
  "seulgae-odyssey": {
    theme: "cloud",
    intro: "Nginx가 SPA와 API의 공개 진입점을 맡으며, CI에서 검증된 릴리스가 Ubuntu 홈 서버에 배포됩니다.",
    supporting: [],
    figures: [{
      id: "odyssey-service", title: "오디세이 서비스 요청 흐름", height: 440,
      summary: "브라우저 → Funnel HTTPS 8443 → 호스트 루프백 18084 → Nginx → Spring Boot. 업무 데이터와 JDBC 세션은 오디세이 DB에 저장합니다.",
      zones: [
        { x: 470, y: 24, w: 470, h: 390, label: "Ubuntu 홈 서버 · 오디세이 Compose와 공유 DB" },
      ],
      nodes: [
        node("web", 20, 84, 180, "React SPA", ["일정 · 학습 · 지원 이력", "JSON 미리보기"], "react", "브라우저에서 일정을 관리하고 지원 이력을 갱신합니다. 붙여넣은 답변의 변경 내용을 확인한 후 가져오기를 확정합니다."),
        node("funnel", 247, 84, 175, "Tailscale Funnel", ["공개 HTTPS 8443", "호스트 루프백 전달"], null, "오디세이 요청을 호스트의 루프백 포트 18084로 전달합니다."),
        node("nginx", 490, 84, 173, "Nginx", ["SPA 제공", "/api 프록시"], null, "프런트 컨테이너가 SPA를 제공하며 같은 출처의 API 요청을 백엔드로 넘깁니다."),
        node("api", 725, 84, 195, "Spring Boot", ["Security · CSRF", "JSON 검증 · 트랜잭션"], "spring", "로그인과 권한을 검증합니다. 가져오기 확정 시 입력 검증을 거친 배치를 한 트랜잭션으로 저장합니다."),
        node("gpt", 20, 270, 180, "ChatGPT", ["사용자가 직접 사용", "JSON 답변 복사"], null, "사용자가 앱의 프롬프트를 복사해 ChatGPT에서 실행한 후 답변을 앱에 붙여넣습니다."),
        node("kakao", 245, 270, 180, "카카오 OAuth", ["외부 로그인 제공자", "서버 토큰 교환"], null, "카카오 인증 후 서버에서 토큰을 교환하고 로그인 세션을 발급합니다."),
        node("db", 725, 270, 195, "공유 PostgreSQL", ["오디세이 전용 DB", "업무 데이터 · JDBC 세션"], null, "공유 인스턴스 안의 오디세이 DB에 업무 데이터와 세션을 저장합니다. Flyway 전용 계정이 스키마를 변경합니다.", false, "database"),
      ],
      edges: [
        edge("web", "funnel", "M200 138 H247", "HTTPS", 223, 122, "data", true),
        edge("funnel", "nginx", "M422 138 H490", "18084", 456, 122, "data", true),
        edge("nginx", "api", "M663 138 H725", "/api", 694, 122, "data", true),
        edge("api", "db", "M822 192 V270", "SQL · 세션", 822, 233, "data", true),
        edge("gpt", "web", "M110 270 V192", "답변 붙여넣기", 110, 233, "lookup"),
        edge("api", "kakao", "M750 192 V236 H335 V270", "OAuth 토큰 교환", 565, 221, "lookup", true),
      ],
      notes: ["실선 · 서비스 통신", "점선 · OAuth 및 사용자 붙여넣기"],
      guide: [
        ["세션 유지", "앱이 사용하는 로그인 세션을 PostgreSQL에 저장합니다. 컨테이너 교체 뒤에도 기존 세션을 조회할 수 있습니다."],
        ["답변 가져오기", "사용자가 붙여넣은 JSON을 서버가 검증합니다. 미리보기 이후 저장을 확정하면 변경 사항을 한 트랜잭션으로 반영합니다."],
      ],
    }],
  },
};

export default diagrams;
