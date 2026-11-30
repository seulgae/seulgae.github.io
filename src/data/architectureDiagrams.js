// 좌표는 읽기 쉬운 논리 구성도를 위한 배치이며 실제 서버 위치·망 경로가 아니다.
// 출처: projects.js의 보유 기술 + 각 프로젝트에 연결한 기술 블로그.
const node = (id, x, y, w, title, lines, logo, detail, owned = false, kind = "service") =>
  ({ id, x, y, w, h: 108, title, lines, logo, detail, owned, kind });
const edge = (from, to, d, label, x, y, type = "data", both = false) =>
  ({ from, to, d, label, x, y, type, both });

const diagrams = {
  "lgu-billing-gw": {
    theme: "event",
    intro: "Kafka 이벤트에 매핑되는 컬럼 key를 Redis에서 조회하고, 원부·응용 파트의 PK와 컬럼을 맞춰 연계하는 흐름입니다.",
    figures: [{
      id: "gw-events", title: "01 / 이벤트 수신과 PK·컬럼 매핑", height: 450,
      summary: "원부 발행 파트 → Kafka → GW → 응용 파트 DB. Redis에서 매핑 컬럼 key를 조회하고, 필요하면 DTO 임시 필드로 맞춰 응용 테이블에 적재합니다.",
      zones: [{ x: 474, y: 30, w: 250, h: 400, label: "담당 영역 · 서비스 도메인 GW", owned: true }],
      nodes: [
        node("publisher", 20, 98, 180, "원부 발행 파트", ["이벤트 데이터 발행", "원부 파트 PK · 컬럼"], null, "원부 발행 파트가 이벤트를 발행합니다. 응용 파트와 PK·컬럼 구성이 달라 매핑을 통해 연계합니다."),
        node("kafka", 255, 98, 170, "Apache Kafka", ["테이블 / 도메인 토픽", "Pub · Sub 이벤트 전달"], "apachekafka", "Producer가 payload를 발행하고 GW가 토픽을 구독합니다. Redis는 이 메시지를 전달하는 큐가 아니라 키 해석을 위한 저장소입니다."),
        node("gw", 494, 98, 210, "Spring Boot 2.x", ["Dispatcher → 변환 서비스", "MyBatis · INS/UPD/MER/DEL"], "spring", "Dispatcher가 MNO/MVNO를 분기하고 AbstractGwService의 구현체가 원천을 해석해 대상 데이터로 변환합니다. 이 연동 로직의 개발·유지보수와 정합성 대응을 담당했습니다.", true),
        node("target", 770, 98, 170, "응용 파트 DB", ["응용 파트 PK · 컬럼", "Oracle / MySQL 연동 환경"], "oracle", "GW가 양쪽 파트의 PK와 컬럼 대응 관계를 맞춰 응용 파트에 반영합니다.", false, "database"),
        node("redis", 494, 296, 210, "Redis · 키 매핑", ["원부 · 응용 컬럼 key", "이벤트 매핑 정보 조회"], "redis", "토픽 내용에 매핑되는 컬럼 key를 조회해 원부·응용 파트 데이터를 연계합니다. 업무 중심키는 양쪽 파트의 PK를 기준으로 합니다.", true, "database"),
        node("metadata", 770, 296, 170, "매핑 메타데이터", ["원천 → 대상 컬럼", "1:1 / 1:N · join 조건"], null, "토픽·이벤트 필드·원천/대상 컬럼과 join 플래그를 테이블로 관리합니다. 신규 연계는 매핑 등록과 DTO·의존성 배포를 함께 처리했습니다.", false, "database"),
        node("alignment", 255, 296, 170, "DTO 변환", ["양쪽 컬럼 대응 확인", "DTO 임시 필드 사용"], null, "원부 파트의 연계 데이터를 응용 테이블에 적재 가능한 형태로 변환합니다. 컬럼이 바로 대응하지 않으면 DTO의 임시 필드로 맞춰 연계합니다.", true),
      ],
      edges: [
        edge("publisher", "kafka", "M200 150 H255", "① Pub", 227, 136),
        edge("kafka", "gw", "M425 150 H494", "② Sub", 459, 136),
        edge("gw", "target", "M704 150 H770", "④ DML", 737, 136),
        edge("gw", "redis", "M599 206 V296", "③ 매핑 key 조회", 599, 257, "lookup", true),
        edge("gw", "metadata", "M704 180 H744 V350 H770", "변환 규칙", 745, 265, "lookup", true),
        edge("gw", "alignment", "M514 206 V246 H340 V296", "컬럼 대응 확인", 398, 238, "lookup"),
        edge("alignment", "gw", "M255 350 H226 V70 H540 V98", "컬럼 맞춤 후 연계", 358, 62, "data"),
      ],
      notes: ["Kafka 구간: 비동기 전달", "점선: 키·규칙 조회", "컬럼 불일치 시 DTO 임시 필드 사용"],
      guide: [
        ["①–② 이벤트 수신", "원부 발행 파트의 이벤트를 Kafka에서 구독합니다. GW가 사업 구분과 payload 형상에 맞는 처리 경로를 선택합니다."],
        ["③ PK·컬럼 매핑", "Redis에서 매핑 컬럼 key를 조회하고 양쪽 PK를 기준으로 데이터를 대응시킵니다. DTO의 임시 필드로 컬럼을 맞춰 응용 테이블에 적재 가능한 형태로 연계합니다."],
        ["④ 구독 DB 반영", "과금·청구·정산 테이블에 작업 유형별 DML을 반영합니다. DB 반영 후 대사로 일치를 확인합니다."],
      ],
    }],
    supporting: [
      { title: "연동 운영", tools: [["WhaTap", null], ["GW 모니터링", null]], text: "GW 오류 확인·WhaTap 분석 → 대응 매뉴얼·보정 스크립트 정비 → 일일 메일 보고 체계 구축·운영" },
      { title: "병행 개발 업무", tools: [["Spring Batch 4.x", "spring"], ["REST API · Swagger", null]], text: "배치·리포팅 자동화, 요금·위약금 조회 API 개발" },
      { title: "빌드·운영 환경", tools: [["GitLab", "gitlab"], ["Maven", "maven"], ["Jenkins", "jenkins"], ["CentOS", "linux"]], text: "연동 서비스 빌드·배포 및 운영 도구" },
    ],
  },
  "cloudxper-billing": {
    theme: "cloud",
    intro: "기업별 저장소 대여·청구 정보를 조회하고, 반복되는 권한 조회를 Redis 캐시로 처리하는 흐름입니다.",
    businessContext: { label: "서비스 목적", items: ["클라우드 저장소 대여 내역", "기업별 청구 관리"], description: "저장소 대여 내역을 바탕으로 기업별 청구 정보를 조회·관리하는 서비스" },
    figures: [{
      id: "cloud-request", title: "01 / 요청·권한·업무 데이터의 분기", height: 605,
      summary: "기업별 저장소 대여·청구 정보를 조회하는 React 화면이 Spring Boot Controller를 호출하고 권한 서비스는 Redis를 조회합니다. 로그인·재로그인 시 권한 API로 권한을 가져와 저장하며, 업무 목록은 MyBatis를 통해 MySQL에서 조회합니다.",
      zones: [{ x: 248, y: 24, w: 324, h: 556, label: "Spring Boot 3.x · Ubuntu", owned: true }, { x: 684, y: 188, w: 252, h: 392, label: "캐시 / 영속 데이터" }],
      nodes: [
        node("react", 24, 90, 172, "React 관리 화면", ["기업별 대여 · 청구 조회", "사용자별 권한에 맞춘 표시"], "react", "React 화면이 REST API를 호출하고 DTO 응답을 받습니다. 담당 범위는 플랫폼 백엔드 API 개발입니다."),
        node("controller", 280, 90, 260, "Controller · DTO", ["HTTP 요청·응답 / 입력 검증", "API 계약과 DB Model 분리"], "spring", "HTTP 처리와 검증을 Controller에 두고, 비즈니스 규칙과 데이터 조립은 ServiceImpl로 모았습니다.", true),
        node("permission", 280, 255, 260, "권한 조회 서비스", ["로그인 · 재로그인 시 갱신", "이후 요청에서 권한 재사용"], "java", "권한 API에서 받은 사용자 권한을 Redis에 저장하고, 이후 요청에서 재사용합니다.", true),
        node("permission-api", 704, 90, 212, "권한 API", ["사용자별 등록 권한 조회", "로그인 · 재로그인 시 호출"], null, "사용자에게 등록된 권한 정보를 반환합니다. 애플리케이션은 API에서 가져온 권한을 Redis에 저장해 재사용합니다."),
        node("redis", 704, 255, 212, "Redis", ["권한 조회 결과 캐시", "Cache hit → 권한 반환"], "redis", "로그인·재로그인 시 가져온 권한을 저장하고 이후 요청에서 재사용해 권한 API 반복 호출을 줄입니다.", false, "database"),
        node("service", 280, 440, 260, "ServiceImpl · MyBatis", ["공통 조회·데이터 조립", "연관 리스트 병렬 조회"], "spring", "화면마다 흩어진 로직을 모으고 parallelStream으로 연관 조회의 대기 시간을 겹쳤습니다. SQL 호출 수 자체는 유지됩니다.", true),
        node("mysql", 704, 440, 212, "MySQL", ["저장소 대여 · 청구 정보", "업무 목록 조회"], "mysql", "DAO가 MyBatis로 저장소 대여·청구 업무 데이터를 조회합니다. 사용자 권한은 별도의 권한 API에서 가져옵니다.", false, "database"),
      ],
      edges: [
        edge("react", "controller", "M196 144 H280", "① REST / JSON", 238, 123, "data", true),
        edge("controller", "permission", "M410 198 V255", "② 권한 조회", 410, 229),
        edge("permission", "redis", "M540 307 H704", "③ 캐시 저장·조회", 622, 289, "lookup", true),
        edge("permission", "permission-api", "M540 280 H622 V144 H704", "권한 API 조회", 622, 130, "lookup", true),
        edge("controller", "service", "M280 144 H260 V494 H280", "업무 조회", 260, 403),
        edge("service", "mysql", "M540 514 H704", "④ SQL / 조회 결과", 622, 540, "data", true),
      ],
      notes: ["실선: 요청·응답 흐름", "점선: 캐시 조회 / 미스 경로", "권한 조회와 업무 조회의 책임 분리"],
      guide: [
        ["① API 진입", "관리 화면의 요청을 검증하고, DTO로 입출력 계약을 분리합니다."],
        ["②–③ 권한 캐시", "로그인·재로그인 시 API에서 권한을 가져와 Redis에 저장·갱신합니다. 이후 요청에서는 캐시된 권한을 재사용합니다."],
        ["④ 업무 조회", "업무 조회·조립은 ServiceImpl에서 처리하고 응답은 Controller를 통해 화면으로 돌아갑니다."],
      ],
    }, {
      id: "cloud-performance", title: "02 / 성능 개선 지점 · 순차 대기를 병렬 대기로", height: 325,
      summary: "개선 전에는 하위 selectList 조회를 순서대로 기다렸습니다. 개선 후 parallelStream에서 병렬로 처리했고, 반복 SQL 호출 횟수는 그대로입니다.",
      zones: [{ x: 20, y: 18, w: 440, h: 276, label: "BEFORE · 약 480,000ms" }, { x: 490, y: 18, w: 450, h: 276, label: "AFTER · 10,000ms 이내", owned: true }],
      nodes: [
        node("sequential", 44, 80, 180, "순차 조회", ["항목 1 → 2 → 3 → …", "이전 조회 종료까지 대기"], "java", "부모 목록의 각 항목마다 연관 리스트를 순서대로 조회하던 형태입니다. DB 전체 테스트 데이터가 100만 건인 환경에서 API 응답에 약 480,000ms가 소요됐습니다."),
        node("beforedb", 270, 80, 164, "MySQL", ["마스터 1회 + 상세 반복", "대기 시간 직렬 누적"], "mysql", "반복 selectList 조회의 직렬 대기 시간이 데이터 증가에 따라 병목으로 드러났습니다.", false, "database"),
        node("parallel", 514, 80, 204, "parallelStream", ["여러 연관 조회 동시 진행", "ServiceImpl에서 조립"], "java", "같은 테스트 조건에서 10,000ms 이내로 줄었습니다. 작업 스레드, 커넥션 풀과 DB 자원의 영향을 받는 개선입니다.", true),
        node("afterdb", 770, 80, 146, "MySQL", ["SQL 수는 동일", "반복 호출은 유지"], "mysql", "반복 호출 횟수 자체를 제거한 개선은 아닙니다. 집합 조회(IN 절)와 EXPLAIN 분석은 회고에서 정리한 다음 단계입니다.", false, "database"),
      ],
      edges: [edge("sequential", "beforedb", "M224 134 H270", "SQL", 247, 121), edge("parallel", "afterdb", "M718 110 H770", "", 744, 98), edge("parallel", "afterdb", "M718 140 H770", "", 744, 98), edge("parallel", "afterdb", "M718 170 H770", "", 744, 98)],
      notes: ["DB 전체 100만 건 적재 · API 호출 후 응답 완료까지 측정"],
      guide: [["이 그림의 핵심", "병렬화로 DB 대기 시간을 겹친 성과입니다. 쿼리 수 감소나 무제한 확장으로 해석하지 않도록 SQL 수와 남은 한계를 함께 표시했습니다."]],
    }],
    supporting: [
      { title: "빌드·품질 도구", tools: [["GitLab", "gitlab"], ["Gradle", "gradle"], ["Jenkins", "jenkins"], ["SonarQube", "sonarqube"]], text: "프로젝트 빌드·배포·코드 품질 점검에 사용한 도구" },
      { title: "개발·검증", tools: [["Swagger", null], ["DBeaver", null], ["Ubuntu", "linux"]], text: "API 성능 반복 확인 · DTO/Model/Service 컨벤션 작성·팀 공유" },
    ],
  },
  "jeonse-support-system": {
    theme: "public",
    intro: "인터넷망과 업무망의 데이터 동기화, 보안 개선, SSH 기반 서버 점검 흐름입니다.",
    figures: [{
      id: "public-network", title: "01 / 망 분리 환경과 데이터 동기화", height: 605,
      summary: "인터넷망과 업무망 각각의 WEB, WAS, CUBRID DB 계층. 업무망에서 대민망을 조회할 수 있으며, 대민 데이터를 업무망으로 연계할 때 sync 테이블로 매핑·반영합니다.",
      zones: [{ x: 20, y: 24, w: 270, h: 555, label: "인터넷망 · 대민 서비스" }, { x: 670, y: 24, w: 270, h: 555, label: "업무망 · 내부 업무" }],
      nodes: [
        node("publicweb", 46, 84, 218, "WEB · 인터넷망", ["대민 웹 요청 진입", "Linux 서버"], "linux", "인터넷망의 대민 요청을 받아 업무 서비스로 전달합니다."),
        node("publicwas", 46, 266, 218, "WAS · 업무 서비스", ["eGovFrame 4.1 · JSP", "JSTL · jQuery · MyBatis"], "java", "JSP·jQuery 화면과 eGovFrame 기반 업무 서비스입니다. 공통 사용 WAS는 Tomcat 9 / JBoss지만 각 망의 제품별 배치 정보는 없어 여기서는 WAS로 표기합니다."),
        node("publicdb", 46, 446, 218, "CUBRID · 인터넷망", ["게시물 · 첨부파일 데이터", "명시적 컬럼 조회·반영"], null, "망간 동기화 대상 데이터입니다. 원본 존재 여부를 확인한 뒤 대상 MERGE를 수행해 빈 원본으로 인한 NULL 덮어쓰기를 방지합니다.", false, "database"),
        node("internalweb", 696, 84, 218, "WEB · 업무망", ["내부 업무 요청 진입", "Linux 서버"], "linux", "업무망의 내부 요청을 받아 업무 서비스로 전달합니다."),
        node("internalwas", 696, 266, 218, "WAS · 업무 서비스", ["eGovFrame 4.1 · JSP", "Jasypt · MyBatis"], "java", "기능 개발·오류 분석·보안 조치를 수행한 업무 계층입니다. Jasypt 공통 유틸은 환경별 계정 정보 보호에 사용했습니다."),
        node("internaldb", 696, 446, 218, "CUBRID · 업무망", ["업무 데이터 · 동기화 이력", "Damo 개인정보 암호화"], null, "업무 데이터와 동기화 이력을 저장하며, 조회 실행계획 분석과 인덱스 튜닝을 수행했습니다.", false, "database"),
        node("sync", 364, 446, 232, "업무망 연계 · sync 매핑", ["업무망에서 대민망 조회", "대민 데이터 매핑·반영"], "java", "기존 연계 Service 인터페이스를 유지하면서 DAO·MyBatis Mapper를 정적 statement로 개선했습니다.", true),
        node("security", 364, 206, 232, "보안 개선 지점", ["CodeRay SAST → 재검증", "SQL 바인딩 · Jasypt · Damo"], null, "CodeRay 358→4건, 웹 취약점과 SQL Injection 개선, 계정 정보 보호 및 개인정보 암호화를 수행했습니다. 운영 데이터 흐름과 구분된 개선 범위입니다.", true),
      ],
      edges: [
        edge("publicweb", "publicwas", "M155 192 V266", "① HTTP 요청·응답", 155, 232, "data", true),
        edge("publicwas", "publicdb", "M155 374 V446", "② MyBatis / SQL", 155, 415, "data", true),
        edge("internalweb", "internalwas", "M805 192 V266", "① HTTP 요청·응답", 805, 232, "data", true),
        edge("internalwas", "internaldb", "M805 374 V446", "② MyBatis / SQL", 805, 415, "data", true),
        edge("sync", "publicdb", "M364 500 H264", "③ 조회·응답", 314, 484, "data", true),
        edge("sync", "internaldb", "M596 500 H696", "④ 매핑·반영", 646, 484, "data"),
        edge("security", "sync", "M480 314 V446", "정적 SQL · 값 바인딩", 480, 389, "lookup"),
      ],
      notes: ["실선: 업무·동기화 흐름", "점선: 보안 개선 적용", "WEB → WAS → DB 업무 처리"],
      guide: [
        ["①–② 각 망의 업무 처리", "WEB을 거친 요청을 eGovFrame·JSP 서비스가 처리하고 MyBatis로 CUBRID에 접근합니다. 각 망의 서버·DB를 나눠 표시했습니다."],
        ["③ 망간 데이터 동기화", "업무망에서 대민망으로 조회를 시작할 수 있습니다. 대민 데이터를 업무망으로 연계할 때는 sync 테이블로 매핑해 반영합니다. 조회·응답 화살표는 데이터 양방향 동기화를 뜻하지 않습니다."],
        ["담당 개선 범위", "동적 SQL의 문자열 조립을 제거하고, 개인정보·계정 암호화와 취약점 재검증을 수행했습니다. 다음 그림은 별도 개발한 운영 수집 기능입니다."],
      ],
    }, {
      id: "public-monitoring", title: "02 / SSH 기반 서버 점검과 이력 조회", height: 505,
      summary: "대표 WAS Quartz가 4시간마다 MINA SSHD 수집을 시작합니다. WEB/WAS에서 명령 결과를 받고 CUBRID에 이력을 저장해 JSP 관리자 화면에서 조회합니다.",
      zones: [{ x: 20, y: 22, w: 545, h: 216, label: "대표 WAS · 직접 개발한 수집 기능", owned: true }, { x: 20, y: 282, w: 545, h: 188, label: "CUBRID · 수집 설정과 이력" }],
      nodes: [
        node("quartz", 40, 92, 190, "Quartz 스케줄러", ["4시간 주기 · 대표 1대", "개발 환경 수집 차단"], "java", "WAS 2대의 이중 수집을 막기 위해 대표 1대에서 수집했습니다. 1번 중단 시 2번에서 수집을 이어갔으며 개발 환경은 별도로 차단합니다."),
        node("ssh", 325, 92, 220, "Apache MINA SSHD", ["SSH EXEC · 명령 결과 파싱", "timeout · stdout/stderr 분리"], "java", "JSch의 알고리즘 협상 실패를 분석한 뒤 MINA SSHD로 전환했습니다. 접속·인증·명령 실행에 제한 시간을 두고 자원을 정리합니다.", true),
        node("servers", 690, 92, 230, "Linux WEB / WAS", ["인터넷망 · 업무망 수집 대상", "free · top/vmstat · df"], "linux", "서버별 메모리·CPU·디스크 값을 수집합니다. CPU는 top으로 수집하며 80% 초과 시 이상으로 판단하는 조건을 적용했습니다."),
        node("connections", 40, 320, 190, "접속 정보 테이블", ["호스트 · 계정 · 수집 대상", "비밀번호 DB 암호화"], null, "접속 정보는 DB 테이블로 관리하고 비밀번호 컬럼은 암호화했습니다. 서버 추가는 데이터 등록으로 반영합니다.", false, "database"),
        node("history", 325, 320, 220, "CUBRID · 수집 이력", ["서버별 CPU·메모리·디스크", "주기별 데이터 누적"], null, "SSH 수집 결과를 파싱해 이력으로 저장합니다. 관리자 화면은 서버별 최신 1건을 조회하며, 실시간 스트리밍 수집이 아닙니다.", false, "database"),
        node("admin", 690, 320, 230, "관리자 화면", ["Controller → JSP / jQuery", "최신 이력 조회 · 월말 보고"], "jquery", "서버별 최신 이력을 화면에서 확인하고 누적 데이터를 월말 보고에 활용합니다. 수집 주기는 4시간입니다.", true),
      ],
      edges: [
        edge("quartz", "ssh", "M230 145 H325", "① 실행", 278, 128),
        edge("ssh", "servers", "M545 145 H690", "② SSH / 명령 결과", 617, 126, "data", true),
        edge("ssh", "history", "M435 200 V320", "③ 파싱·저장", 435, 265),
        edge("connections", "ssh", "M135 320 V258 H354 V200", "접속 정보 조회", 234, 249, "lookup"),
        edge("history", "admin", "M545 374 H690", "④ 최신 이력 조회", 617, 355, "data", true),
      ],
      notes: ["스케줄 수집과 화면 요청은 별도", "SSH: 요청 후 결과 대기", "점선: 접속 설정 조회"],
      guide: [["①–② 수집", "대표 WAS가 4시간마다 SSH로 명령을 실행하고 결과를 받습니다. 별도 에이전트 설치 없이 수집하도록 구현했습니다."], ["③–④ 활용", "서버별 최신 수집 이력을 조회하고, 누적 데이터를 월말 용량 보고에 활용합니다."]],
    }],
    supporting: [
      { title: "공통 서비스 스택", tools: [["Tomcat 9", "tomcat"], ["JBoss", null], ["eGovFrame 4.1", null], ["JSP · JSTL", "java"], ["Fedora", "linux"]], text: "제품별 망·서버 배치는 공개 자료에서 구분되지 않아 공통 사용 기술로 표시" },
      { title: "배포·보안 도구", tools: [["SVN", null], ["Maven", "maven"], ["SFTP / SSH", null], ["CodeRay", null], ["Damo · Jasypt", null]], text: "패키징·운영 배포 / SAST 분석 / 계정·개인정보 암호화" },
    ],
  },
  // 사이드 프로젝트. 출처: 각 저장소 README와 docs(seulgae-tech-lab, seulgae-odyssey).
  "seulgae-tech-lab": {
    theme: "event",
    intro: "브라우저의 React + Phaser 게임 화면이 홈 서버의 Spring Boot와 통신하고, 회의실에서만 WebSocket으로 실시간 이동을 주고받는 구조입니다.",
    figures: [{
      id: "lab-overview", title: "01 / 게임 화면 · 실시간 서버 · 공유 맵", height: 520, ownershipLabel: "핵심 구현",
      summary: "브라우저 게임이 공개 HTTPS를 거쳐 nginx에 접속하고, nginx가 /api와 /ws를 Spring Boot로 넘깁니다. 화면과 서버는 같은 공유 맵 파일로 그리기와 이동 검증을 합니다.",
      zones: [{ x: 20, y: 24, w: 250, h: 470, label: "브라우저 · 클라이언트" }, { x: 330, y: 24, w: 610, h: 470, label: "홈 서버 · Docker Compose", owned: true }],
      nodes: [
        node("game", 40, 84, 210, "React + Phaser", ["방별 화면 · 소리 합성", "이동 예측 · 서버 보정"], "react", "React 화면과 Phaser(Arcade Physics) 게임 장면입니다. 이동 입력을 보내고, 서버가 확인한 위치와 예측 기록을 비교해 물리 갱신 뒤 한 번만 보정합니다.", true),
        node("map", 40, 300, 210, "공유 맵 JSON", ["방 · 문 · 가구 · 충돌", "프런트 · 백엔드 공용"], null, "shared/lobby-world.json 하나를 화면(그리기·충돌·상호작용)과 서버(회의실 이동 검증·의자)가 함께 읽어, 보이는 벽과 실제로 막히는 곳이 어긋나지 않게 합니다.", true),
        node("nginx", 360, 84, 190, "nginx", ["정적 파일 · gzip · 캐시", "/api · /ws 프록시"], null, "빌드된 화면을 gzip과 장기 캐시로 제공하고, /api 요청과 WebSocket 업그레이드를 백엔드로 넘깁니다."),
        node("backend", 610, 84, 310, "Spring Boot 4.1", ["REST API · JdbcClient", "회의실 WebSocket · 20Hz 이동 검증"], "spring", "연구 기록·게시판·방명록 API와 회의실 전용 WebSocket 서버입니다. 입력만 받아 서버가 이동·속도 제한·충돌을 검증하고 상태를 방 안에만 전파합니다.", true),
        node("kakao", 360, 300, 190, "카카오 로그인", ["첫 로그인 시 가입", "HMAC 서명 쿠키 세션"], null, "서버가 카카오와 토큰을 주고받고, 로그인 상태는 서명된 HttpOnly 쿠키로 유지해 서버 메모리 없이 재배포 후에도 이어집니다."),
        node("db", 610, 300, 310, "PostgreSQL 18", ["Flyway 마이그레이션", "migrator · app 계정 분리"], null, "연구 기록·회원 데이터를 저장합니다. 스키마는 Flyway로 관리하고 확장 → 마이그레이션 → 사용 세 단계로 배포합니다.", false, "database"),
      ],
      edges: [
        edge("game", "nginx", "M250 138 H360", "① HTTPS · WSS", 305, 122, "data", true),
        edge("nginx", "backend", "M550 138 H610", "② 프록시", 580, 122, "data", true),
        edge("backend", "db", "M765 192 V300", "③ SQL", 765, 250, "data", true),
        edge("backend", "kakao", "M650 192 V246 H455 V300", "로그인 위임", 552, 238, "lookup"),
        edge("map", "game", "M145 300 V192", "같은 맵 파일", 145, 250, "lookup"),
        edge("map", "backend", "M145 408 V466 H930 V138 H920", "서버 이동 검증", 700, 458, "lookup"),
      ],
      notes: ["실선: 요청 · 실시간 통신", "점선: 맵 · 인증 참조", "WebSocket은 회의실에서만 연결"],
      guide: [
        ["①–② 요청 경로", "브라우저는 공개 HTTPS로 nginx에 접속하고, nginx가 API와 WebSocket을 백엔드로 넘깁니다. 운영 지연을 측정해 gzip·캐시와 연결 한도를 조정했습니다."],
        ["회의실 실시간 이동", "브라우저는 좌표 없이 입력만 보내고 서버가 20Hz로 위치를 결정합니다. 화면은 예측 위치를 서버 기준으로 보정합니다."],
        ["③ 데이터와 공유 맵", "기록은 PostgreSQL에 저장하고, 방과 충돌 정보는 공유 맵 파일 하나로 화면과 서버가 함께 씁니다."],
      ],
    }],
    supporting: [],
  },
  "seulgae-odyssey": {
    theme: "cloud",
    intro: "React 화면이 Nginx를 거쳐 Spring Boot API를 호출하고, 검증을 통과한 이미지만 운영 서버에 배포되는 구조입니다.",
    figures: [{
      id: "odyssey-service", title: "01 / 요청 · 인증 · 데이터", height: 520, ownershipLabel: "핵심 구현",
      summary: "사용자는 공개 HTTPS로 React 화면에 접속하고, Nginx가 /api 요청을 Spring Boot로 넘깁니다. 세션은 DB에 저장해 배포 후에도 로그인이 유지되고, ChatGPT 답변은 미리보기 후 한 트랜잭션으로 저장합니다.",
      zones: [{ x: 20, y: 24, w: 230, h: 470, label: "사용자 · 브라우저" }, { x: 300, y: 24, w: 640, h: 470, label: "운영 서버 · Docker Compose", owned: true }],
      nodes: [
        node("web", 40, 84, 190, "React 19 SPA", ["MUI · React Router", "답변 붙여넣기 화면"], "react", "할 일·학습·채용 공고·지원 현황 화면입니다. ChatGPT 답변을 붙여넣으면 미리보기를 거쳐 저장합니다."),
        node("gpt", 40, 300, 190, "ChatGPT", ["화면이 준 프롬프트", "JSON 형식 답변"], null, "앱이 제공하는 프롬프트로 ChatGPT에 묻고, 받은 답변을 그대로 복사해 앱에 붙여넣습니다. 앱이 ChatGPT를 직접 호출하지는 않습니다."),
        node("nginx", 330, 84, 190, "Nginx", ["SPA 제공 · 공개 HTTPS", "/api → 백엔드"], null, "프런트 컨테이너의 Nginx가 화면을 제공하고 /api 요청을 백엔드로 넘깁니다. 외부 공개는 Tailscale Funnel의 HTTPS 8443을 사용합니다."),
        node("api", 580, 84, 340, "Spring Boot 4 · Security", ["세션 쿠키 · CSRF · 카카오 로그인", "가져오기 검증 → 한 트랜잭션 저장"], "spring", "도메인별 API와 인증을 담당합니다. 로그인 직후 세션 ID를 재발급하고, 변경 요청에는 CSRF 토큰을 요구합니다.", true),
        node("kakao", 330, 300, 190, "카카오 로그인", ["state 쿠키 대조", "첫 로그인 자동 가입"], null, "서버가 카카오와 토큰을 주고받아 키·토큰이 브라우저에 노출되지 않습니다. state 값을 HttpOnly 쿠키와 대조해 로그인 CSRF를 막습니다."),
        node("db", 580, 300, 340, "PostgreSQL 18.7", ["업무 테이블 · JDBC 세션", "Flyway · App/Migrator 계정"], null, "회원·할 일·학습·지원 현황과 로그인 세션을 저장합니다. 앱 계정은 데이터만 읽고 쓰고, 스키마 변경은 Migrator 계정의 Flyway가 맡습니다.", false, "database"),
      ],
      edges: [
        edge("web", "nginx", "M230 138 H330", "① HTTPS", 280, 122, "data", true),
        edge("nginx", "api", "M520 138 H580", "② /api", 550, 122, "data", true),
        edge("api", "db", "M750 192 V300", "③ SQL · 세션", 750, 250, "data", true),
        edge("api", "kakao", "M620 192 V246 H425 V300", "로그인 위임", 522, 238, "lookup"),
        edge("gpt", "web", "M135 300 V192", "답변 붙여넣기", 135, 250, "lookup"),
      ],
      notes: ["실선: 요청 · 데이터 흐름", "점선: 외부 연동", "세션은 DB에 저장"],
      guide: [
        ["①–② 요청", "브라우저 요청은 Nginx를 거쳐 같은 Origin의 /api로 백엔드에 도착합니다. 그래서 HttpOnly 세션 쿠키 인증을 사용합니다."],
        ["③ 저장", "가져오기는 JSON 추출 → 검증 → 미리보기 → 한 트랜잭션 저장 순서로 처리하고, 원문은 이력 테이블에 남깁니다."],
        ["인증", "아이디 로그인과 카카오 로그인은 같은 세션 규칙을 쓰고, 세션을 DB에 저장해 배포·재시작 후에도 유지됩니다."],
      ],
    }, {
      id: "odyssey-delivery", title: "02 / 검증된 이미지만 올리는 배포", height: 390, ownershipLabel: "핵심 구현",
      summary: "main 푸시 CI가 격리 DB에서 Flyway와 테스트를 통과한 이미지만 GHCR에 게시하고, 배포는 Tailscale로 접속해 지정된 명령만 실행합니다. 서버는 릴리스를 검증하고 Flyway 뒤에 컨테이너를 교체합니다.",
      zones: [{ x: 20, y: 24, w: 650, h: 340, label: "GitHub" }, { x: 690, y: 24, w: 250, h: 340, label: "운영 서버", owned: true }],
      nodes: [
        node("push", 40, 84, 170, "main 푸시", ["develop → main PR", "릴리스 시작점"], null, "일상 개발은 develop에서 하고, 운영 릴리스는 develop에서 main으로 올리는 PR로 진행합니다."),
        node("ci", 240, 84, 200, "GitHub Actions CI", ["격리 DB · Flyway 검증", "테스트 · 린트 · 빌드"], null, "격리 PostgreSQL에 Flyway와 DB 권한을 검증하고, 백엔드 테스트, 프런트 린트·빌드, 이미지와 Compose 설정을 검사합니다."),
        node("ghcr", 465, 84, 185, "GHCR · Release", ["검증된 이미지 3개", "digest · 실행 ID 기록"], null, "모든 검사를 통과한 프런트·백엔드·Flyway 이미지만 게시하고, 릴리스의 images.json에 커밋·CI 실행 ID·이미지 digest를 기록합니다."),
        node("apply", 710, 84, 210, "릴리스 적용", ["릴리스 검증 → Flyway", "컨테이너 교체 → 헬스"], null, "Tailscale OIDC로 접속한 배포 작업이 SSH 강제 명령으로 실행 ID와 SHA만 전달합니다. 서버는 릴리스를 검증하고 Flyway가 실패하면 교체를 멈춥니다.", true),
        node("backup", 710, 236, 210, "DB 백업 스크립트", ["pg_dump → 목록 검증", "체크섬 기록 · 수동 실행"], null, "백업 파일을 pg_restore --list로 읽어 본 뒤 통과한 파일만 남깁니다. 홈 서버가 24시간 켜져 있지 않아 필요할 때 직접 실행합니다.", false, "database"),
      ],
      edges: [
        edge("push", "ci", "M210 138 H240", "①", 225, 122),
        edge("ci", "ghcr", "M440 138 H465", "②", 452, 122),
        edge("ghcr", "apply", "M650 138 H710", "③ 배포", 680, 122),
        edge("apply", "backup", "M815 192 V236", "운영 DB 보호", 815, 216, "lookup"),
      ],
      notes: ["① 검사 → ② 게시 → ③ 적용", "점선: 운영 데이터 보호", "이미지 롤백은 DB를 되돌리지 않음"],
      guide: [
        ["①–② 검증과 게시", "CI가 격리 DB에서 마이그레이션까지 확인한 이미지에만 digest를 붙여 게시합니다."],
        ["③ 적용", "배포 계정은 지정된 명령만 실행할 수 있고, 서버가 릴리스를 다시 검증한 뒤 Flyway → 교체 → 헬스 확인 순으로 진행합니다."],
      ],
    }],
    supporting: [],
  },
};

export default diagrams;
