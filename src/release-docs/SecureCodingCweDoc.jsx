/**
 * 릴리스 문서 — CodeRay SAST 검출을 CWE 패턴별로 묶어 조치 (전세사기 지원관리시스템)
 * 블로그 글 cwe-79·cwe-476·cwe-209·cwe-330-489·cwe-615 다섯 편을 A4 3장 하나로 합친 문서입니다.
 *   1장: 개요·성과, 검출 위치가 아니라 근원으로 묶는 접근, CWE 지도
 *   2장: CWE-79 출력 컨텍스트별 조치, CWE-476 근원 한 곳 수정
 *   3장: CWE-209 고정 문구 원칙, 지우는 조치(CWE-330·489·497·615), 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글 다섯 편을 A4 문서 하나로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>전세사기 지원관리시스템 · 시큐어코딩 CWE 조치</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

export default function SecureCodingCweDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · SAST · CodeRay · CWE</p>
        <h2 className="rdoc-title">검출 358건을 CWE 패턴별로 묶어 근원부터 고치다</h2>
        <p className="rdoc-lead">
          eGovFrame·Spring MVC·JSP 레거시 시스템에서 정적 분석 도구 CodeRay가 검출한 결함을 위치별로 고치지 않고,
          원인이 같은 것끼리 묶어 패턴마다 표준 조치를 정했습니다. 쓰지 않는 코드는 고치지 않고 근거를 남겨 지웠습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>SAST 검출</span><strong>358 → 4건</strong><em>CodeRay 기준</em></div>
          <div><span>별도 점검</span><strong>웹 16 · SQLi 14</strong><em>웹 취약점 · SQL Injection</em></div>
          <div className="is-key"><span>조치 방식</span><strong>패턴별 표준화</strong><em>근원 수정 · 삭제 · 원칙 통일</em></div>
        </div>
        <p className="rdoc-note">서로 다른 점검 항목의 수치는 합산하지 않습니다. 정적 분석 검출 감소를 모든 보안 문제의 해소로 보지 않습니다.</p>

        <h3 className="rdoc-h">1. 접근 — 검출 200건은 문제 200개가 아니다</h3>
        <ol className="rdoc-chain" aria-label="조치 접근 순서">
          <li><span>1</span><strong>검출 목록</strong><em>라인 단위로 찍힘</em></li>
          <li><span>2</span><strong>패턴 분류</strong><em>원인·수정 방향이 같은 것끼리</em></li>
          <li><span>3</span><strong>근원 찾기</strong><em>공통 유틸·공통 템플릿·죽은 코드</em></li>
          <li className="is-key"><span>4</span><strong>표준 조치</strong><em>패턴마다 한 가지 방식</em></li>
        </ol>

        <h3 className="rdoc-h">2. CWE 지도 — 무엇이 어디서 나왔나</h3>
        <table className="rdoc-table">
          <thead><tr><th>CWE</th><th>검출 규모</th><th>근원</th><th>표준 조치</th></tr></thead>
          <tbody>
            <tr><td>79 XSS</td><td>200여 건</td><td>JSP raw EL 출력, 에러 페이지, 미사용 샘플 JSP</td><td>출력 컨텍스트별 escape, 출력 통로 단일화, 삭제</td></tr>
            <tr><td>476 NULL 역참조</td><td>20여 건</td><td>공통 치환 메서드 하나, null 반환 API</td><td>근원 메서드 가드, non-null API·예외 계약</td></tr>
            <tr><td>209 오류 메시지 노출</td><td>25여 건</td><td>예외 원문을 로그·응답·DB 이력에 조립</td><td>고정 문구 + throwable 인자</td></tr>
            <tr><td>330 · 489 · 497</td><td>수십 건</td><td>벤더 모듈 잔재, 진단·테스트 화면, 테스트 컨트롤러</td><td>미사용 증명 후 삭제</td></tr>
            <tr><td>615 주석 민감정보</td><td>—</td><td>주석 처리한 옛 인증 코드·테스트 main()</td><td>라인 삭제 (이력은 Git)</td></tr>
          </tbody>
        </table>

        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 120" role="img" aria-label="조치 방식 세 갈래: 근원 수정, 원칙 통일, 삭제">
            <ArrowDefs />
            <Box x={230} y={4} w={180} h={44} tone="accent" lines={["패턴별 분류 결과"]} />
            <Box x={0} y={76} w={190} h={40} lines={["근원 한 곳 수정 (476)"]} />
            <Box x={225} y={76} w={190} h={40} lines={["원칙 하나로 통일 (79 · 209)"]} />
            <Box x={450} y={76} w={190} h={40} tone="soft" lines={["증명 후 삭제 (330 · 489 · 615)"]} />
            <Arrow d="M280 48 L120 74" />
            <Arrow d="M320 48 V74" />
            <Arrow d="M360 48 L520 74" />
          </svg>
        </figure>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. CWE-79 — 방어는 출력 컨텍스트에서 완성된다</h3>
        <p>이 시스템은 서블릿 필터가 특수문자를 HTML 엔티티로 인코딩해 저장하는 입력 방어가 이미 있었습니다. 문제는 출력이었습니다. 필터를 거치지 않는 값(예외 메시지, 내부 조회 값, 외부 연동 리턴값)은 보호받지 못했습니다.</p>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 110" role="img" aria-label="입력 필터와 출력 escape의 역할 분담">
            <ArrowDefs />
            <Box x={0} y={30} w={120} h={50} lines={["요청 파라미터"]} />
            <Arrow d="M120 55 H160" />
            <Box x={162} y={30} w={130} h={50} lines={["입력 필터", "엔티티 인코딩"]} />
            <Arrow d="M292 55 H330" />
            <Cylinder x={332} y={22} w={100} h={66} lines={["DB"]} />
            <Arrow d="M432 55 H470" />
            <Box x={472} y={22} w={168} h={66} tone="accent" lines={["JSP 출력", "디코딩 → c:out 재escape"]} />
            <text x={300} y={106} textAnchor="middle" fontSize="11" fill="#444">입력 인코딩과 출력 escape가 각자 자기 계층의 계약을 지켜야 전체가 안전하다</text>
          </svg>
        </figure>
        <table className="rdoc-table">
          <thead><tr><th>패턴</th><th>조치</th><th>비고</th></tr></thead>
          <tbody>
            <tr><td>HTML 본문 raw EL (가장 많음)</td><td><code>c:out</code> 래핑</td><td>마스킹 함수 출력도 포함 — 마스킹은 escape가 아님</td></tr>
            <tr><td>인코딩 저장값</td><td>디코딩 + <code>c:out</code> 재escape</td><td>깨진 문자(&amp;lt;)와 XSS를 함께 해결</td></tr>
            <tr><td>HTML 반환 서버 함수</td><td>전용 rawHtml 커스텀 태그</td><td>raw 출력 지점을 한 곳으로. 값 정화는 별도 확인</td></tr>
            <tr><td>에러 페이지 예외 메시지</td><td><code>c:out</code> 래핑</td><td>점검 사각지대. 원문 노출은 CWE-209로 따로</td></tr>
            <tr><td>미사용 샘플·테스트 JSP</td><td>파일 삭제 (40여 건)</td><td>진입 경로가 없음을 확인 후</td></tr>
            <tr><td>에디터 HTML 본문</td><td>Jsoup 서버 필터 + rawHtml 통로</td><td>필터링과 출력 통로의 역할 구분</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">4. CWE-476 — 검출 15건의 근원은 메서드 하나</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 130" role="img" aria-label="호출부 15곳이 하나의 공통 치환 메서드를 가리킨다">
            <ArrowDefs />
            {[0, 1, 2, 3, 4].map((index) => (
              <g key={index}>
                <rect x={0} y={4 + index * 24} width={150} height={18} rx="3" fill="#fff" stroke="#111" />
                <text x={75} y={17 + index * 24} textAnchor="middle" fontSize="10" fill="#111">{index === 4 ? "… 호출부 15곳" : `화면 입력 정제 ${index + 1}`}</text>
                <Arrow d={`M150 ${13 + index * 24} L300 64`} />
              </g>
            ))}
            <Box x={302} y={34} w={180} h={60} tone="accent" lines={["공통 replace()", "입구에서 null 가드"]} />
            <text x={562} y={60} textAnchor="middle" fontSize="12" fontWeight="700" fill="#111">15건 일괄 해소</text>
            <text x={562} y={78} textAnchor="middle" fontSize="10" fill="#444">방어 코드 복제 없음</text>
          </svg>
        </figure>
        <p className="rdoc-note">null을 반환하던 내부 메서드는 예외 throw로 계약을 바꿔 호출부를 고치지 않고 4건을 해소했고, <code>System.getProperty("line.separator")</code>는 <code>System.lineSeparator()</code>로 바꿨습니다. 빈 문자열 정책은 별도 검증이 필요합니다.</p>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">5. CWE-209 — 원칙 하나로 25여 건을 정리</h3>
        <p><strong>사람에게 보이는 메시지는 고정 문구, 예외 상세는 throwable 인자로만.</strong> 유형이 네 가지여도 원칙이 하나라 한 방향으로 정리됐습니다.</p>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>유형</th><th>Before</th><th>After</th></tr></thead>
          <tbody>
            <tr><td>로그 조립</td><td><code>error("[" + e.getClass() + "] " + e.getMessage())</code></td><td><code>error("데이터 처리 중 오류", e)</code></td></tr>
            <tr><td>표준출력</td><td><code>e.printStackTrace()</code></td><td>로거로 throwable 전달</td></tr>
            <tr><td>DB 이력</td><td>이력에 <code>ex.getMessage()</code> 저장</td><td>고정 메시지만 저장</td></tr>
            <tr><td>예외 전파</td><td><code>new SQLException(ie.getMessage())</code></td><td>고정 문구 + cause 체인</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">throwable 인자는 원인 보존용이지 민감정보를 지워 주지 않습니다. 로그 접근 권한·보관 기간·마스킹은 따로 확인해야 합니다.</p>

        <h3 className="rdoc-h">6. 지우는 것도 조치 — CWE-330 · 489 · 497 · 615</h3>
        <p>벤더 인증 모듈의 <code>Math.random()</code>, 시스템 프로퍼티를 덤프하는 진단 JSP, 배포 대상에 남은 테스트 컨트롤러, 주석 속 옛 인증 URL·하드코딩 password. 고치는 대신 쓰지 않음을 증명하고 지웠습니다.</p>
        <ol className="rdoc-chain" aria-label="삭제 전 확인 절차">
          <li><span>1</span><strong>진입점 역추적</strong><em>매핑·화면·include</em></li>
          <li><span>2</span><strong>참조 전수검색</strong><em>활성 화면 참조 0건</em></li>
          <li><span>3</span><strong>대체재 확인</strong><em>실서비스는 SecureRandom</em></li>
          <li className="is-key"><span>4</span><strong>삭제 + 사유 기록</strong><em>감리 대응 근거</em></li>
        </ol>
        <p className="rdoc-note">파일 하나를 지우면 그 안의 검출 여러 건이 함께 사라져 건수 대비 효율이 가장 높았습니다. 실제 비밀번호·키가 주석에 있었다면 삭제와 별개로 폐기·교체가 필요합니다.</p>

        <h3 className="rdoc-h">7. 배운 점</h3>
        <ul className="rdoc-list">
          <li>정적 분석의 검출 단위는 라인이지만 결함의 단위는 설계다. 근원별로 다시 묶는 일이 조치의 절반이었다.</li>
          <li>escape는 컨텍스트가 결정한다. 같은 XSS 지적이라도 HTML 본문·에디터 본문·인코딩 값의 답이 다르다.</li>
          <li>null 가드보다 null이 나올 수 없게 만드는 것(non-null API, 예외 계약)이 낫다.</li>
          <li>취약점의 상당수는 잘못 짠 코드가 아니라 지웠어야 할 코드에서 나온다. 단, 근거 없는 삭제는 장애로 이어진다.</li>
          <li>도구 결과를 그대로 따르지 않고 맥락을 판단해 조치·제외를 구분하고 사유를 남기는 것까지가 조치다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 CWE-79 · CWE-476 · CWE-209 · CWE-330·489 · CWE-615 다섯 편을 A4 문서 하나로 재구성 (예시 코드는 일반화)</p>
      </article>
    </>
  );
}
