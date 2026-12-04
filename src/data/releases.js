/**
 * 릴리스(/release) 화면에 올릴 문서 목록입니다.
 * 블로그 글(src/posts/*.md)과는 따로 관리합니다. 앞으로 문서마다 A4 크기 웹페이지를 만들어 연결할 예정입니다.
 *
 * 항목 모양 (예시)
 *   { slug: "redis-permission-cache", title: "문서 제목", group: "CloudXper 고도화", summary: "미리보기 요약", date: "2026-12-04" }
 *   - group은 releaseGroups 중 하나여야 합니다.
 *   - 배열 순서가 종이 번호 순서(01, 02, …)입니다.
 *   - Component: 열기 팝업에 그릴 A4 문서 컴포넌트(src/release-docs/). 없으면 제목·요약만 있는 빈 종이를 보여 줍니다.
 */
import RedisPermissionCacheDoc from "../release-docs/RedisPermissionCacheDoc";
import BillingInQueryDoc from "../release-docs/BillingInQueryDoc";
import KafkaGwIntegrityDoc from "../release-docs/KafkaGwIntegrityDoc";
import GwDailyReportDoc from "../release-docs/GwDailyReportDoc";
export const releaseGroups = ["전세사기 지원관리시스템", "LGU+ 빌링 GW", "CloudXper 고도화", "기업 면접 준비"];

const releases = [
  {
    slug: "redis-permission-cache",
    title: "전체 권한 목록을 캐시가 없을 때만 받아 Redis에 담다",
    group: "CloudXper 고도화",
    summary: "전체 권한 목록을 DB 적재 대신 Redis 캐시(TTL 12시간)로 바꿔 로그인 권한 조회를 10분 이상에서 5초 이내로 줄인 기록. 구조도·Redis 저장 구조·한계를 A4 4장으로 정리했습니다.",
    date: "2025-01-07",
    Component: RedisPermissionCacheDoc,
  },
  {
    slug: "billing-in-query",
    title: "선택한 키를 IN 조건으로 한 번에 넘겨 청구 목록 조회를 줄이다",
    group: "CloudXper 고도화",
    summary: "유저 권한 → 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹으로 내려가는 화면에서, 키마다 반복하던 select를 단계마다 IN 조회 1번으로 바꿔 약 10초를 3초 이내로 줄인 기록. 화면 구조·AS-IS/TO-BE·한계를 A4 3장으로 정리했습니다.",
    date: "2024-11-27",
    Component: BillingInQueryDoc,
  },
  {
    slug: "kafka-gw-integrity",
    title: "쪼개진 원천 테이블과 달라진 PK 사이에서 데이터 정합성을 지키다",
    group: "LGU+ 빌링 GW",
    summary: "발행 측 차세대 전환으로 달라진 PK·컬럼을 GW가 변환해 구독 파트 테이블에 반영한 구조와, 오류 원인 네 갈래·주간 연동 오류 약 70건 → 5건 수준의 운영 기록. 연동 흐름도·소스 구조·메타데이터를 A4 3장으로 정리했습니다.",
    date: "2025-02-10",
    Component: KafkaGwIntegrityDoc,
  },
  {
    slug: "gw-daily-error-report",
    title: "연동 오류를 담당자의 조치로 연결하는 일일 메일 보고 체계",
    group: "LGU+ 빌링 GW",
    summary: "GW 미처리 오류를 파트별 표로 정리해 운영자에게 매일 메일로 보내고 PL·PM을 참조에 넣어, 운영 데이터 판단은 담당 파트에 두면서 조치로 이어지게 한 방식. 보고 흐름·역할 구분·재발행 대응을 A4 3장으로 정리했습니다.",
    date: "2025-02-10",
    Component: GwDailyReportDoc,
  },
];

export default releases;
