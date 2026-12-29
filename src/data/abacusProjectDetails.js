// cases의 키는 projects.js의 achievement.caseId와 연결됩니다. 표시 제목은 자유롭게 수정할 수 있습니다.
// figure: { label, figureIds } — figureBefore는 사례 카드 앞, figureInside는 사례 제목 아래에 그린다.

const abacusProjectDetails = {
  "lgu-billing-operations": {
    overviewTitle: "담당 시스템 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    overview: ["LG U+ 청구 API와 요금제별 과금 데이터를 처리하는 배치를 개발했습니다."],
    features: [
      { title: "청구 API", paragraphs: ["요금과 위약금 조회에 필요한 청구 로직을 구현했습니다."] },
      { title: "과금 파일 처리", paragraphs: ["운영자가 SFTP에 올린 CSV를 요금제별로 분류해 DB에 저장합니다."] },
    ],
    cases: {
      "billing-batch": {
        label: "2023.02–2023.03",
        problem: ["한 파일에 여러 요금제가 섞이면서 단일 요금제용 Tasklet으로는 처리하기 어려웠습니다."],
        rationale: "읽기·분류·저장을 분리하고 일정 건수마다 커밋해, 실패해도 파일 전체를 다시 처리할 필요가 없도록 했습니다.",
        actions: [
          "기존 JSch 모듈의 SSH 연결과 SFTP 접근 흐름을 파악해 CSV 읽기 기능을 구현했습니다.",
          "파일 경로는 설정으로 분리하고, 요금제 분류 규칙은 DB의 REF 테이블에서 관리했습니다.",
        ],
        recovery: "실패한 청크는 롤백합니다. 원인을 조치하고 JobPass에서 재실행하면 마지막으로 DB 적재가 완료된 Chunk 다음부터 처리합니다.",
      },
    },
  },
  "lgu-billing-gw": {
    overviewTitle: "담당 시스템 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    navLabel: "시스템 구조·문제 해결 사례",
    overview: [
      "Kafka 이벤트 구독과 데이터 변환을 구현하고, 연동 실패 건의 원인 분석과 재처리 검증을 맡았습니다.",
    ],
    features: [
      { title: "이벤트 변환", paragraphs: ["원부 시스템의 변경 데이터를 청구·과금 시스템의 키와 컬럼에 맞춰 반영합니다."] },
      { title: "연동 검증", paragraphs: ["매일 송수신 건수를 대조하고, 불일치 건은 담당 파트와 함께 원인을 확인합니다."] },
    ],
    cases: {
      "gw-error-reporting": {
        label: "장애 대응",
        figureBefore: { label: "Kafka GW", figureIds: ["gw-events"] },
        problem: ["모니터링에서 오류를 발견해도 원천 데이터를 수정할 담당자에게 전달되지 않아 미처리 건이 쌓였습니다."],
        actions: [
          "WhaTap 히트맵과 연동 로그를 대조해 원인을 분류하고 보정 스크립트를 정리했습니다.",
          "파트별 미처리 목록을 매일 공유하고, 담당자가 데이터를 수정·재발행한 뒤 반영 결과를 확인했습니다.",
        ],
        note: "일일 보고표에서 주간 오류 건수를 비교했습니다. 남은 약 5건은 원천 데이터 재발행이 필요한 건이었습니다.",
      },
      "gw-validation": {
        label: "문자 인코딩",
        problem: ["유큐브 화면(MS949)에서 길이 검사를 통과한 한글이 연계 DB(UTF-8)에서 컬럼의 바이트 제한을 초과했습니다."],
        actions: [
          "대상 컬럼의 바이트 한도에 맞춰 문자 경계를 지키는 Java 보정 함수를 구현했습니다.",
          "GW 매핑 규칙에 함수명을 등록해 보정이 필요한 컬럼에서만 호출했습니다.",
        ],
      },
    },
  },
  "cloudxper-billing": {
    overviewTitle: "프로젝트 소개",
    sectionTitle: "시스템 구조 · 문제 해결 사례",
    navLabel: "시스템 구조·문제 해결 사례",
    overview: [
      "엑셀로 관리하던 가상 서버 대여 내역을 청구 시스템으로 옮기고, 권한 확인과 청구 목록 조회 속도를 개선했습니다.",
    ],
    features: [
      { title: "기업별 청구 관리", paragraphs: ["가입·상품·청구 API와 기업별 청구 산정 결과를 조회하는 SQL을 구현했습니다."] },
      { title: "권한별 목록 조회", paragraphs: ["로그인한 사용자가 볼 수 있는 청구 그룹만 표시하고, 선택한 그룹의 하위 내역을 조회합니다."] },
    ],
    cases: {
      "permission-cache": {
        label: "로그인",
        figureBefore: { label: "권한 캐시", figureIds: ["cloud-request"] },
        problem: ["외부 OAuth API로 전환한 뒤, 로그인할 때마다 전체 권한 목록을 받아 DB에 저장하고 다시 조회하는 데 10분 이상 걸렸습니다."],
        actions: [
          "사용자별 권한 코드는 로그인할 때마다 API로 확인하고, 공통 권한 목록만 Redis에 12시간 캐싱했습니다.",
          "캐시가 비었을 때만 목록을 다시 적재하고, HMGET으로 사용자 코드에 해당하는 항목만 읽었습니다.",
        ],
      },
      "billing-query": {
        label: "청구 목록",
        figureInside: { label: "단계 조회", figureIds: ["cloud-performance"] },
        problem: ["상위 항목을 여러 개 선택하면 키마다 하위 목록 조회 쿼리가 반복됐습니다."],
        actions: [
          "MyBatis foreach로 선택한 키를 IN 조건에 묶어 각 단계에서 한 번만 조회했습니다.",
          "조회 결과는 병렬 스트림으로 가공하고 API 요청부터 응답 완료까지 시간을 비교했습니다.",
        ],
        note: "조회 방식과 결과 가공을 함께 변경해 각 기법의 효과는 따로 측정하지 않았습니다.",
      },
    },
  },
};

export default abacusProjectDetails;
