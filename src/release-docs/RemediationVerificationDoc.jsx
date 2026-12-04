/**
 * 릴리스 문서 — 취약점 조치를 Claude와 검토하고 검증한 과정 (전세사기 지원관리시스템)
 * 블로그 글 claude-assisted-security-remediation의 내용을 A4 2장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 작업 흐름 8단계, 유형별 분류
 *   2장: 검증 4단계, 역할 구분, 결과를 읽는 법, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box } from "./DocDiagram";

const TOTAL = 2;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>전세사기 지원관리시스템 · 조치 검증 과정</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

const STEPS = [
  ["CodeRay 결과 확인", "파일·코드 위치"],
  ["유형·패턴별 분류", "원인·수정 방향이 같은 것", "soft"],
  ["코드 발췌·세션 전달", "유형별로 세션 분리"],
  ["분석 결과 검토", "조치 방향 정리"],
  ["그룹별 수정·디버깅", "패턴 단위로"],
  ["브라우저 확인", "Claude와 화면 이동"],
  ["재테스트·데이터 대조", "직접 · AS-IS 비교", "accent"],
  ["반영 판단", "이상 없을 때만"],
];

/** 8단계 흐름: 위 줄 왼→오, 아래 줄 오→왼 */
function Flow() {
  return (
    <svg viewBox="0 0 640 200" role="img" aria-label="취약점 조치 작업 흐름 8단계">
      <ArrowDefs />
      {STEPS.map(([title, sub, tone], index) => {
        const row = Math.floor(index / 4);
        const col = row === 0 ? index : 7 - index;
        return <Box key={title} x={col * 164} y={6 + row * 112} w={148} h={70} tone={tone} lines={[`${index + 1}. ${title}`, sub]} />;
      })}
      <Arrow d="M148 41 H162" />
      <Arrow d="M312 41 H326" />
      <Arrow d="M476 41 H490" />
      <Arrow d="M566 76 V116" />
      <Arrow d="M492 153 H478" />
      <Arrow d="M328 153 H314" />
      <Arrow d="M164 153 H150" />
    </svg>
  );
}

export default function RemediationVerificationDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · SAST · Claude · Verification</p>
        <h2 className="rdoc-title">취약점을 유형별로 나눠 Claude와 검토하고, 화면·데이터로 검증하다</h2>
        <p className="rdoc-lead">
          CodeRay 검출 결과를 유형별로 나누고 관련 코드를 발췌해 Claude 세션별로 분석·조치안을 검토했습니다.
          AI의 분석을 확정된 사실로 받지 않고, 브라우저 확인 → 직접 재테스트 → AS-IS 데이터 대조를 거친 뒤에만 반영했습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>SAST 검출</span><strong>358 → 4건</strong><em>전체 보안 조치의 결과</em></div>
          <div><span>별도 점검</span><strong>웹 16 · SQLi 14</strong><em>계정 설정 17건 암호화</em></div>
          <div className="is-key"><span>반영 기준</span><strong>검증 4단계</strong><em>화면 · 재테스트 · 데이터</em></div>
        </div>

        <h3 className="rdoc-h">1. 작업 흐름 — 분류에서 반영 판단까지</h3>
        <figure className="rdoc-figure">
          <Flow />
          <figcaption>세션끼리 자동으로 작업을 넘기는 시스템을 만든 것은 아닙니다. 코드와 분석 내용을 전달하고 조치 방향을 정하는 일은 직접 했습니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 시작점은 프롬프트가 아니라 결과 분류</h3>
        <p>같은 CWE 번호라도 실제로 어떤 흐름에서 쓰이는지에 따라 답이 달랐습니다. 일반 문자열 출력과 에디터 HTML 출력은 같은 방식으로 처리할 수 없었습니다.</p>
        <table className="rdoc-table">
          <thead><tr><th>분류</th><th>검토한 맥락</th></tr></thead>
          <tbody>
            <tr><td>JSP 출력의 XSS 위험</td><td>출력 위치, 값의 출처, HTML 서식 유지 필요 여부</td></tr>
            <tr><td>부적절한 예외 처리</td><td>catch의 책임, 실패 전달 방식, 호출자의 기대 동작</td></tr>
            <tr><td>공통 null 처리</td><td>공통 유틸과 호출부의 반환값 사용 방식</td></tr>
            <tr><td>미사용·샘플 코드</td><td>실제 진입점과 참조 관계</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">모든 유형에 같은 프롬프트나 같은 수정 방식을 적용했다는 뜻이 아닙니다. 유형별 조치 내용은 「시큐어코딩 CWE 조치」 문서에 정리했습니다.</p>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. 검증 — 화면이 정상인 것과 데이터가 빠짐없는 것은 다르다</h3>
        <ol className="rdoc-chain" aria-label="검증 4단계">
          <li><span>1</span><strong>Claude와 브라우저 확인</strong><em>화면 이동·동작 확인</em></li>
          <li><span>2</span><strong>직접 재테스트</strong><em>수정 기능 다시 사용</em></li>
          <li><span>3</span><strong>AS-IS 데이터 대조</strong><em>DB 누락 여부</em></li>
          <li className="is-key"><span>4</span><strong>반영 판단</strong><em>이상 없을 때만</em></li>
        </ol>
        <p>Claude의 Chrome 확장으로 화면을 함께 보며 기능 흐름을 확인했지만, 거기서 검증을 끝내지 않았습니다. 다시 직접 테스트하고, AS-IS 데이터와 비교해 DB에 빠진 데이터가 없는지 확인했습니다. 브라우저 테스트 전체를 자동화했다는 뜻은 아닙니다.</p>

        <h3 className="rdoc-h">4. 역할 구분 — AI가 한 일, 내가 판단한 일</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>구분</th><th>역할</th></tr></thead>
          <tbody>
            <tr><td>Claude 활용</td><td>관련 코드 분석, 조치안 검토, 구현·디버깅, 브라우저 동작 확인</td></tr>
            <tr className="is-key"><td>직접 수행</td><td>검출 결과 분류, 코드 발췌·전달, 분석 결과 검토, 그룹별 수정 진행, 재테스트·데이터 대조, 반영 여부 판단</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">5. 결과를 읽는 법</h3>
        <table className="rdoc-table">
          <thead><tr><th>지표</th><th>값</th><th>주의</th></tr></thead>
          <tbody>
            <tr><td>CodeRay SAST 검출</td><td>358 → 4건</td><td>AI만의 효과가 아니라 전체 보안 조치의 결과</td></tr>
            <tr><td>웹 취약점 · SQL Injection</td><td>16건 · 14건 조치</td><td>점검 항목이 달라 합산하지 않음</td></tr>
            <tr><td>계정 설정 암호화</td><td>4개 환경 17건</td><td>검출 감소를 모든 보안 문제의 해소로 보지 않음</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">6. 배운 점과 다음에 보완할 점</h3>
        <ul className="rdoc-list">
          <li>작업을 나누는 기준이 AI 활용의 출발점이었다. 같은 원인끼리 묶어야 검토의 초점이 분명해졌다.</li>
          <li>세션 분리와 검증은 함께 가야 한다. 실제로 어떤 검사를 통과했는지 설명할 수 있어야 변경을 믿을 수 있다.</li>
          <li>다음에는 유형별 원인·선택한 조치·재검사 결과를 짧은 공통 양식으로 남기고, 반복한 검증 중 자동화할 부분을 검토하겠다. (후속 개선 방향)</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「취약점을 유형별로 나누고 Claude와 검토하기」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
