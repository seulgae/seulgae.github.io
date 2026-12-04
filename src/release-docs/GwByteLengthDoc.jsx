/**
 * 릴리스 문서 — GW 인코딩 바이트 길이 보정 (LGU+ 빌링 GW)
 * 블로그 글 gw-encoding-byte-length-validation의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요, 화면(MS949)과 응용 DB의 길이 기준 차이, 바이트 비교
 *   2장: 메타데이터 변환 규칙에 함수 연결, 문자 경계를 지키는 보정 원리
 *   3장: DB·컬럼에서 확인할 것, 결과와 한계, 배운 점
 * 인코딩 오류 95%·신규 실패율 5% 미만은 원본 자료 확인 전이라 머리 성과로 올리지 않고 출처와 함께 표기합니다.
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>LGU+ 빌링 GW · 인코딩 바이트 길이 보정</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

/** 글자 하나를 바이트 칸으로 그린 줄 */
function ByteRow({ y, label, perChar, limit }) {
  const cell = 26;
  const chars = ["가", "나", "다"];
  return (
    <g>
      <text x={0} y={y + 18} fontSize="12" fontWeight="700" fill="#111">{label}</text>
      {chars.map((char, charIndex) =>
        Array.from({ length: perChar }).map((_, byteIndex) => {
          const index = charIndex * perChar + byteIndex;
          const over = index >= limit;
          return (
            <g key={`${char}-${byteIndex}`}>
              <rect x={110 + index * cell} y={y} width={cell - 2} height={26} fill={over ? "#111" : charIndex % 2 ? "#e5e5e5" : "#fff"} stroke="#111" />
              {byteIndex === 0 && <text x={110 + index * cell + (perChar * cell) / 2 - 1} y={y + 44} textAnchor="middle" fontSize="11" fill="#444">{char}</text>}
            </g>
          );
        }),
      )}
      <text x={110 + 9 * cell + 12} y={y + 18} fontSize="12" fill="#111">{perChar * 3}바이트 {perChar * 3 > limit ? "→ 한도 초과" : "→ 통과"}</text>
    </g>
  );
}

export default function GwByteLengthDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · Kafka · Encoding · Oracle</p>
        <h2 className="rdoc-title">같은 한글인데 왜 길이 초과가 날까 — 바이트 길이 보정을 메타데이터 규칙으로</h2>
        <p className="rdoc-lead">
          유큐브 화면(MS949)에서 통과한 한글이 응용 DB의 바이트 제한 컬럼에서 실패했습니다. 대상 컬럼 길이에 맞춰 문자열을 보정하는 Java 함수를 만들고,
          GW 매핑 메타데이터의 변환 규칙에 함수명을 등록해 해당 컬럼 연동에서 호출되게 했습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>화면 (MS949)</span><strong>한글 2바이트</strong><em>이 기준으로 길이 검증</em></div>
          <div><span>응용 DB (UTF-8 계열)</span><strong>한글 3바이트</strong><em>바이트 기준 컬럼</em></div>
          <div className="is-key"><span>대응</span><strong>메타데이터 함수</strong><em>컬럼별 변환 규칙</em></div>
        </div>

        <h3 className="rdoc-h">1. 화면에서는 들어갔는데 연동에서는 실패했다</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 120" role="img" aria-label="유큐브 화면에서 Kafka, GW를 거쳐 응용 테이블에서 길이 초과로 실패">
            <ArrowDefs />
            <Box x={0} y={30} w={130} h={60} lines={["유큐브 화면", "MS949 · 2바이트 검증"]} />
            <Arrow d="M130 60 H166" />
            <Box x={168} y={30} w={110} h={60} dashed lines={["Kafka 토픽", "이벤트 발행"]} />
            <Arrow d="M278 60 H314" />
            <Box x={316} y={30} w={150} h={60} tone="accent" lines={["GW", "Redis 매핑 · 메타데이터"]} />
            <Arrow d="M466 60 H502" />
            <Cylinder x={504} y={22} w={136} h={76} lines={["응용_table", "바이트 기준 컬럼"]} />
            <text x={572} y={116} textAnchor="middle" fontSize="11" fontWeight="700" fill="#111">길이 초과로 실패</text>
          </svg>
        </figure>

        <h3 className="rdoc-h">2. 같은 “가나다”가 6바이트도, 9바이트도 된다</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 140" role="img" aria-label="한도 8바이트에서 MS949 6바이트는 통과, UTF-8 9바이트는 초과">
            <ByteRow y={4} label="MS949" perChar={2} limit={8} />
            <ByteRow y={74} label="UTF-8" perChar={3} limit={8} />
          </svg>
          <figcaption>대상 컬럼 한도를 8바이트로 가정한 예시입니다. 검은 칸이 한도를 넘는 바이트입니다.</figcaption>
        </figure>
        <table className="rdoc-table">
          <thead><tr><th>인코딩</th><th>가</th><th>가나다</th><th>특징</th></tr></thead>
          <tbody>
            <tr><td>MS949</td><td>2바이트</td><td>6바이트</td><td>모든 유니코드 문자를 표현하지는 못함</td></tr>
            <tr><td>UTF-8</td><td>3바이트</td><td>9바이트</td><td>ASCII 1바이트, 일반 이모지 4바이트</td></tr>
            <tr><td>UTF-16BE</td><td>2바이트</td><td>6바이트</td><td>BOM 없이 비교, 보조 문자는 4바이트</td></tr>
          </tbody>
        </table>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. 연동마다 자르지 않고 메타데이터 변환 규칙에 연결</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 200" role="img" aria-label="중간 매핑 gw_id에 등록한 Java 함수가 호출되어 보정한 값을 응용 컬럼에 반영">
            <ArrowDefs />
            <Box x={0} y={10} w={150} h={50} lines={["원천 id"]} />
            <Arrow d="M150 35 H244" />
            <Box x={246} y={4} w={148} h={62} tone="accent" lines={["중간 gw_id", "Java 함수명 등록"]} />
            <Arrow d="M394 35 H488" />
            <Box x={490} y={10} w={150} h={50} lines={["응용 entr_id"]} />
            <Arrow d="M320 66 V104" label="GW가 호출" lx={364} ly={90} />
            <Box x={200} y={106} w={240} h={56} tone="soft" lines={["바이트 길이 보정 함수", "대상 컬럼 한도에 맞춤"]} />
            <Arrow d="M440 134 H565 V62" label="보정한 값" lx={505} ly={126} />
            <text x={320} y={190} textAnchor="middle" fontSize="11" fill="#444">Kafka 메시지는 그대로 두고, 응용 DB에 반영할 값을 만드는 단계에서 제약을 맞춘다</text>
          </svg>
          <figcaption>id · gw_id · entr_id는 매핑 단계를 설명하는 예시 이름입니다. 업무키를 잘랐다는 뜻이 아니라 컬럼별 매핑에 변환 함수를 연결하는 방식을 나타냅니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">4. 문자 경계를 지키며 바이트 수에 맞추기</h3>
        <p>바이트 배열을 중간에서 자르면 한글이 깨집니다. 코드 포인트 단위로 대상 인코딩의 바이트를 더해 가며, 다음 글자가 한도를 넘기 직전에서 멈춥니다. 표현할 수 없는 문자는 물음표로 조용히 바꾸지 않고 오류로 구분합니다.</p>
        <pre className="rdoc-code">{`if (!targetCharset.newEncoder().canEncode(value)) throw ...;   // 표현 불가 문자는 오류
int usedBytes = 0, end = 0;
while (end < value.length()) {
    int codePoint = value.codePointAt(end);
    int size = new String(Character.toChars(codePoint)).getBytes(targetCharset).length;
    if (size > maxBytes - usedBytes) break;                     // 다음 글자가 넘치면 멈춤
    usedBytes += size;
    end += Character.charCount(codePoint);                      // 서로게이트 쌍을 반으로 자르지 않음
}
return value.substring(0, end);`}</pre>
        <table className="rdoc-table">
          <thead><tr><th>원문</th><th>대상</th><th>한도</th><th>결과</th></tr></thead>
          <tbody>
            <tr><td>가나다</td><td>UTF-8</td><td>7바이트</td><td>가나 — 6바이트</td></tr>
            <tr><td>가나다</td><td>MS949</td><td>5바이트</td><td>가나 — 4바이트</td></tr>
            <tr><td>A😀B</td><td>UTF-8</td><td>4바이트</td><td>A — 1바이트 (이모지를 반으로 자르지 않음)</td></tr>
            <tr><td>A😀B</td><td>MS949</td><td>10바이트</td><td>표현 불가능 문자 오류</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">당시 소스가 아니라 원리를 설명하려고 재구성한 예제입니다. 결합 문자 등 여러 코드 포인트로 된 표시 단위까지 보존하지는 않으며, 대량 처리에는 버퍼 기반 구현과 처리량을 비교해야 합니다.</p>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">5. 실제 설정은 화면이 아니라 DB와 컬럼에서 확인</h3>
        <pre className="rdoc-code">{`SELECT parameter, value FROM nls_database_parameters
 WHERE parameter IN ('NLS_CHARACTERSET', 'NLS_NCHAR_CHARACTERSET');

SELECT column_name, data_type, data_length, char_length, char_used   -- B: BYTE, C: CHAR
  FROM user_tab_columns WHERE table_name = 'SAMPLE_TABLE';`}</pre>
        <p>바이트 제한인지 문자 수 제한인지부터 구분해야 합니다. 일반 문자 컬럼과 국가 문자 컬럼은 문자셋이 다를 수 있고, 최신 Oracle의 기본 문자셋이 AL32UTF8이라는 것이 기존 운영 DB의 설정을 뜻하지는 않습니다.</p>

        <h3 className="rdoc-h">6. 결과와 한계</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>항목</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td>포트폴리오 기록</td><td>인코딩 오류 약 95% 감소, 신규 연동 실패율 5% 미만 유지 — 문자열 보정과 연동 검증 공통화를 함께 한 결과이며, 원본 자료(분모·처리량)는 추가 확인 대상</td></tr>
            <tr className="is-key"><td>한계</td><td>데이터 관리 체계의 제약으로 모든 대상 컬럼에 규칙을 등록하지 못함 → 등록하지 못한 컬럼에는 같은 유형의 오류가 남아 0%로 만들지 못함</td></tr>
            <tr><td>구분해서 볼 것</td><td>변환 기능을 만드는 일과, 필요한 컬럼 전체에 규칙을 반영하는 일은 별개의 작업</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">7. 지금 다시 설계한다면</h3>
        <ol className="rdoc-chain" aria-label="필드 성격에 따른 처리">
          <li><span>설명 필드</span><strong>축약 가능</strong><em>보정 함수 적용</em></li>
          <li><span>업무키·식별값</span><strong>원문 보존</strong><em>임의로 자르지 않음</em></li>
          <li><span>원문이 넘치면</span><strong>발행 파트 수정·재발행</strong><em>또는 대상 스키마 검토</em></li>
          <li className="is-key"><span>원칙</span><strong>적재 성공 ≠ 정합성</strong><em>저장 제약도 연동 규칙</em></li>
        </ol>

        <h3 className="rdoc-h">8. 배운 점</h3>
        <ul className="rdoc-list">
          <li>원천에서 유효한 데이터와 대상 시스템에 저장 가능한 데이터는 다르다.</li>
          <li>컬럼 이름과 PK뿐 아니라 문자셋·길이 기준 같은 저장 제약도 연동 규칙의 일부다.</li>
          <li><code>String.length()</code>는 바이트 수가 아니다. 문자셋 변환과 길이 맞춤도 서로 다른 문제다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「같은 한글인데 왜 길이 초과가 날까 — GW 메타데이터와 Java 바이트 길이 보정」을 A4 문서로 재구성</p>
      </article>
    </>
  );
}
