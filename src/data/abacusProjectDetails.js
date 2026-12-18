// 애버커스 프로젝트 상세 화면(AbacusProjectDetail)의 프로젝트별 문장과 그림 배치.
// 성과 제목·결과 문장은 projects.js의 achievements를 그대로 쓰고, cases의 키는 achievement.title과 같아야 한다.
// cases[title]: { label, title, problem[], rationale?, actions[], recovery?, note?, figureBefore?, figureInside?, FlowComparison? }
// figure: { label, figureIds } — figureBefore는 사례 카드 앞, figureInside는 사례 제목 아래에 그린다.
import BillingBatchComparison from "../components/BillingBatchComparison";

const abacusProjectDetails = {
  "lgu-billing-operations": {
    overviewTitle: "담당 시스템 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    showStack: true,
    overview: [
      "빌링 시스템에서 CSV 데이터를 요금제 유형별로 분류하고 DB에 적재하는 배치를 개발했습니다.",
    ],
    features: [
      { title: "CSV 분류·적재 배치", paragraphs: ["지정 SFTP 디렉터리의 CSV를 읽어 네 가지 유형으로 분류하고 DB에 적재합니다."] },
    ],
    cases: {
      "Spring Batch 단일 요금제 배치를 4개 유형으로 확장": {
        label: "2023.02–2023.03",
        title: "단일 요금제 CSV 배치를 4개 유형 분류·적재로 확장",
        FlowComparison: BillingBatchComparison,
        problem: [
          "기존에는 CSV 한 파일에 한 요금제 유형만 들어왔고, Tasklet도 그 요금제의 과금 데이터만 처리했습니다.",
          "요금제가 A·B·C·D 네 유형으로 나뉘면서, 약 10만 건 규모로 기억하는 입력 데이터를 유형에 따라 분류하고 DB에 적재할 수 있도록 구조를 바꿔야 했습니다.",
        ],
        rationale: "조회 대상만 늘리면 한 Tasklet에 파일 읽기, 유형 분류, DB 적재가 계속 묶인다고 판단했습니다. 읽기·분류·적재를 분리하고, 파일 전체를 한 트랜잭션으로 처리하는 대신 일정 건수마다 기록·커밋할 수 있도록 Chunk 방식을 선택했습니다. 유형 규칙의 변경 범위를 분류 단계로 좁히고 DB 쓰기 단위도 제어할 수 있었습니다.",
        actions: [
          "기존 JSch 모듈의 SSH 연결과 SFTP 접근 흐름을 파악한 뒤, 지정 디렉터리에서 CSV를 찾아 읽는 로직을 개발했습니다.",
          "ItemReader가 CSV 데이터를 읽고, ItemProcessor가 A·B·C·D 유형으로 분류해 적재 형식으로 변환하며, ItemWriter가 결과를 Chunk 단위로 DB에 기록하도록 구성했습니다.",
          "유형별 처리 규칙은 DB의 REF 테이블로, 입력 파일 위치는 SFTP 경로 설정으로 관리했습니다.",
        ],
        recovery: "운영 배치의 실행과 재실행에는 JobPass를 사용했습니다. 실패 원인을 조치한 뒤 배치를 다시 실행하면, 마지막으로 DB 적재가 완료된 Chunk 다음부터 처리하도록 구성했습니다. 실패한 Chunk는 롤백되어 재처리 범위에 포함됩니다.",
      },
    },
  },
  "lgu-billing-gw": {
    overviewTitle: "담당 시스템 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    navLabel: "시스템 구조·문제 해결 사례",
    overview: [
      "통신사 빌링 서비스와 GW 연계 시스템을 운영·유지보수하며, 청구·과금 데이터가 정상적으로 전달되도록 오류 분석과 담당 파트의 조치를 연결했습니다.",
      "발행·응용 파트의 데이터 정합성을 확인하고, 미처리 오류가 담당 파트의 일일 조치로 이어지도록 운영 방식을 갖춰 가려고 노력했습니다.",
    ],
    features: [
      { title: "GW · 대내외 데이터 연계", paragraphs: ["Kafka 이벤트를 수신하고, 발행·응용 파트의 PK와 컬럼 매핑을 맞춰 응용 DB에 반영합니다.", "실패 건은 모니터링과 대사로 확인하고 담당 파트의 보정·재발행으로 연결합니다."] },
      { title: "빌링 · 청구 서비스와 배치", paragraphs: ["청구 도메인의 업무 기능, Spring 기반 배치와 API 서비스를 개발·유지보수합니다.", "청구·과금 운영 일정에 맞춰 연동 상태를 점검하고 오류에 대응합니다."] },
    ],
    cases: {
      "GW 연동 오류 분석 및 대응 체계 개선": {
        label: "GW 연동",
        figureBefore: { label: "Kafka GW", figureIds: ["gw-events"] },
        title: "남아 있는 연동 오류를 담당 파트의 조치로 연결",
        problem: ["GW 모니터링에 오류가 남아 있어도, 업무 데이터를 판단할 담당 파트의 조치로 이어지지 않는 경우가 있었습니다.", "미처리 오류가 쌓이면 청구·과금의 월초·월중·월말 운영 작업에도 영향을 줄 수 있었습니다."],
        actions: ["WhaTap 히트맵과 오류 내역으로 실패 패턴을 분류하고, 대응 시나리오와 데이터 보정 스크립트를 정비.", "파트별 미처리 건을 표로 정리해 담당 운영자에게 매일 메일로 공유하고, PL·PM이 같은 현황을 검토할 수 있도록 보고 체계 구축.", "원천 데이터의 NULL·특수문자 등은 발행 파트에 수정·재발행 요청. 업무 데이터의 판단과 보정은 담당 파트와 협의해 처리."],
      },
      "GW 연동 데이터 검증 공통화 및 정합성 대응": {
        label: "GW 연동",
        title: "발행·응용 컬럼의 차이를 공통 변환 규칙으로 처리",
        problem: ["발행 데이터와 응용 DB 컬럼의 매핑이나 바이트 길이가 맞지 않아 적재에 실패하는 경우가 있었습니다.", "유사한 오류에 반복 대응하는 대신, 연동 과정에 공통으로 적용할 변환 규칙이 필요했습니다."],
        actions: ["Redis의 컬럼 매핑과 메타 테이블을 기준으로 발행 값을 응용 테이블에 맞게 변환하고, 필요한 중간 값은 DTO 필드로 조립.", "대상 컬럼의 바이트 길이에 맞추는 Java 함수를 공통 모듈로 만들고, 메타데이터에 함수명을 등록해 해당 컬럼의 연동에 적용.", "데이터 관리 제약으로 모든 컬럼에 일괄 적용하지는 못했으며, 남은 예외는 담당 파트와 확인·조치."],
      },
    },
  },
  "cloudxper-billing": {
    overviewTitle: "프로젝트 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    navLabel: "시스템 구조·문제 해결 사례",
    overview: [
      "CloudXper는 기업별 클라우드 저장소 대여 내역과 청구 정보를 관리하는 플랫폼입니다. 그동안 엑셀로 관리하던 대여 내역과 청구 정보를 시스템의 빌링 프로세스로 옮기는 고도화 프로젝트에 참여해, 도메인별 API와 청구 산정 결과 조회 SQL을 구현하고 대용량 조회와 권한 처리의 병목을 개선했습니다.",
    ],
    features: [
      { title: "CloudXper 플랫폼 고도화 · 기업별 대여·청구 관리", paragraphs: ["저장소 대여 내역과 기업별 청구 정보를 관리하는 서비스입니다.", "가입·청구·상품·공통 조회 API와 청구 산정 결과를 조회하는 SQL을 구현했습니다."] },
      { title: "CloudXper 플랫폼 고도화 · 사용자 권한 기반 조회", paragraphs: ["청구 그룹 필터링에 필요한 전체 권한 목록을 Redis에 캐시하고(TTL 12시간), 로그인할 때 받은 사용자 권한을 기준으로 조회 가능한 목록을 제공합니다.", "사용자 전체 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹 순으로 단계 조회합니다."] },
    ],
    cases: {
      "로그인 권한 조회 Redis 캐시 전환 및 응답 단축": {
        label: "CloudXper 플랫폼 고도화",
        figureBefore: { label: "권한 캐시", figureIds: ["cloud-request"] },
        title: "외부 권한 API 호출을 로그인 시 한 번으로 줄이는 Redis 캐시(TTL 12시간)",
        problem: ["처음에는 권한 목록을 DB에 적재해 두고 조회했고, 개발 단계에서 1만 건 규모로 세부 조회까지 테스트했을 때 응답 속도는 정상 범위였습니다.", "요건이 바뀌어 권한을 다른 파트가 관리하는 OAuth 서버의 API에서 받게 되었습니다. 청구 그룹 필터링에는 전체 권한 목록(요건 문서 기준 수십만~100만 건)이 필요했는데, 기존 로직대로 이 목록을 DB에 적재한 뒤 조회해 받아오기까지 10분 이상 걸려 개선이 필요했습니다."],
        actions: ["로그인 시 사용자 권한 API로 사용자 권한을 받고, 전체 권한 목록은 Redis 캐시를 먼저 확인해 없을 때만 전체 목록 API를 호출해 적재(TTL 12시간).", "이후 로그인과 페이지 전환에서는 전체 목록 API를 다시 부르지 않고, 사용자 권한 코드로 캐시된 전체 목록에서 필요한 항목만 꺼내(HMGET) 청구 그룹 조회를 필터링.", "처음 적재하는 로그인은 1분 15초 정도, 적재된 뒤의 로그인은 5초 이내."],
      },
      "청구 목록 조회 N+1 제거 및 응답 시간 단축": {
        label: "CloudXper 플랫폼 고도화",
        figureInside: { label: "단계 조회", figureIds: ["cloud-performance"] },
        title: "청구 그룹 단계 조회(select → select → select)를 IN 조건으로 개선",
        problem: ["외부 API로 요건이 바뀌어 사용자의 권한 키가 많아지자, 사용자 전체 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹으로 내려가는 조회에서, 청구 그룹·청구 상세 그룹·청구 세부 그룹을 고를 때마다 조회가 앞 단계에서 선택한 키마다 건별로 반복되어 응답이 10초 정도 걸렸습니다."],
        actions: ["단계별로 나눈 세 쿼리(청구 그룹·청구 상세 그룹·청구 세부 그룹) 모두에서, 앞 단계에서 선택한 키(권한 키 → 청구 그룹 키 → 청구 상세 그룹 키)를 IN 조건과 MyBatis foreach 동적 쿼리로 넘겨 건별 반복 조회를 단계마다 한 번의 조회로 변경.", "조회 결과 처리에 병렬 스트림을 적용하고, API 호출부터 응답 완료까지의 시간을 비교."],
        note: "IN 조회와 병렬 스트림의 효과를 따로 나눠 측정한 기록은 없어, 개선 폭을 병렬 스트림만의 성과로 설명하지 않습니다.",
      },
    },
  },
};

export default abacusProjectDetails;
