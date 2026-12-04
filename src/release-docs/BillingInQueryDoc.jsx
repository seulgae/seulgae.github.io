/**
 * 릴리스 문서 — 청구 목록 단계별 조회 IN 조건 개선 (CloudXper 고도화)
 * 블로그 글 mybatis-builder-parallel-refactoring의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 화면 구조(부모 1 + 세부 3 + 결과), 단계별 조회 키
 *   2장: AS-IS 건별 반복 조회, 앱 계층을 먼저 손댄 이유, TO-BE IN 조회
 *   3장: 병렬 스트림, 결과, 한계, 지금 다시 한다면, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>CloudXper 고도화 · 청구 목록 단계별 조회</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

/** 화면 상단의 목록 상자 하나 (부모·세부1~3) */
function ScreenList({ x, title, sub, rows, active }) {
  return (
    <g>
      <rect x={x} y={10} width={142} height={118} rx="4" fill="#fff" stroke="#111" strokeWidth={active ? 2.4 : 1.5} />
      <rect x={x} y={10} width={142} height={26} rx="4" fill={active ? "#111" : "#f1f1f1"} stroke="#111" strokeWidth="1.5" />
      <text x={x + 71} y={28} textAnchor="middle" fontSize="12" fontWeight="700" fill={active ? "#fff" : "#111"}>{title}</text>
      {rows.map((row, index) => (
        <g key={row}>
          <rect x={x + 8} y={44 + index * 18} width={126} height={14} rx="2" fill={index === 1 ? "#ddd" : "#fafafa"} stroke="#bbb" />
          <text x={x + 14} y={55 + index * 18} fontSize="10" fill="#333">{index === 1 ? "✔ " : ""}{row}</text>
        </g>
      ))}
      <text x={x + 71} y={122} textAnchor="middle" fontSize="10" fill="#555">{sub}</text>
    </g>
  );
}

export default function BillingInQueryDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · MyBatis · IN 조건 · N+1</p>
        <h2 className="rdoc-title">선택한 키를 IN 조건으로 한 번에 넘겨 청구 목록 조회를 줄이다</h2>
        <p className="rdoc-lead">
          사용자 권한에서 청구 그룹 → 청구 상세 그룹 → 청구 세부 그룹으로 내려가는 화면에서, 선택한 키마다 반복하던 조회를
          단계마다 한 번의 IN 조회로 바꿔 응답을 약 10초에서 3초 이내로 줄였습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>개선 전</span><strong>약 10초</strong><em>키마다 select 반복</em></div>
          <div><span>개선 후</span><strong>3초 이내</strong><em>단계마다 IN 조회 1번</em></div>
          <div className="is-key"><span>단축</span><strong>약 70%</strong><em>API 응답 기준</em></div>
        </div>

        <h3 className="rdoc-h">1. 화면 구조 — 부모 목록 하나, 세부 목록 셋</h3>
        <p>위쪽에 목록 네 개가 차례로 놓이고, 아래 큰 영역에 마지막 단계의 청구 명단이 표시됩니다. 앞 목록에서 고른 항목이 다음 목록의 조회 조건이 됩니다.</p>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 276" role="img" aria-label="화면 구조: 유저 권한 목록, 상세 조회1, 상세 조회2, 상세 조회3, 아래 결과 명단">
            <ArrowDefs />
            <ScreenList x={4} title="유저 권한 목록" sub="부모 · Redis" rows={["권한 A", "권한 B", "권한 C"]} active />
            <ScreenList x={168} title="상세 조회 1" sub="청구 그룹" rows={["그룹 1", "그룹 2", "그룹 3"]} />
            <ScreenList x={332} title="상세 조회 2" sub="청구 상세 그룹" rows={["상세 1", "상세 2", "상세 3"]} />
            <ScreenList x={496} title="상세 조회 3" sub="청구 세부 그룹" rows={["세부 1", "세부 2", "세부 3"]} />
            <Arrow d="M146 70 H166" />
            <Arrow d="M310 70 H330" />
            <Arrow d="M474 70 H494" />
            <Arrow d="M567 128 V162" label="조회" lx={590} ly={150} />
            <rect x={40} y={166} width={560} height={104} fill="#fff" stroke="#111" strokeWidth="4" />
            <text x={320} y={190} textAnchor="middle" fontSize="12" fontWeight="700" fill="#111">청구 명단 (최종 결과)</text>
            {[0, 1, 2].map((row) => (
              <rect key={row} x={60} y={202 + row * 20} width={520} height={14} fill={row === 0 ? "#e5e5e5" : "#fafafa"} stroke="#ccc" />
            ))}
          </svg>
          <figcaption>실제 화면을 단순화한 그림입니다. 굵은 상자가 출발점(Redis에서 필터링한 사용자 권한)입니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 단계별 조회 — 앞에서 고른 키가 다음 조건</h3>
        <table className="rdoc-table">
          <thead><tr><th>화면</th><th>보여 주는 목록</th><th>조회 조건 (IN)</th><th>키가 오는 곳</th></tr></thead>
          <tbody>
            <tr><td>부모</td><td>유저 권한 목록</td><td>—</td><td>Redis (권한 코드로 필터링)</td></tr>
            <tr><td>상세 조회 1</td><td>청구 그룹</td><td>선택한 권한 키</td><td>Redis → 화면 선택</td></tr>
            <tr><td>상세 조회 2</td><td>청구 상세 그룹</td><td>선택한 청구 그룹 키</td><td>화면 선택</td></tr>
            <tr><td>상세 조회 3</td><td>청구 세부 그룹 (명단)</td><td>선택한 청구 상세 그룹 키</td><td>화면 선택</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">단계마다 조회 대상과 컬럼이 달라 쿼리를 단계별로 나눴습니다. 청구 그룹 정보는 우리 DB(MySQL)에서 관리했습니다.</p>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. AS-IS — 선택한 키마다 select를 반복했다</h3>
        <p>
          권한 데이터 1만 건 규모로 개발할 때는 정상이었습니다. 권한을 외부 OAuth 서버 API(요건 문서 기준 수십만~100만 건)에서 받게 되면서
          사용자가 가진 키가 많아졌고, 키마다 다음 목록을 하나씩 조회하는 구조(N+1)의 대기 시간이 직렬로 쌓여 약 10초가 걸렸습니다.
        </p>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 170" role="img" aria-label="AS-IS: 키 N개마다 쿼리를 한 번씩 차례로 보낸다">
            <ArrowDefs />
            <Box x={0} y={50} w={130} h={64} lines={["서비스 for문", "선택한 키 N개"]} />
            {[0, 1, 2, 3].map((index) => (
              <g key={index}>
                <Arrow d={`M130 ${66 + index * 10} C 200 ${20 + index * 40}, 220 ${20 + index * 40}, 300 ${24 + index * 38}`} />
                <rect x={302} y={12 + index * 38} width={150} height={26} rx="4" fill="#fff" stroke="#111" strokeWidth="1.2" />
                <text x={377} y={29 + index * 38} textAnchor="middle" fontSize="11" fill="#111">{index === 3 ? "… N번째 select" : `${index + 1}번째 select (키 1개)`}</text>
              </g>
            ))}
            <Cylinder x={510} y={44} w={120} h={76} lines={["MySQL", "왕복 N번"]} />
            <Arrow d="M452 82 H508" />
            <text x={377} y={166} textAnchor="middle" fontSize="11" fill="#444">앞 쿼리가 끝나야 다음 쿼리가 출발 → 대기 시간이 더해진다</text>
          </svg>
        </figure>

        <h3 className="rdoc-h">4. 왜 DB보다 애플리케이션을 먼저 손댔나</h3>
        <p>
          이전 프로젝트에서는 Oracle 실행계획으로 튜닝했지만, 이 프로젝트의 DB는 MySQL이었고 당시에는 MySQL 실행계획에 익숙하지 않았습니다.
          그래서 흐름을 직접 통제할 수 있는 애플리케이션 계층에서 호출 방식부터 바꿨습니다. <code>EXPLAIN</code>으로 인덱스를 함께 봤어야 했다는 점은 아쉽습니다.
        </p>

        <h3 className="rdoc-h">5. TO-BE — 단계마다 IN 조회 한 번</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 120" role="img" aria-label="TO-BE: 선택한 키 목록을 IN 조건으로 한 번에 보낸다">
            <ArrowDefs />
            <Box x={0} y={30} w={130} h={60} lines={["서비스", "선택한 키 목록"]} />
            <Arrow d="M130 60 H220" label="키 N개" lx={175} ly={52} />
            <Box x={222} y={22} w={220} h={76} tone="accent" lines={["select 1번", "WHERE key IN (…)", "MyBatis <foreach>"]} />
            <Arrow d="M442 60 H508" />
            <Cylinder x={510} y={22} w={120} h={76} lines={["MySQL", "왕복 1번"]} />
          </svg>
        </figure>
        <pre className="rdoc-code">{`<select id="selectSubGroupsByDetailGroupIds" resultType="BillingSubGroupModel">
  SELECT detail_group_id, sub_group_id, sub_group_name, amount
    FROM billing_sub_group
   WHERE detail_group_id IN
     <foreach collection="detailGroupIds" item="id" open="(" separator="," close=")">
       #{id}
     </foreach>
</select>`}</pre>
        <p className="rdoc-note">
          구조를 보여 주는 단순화 예시이며 실제 소스가 아닙니다. 세 단계 모두 같은 방식으로 앞 단계의 키를 IN 조건으로 넘겼습니다.
          첫 키가 DB 밖(Redis)에서 오기 때문에 DB 안의 JOIN 대신 키 목록을 넘기는 IN 조회를 골랐습니다.
        </p>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">6. 병렬 스트림 — 조회 결과 가공에 적용</h3>
        <p>조회 결과를 DTO로 바꾸는 단계에 <code>parallelStream()</code>을 적용했습니다. 병렬 스트림은 독립적인 작업을 여러 스레드에 나눠 처리하는 도구입니다.</p>
        <table className="rdoc-table">
          <thead><tr><th>작업 성격</th><th>예</th><th>효과</th></tr></thead>
          <tbody>
            <tr><td>CPU를 쓰는 작업</td><td>많은 건수를 DTO로 변환·그룹핑</td><td>코어 수 정도까지 단축</td></tr>
            <tr><td>기다리는 작업(I/O)</td><td>DB·API 호출 여러 번</td><td>대기를 겹쳐 단축, 풀·커넥션 한도에 제한</td></tr>
            <tr><td>효과 없음</td><td>데이터가 적음, 쿼리 1번이 대부분, 순서·공유 상태 의존</td><td>오히려 손해일 수 있음</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">7. 결과</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 84" role="img" aria-label="결과 막대: 개선 전 약 10초, 개선 후 3초 이내">
            {[["개선 전", "약 10초", 480, "#777"], ["개선 후", "3초 이내", 144, "#111"]].map(([label, value, width, color], index) => (
              <g key={label}>
                <text x={0} y={30 + index * 42} fontSize="12" fill="#111">{label}</text>
                <rect x={90} y={16 + index * 42} width={width} height={20} fill={color} />
                <text x={100 + width} y={31 + index * 42} fontSize="12" fontWeight="700" fill="#111">{value}</text>
              </g>
            ))}
          </svg>
          <figcaption>이 청구 목록 조회 API의 응답 시간입니다. IN 조회와 병렬 스트림의 효과를 따로 나눠 잰 기록은 없으며, 구조상 큰 몫은 N+1을 없앤 IN 조회로 봅니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">8. 한계</h3>
        <table className="rdoc-table">
          <thead><tr><th>한계</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td>IN 목록 크기</td><td>키가 수천~수만 개면 SQL이 길어지고 <code>max_allowed_packet</code> 한도에 걸릴 수 있음 → 청크로 나눔</td></tr>
            <tr><td>공용 풀</td><td>병렬 스트림은 <code>ForkJoinPool.commonPool()</code>을 함께 씀. 안에서 DB를 부르면 커넥션 경합</td></tr>
            <tr><td>트랜잭션</td><td><code>@Transactional</code>은 ThreadLocal 기반이라 워커 스레드에 전파되지 않음</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">9. 지금 다시 한다면</h3>
        <ol className="rdoc-list">
          <li>명단은 <code>LIMIT</code>으로 페이징한다.</li>
          <li>IN 조회는 유지하되 청크로 나누고, 키 컬럼 인덱스를 <code>EXPLAIN</code>으로 확인한다.</li>
          <li>병렬 스트림은 결과가 클 때의 가공에만 쓰고, DB 호출에는 붙이지 않는다.</li>
                  </ol>

        <h3 className="rdoc-h">10. 배운 점</h3>
        <ul className="rdoc-list">
          <li>데이터가 커지면 숨어 있던 왕복 비용이 드러난다. 운영 규모에 가까운 데이터로 검증해야 한다.</li>
          <li>호출 횟수를 줄이는 것이 먼저고, 병렬화는 그다음이다.</li>
          <li>키가 DB 밖에서 오면 IN, DB 안에 함께 있으면 JOIN이 자연스럽다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「청구 목록 조회 10초 → 3초 이내」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
