// 프로젝트 상세의 '문제 해결 사례' 정보.
// 사례는 projects.js achievements의 앞에서부터 순서대로 대응하며, 상세에서는 #case-1, #case-2 … 로 이동할 수 있습니다.
// 노선도(홈)는 사례가 있는 성과에만 상세 사례 링크를 붙입니다.

/** 전세사기 피해자 지원관리시스템 상세의 사례 제목과 발생한 문제 */
export const jeonseCases = [
  {
    title: "보안 취약점과 망간 연계 SQL 개선",
    problem: ["CodeRay 검출 항목과 웹 취약점 점검에 대한 조치가 필요했습니다.", "코드를 수정한 뒤에도 기존 화면 동작과 망간 연계 데이터가 유지되는지 확인해야 했습니다."],
  },
  {
    title: "53초가 걸리던 접수 목록 조회 개선",
    problem: ["운영 행정망의 접수 목록 조회에 53초가 걸렸습니다.", "담당자가 업무 데이터를 확인할 때마다 대기 시간이 발생해 조회 성능 개선이 필요했습니다."],
  },
  {
    title: "수동 서버 점검을 주기 수집 화면으로 전환",
    problem: ["서버마다 접속해 사용량을 확인하고, 월말 보고 자료를 수기로 정리해야 했습니다.", "SSH 수집을 구현하는 과정에서는 JSch와 대상 서버 간 암호화 알고리즘 협상이 실패했습니다."],
  },
];

/**
 * 상세 화면에 사례 글이 있는 성과 수를 돌려줍니다.
 * @param {object} project 프로젝트 정보
 * @returns {number} 앞에서부터 사례가 있는 성과 수
 */
export function projectCaseCount(project) {
  if (project.slug === "jeonse-support-system") return jeonseCases.length;
  return project.companyId === "abacus" ? project.achievements.length : 0;
}
