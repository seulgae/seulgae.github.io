// 프로젝트 경력과 연결된 블로그 원문을 바탕으로 정리한 논리 구조.
// 화면용 요약이며, 이력서의 기존 업무·성과 데이터와 독립적으로 확장한다.
const projectArchitecture = {
  "cloudxper-billing": {
    headline: "외부 권한 조회를 캐시로 한 번에, 청구 명단 조회를 IN 조건으로 한 번에",
    caption: "클라우드 가상 서버 대여 내역과 기업별 청구 정보를 관리하는 서비스의 백엔드 개선 영역",
    details: [
      { title: "조회 성능은 어떻게 달라졌을까?", open: true, items: [
        { title: "개선 전 · 건별 조회", body: "처음에는 DB에 적재한 권한 목록(테스트 1만 건)으로 세부 조회까지 정상 응답이었으나, 권한을 외부 API에서 받도록 요건이 바뀌면서 권한 키가 많아짐. 사용자 전체 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹으로 내려가는 조회에서, 단계마다 선택한 키별로 다음 목록을 하나씩 반복 조회. API 호출 후 응답 완료까지 약 10초 소요." },
        { title: "개선 후 · IN 조건 조회 + 병렬 스트림", body: "단계별로 나눈 쿼리마다 앞 단계에서 선택한 키를 IN 조건과 MyBatis foreach 동적 쿼리로 넘겨 한 번에 조회하고 병렬 스트림 적용. 같은 조건에서 3초 이내로 단축(약 70%)." },
      ] },
      { title: "병렬 처리의 범위와 남은 과제", items: [
        { title: "당시 적용한 개선", body: "건별 반복 조회를 IN 조건 조회로 바꾸고 병렬 스트림을 적용했습니다. 두 기법의 효과를 따로 나눠 측정한 기록은 없어 병렬 스트림만의 성과로 설명하지 않습니다." },
        { title: "지금 다시 한다면", body: "명단 조회는 페이징으로 건수를 줄이고, IN 조회는 청크로 나누며 EXPLAIN으로 확인합니다. 병렬 스트림은 큰 결과의 메모리 가공 단계에만 씁니다." },
      ] },
      { title: "권한 캐시는 언제 갱신할까?", items: [
        { title: "적재 · 만료", body: "로그인 시 사용자 권한은 사용자 권한 API로 받고, 청구 그룹 필터링에 쓰는 전체 권한 목록은 Redis 캐시를 먼저 확인해 없을 때만 받아 적재합니다. TTL은 12시간이며, 만료되면 다음 로그인에서 다시 적재합니다. 로그인 권한 조회가 10분 이상에서 최초 적재 1분 15초, 이후 5초 이내로 줄었습니다." },
        { title: "지금 다시 한다면", body: "캐시가 비었을 때 여러 요청이 동시에 외부 API를 부르지 않도록 적재 락을 두고, 임시 키에 다 넣은 뒤 한 번에 교체해 적재 중 빈 권한이 보이지 않게 합니다." },
      ] },
    ],
    sources: [
      { slug: "mybatis-builder-parallel-refactoring", label: "사용자 권한 키로 청구 명단 조회 개선" },
      { slug: "redis-permission-cache-ttl", label: "Redis 권한 캐시와 만료 정책" },
      { slug: "backend-code-convention-standardization", label: "4인 백엔드 코드 리팩토링과 PDF 컨벤션 표준화" },
    ],
  },
  "jeonse-support-system": {
    headline: "민감한 데이터를 보호하고, 반복되는 운영 점검을 자동화하다",
    caption: "전세사기 피해자 지원관리시스템의 망간 데이터 동기화·보안·운영 개선 영역",
    details: [
      { title: "망간 동기화는 어떻게 안전해졌을까?", open: true, items: [
        { title: "개선 전 · 범용 동적 쿼리", body: "테이블명과 컬럼명을 문자열로 조립해 실행하는 구조여서 실제 SQL과 변경 영향을 확인하기 어려웠습니다." },
        { title: "개선 후 · 명시적 쿼리", body: "정의된 statement만 실행하고 값을 바인딩합니다. 원본이 없으면 MERGE를 건너뛰고 로그를 남겨 NULL 덮어쓰기를 방지했습니다." },
      ] },
      { title: "보안 취약점 점검 및 시큐어코딩 과정", items: [
        // { title: "384만 건 암호화", body: "csql·nohup으로 DB 패치를 실행하고 범위별 커밋과 미처리 조건으로 처리했습니다. 로그를 추적하고 반영 결과를 확인했습니다." },
        { title: "SAST · 웹 취약점 개선", body: "CodeRay 탐지 항목을 CWE별로 분석·수정했습니다. SAST로 4회 재검증한 결과 358건에서 4건으로 줄었습니다. 별도로 웹 취약점 16건과 SQL Injection 14건을 개선했습니다." },
        { title: "이중화 서버의 계정정보 보호", body: "Jasypt 공통 암호화 유틸을 적용해 이중화 WEB·WAS 4대의 계정정보 17건을 암호화했습니다." },
      ] },
      { title: "전환 과정에서 배운 정합성 검증", items: [
        { title: "대상 목록 누락과 복구", body: "코드 목록만으로 전환 대상을 정해 테이블 하나가 누락됐습니다. statement 추가와 차이 데이터 보정 후 건수·키 대사로 복구를 확인했습니다." },
        { title: "운영 이력과 교차 검증", body: "동기화 이력 기준으로 실제 대상과 코드 목록을 비교했습니다. 오류 로그가 없는 연계 누락도 데이터 대사로 확인해야 한다는 기준을 남겼습니다." },
      ] },
    ],
    sources: [
      { slug: "dynamic-to-static-sync-query", label: "망간 동기화 SQL 개선과 복구 경험" },
      { slug: "jsch-to-mina-sshd", label: "SSH 기반 서버 점검 자동화" },
      // { slug: "csql-nohup-mass-patch", label: "대량 개인정보 암호화 패치" },
      { slug: "cubrid-query-plan-index-tuning", label: "CUBRID 실행계획과 인덱스 튜닝" },
    ],
  },
};

export default projectArchitecture;
