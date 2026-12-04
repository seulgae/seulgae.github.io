/**
 * 릴리스(/release) 화면에 올릴 문서 목록입니다.
 * 블로그 글(src/posts/*.md)과는 따로 관리합니다. 앞으로 문서마다 A4 크기 웹페이지를 만들어 연결할 예정입니다.
 *
 * 항목 모양 (예시)
 *   { slug: "redis-permission-cache", title: "문서 제목", group: "CloudXper 고도화", summary: "미리보기 요약", date: "2026-12-04" }
 *   - group은 releaseGroups 중 하나여야 합니다.
 *   - 배열 순서가 종이 번호 순서(01, 02, …)입니다.
 *   - Component: 열기 팝업에 그릴 A4 문서 컴포넌트(src/release-docs/). 없으면 제목·요약만 있는 빈 종이를 보여 줍니다.
 *   - sources: 이 문서의 바탕이 된 블로그 글 slug 목록. 프로젝트 상세의 "해결 과정" 버튼이 블로그 대신 이 문서 팝업을 엽니다.
 *   - buttonLabel: 여러 글을 합친 문서처럼 상세 화면 버튼 이름을 따로 정할 때 사용합니다. 없으면 글의 라벨을 씁니다.
 */
import RedisPermissionCacheDoc from "../release-docs/RedisPermissionCacheDoc";
import BillingInQueryDoc from "../release-docs/BillingInQueryDoc";
import KafkaGwIntegrityDoc from "../release-docs/KafkaGwIntegrityDoc";
import GwDailyReportDoc from "../release-docs/GwDailyReportDoc";
import GwByteLengthDoc from "../release-docs/GwByteLengthDoc";
import SecureCodingCweDoc from "../release-docs/SecureCodingCweDoc";
import SyncStaticQueryDoc from "../release-docs/SyncStaticQueryDoc";
import RemediationVerificationDoc from "../release-docs/RemediationVerificationDoc";
import CubridIndexTuningDoc from "../release-docs/CubridIndexTuningDoc";
import ServerMonitoringSshDoc from "../release-docs/ServerMonitoringSshDoc";
export const releaseGroups = ["전세사기 지원관리시스템", "LGU+ 빌링 GW", "CloudXper 고도화", "기업 면접 준비"];

const releases = [
  {
    slug: "redis-permission-cache",
    sources: ["redis-permission-cache-ttl"],
    title: "전체 권한 목록을 캐시가 없을 때만 받아 Redis에 담다",
    group: "CloudXper 고도화",
    summary: "전체 권한 목록을 DB 적재 대신 Redis 캐시(TTL 12시간)로 바꿔 로그인 권한 조회를 10분 이상에서 5초 이내로 줄인 기록. 구조도·Redis 저장 구조·한계를 A4 4장으로 정리했습니다.",
    date: "2025-01-07",
    Component: RedisPermissionCacheDoc,
  },
  {
    slug: "billing-in-query",
    sources: ["mybatis-builder-parallel-refactoring"],
    title: "선택한 키를 IN 조건으로 한 번에 넘겨 청구 목록 조회를 줄이다",
    group: "CloudXper 고도화",
    summary: "유저 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹으로 내려가는 화면에서, 키마다 반복하던 select를 단계마다 IN 조회 1번으로 바꿔 약 10초를 3초 이내로 줄인 기록. 화면 구조·AS-IS/TO-BE·한계를 A4 3장으로 정리했습니다.",
    date: "2024-11-27",
    Component: BillingInQueryDoc,
  },
  {
    slug: "kafka-gw-integrity",
    sources: ["kafka-gw-data-integrity"],
    title: "쪼개진 원천 테이블과 달라진 PK 사이에서 데이터 정합성을 지키다",
    group: "LGU+ 빌링 GW",
    summary: "발행 측 차세대 전환으로 달라진 PK·컬럼을 GW가 변환해 구독 파트 테이블에 반영한 구조와, 오류 원인 네 갈래·주간 연동 오류 약 70건 → 5건 수준의 운영 기록. 연동 흐름도·소스 구조·메타데이터를 A4 3장으로 정리했습니다.",
    date: "2025-02-10",
    Component: KafkaGwIntegrityDoc,
  },
  {
    slug: "gw-daily-error-report",
    sources: ["gw-daily-error-reporting-workflow"],
    title: "연동 오류를 담당자의 조치로 연결하는 일일 메일 보고 체계",
    group: "LGU+ 빌링 GW",
    summary: "GW 미처리 오류를 파트별 표로 정리해 운영자에게 매일 메일로 보내고 PL·PM을 참조에 넣어, 운영 데이터 판단은 담당 파트에 두면서 조치로 이어지게 한 방식. 보고 흐름·역할 구분·재발행 대응을 A4 3장으로 정리했습니다.",
    date: "2025-02-10",
    Component: GwDailyReportDoc,
  },
  {
    slug: "gw-byte-length",
    sources: ["gw-encoding-byte-length-validation"],
    title: "같은 한글인데 왜 길이 초과가 날까 — 바이트 길이 보정을 메타데이터 규칙으로",
    group: "LGU+ 빌링 GW",
    summary: "유큐브 화면(MS949)에서 통과한 한글이 응용 DB 바이트 제한 컬럼에서 실패하던 문제를, 문자 경계를 지키는 Java 보정 함수를 GW 매핑 메타데이터에 등록해 대응한 기록. 바이트 비교 그림·적용 구조·한계를 A4 3장으로 정리했습니다.",
    date: "2025-03-27",
    Component: GwByteLengthDoc,
  },
  {
    slug: "secure-coding-cwe",
    sources: ["cwe-79-xss-remediation", "cwe-476-null-dereference", "cwe-330-489-dead-code-removal", "cwe-209-error-message-exposure", "cwe-615-sensitive-comments"],
    buttonLabel: "CWE-79·476·209·330·489·615 시큐어코딩 조치",
    title: "검출 358건을 CWE 패턴별로 묶어 근원부터 고치다",
    group: "전세사기 지원관리시스템",
    summary: "CodeRay SAST 검출을 CWE-79·476·209·330/489/497·615 패턴별로 묶어 근원 수정, 원칙 통일, 증명 후 삭제로 358건을 4건으로 줄인 기록. 블로그 글 다섯 편을 A4 3장 하나로 합쳤습니다.",
    date: "2026-06-17",
    Component: SecureCodingCweDoc,
  },
  {
    slug: "sync-static-query",
    sources: ["dynamic-to-static-sync-query"],
    title: "망간 동기화의 범용 동적 SQL을 테이블별 정적 SQL로 바꾸다",
    group: "전세사기 지원관리시스템",
    summary: "업무망↔인터넷망 동기화 매퍼의 ${} 범용 SQL을 9개 테이블·97개 컬럼의 정적 statement로 재설계해 SQL Injection 14건을 해소하고, 대상 목록 누락 사고를 수습한 기록. 망간 구조도·화이트리스트 흐름을 A4 3장으로 정리했습니다.",
    date: "2026-06-17",
    Component: SyncStaticQueryDoc,
  },
  {
    slug: "remediation-verification",
    sources: ["claude-assisted-security-remediation"],
    title: "취약점을 유형별로 나눠 Claude와 검토하고, 화면·데이터로 검증하다",
    group: "전세사기 지원관리시스템",
    summary: "CodeRay 결과를 유형별로 나눠 Claude 세션으로 분석·조치안을 검토하고, 브라우저 확인·직접 재테스트·AS-IS 데이터 대조를 거쳐 반영한 과정. 작업 흐름 8단계와 검증 4단계를 A4 2장으로 정리했습니다.",
    date: "2026-11-13",
    Component: RemediationVerificationDoc,
  },
  {
    slug: "cubrid-index-tuning",
    sources: ["cubrid-query-plan-index-tuning"],
    title: "53초짜리 목록 조회를 실행계획과 복합 인덱스로 1초 미만으로",
    group: "전세사기 지원관리시스템",
    summary: "약 7만 건 접수 목록 조회의 CUBRID 실행계획에서 순차 스캔과 별도 정렬을 확인하고, 등치 → 범위·정렬 → 필터 순서의 복합 인덱스로 53초를 1초 미만으로 줄인 기록. 플랜 그림·인덱스 컬럼 순서를 A4 2장으로 정리했습니다.",
    date: "2026-03-04",
    Component: CubridIndexTuningDoc,
  },
  {
    slug: "server-monitoring-ssh",
    sources: ["jsch-to-mina-sshd"],
    title: "월말 수기 점검을 SSH 주기 수집으로 — JSch에서 MINA SSHD로",
    group: "전세사기 지원관리시스템",
    summary: "월말 수기 서버 점검을 WAS의 SSH 4시간 주기 수집 화면으로 자동화하고, 운영 WEB 서버와의 암호화 협상 실패를 MINA SSHD 교체로 푼 기록. 수집 구조도·단계별 구현 선택을 A4 3장으로 정리했습니다.",
    date: "2026-01-05",
    Component: ServerMonitoringSshDoc,
  },
];

/** 포트폴리오 프로젝트(projects.js slug)와 릴리스 분류의 연결. 홈 프로젝트 카드에 문서 종이 묶음을 붙일 때 씁니다 */
export const projectReleaseGroups = {
  "jeonse-support-system": "전세사기 지원관리시스템",
  "lgu-billing-gw": "LGU+ 빌링 GW",
  "cloudxper-billing": "CloudXper 고도화",
};

/** 프로젝트 slug로 그 프로젝트의 릴리스 문서들을 찾습니다. 종이 번호(배열 순서 + 1)도 함께 돌려줍니다 */
export const getReleasesForProject = (projectSlug) =>
  releases
    .map((doc, index) => ({ doc, no: index + 1 }))
    .filter(({ doc }) => doc.group === projectReleaseGroups[projectSlug]);

/** 블로그 글 slug로 그 글을 바탕으로 만든 릴리스 문서를 찾습니다. 없으면 undefined */
export const findReleaseBySource = (postSlug) => releases.find((doc) => doc.sources?.includes(postSlug));

export default releases;
