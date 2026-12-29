export const highlights = [
  { caseId: "query-tuning", label: "접수 목록 조회", metric: "53초 → 1초 미만" },
  { caseId: "gw-error-reporting", label: "주간 연동 오류", metric: "약 70건 → 5건" },
  { caseId: "security", label: "보안 취약점 검출", metric: "358건 → 4건" },
];

export const careerCases = {
  "query-tuning": {
    title: "운영 행정망 Slow Query 분석 및 인덱스 튜닝",
    points: [
      "실행계획에서 순차 스캔·별도 정렬 병목을 찾고 AI로 튜닝 전략 검토",
      "검색 조건 선택도와 정렬 비용을 고려해 복합 인덱스 설계·적용",
      "**접수 목록 조회 53초 → 1초 미만으로 단축**, 해당 화면 월간 Slow Query 0건",
    ],
  },
  "security": {
    title: "CodeRay 기반 웹 보안 취약점 개선",
    points: [
      "CodeRay 검출 항목을 CWE 유형별로 분류하고 AI와 기술 자료로 조치안을 검토",
      "유형별 시큐어코딩 적용 및 Jasypt로 **이중화 WEB·WAS 4대의 계정정보 17건 암호화**",
      "SAST 4회 재검증 결과 **취약점 358건 → 4건으로 감소**",
    ],
  },
  "static-sync": {
    title: "대민·행정망 데이터 연계 구조 개편 및 SQL Injection 해소",
    points: [
      "MyBatis 문자열 치환(${})을 파라미터 바인딩(#{})으로 바꿔 정적 SQL로 재설계",
      "AI 세션별 검증과 Excel 대조로 개발 데이터를 확인하고 누락 테이블의 연계 SQL 추가",
      "9개 테이블·97개 컬럼 전환, **SQL Injection 14건 해소** 및 복구 후 건수·키 일치 확인",
    ],
  },
  "server-monitoring": {
    title: "인프라 자원 모니터링 시스템 구축 및 운영 자동화",
    points: [
      "Quartz 스케줄링과 SSH 기반 자원 수집을 연계해 **CPU·메모리·디스크 사용량을 시각화**",
      "OS 정책에 따른 JSch 암호화 알고리즘 차단을 로그로 확인하고 Apache MINA SSHD로 전환",
      "이중화 서버 12대 자원 정보를 4시간마다 자동 수집해 **수기 자원 점검 시간 단축**",
    ],
  },
  "gw-error-reporting": {
    title: "Kafka 기반 GW 연동 안정화 및 장애 대응 체계 개선",
    points: [
      "WhaTap 히트맵과 연동 로그를 대조해 오류 원인을 분류하고 데이터 보정 스크립트 정비",
      "파트별 미처리 오류를 매일 집계·보고하고 원천 데이터 재발행 요청과 재연동 검증 담당",
      "파트별 원천 데이터 수정·재발행으로 **주간 연동 오류 약 93% 감소에 기여(약 70건 → 5건)**",
    ],
  },
  "billing-batch": {
    title: "대용량 데이터 처리 및 운영 업무 자동화",
    points: [
      "Spring Batch로 CSV를 읽고 요금 유형별로 분류해 DB에 적재",
      "실패 시 전체 재처리를 피하도록 Tasklet을 Chunk 방식으로 전환하고 JobPass로 재실행",
      "CSV 업로드 이후 **4개 요금 유형 분류·적재 자동화**, 수기 작업 및 장애 발생 시 재처리 범위 최소화",
    ],
  },
  "gw-validation": {
    title: "데이터 인코딩 오류 개선 및 연동 검증 로직 공통화",
    points: [
      "화면(MS949)과 연계 DB(UTF-8)를 비교해 문자셋 차이로 바이트 길이가 초과됨을 확인",
      "Java로 바이트 길이 보정 함수를 구현하고 GW 매핑 메타데이터로 호출하도록 구성",
      "WhaTap으로 보정 결과 검증 · **인코딩 오류 약 95% 감소, 신규 연동 실패율 5% 미만**(추정)",
    ],
  },
  "permission-cache": {
    title: "Redis 기반 로그인 권한 조회 성능 최적화",
    points: [
      "외부 OAuth API 연동 후 전체 권한 목록 조회에서 병목 확인",
      "Redis 권한 데이터 캐싱 모듈 개발 및 Cache-Aside 패턴·TTL 12시간 적용",
      "최초 권한 데이터 적재 1분 15초, **캐시 적중 시 조회 시간 약 99% 단축(10분 이상 → 5초 이내)**",
    ],
  },
  "billing-query": {
    title: "청구 목록 조회 구조 개선 및 응답 성능 최적화",
    points: [
      "사용자 권한별 청구 목록 조회에서 쿼리 반복과 데이터 처리 병목 확인",
      "MyBatis IN 쿼리로 일괄 조회해 N+1을 해소하고 결과 가공을 병렬화",
      "**청구 목록 조회 시간 70% 단축(10초 → 3초 이내)**, 화면 렌더링 대기 시간 개선",
    ],
  },
};

export const publicServiceTasks = [
  "대민·행정 서비스 기능 변경 요청 대응 및 운영 오류 분석",
  "운영 서버 파일 관리, Maven으로 JAR 패키징 후 SFTP/SSH 배포",
];

export const billingTasks = [
  "Kafka 토픽 이벤트 구독 로직 설계·구현 및 연동 시스템 운영",
  "Kafka 연계 시스템 송수신 건수를 매일 대조해 데이터 정합성 점검",
  "통신 빌링 시스템 청구 도메인 비즈니스 로직 및 API 서비스 설계·개발",
];
