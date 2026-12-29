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
    intro: "원부_table의 변경을 Kafka로 받아 gw_table → Redis DTO → 응용_table 순서로, 원부·응용 파트의 PK와 컬럼을 맞춰 연계하는 흐름입니다.",
    figures: [{
      id: "gw-events", title: "01 / 원부_table → gw_table → Redis DTO → 응용_table", height: 450,
      summary: "원부_table → Kafka → GW → gw_table → Redis DTO → 매핑 메타데이터 → 응용_table. GW가 수신한 데이터를 응용 table의 이력 형태로 변환해 gw_table에 적재하고, Redis 키 매핑으로 DTO를 조립한 뒤 메타테이블에 등록된 변환 함수(SUBSTRB 등)를 적용해 응용_table에 반영합니다.",
      zones: [{ x: 440, y: 30, w: 515, h: 400, label: "담당 영역 · 서비스 도메인 GW", owned: true }],
      nodes: [
        node("publisher", 20, 98, 170, "원부 발행 파트", ["유큐브 화면 입력 (MS949)", "원부_table 변경 발행"], null, "유큐브 화면에서 입력한 값이 원부_table에 반영되고, 그 변경이 이벤트로 발행됩니다. 화면은 MS949로 한글을 2바이트로 세어 길이를 검증합니다. 응용 파트와 PK·컬럼 구성이 달라 GW에서 변환해 연계합니다."),
        node("kafka", 240, 98, 160, "Apache Kafka", ["테이블 / 도메인 토픽", "Pub · Sub 이벤트 전달"], "apachekafka", "Producer가 payload를 발행하고 GW가 토픽을 구독합니다. Redis는 이 메시지를 전달하는 큐가 아니라 키 매핑과 DTO 조립에 쓰는 저장소입니다."),
        node("gw", 460, 98, 220, "Spring Boot 2.x", ["Dispatcher → 변환 서비스", "MyBatis · INS/UPD/MER/DEL"], "spring", "Dispatcher가 MNO/MVNO를 분기하고 AbstractGwService의 구현체가 원천을 해석해 대상 데이터로 변환합니다. 이 연동 로직의 개발·유지보수와 정합성 대응을 담당했습니다.", true),
        node("gwtable", 740, 98, 200, "gw_table", ["응용 table 이력 형태로", "변환해 적재"], null, "수신한 원부 데이터를 응용 table의 이력 구조에 맞게 변환해 gw_table에 적재합니다.", true, "database"),
        node("redis", 740, 296, 200, "Redis · DTO 조립", ["원부 · 응용 컬럼 key 매핑", "DTO 임시 필드로 컬럼 맞춤"], "redis", "Redis에서 원부·응용 컬럼 key 매핑을 조회해 양쪽 PK를 기준으로 DTO를 조립합니다. 컬럼이 바로 대응하지 않으면 DTO의 임시 필드로 맞춥니다.", true, "database"),
        node("metadata", 460, 296, 190, "매핑 메타데이터", ["1:1 / 1:N · join 조건", "변환 함수명 상수 등록"], null, "토픽·이벤트 필드·원천/대상 컬럼, 1:1 / 1:N 관계와 join 조건을 테이블로 관리하고, 컬럼별로 적용할 변환 함수명(SUBSTRB 바이트 보정 등)을 상수값으로 등록합니다. GW의 Java 로직이 이 값을 읽어 해당 함수를 실행한 뒤 응용_table에 반영합니다. 신규 연계는 매핑 등록과 DTO·의존성 배포를 함께 처리했습니다.", true, "database"),
        node("target", 200, 296, 200, "응용 파트 DB", ["응용_table · PK · 컬럼", "Oracle · 바이트 기준 컬럼"], "oracle", "변환이 끝난 데이터를 응용 파트의 PK와 컬럼에 맞춰 응용_table에 반영합니다.", false, "database"),
      ],
      edges: [
        edge("publisher", "kafka", "M190 152 H240", "① Pub", 215, 138),
        edge("kafka", "gw", "M400 152 H460", "② Sub", 430, 138),
        edge("gw", "gwtable", "M680 152 H740", "③ 적재", 710, 138),
        edge("gwtable", "redis", "M840 206 V296", "④ 키 매핑", 885, 257),
        edge("redis", "metadata", "M740 350 H650", "⑤ 함수 적용", 695, 336),
        edge("metadata", "target", "M460 350 H400", "⑥ DML", 430, 336),
      ],
      notes: ["Kafka 구간: 비동기 전달", "gw_table: 응용 table 이력 형태", "메타에 등록된 함수(SUBSTRB 등)를 Java에서 실행"],
      guide: [
        ["①–② 이벤트 수신", "원부 발행 파트가 원부_table의 변경을 Kafka로 발행하고, GW가 토픽을 구독해 사업 구분과 payload 형상에 맞는 처리 경로를 선택합니다."],
        ["③–④ gw_table · Redis DTO", "수신한 데이터를 응용 table의 이력 형태에 맞게 변환해 gw_table에 적재하고, Redis의 원부·응용 컬럼 key 매핑으로 양쪽 PK를 기준으로 DTO를 조립합니다. 컬럼이 바로 대응하지 않으면 DTO의 임시 필드로 맞춥니다."],
        ["⑤ 매핑 메타데이터", "원천 → 대상 컬럼 매핑(1:1 / 1:N 관계, join 조건)과 함께, 컬럼별로 적용할 변환 함수명을 상수값으로 메타테이블에 등록합니다. GW의 Java 로직이 이 값을 읽어 미리 개발해 둔 SUBSTRB(바이트 길이 보정) 같은 공통 함수를 해당 컬럼에 실행합니다."],
        ["⑥ 응용_table 반영", "변환된 값으로 과금·청구·정산 테이블에 작업 유형별 DML을 반영합니다. DB 반영 후 대사로 일치를 확인합니다."],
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
    intro: "로그인할 때 Redis 권한 캐시(TTL 12시간)를 먼저 확인하고, 로그인 사용자의 권한 키로 청구 그룹을 단계별로 조회하는 흐름입니다.",
    businessContext: { label: "서비스 목적", items: ["클라우드 가상 서버 대여 내역", "기업별 청구 관리"], description: "가상 서버 대여 내역을 바탕으로 기업별 청구 정보를 조회·관리하는 서비스" },
    figures: [{
      id: "cloud-request", title: "01 / 로그인 권한 캐시 · TTL 12시간", height: 470,
      summary: "로그인하면 사용자 권한 API로 로그인 사용자의 권한을 받고, Redis의 전체 권한 목록 캐시를 확인합니다. 캐시가 없을 때만 전체 권한 목록 API(요건 문서 기준 수십만~100만 건)를 호출해 Redis에 적재하고(TTL 12시간), 받은 권한 코드로 필요한 항목만 꺼내(HMGET) 청구 그룹 조회를 거릅니다.",
      zones: [{ x: 248, y: 24, w: 324, h: 420, label: "Spring Boot 3.x · 권한 처리", owned: true }, { x: 684, y: 24, w: 252, h: 420, label: "캐시 / 외부 권한" }],
      nodes: [
        node("react", 24, 90, 172, "React 관리 화면", ["로그인 · 페이지 전환", "사용자 권한 필요"], "react", "로그인과 페이지 전환 때 사용자 권한을 기준으로 조회 가능한 목록을 보여 줍니다."),
        node("permission", 280, 90, 260, "권한 조회 서비스", ["사용자 권한 API 호출", "전체 목록은 Redis 먼저"], "spring", "로그인하면 사용자 정보로 사용자 권한 API를 호출해 그 사용자가 가진 권한만 받습니다. 전체 권한 목록은 Redis 캐시를 먼저 확인하고, 없을 때만 전체 권한 목록 API를 호출해 적재합니다.", true),
        node("redis", 704, 90, 212, "Redis · 권한 캐시", ["권한 코드 → 권한 정보", "전체 목록 · TTL 12시간"], "redis", "전체 권한 목록 API에서 받은 목록을 권한 코드를 키로 보관합니다. 사용자마다 다르지 않은 기준 데이터라 모든 로그인이 함께 씁니다. TTL 12시간이 지나 만료되면 다음 로그인에서 다시 적재합니다.", false, "database"),
        node("external", 704, 300, 212, "OAuth 서버 권한 API", ["사용자 권한 · 전체 목록", "전체 수십만~100만 건"], null, "다른 파트가 관리하는 OAuth 서버의 API입니다. 로그인 사용자 정보로 그 사용자의 권한만 받는 API와, 조건 없이 전체 권한 목록(요건 문서 기준 수십만~100만 건)을 주는 API를 썼습니다. 기존 로직은 전체 목록을 DB에 적재한 뒤 조회해 10분 이상 걸렸고, 개선 후에는 캐시가 없을 때만 전체 목록을 호출합니다."),
        node("extract", 280, 300, 260, "사용자 권한 조회", ["권한 코드로 필요한 항목만", "청구 그룹 조회의 입력"], "java", "사용자 권한 API로 받은 권한 코드로 Redis 전체 목록에서 필요한 항목만 꺼내(HMGET) 화면에 보여 주고, 청구 그룹·청구 상세 그룹·청구 세부 그룹을 거르는 기준으로 다음 단계 조회에 넘깁니다. 청구 그룹 데이터는 우리가 관리하는 데이터입니다.", true),
        { id: "cache-check", x: 582, y: 200, w: 80, h: 80, title: "캐시 있음?", lines: [], logo: null, owned: false, kind: "decision", detail: "Redis에 전체 권한 목록 캐시가 있는지 판단합니다. 있으면 캐시를 바로 쓰고, 없을 때만 전체 권한 목록 API를 호출해 적재합니다." },
      ],
      edges: [
        edge("react", "permission", "M196 144 H280", "① 로그인", 238, 123),
        edge("permission", "cache-check", "M540 144 H622 V198", "② 캐시 확인", 590, 128, "lookup"),
        edge("cache-check", "redis", "M662 240 H760 V200", "있음", 714, 228, "lookup"),
        edge("cache-check", "external", "M622 282 V354 H702", "③ 없음", 660, 342, "lookup"),
        edge("external", "redis", "M810 300 V198", "④ 적재", 846, 250, "data"),
        edge("permission", "extract", "M410 198 V300", "⑤ 사용자 권한", 410, 250),
      ],
      notes: ["실선: 요청 흐름", "점선: 캐시 확인 / 캐시가 없을 때의 경로", "TTL 12시간 · 10분 이상 → 최초 1분 15초, 이후 5초 이내"],
      guide: [
        ["①–② 캐시 확인", "로그인하면 사용자 권한 API로 로그인 사용자의 권한을 받고, Redis의 전체 권한 목록 캐시를 확인합니다. 있으면 전체 목록 API를 부르지 않습니다."],
        ["③–④ 캐시가 없을 때만 적재", "전체 권한 목록 API에서 목록(요건 문서 기준 수십만~100만 건)을 받아 Redis에 적재합니다. 처음 적재하는 로그인은 1분 15초 정도, 이후 로그인은 5초 이내입니다. TTL 12시간이 지나 만료되면 다음 로그인에서 다시 적재합니다."],
        ["⑤ 다음 조회로", "사용자 권한 코드로 Redis에서 필요한 항목만 꺼내 화면의 부모 목록으로 표시하고, 여기서 선택한 권한 키로 청구 그룹 단계 조회를 시작합니다."],
      ],
    }, {
      id: "cloud-performance", title: "02 / 단계별로 나눈 조회 · select → select → select", height: 410,
      summary: "사용자 전체 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹 순으로, 화면에서 선택한 키로 다음 목록을 조회합니다. 단계마다 쿼리를 나눴고, 세 쿼리 모두 앞 단계에서 선택한 키를 건별 반복 대신 IN 조건(foreach 동적 쿼리)으로 넘기고 병렬 스트림을 적용했습니다.",
      zones: [{ x: 10, y: 24, w: 940, h: 360, label: "ServiceImpl · MyBatis · MySQL", owned: true }],
      nodes: [
        node("perms", 20, 90, 200, "사용자 전체 권한", ["Redis 권한 코드로 필터링", "화면 부모 목록 표시"], "redis", "01 흐름에서 로그인 사용자의 권한 코드로 Redis 전체 권한 목록에서 꺼낸(HMGET) 권한을 화면의 부모 목록으로 표시합니다. 여기서 선택한 권한 키가 청구 그룹 조회의 IN 조건으로 넘어갑니다."),
        node("group", 260, 90, 200, "청구 그룹", ["① 선택한 권한 키로 select", "IN + foreach"], "mysql", "부모 목록에서 선택한 권한 키로 청구 그룹 목록을 조회합니다. 건별 반복 대신 IN 조건과 foreach 동적 쿼리로 한 번에 조회합니다.", true, "database"),
        node("detail", 500, 90, 200, "청구 상세 그룹", ["② 선택한 그룹 키로 select", "IN + foreach"], "mysql", "선택한 청구 그룹 키로 청구 상세 그룹 목록을 조회합니다. 건별 반복 대신 IN 조건과 foreach 동적 쿼리로 한 번에 조회합니다.", true, "database"),
        node("sub", 740, 90, 200, "청구 세부 그룹", ["③ 최종 명단 select", "IN + foreach"], "mysql", "조회 버튼을 누르면 선택한 청구 상세 그룹 키로 최종 명단을 가져옵니다. 건별 반복 대신 IN 조건과 foreach 동적 쿼리로 한 번에 조회합니다.", true, "database"),
        node("improve", 260, 250, 680, "개선 지점 · 청구 그룹 ① ② ③ 단계 조회 전체", ["단계마다 건별 반복 조회 → IN + foreach 한 번에, 병렬 스트림 적용", "10초 → 3초 이내 · 두 기법의 효과는 따로 재지 않음"], "java", "단계별로 나눈 세 쿼리에서, 앞 단계에서 선택한 키마다 건별 반복하던 select를 IN 조건과 foreach 동적 쿼리로 바꾸고 병렬 스트림을 적용했습니다. 전체 응답이 10초에서 3초 이내로 줄었습니다.", true),
      ],
      edges: [
        edge("perms", "group", "M220 144 H260", "선택", 240, 126),
        edge("group", "detail", "M460 144 H500", "선택", 480, 126),
        edge("detail", "sub", "M700 144 H740", "조회", 720, 126),
        edge("improve", "group", "M360 250 V198", "적용", 388, 226, "lookup"),
        edge("improve", "detail", "M600 250 V198", "적용", 628, 226, "lookup"),
        edge("improve", "sub", "M840 250 V198", "적용", 868, 226, "lookup"),
      ],
      notes: ["단계마다 화면에서 선택한 값으로 다음 목록 조회", "API 호출 후 응답 완료까지 측정 · 10초 → 3초 이내"],
      guide: [
        ["단계 조회", "Redis에서 필터링한 사용자 권한을 부모 목록으로 표시하고, 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹 순으로 내려가며 앞 단계에서 선택한 키로 다음 목록을 조회합니다. 단계마다 쿼리를 나눴습니다."],
        ["개선 지점", "단계별로 나눈 세 쿼리 모두에서 선택한 키마다 건별로 반복하던 조회를 IN 조건과 foreach 동적 쿼리로 바꾸고 병렬 스트림을 적용했습니다. 두 기법의 효과는 따로 나눠 재지 않았습니다."],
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
      summary: "인터넷망과 업무망 각각의 WEB, WAS, CUBRID DB 계층. 인터넷망 DB에 접근할 수 있는 업무망의 연계 배치가 sync 테이블의 row_id로 데이터를 조회해 반대편 DB에 반영합니다. 이벤트는 60초 실시간 배치로, 전체 데이터는 매일 23시 일괄 배치로 맞춥니다.",
      zones: [{ x: 20, y: 24, w: 270, h: 555, label: "인터넷망 · 대민 서비스" }, { x: 670, y: 24, w: 270, h: 555, label: "업무망 · 내부 업무" }],
      nodes: [
        node("publicweb", 46, 84, 218, "WEB · 인터넷망", ["대민 웹 요청 진입", "Linux 서버"], "linux", "인터넷망의 대민 요청을 받아 업무 서비스로 전달합니다."),
        node("publicwas", 46, 266, 218, "WAS · 업무 서비스", ["eGovFrame 4.1 · JSP", "JSTL · jQuery · MyBatis"], "java", "JSP·jQuery 화면과 eGovFrame 기반 업무 서비스입니다. 운영 WAS는 JBoss이고, 로컬 개발 환경에서는 Tomcat 9로 구동했습니다.", true),
        node("publicdb", 46, 446, 218, "CUBRID · 인터넷망", ["게시물 · 첨부 · 결정문 등", "sync 테이블 · 연계 결과 반영"], null, "망간 연계 대상 데이터와 sync 테이블이 있는 DB입니다. 인터넷망 데이터는 업무망으로 넘어가고, 결정문 같은 업무망 결과는 연계 배치로 이곳에 INSERT·UPDATE됩니다. 원본이 있을 때만 MERGE해 빈 원본으로 인한 NULL 덮어쓰기를 방지합니다.", false, "database"),
        node("internalweb", 696, 84, 218, "WEB · 업무망", ["내부 업무 요청 진입", "Linux 서버"], "linux", "업무망의 내부 요청을 받아 업무 서비스로 전달합니다."),
        node("internalwas", 696, 266, 218, "WAS · 업무 서비스", ["eGovFrame 4.1 · JSP", "Jasypt · MyBatis"], "java", "기능 개발·오류 분석·보안 조치를 수행한 업무 계층입니다. 운영 WAS는 JBoss이며, Jasypt 공통 유틸은 환경별 계정 정보 보호에 사용했습니다.", true),
        node("internaldb", 696, 446, 218, "CUBRID · 업무망", ["업무 데이터 · 동기화 이력", "Damo 개인정보 암호화"], null, "업무 데이터와 동기화 이력을 저장하며, 조회 실행계획 분석과 인덱스 튜닝을 수행했습니다.", false, "database"),
        node("sync", 364, 446, 232, "업무망 연계 배치 · sync", ["60초 실시간 · 23시 일괄", "row_id로 조회 → 반대편 반영"], "java", "이벤트가 발생하면 sync 테이블에 대상 테이블과 row_id가 등록됩니다. 업무망 배치가 60초마다 새 row_id로 대상 테이블을 조회해 반대편 DB에 INSERT·UPDATE하고, 매일 23시에는 전체 데이터를 일괄로 다시 맞춥니다. 연계 Service 인터페이스는 유지하고 DAO·MyBatis Mapper를 테이블별 정적 statement로 개선했습니다.", true),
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
      notes: ["실선: 업무·동기화 흐름", "점선: 보안 개선 적용", "WEB → WAS → DB 업무 처리"],
      guide: [
        ["①–② 각 망의 업무 처리", "WEB을 거친 요청을 eGovFrame·JSP 서비스가 처리하고 MyBatis로 CUBRID에 접근합니다. 각 망의 서버·DB를 나눠 표시했습니다."],
        ["③–④ 망간 데이터 연계 배치", "이벤트가 발생하면 sync 테이블에 대상 테이블과 row_id를 등록합니다. 인터넷망 DB에 접근할 수 있는 업무망 배치가 60초마다 이를 읽어 반대편 DB에 INSERT·UPDATE하고, 매일 23시에 전체 데이터를 일괄로 맞춥니다. 인터넷망 데이터는 업무망으로, 결정문 같은 업무망 결과는 인터넷망으로 반영됩니다."],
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
