/**
 * 릴리스 문서 — CUBRID 실행계획 분석과 복합 인덱스 설계 (전세사기 지원관리시스템)
 * 블로그 글 cubrid-query-plan-index-tuning의 내용을 A4 2장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 진단(sscan + 별도 정렬), 인덱스 컬럼 순서 결정
 *   2장: 조건절 보충 패턴, 결과(iscan), 배운 점
 * SQL·테이블·인덱스·플랜은 원리를 설명하려고 재구성한 예제입니다. (원문과 같음)
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 2;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>전세사기 지원관리시스템 · CUBRID 인덱스 튜닝</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

/** 인덱스 컬럼 한 칸 */
function IndexCell({ x, w, name, role, tone }) {
  const fill = tone === "accent" ? "#111" : tone === "soft" ? "#e5e5e5" : "#fff";
  const ink = tone === "accent" ? "#fff" : "#111";
  return (
    <g>
      <rect x={x} y={20} width={w} height={44} fill={fill} stroke="#111" strokeWidth="1.5" />
      <text x={x + w / 2} y={47} textAnchor="middle" fontSize="12" fontWeight="700" fill={ink}>{name}</text>
      <text x={x + w / 2} y={86} textAnchor="middle" fontSize="11" fill="#444">{role}</text>
    </g>
  );
}

export default function CubridIndexTuningDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · CUBRID · Query Plan · Index</p>
        <h2 className="rdoc-title">53초짜리 목록 조회를 실행계획과 복합 인덱스로 1초 미만으로</h2>
        <p className="rdoc-lead">
          약 7만 건의 접수 목록 조회가 53초 걸렸습니다. CUBRID Manager의 쿼리 플랜에서 데이터를 읽는 방식과 정렬 비용을 확인하고,
          등치 → 범위·정렬 → 필터 순서의 복합 인덱스를 적용해 1초 미만으로 줄였습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>개선 전</span><strong>53초</strong><em>약 7만 건 목록</em></div>
          <div><span>개선 후</span><strong>1초 미만</strong><em>실행계획 분석 + 인덱스</em></div>
          <div className="is-key"><span>이후 월간 점검</span><strong>Slow Query 0건</strong><em>이 화면 기준</em></div>
        </div>
        <p className="rdoc-note">아래 SQL·테이블명·컬럼명·인덱스·플랜은 원리를 설명하려고 재구성한 예제이며 실제 운영 SQL이나 실행계획 원본이 아닙니다.</p>

        <h3 className="rdoc-h">1. 진단 — 전부 읽고, 거르고, 따로 정렬했다</h3>
        <pre className="rdoc-code">{`SELECT rcpt_no, rcpt_status, apply_nm, area_cd, reg_dt
  FROM rcpt_list
 WHERE del_yn = 'N' AND area_cd = ? AND rcpt_status = ?
   AND reg_dt BETWEEN ? AND ?
 ORDER BY reg_dt DESC, rcpt_no DESC`}</pre>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 120" role="img" aria-label="AS-IS 플랜: 순차 스캔 후 필터, 별도 정렬">
            <ArrowDefs />
            <Cylinder x={0} y={22} w={120} h={76} lines={["rcpt_list", "약 7만 건"]} />
            <Arrow d="M120 60 H170" />
            <Box x={172} y={30} w={130} h={60} lines={["sscan", "처음부터 끝까지"]} />
            <Arrow d="M302 60 H350" />
            <Box x={352} y={30} w={120} h={60} lines={["filter", "조건 4개"]} />
            <Arrow d="M472 60 H518" />
            <Box x={520} y={30} w={120} h={60} tone="accent" lines={["temp(order by)", "별도 정렬"]} />
          </svg>
          <figcaption>sscan은 순차 스캔, iscan은 인덱스 스캔입니다. 필요한 범위만 읽게 하고 별도 정렬도 줄일 수 있는지를 함께 살폈습니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 인덱스 설계 — 컬럼 나열이 아니라 순서 결정</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 100" role="img" aria-label="복합 인덱스 컬럼 순서: area_cd, rcpt_status, reg_dt DESC, rcpt_no DESC, del_yn">
            <IndexCell x={0} w={120} name="area_cd" role="등치 =" tone="accent" />
            <IndexCell x={120} w={130} name="rcpt_status" role="등치 =" tone="accent" />
            <IndexCell x={250} w={140} name="reg_dt DESC" role="범위 + 정렬" tone="soft" />
            <IndexCell x={390} w={140} name="rcpt_no DESC" role="정렬 보조" tone="soft" />
            <IndexCell x={530} w={110} name="del_yn" role="키 필터" />
          </svg>
        </figure>
        <table className="rdoc-table">
          <thead><tr><th>기준</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td>등치를 앞, 범위를 뒤</td><td>선두부터 좁혀 들어가므로 <code>=</code> 조건이 범위를 점으로 줄이고, <code>BETWEEN</code>은 연속 구간을 읽게 함</td></tr>
            <tr><td>분포를 본다</td><td>del_yn은 값이 Y/N 둘이고 대부분 N(예제 가정) → 단독 선두 대신 뒤쪽 키 필터로</td></tr>
            <tr><td>ORDER BY까지</td><td>정렬 컬럼이 인덱스 순서와 이어지면 <code>temp(order by)</code>가 사라짐. 정렬 생략은 플랜에서 확인</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">예제 SELECT의 apply_nm은 인덱스에 없어 커버링 인덱스라고 부를 수 없습니다.</p>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. 함께 볼 조건절 — 인덱스를 살리고 죽이는 습관</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>패턴</th><th>불리한 쓰기</th><th>권장 쓰기</th></tr></thead>
          <tbody>
            <tr><td>컬럼 가공</td><td><code>TO_CHAR(reg_dt,'YYYYMMDD') = ?</code></td><td><code>reg_dt &gt;= ? AND reg_dt &lt; ?</code> (파라미터 쪽을 범위로)</td></tr>
            <tr><td>선행 와일드카드</td><td><code>LIKE '%' || ? || '%'</code></td><td><code>LIKE ? || '%'</code> — 검색 의미가 달라지므로 업무 확인</td></tr>
            <tr><td>통계 정보</td><td>오래된 통계</td><td><code>UPDATE STATISTICS ON rcpt_list;</code> (예시)</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">이 패턴들을 실제로 바꿔 53초를 줄였다는 뜻이 아닙니다. 인덱스 설계와 함께 검토할 보충 예제입니다. 함수 기반 인덱스 등 예외도 있어 모든 환경에서 인덱스를 무력화한다고 일반화하지 않습니다.</p>

        <h3 className="rdoc-h">4. 결과 — iscan으로 필요한 범위만</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 110" role="img" aria-label="TO-BE 플랜: 인덱스 스캔으로 바로 결과">
            <ArrowDefs />
            <Box x={0} y={26} w={180} h={60} tone="accent" lines={["iscan", "ix_rcpt_list_01"]} />
            <Arrow d="M180 56 H260" label="인덱스 순서 그대로" lx={220} ly={48} />
            <Box x={262} y={26} w={160} h={60} lines={["결과", "정렬 작업 없음"]} />
            <text x={530} y={52} textAnchor="middle" fontSize="13" fontWeight="700" fill="#111">53초 → 1초 미만</text>
            <text x={530} y={72} textAnchor="middle" fontSize="11" fill="#444">이후 Slow Query 0건</text>
          </svg>
        </figure>
        <pre className="rdoc-code">{`CREATE INDEX ix_rcpt_list_01
    ON rcpt_list (area_cd, rcpt_status, reg_dt DESC, rcpt_no DESC, del_yn);`}</pre>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 84" role="img" aria-label="결과 막대: 53초에서 1초 미만">
            {[["개선 전", "53초", 480, "#777"], ["개선 후", "1초 미만", 8, "#111"]].map(([label, value, width, color], index) => (
              <g key={label}>
                <text x={0} y={30 + index * 42} fontSize="12" fill="#111">{label}</text>
                <rect x={90} y={16 + index * 42} width={width} height={20} fill={color} />
                <text x={100 + width} y={31 + index * 42} fontSize="12" fontWeight="700" fill="#111">{value}</text>
              </g>
            ))}
          </svg>
        </figure>

        <h3 className="rdoc-h">5. 배운 점</h3>
        <ul className="rdoc-list">
          <li>튜닝은 플랜을 여는 데서 시작한다. 비용이 읽기인지 정렬인지부터 확인해야 지점이 좁혀진다.</li>
          <li>인덱스 설계는 순서 결정이다. 등치 → 범위 → 정렬 배치와 분포·정렬 방향을 실행계획과 응답 시간으로 확인한다.</li>
          <li>인덱스는 공짜가 아니다. INSERT/UPDATE마다 갱신되므로 쓰기 비용과 크기도 본다.</li>
          <li>인덱스 설계와 조건절 작성 규칙은 세트로 다녀야 한다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「53초짜리 목록 조회 — CUBRID 실행계획 분석과 복합 인덱스 설계」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
