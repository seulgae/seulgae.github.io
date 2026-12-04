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
export const releaseGroups = ["전세사기 지원관리시스템", "LGU+ 빌링 GW", "CloudXper 고도화", "기업 면접 준비"];

const releases = [
  {
    slug: "redis-permission-cache",
    title: "전체 권한 목록을 캐시가 없을 때만 받아 Redis에 담다",
    group: "CloudXper 고도화",
    summary: "전체 권한 목록을 DB 적재 대신 Redis 캐시(TTL 12시간)로 바꿔 로그인 권한 조회를 10분 이상에서 5초 이내로 줄인 기록. 구조도·Redis 저장 구조·한계를 A4 3장으로 정리했습니다.",
    date: "2025-01-07",
    Component: RedisPermissionCacheDoc,
  },
];

export default releases;
