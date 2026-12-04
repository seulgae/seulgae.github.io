/**
 * 릴리스 문서 — Kafka 서비스 도메인 GW 데이터 정합성 (LGU+ 빌링 GW)
 * 블로그 글 kafka-gw-data-integrity의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 배경(쪼개진 원천 테이블과 달라진 PK), 전체 연동 흐름
 *   2장: GW 소스 구조, 메타데이터 테이블, 중심키와 컬럼 매핑
 *   3장: 모니터링 상태, 오류 원인 네 갈래, 결과, 배운 점
 * 원문의 "인코딩 오류 95% 감소", "신규 실패율 5% 미만"은 원본 자료 확인 전이라 성과로 싣지 않았습니다.
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>LGU+ 빌링 GW · Kafka 데이터 정합성</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

export default function KafkaGwIntegrityDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · Kafka · GW · Data Integrity</p>
        <h2 className="rdoc-title">쪼개진 원천 테이블과 달라진 PK 사이에서 데이터 정합성을 지키다</h2>
        <p className="rdoc-lead">
          발행 측 차세대 전환으로 원천 테이블이 쪼개지고 PK가 달라지자, 중간에서 형상을 맞추는 GW로 구독 파트 테이블에 데이터를 반영했습니다.
          불일치 건을 식별·공유하는 운영 체계와 함께 주간 연동 오류를 약 70건 수준에서 5건 수준으로 줄였습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>개선 전</span><strong>주간 약 70건</strong><em>운영 중 파악한 어림값</em></div>
          <div><span>원인</span><strong>4갈래</strong><em>누락·순서·바이트·매핑</em></div>
          <div className="is-key"><span>개선 후</span><strong>주간 약 5건</strong><em>분석·공유·파트 조치</em></div>
        </div>

        <h3 className="rdoc-h">1. 배경 — 왜 중간에 GW가 필요했나</h3>
        <table className="rdoc-table">
          <thead><tr><th>구분</th><th>상황</th><th>문제</th></tr></thead>
          <tbody>
            <tr><td>발행(Pub)</td><td>차세대 전환으로 원천 테이블이 여러 테이블로 쪼개짐</td><td>원부·응용 파트의 PK·컬럼 구성이 다름</td></tr>
            <tr><td>구독(Sub)</td><td>과금·청구·정산 테이블은 기존 업무키 기준 설계</td><td>새 형상 그대로 넣으면 데이터가 맞지 않음</td></tr>
            <tr className="is-key"><td>GW</td><td colSpan={2}>발행 데이터를 구독 파트 테이블 구조로 변환한 뒤 적재</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">2. 전체 연동 흐름</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 300" role="img" aria-label="원부 테이블에서 Kafka 토픽, GW를 거쳐 응용 테이블에 반영되는 흐름">
            <ArrowDefs />
            <Cylinder x={0} y={20} w={110} h={70} lines={["원부_table", "발행 파트"]} />
            <Arrow d="M110 55 H160" label="이벤트" lx={135} ly={46} />
            <Box x={162} y={22} w={120} h={66} dashed lines={["Kafka 토픽", "payload"]} />
            <Arrow d="M282 55 H332" label="구독" lx={307} ly={46} />
            <Box x={334} y={16} w={160} h={78} tone="accent" lines={["GW", "Dispatcher (MNO/MVNO)", "변환 · DTO 조립"]} />
            <Cylinder x={530} y={20} w={110} h={70} lines={["응용_table", "INS/UPD/MER/DEL"]} />
            <Arrow d="M494 55 H528" />

            <Cylinder x={180} y={170} w={120} h={70} lines={["gw_table", "응용 이력 형태"]} />
            <Box x={330} y={172} w={140} h={66} lines={["Redis", "컬럼 key 매핑"]} />
            <Box x={500} y={172} w={140} h={66} tone="soft" lines={["매핑 메타데이터", "1:1 / 1:N · 변환 함수"]} />
            <Arrow d="M380 94 L250 168" label="① 적재" lx={290} ly={124} />
            <Arrow d="M414 94 V170" label="② 조회" lx={440} ly={136} />
            <Arrow d="M460 94 L560 170" label="③ 규칙" lx={530} ly={124} />
            <text x={320} y={280} textAnchor="middle" fontSize="11" fill="#444">반영 후 운영 대사(same / mismatch)로 최종 일치를 확인 — 발행 완료가 구독 DB 반영 완료를 뜻하지 않는다</text>
          </svg>
          <figcaption>Redis는 메시지 큐가 아니라 원부·응용 컬럼 key 매핑과 DTO 조립에 쓰는 저장소입니다. 맞지 않는 컬럼은 DTO 임시 필드로 맞췄습니다.</figcaption>
        </figure>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. GW 소스 구조 — 변환 로직의 뼈대</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 170" role="img" aria-label="AbstractGwService와 구현체 구조">
            <ArrowDefs />
            <Box x={200} y={4} w={240} h={56} tone="accent" lines={["AbstractGwService", "process · processWithList"]} />
            <Box x={40} y={100} w={240} h={56} lines={["OneToOneService", "원천 1 → 대상 1"]} />
            <Box x={360} y={100} w={240} h={56} lines={["OneToManyService 계열", "원천 1 → 대상 여러 개"]} />
            <Arrow d="M160 98 L270 62" dashed />
            <Arrow d="M480 98 L370 62" dashed />
            <text x={320} y={86} textAnchor="middle" fontSize="11" fill="#444">stepInSrc / stepInTrgt 구현</text>
          </svg>
        </figure>
        <table className="rdoc-table">
          <thead><tr><th>분기</th><th>기준</th><th>처리</th></tr></thead>
          <tbody>
            <tr><td><code>process</code> / <code>processWithList</code></td><td>payload 레벨 1에만 DTO / 레벨 2에 DTO 리스트</td><td>단일 DTO / 리스트 처리</td></tr>
            <tr><td>INS · UPD · MER · DEL</td><td>이벤트 작업 유형 코드</td><td>MER은 join 조건 기준 있으면 UPDATE, 없으면 INSERT</td></tr>
            <tr><td>Dispatcher</td><td>메시지 헤더의 사업 구분</td><td>MNO / MVNO 처리 경로 분리</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">payload 필드가 늘면 공통 DTO 모듈을 고치고 각 파트 pom.xml 의존성 버전을 올려(사내 Nexus) 배포했습니다. 위 구조는 설명용으로 단순화했습니다.</p>

        <h3 className="rdoc-h">4. 변환 규칙은 메타데이터 테이블로</h3>
        <table className="rdoc-table">
          <thead><tr><th>묶음</th><th>테이블</th><th>역할</th></tr></thead>
          <tbody>
            <tr><td>① 토픽/이벤트</td><td>토픽 관리, 토픽 이벤트(필드) 관리</td><td>TB_ 접두어 = 테이블 토픽, 없으면 도메인 토픽</td></tr>
            <tr><td>② 원천(Pub)</td><td>원천 테이블·컬럼, 이벤트-원천 매핑</td><td>발행 데이터의 위치 정의</td></tr>
            <tr><td>③ 대상(Sub)</td><td>대상 테이블·컬럼, 원천-대상 매핑</td><td>어느 컬럼으로 갈지, UPDATE 조건(join 플래그)</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">신규 토픽은 토픽 등록 → 이벤트 필드 등록 → 원천-대상 매핑 등록 순서로 넣었습니다. 화면이 없어 엑셀로 정리해 INSERT 문으로 반영했고, ID는 당시 MAX+1 방식이었습니다(동시 등록 시 중복 가능).</p>

        <h3 className="rdoc-h">5. 중심키와 컬럼 매핑은 다른 개념</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>구분</th><th>업무 중심키</th><th>컬럼 매핑</th></tr></thead>
          <tbody>
            <tr><td>무엇</td><td>원부·응용 파트의 PK를 기준으로 양쪽 데이터를 대응</td><td>이벤트 컬럼을 상대 파트의 어떤 컬럼으로 보낼지</td></tr>
            <tr><td>어디서</td><td>DTO 조립의 기준</td><td>Redis key 매핑 + 메타데이터 변환 함수</td></tr>
            <tr className="is-key"><td>한 줄</td><td>데이터의 대응 기준</td><td>데이터를 어떤 항목으로 전달할지</td></tr>
          </tbody>
        </table>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">6. 모니터링 — same, mismatch, 재연동 대기</h3>
        <ol className="rdoc-chain" aria-label="대사 상태">
          <li><span>상태</span><strong>same</strong><em>일치 · 정상</em></li>
          <li><span>상태</span><strong>mismatch</strong><em>불일치 · 조치 대상</em></li>
          <li><span>상태</span><strong>재연동 대기</strong><em>연동 쿼리 재실행 필요</em></li>
          <li className="is-key"><span>근거</span><strong>메시지 저장 테이블</strong><em>GW 모니터링 화면</em></li>
        </ol>
        <p>오류 내역은 메시지 저장 테이블에 남고, GW 모니터링 화면에서 오류·불일치 건수와 세부 데이터를 확인했습니다. 하루 20~30건인 날도, 100건을 넘는 날도 있었습니다.</p>

        <h3 className="rdoc-h">7. 원인은 네 갈래로 모였다</h3>
        <table className="rdoc-table">
          <thead><tr><th>원인</th><th>내용</th><th>대응</th></tr></thead>
          <tbody>
            <tr><td>① 발행 누락</td><td>필요한 데이터가 발행되지 않음</td><td>발행 파트 확인·재발행 요청</td></tr>
            <tr><td>② 이벤트 순서 역전</td><td>선행 데이터 없이 다음 이벤트 처리</td><td>선행 데이터 확인 후 재연동</td></tr>
            <tr><td>③ 바이트 초과</td><td>화면(MS949)에서 통과한 한글이 응용 DB 컬럼 바이트를 넘음</td><td>바이트 기준 자르기 로직(SUBSTRB 대응)을 매핑 메타테이블에 함수로 등록</td></tr>
            <tr><td>④ 신규 컬럼·매핑 누락</td><td>발행과 대상을 잇는 규칙 미반영</td><td>메타데이터 매핑 등록</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">WhaTap 히트맵의 지연·예외 패턴과 mismatch 로그를 교차해 분류했습니다. 바이트 자르기는 잘라도 되는 업무 값인지와 멀티바이트 문자 경계를 함께 확인해야 합니다.</p>

        <h3 className="rdoc-h">8. 결과</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 84" role="img" aria-label="주간 연동 오류 약 70건에서 약 5건">
            {[["개선 전", "주간 약 70건", 476, "#777"], ["개선 후", "주간 약 5건", 34, "#111"]].map(([label, value, width, color], index) => (
              <g key={label}>
                <text x={0} y={30 + index * 42} fontSize="12" fill="#111">{label}</text>
                <rect x={90} y={16 + index * 42} width={width} height={20} fill={color} />
                <text x={100 + width} y={31 + index * 42} fontSize="12" fontWeight="700" fill="#111">{value}</text>
              </g>
            ))}
          </svg>
          <figcaption>약 70건은 운영 중 파악한 주간 수준을 어림한 값입니다. 원인 분석, 대응 절차·보정 스크립트 정비, 일일 메일 공유와 각 파트의 조치가 함께 만든 결과입니다. 운영 데이터 수정은 담당 파트가 했습니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">9. 배운 점</h3>
        <ul className="rdoc-list">
          <li>pub/sub 연동의 실전은 토픽 설계보다 키 설계다. 중심키가 다르면 해석 계층(GW)이 필요하다.</li>
          <li>변환 규칙은 코드가 아니라 데이터(메타데이터)로 관리할수록 오래간다.</li>
          <li>정합성 업무의 핵심은 대사 → 보정 → 재대사의 확인이다.</li>
          <li>오류는 담당 파트가 확인할 수 있게 전달해야 줄어든다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「Kafka 서비스 도메인 GW에서 데이터 정합성 지키기」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
