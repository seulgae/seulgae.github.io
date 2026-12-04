/**
 * 릴리스(/release) 화면에 올릴 문서 목록입니다.
 * 블로그 글(src/posts/*.md)과는 따로 관리합니다. 앞으로 문서마다 A4 크기 웹페이지를 만들어 연결할 예정입니다.
 *
 * 항목 모양 (예시)
 *   { slug: "redis-permission-cache", title: "문서 제목", group: "CloudXper 고도화", summary: "미리보기 요약", date: "2026-12-04" }
 *   - group은 releaseGroups 중 하나여야 합니다.
 *   - 배열 순서가 종이 번호 순서(01, 02, …)입니다.
 */
export const releaseGroups = ["전세사기 지원관리시스템", "LGU+ 빌링 GW", "CloudXper 고도화", "기업 면접 준비"];

const releases = [];

export default releases;
