/**
 * 릴리스 문서 — 전체 권한 목록 Redis 캐시 (CloudXper 고도화)
 * 블로그 글 redis-permission-cache-ttl의 내용을 A4 4장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 두 가지 권한 API, AS-IS 구조
 *   2장: 왜 DB가 아니라 Redis인가(맥락·비교), TO-BE 구조도
 *   3장: Redis 저장 구조, 로그인 때 읽는 양, TTL
 *   4장: 결과, 한계와 대응, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder, Diamond } from "./DocDiagram";

function PageHead({ no, total }) {
  return (
    <header className="rdoc-head">
      <span>CloudXper 고도화 · 로그인 권한 캐시</span>
      <span>{no} / {total}</span>
    </header>
  );
}

export default function RedisPermissionCacheDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} total={4} />
        <p className="rdoc-kicker">RELEASE · Redis · Cache-Aside</p>
        <h2 className="rdoc-title">전체 권한 목록을 캐시가 없을 때만 받아 Redis에 담다</h2>
        <p className="rdoc-lead">
          청구 그룹 필터링에 필요한 전체 권한 목록(요건 문서 기준 수십만~100만 건)을 DB 적재 대신 Redis 캐시(TTL 12시간)로 바꿔,
          로그인 권한 조회를 10분 이상에서 5초 이내로 줄였습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>개선 전</span><strong>10분 이상</strong><em>외부 API → DB 적재 → 조회</em></div>
          <div><span>최초 적재</span><strong>1분 15초</strong><em>캐시가 비었을 때</em></div>
          <div className="is-key"><span>이후 로그인</span><strong>5초 이내</strong><em>약 99% 단축</em></div>
        </div>

        <h3 className="rdoc-h">1. 배경 — 권한 API는 두 가지였다</h3>
        <p>권한은 다른 파트가 관리하는 OAuth 서버에서 API로 받았습니다. 청구 그룹·청구 상세 그룹·청구 세부 그룹은 우리가 관리하는 데이터라, 이를 권한 기준으로 거르려면 전체 권한 목록이 필요했습니다.</p>
        <table className="rdoc-table">
          <thead><tr><th>API</th><th>받는 것</th><th>쓰는 곳</th></tr></thead>
          <tbody>
            <tr><td>사용자 권한 API</td><td>로그인 사용자 정보로 호출, 그 사용자의 권한 코드만</td><td>로그인 사용자가 볼 수 있는 범위</td></tr>
            <tr><td>전체 권한 목록 API</td><td>조건 없이 전체 목록 (요건 문서 기준 수십만~100만 건)</td><td>청구 그룹 단계 필터링</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">2. AS-IS — 전체 목록을 DB에 적재한 뒤 다시 조회</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 190" role="img" aria-label="AS-IS 구조: 외부 API 전체 목록을 DB에 적재한 뒤 조회">
            <ArrowDefs />
            <Box x={10} y={60} w={130} h={64} lines={["OAuth 서버", "전체 권한 목록 API"]} dashed />
            <Arrow d="M140 92 H218" label="전체 목록 수신" lx={179} ly={82} />
            <Box x={220} y={60} w={130} h={64} lines={["권한 서비스", "적재 로직"]} />
            <Arrow d="M350 92 H428" label="INSERT 대량" lx={389} ly={82} />
            <Cylinder x={430} y={40} w={110} h={104} lines={["MySQL", "권한 테이블"]} />
            <Arrow d="M485 144 V170 H285 V126" label="다시 조회" lx={385} ly={164} />
            <text x={600} y={96} textAnchor="middle" fontSize="13" fontWeight="700" fill="#111">10분 이상</text>
          </svg>
          <figcaption>개발 단계(테스트 1만 건)에서는 정상이었지만, 실제 규모로 커지자 적재와 재조회에 10분 이상 걸렸습니다.</figcaption>
        </figure>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} total={4} />
        <h3 className="rdoc-h">3. 왜 DB가 아니라 Redis인가</h3>
        <p>권한 목록의 원본은 우리 DB가 아니라 외부 OAuth 서버에 있습니다. 우리 쪽은 원본을 보관할 필요 없이, 다음 갱신 때까지 빠르게 꺼내 쓰기만 하면 됐습니다.</p>
        <ol className="rdoc-chain" aria-label="Redis를 고른 판단 흐름">
          <li><span>데이터 성격</span><strong>원본은 외부 API</strong><em>우리는 사본만 가진다</em></li>
          <li><span>갱신 방식</span><strong>12시간마다 다시 받아도 됨</strong><em>영구 보관·무결성 부담 낮음</em></li>
          <li><span>필요한 것</span><strong>빠른 조회 + 자동 만료</strong><em>권한 코드로 바로 찾기 · TTL</em></li>
          <li className="is-key"><span>선택</span><strong>Redis 캐시</strong><em>DB 적재 대신</em></li>
        </ol>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>기준</th><th>DB 적재 (MySQL)</th><th>Redis 캐시</th><th>이 데이터에 필요했나</th></tr></thead>
          <tbody>
            <tr><td>저장</td><td>디스크, 영구 저장</td><td>메모리 중심, 빠른 읽기·쓰기</td><td>영구 보관 불필요 — 원본이 외부에 있음</td></tr>
            <tr><td>조회</td><td>SQL·인덱스로 조건 조회</td><td>키로 바로 조회 (Hash)</td><td>권한 코드로 바로 찾으면 충분</td></tr>
            <tr><td>무결성·트랜잭션</td><td>제약 조건, ACID·롤백</td><td>애플리케이션이 보장, 롤백 없음</td><td>낮음 — 틀리면 다시 받으면 됨</td></tr>
            <tr><td>만료</td><td>삭제 배치를 따로 만듦</td><td>TTL로 자동 만료</td><td>12시간마다 새 목록으로 교체</td></tr>
            <tr className="is-key"><td>이 사례 결과</td><td>적재·재조회 10분 이상</td><td>적재 후 키 조회 5초 이내</td><td>→ 조회 속도와 자동 만료가 더 중요</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">4. TO-BE 구조 — 캐시가 없을 때만 한 번 부른다</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 330" role="img" aria-label="TO-BE 구조: 로그인 시 사용자 권한 API 호출과 Redis 캐시 확인, 없을 때만 전체 목록 적재">
            <ArrowDefs />
            <Box x={10} y={20} w={110} h={56} lines={["사용자", "로그인"]} tone="soft" />
            <Arrow d="M120 48 H198" label="① 로그인" lx={159} ly={38} />
            <Box x={200} y={14} w={170} h={68} lines={["권한 조회 서비스", "Spring Boot"]} tone="accent" />
            <Arrow d="M370 36 H478" label="② 사용자 권한 코드" lx={424} ly={26} />
            <Box x={480} y={10} w={150} h={58} lines={["OAuth 서버", "사용자 권한 API"]} dashed />
            <Arrow d="M285 82 V128" label="③ 캐시 확인" lx={330} ly={110} />
            <Diamond cx={285} cy={170} size={40} label="캐시 있음?" />
            <Arrow d="M325 170 H458" label="있음 · HMGET" lx={392} ly={160} />
            <Cylinder x={460} y={118} w={170} h={110} lines={["Redis", "권한 코드 → 권한 정보", "TTL 12시간"]} tone="accent" />
            <Arrow d="M285 210 V262" label="④ 없음" lx={316} ly={242} />
            <Box x={200} y={264} w={170} h={56} lines={["OAuth 서버", "전체 권한 목록 API"]} dashed />
            <Arrow d="M370 292 H545 V230" label="⑤ 1000건씩 적재" lx={460} ly={284} />
            <Arrow d="M200 170 H70 V78" label="⑥ 부모 목록 표시" lx={128} ly={160} />
          </svg>
          <figcaption>사용자 권한은 로그인마다 받고, 무거운 전체 목록만 캐시에 둡니다. 캐시가 있으면 전체 목록 API를 부르지 않습니다.</figcaption>
        </figure>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} total={4} />
        <h3 className="rdoc-h">5. Redis 저장 구조 — 권한 코드로 바로 찾는 Hash</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 170" role="img" aria-label="Redis Hash 구조: permissions 키 안에 권한 코드별 권한 정보">
            <ArrowDefs />
            <Box x={10} y={55} w={130} h={60} lines={["KEY", "permissions"]} tone="accent" />
            <Arrow d="M140 85 H198" />
            <rect x={200} y={14} width={430} height={142} rx="6" fill="#fff" stroke="#111" strokeWidth="1.5" />
            <text x={215} y={36} fontSize="12" fontWeight="700" fill="#111">FIELD (권한 코드)</text>
            <text x={400} y={36} fontSize="12" fontWeight="700" fill="#111">VALUE (권한 정보 · JSON)</text>
            <line x1={200} y1={46} x2={630} y2={46} stroke="#111" />
            {["P-0001", "P-0002", "P-0003", "…"].map((code, index) => (
              <g key={code}>
                <text x={215} y={68 + index * 24} fontSize="12" fontFamily="monospace" fill="#111">{code}</text>
                <text x={400} y={68 + index * 24} fontSize="12" fontFamily="monospace" fill="#555">{code === "…" ? "…  (수십만~100만 건)" : "{ permCode, … }"}</text>
              </g>
            ))}
          </svg>
          <figcaption>적재할 때 권한 코드를 필드로 담아 두면, 로그인할 때 전체를 읽지 않고 자기 권한 코드만 HMGET으로 꺼낼 수 있습니다. 코드 예시와 값은 구조를 보여 주기 위한 것입니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">6. 로그인할 때 읽는 양</h3>
        <table className="rdoc-table">
          <thead><tr><th>항목</th><th>전체를 읽고 거르기</th><th>권한 코드로 필요한 항목만</th></tr></thead>
          <tbody>
            <tr><td>읽는 양</td><td>전체 목록(수십만~100만 건)</td><td>사용자 권한 코드 수만큼</td></tr>
            <tr><td>거르는 곳</td><td>애플리케이션이 전체를 돌며</td><td>Redis가 키로 바로 찾음(HMGET)</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">7. 캐시 보관 기간 — TTL 12시간</h3>
        <p>12시간이 지나 캐시가 만료되면, 다음에 로그인한 사용자가 캐시가 없음을 확인하고 전체 권한 목록 API를 다시 호출해 적재합니다. 외부 권한이 바뀌어도 늦어도 12시간 안에는 새 목록으로 교체됩니다. 캐시 TTL은 로그인 세션·토큰 유효시간과 별개입니다.</p>
      </article>

      {/* ---------- 4장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={4} total={4} />
        <h3 className="rdoc-h">8. 결과</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 140" role="img" aria-label="결과 막대: 개선 전 10분 이상, 최초 적재 1분 15초, 이후 5초 이내">
            {[
              ["개선 전", "10분 이상", 480, "#111"],
              ["최초 적재", "1분 15초", 62, "#777"],
              ["이후 로그인", "5초 이내", 6, "#111"],
            ].map(([label, value, width, color], index) => (
              <g key={label}>
                <text x={0} y={30 + index * 42} fontSize="12" fill="#111">{label}</text>
                <rect x={90} y={16 + index * 42} width={Math.max(width, 3)} height={20} fill={color} />
                <text x={100 + Math.max(width, 3)} y={31 + index * 42} fontSize="12" fontWeight="700" fill="#111">{value}</text>
              </g>
            ))}
          </svg>
          <figcaption>막대는 대략적인 비율입니다. 5초 안의 구간별 시간(Redis 조회, 화면 표시, 이어지는 청구 조회)은 따로 재지 않았습니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">9. 한계와 대응</h3>
        <table className="rdoc-table">
          <thead><tr><th>지점</th><th>문제</th><th>대응</th></tr></thead>
          <tbody>
            <tr><td>권한 코드가 많을 때</td><td>HMGET 한 번의 요청이 커진다</td><td>500개 단위로 나눠 조회</td></tr>
            <tr><td>적재 중에 읽을 때</td><td>반쯤 찬 캐시를 읽어 권한 일부가 빠져 보인다</td><td>임시 키에 다 넣고 RENAME으로 교체</td></tr>
            <tr><td>캐시가 비었을 때</td><td>동시 로그인이 전체 목록 API를 여러 번 부른다</td><td>적재 락(SETNX 등)으로 한 요청만 적재</td></tr>
            <tr><td>첫 로그인 대기</td><td>만료 뒤 첫 사용자가 1분 15초 정도 기다린다</td><td>만료 전에 배치로 미리 재적재</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">권한 변경 즉시 반영은 당시 요구사항이 아니었습니다. 필요해지면 캐시 무효화와 변경 알림 수단을 합의하고, TTL은 보조 정책으로 둡니다.</p>

        <h3 className="rdoc-h">10. 배운 점</h3>
        <ul className="rdoc-list">
          <li><strong>외부 API의 제약이 설계를 정한다.</strong> 전체 목록만 주는 큰 API는 요청 경로 밖(캐시·배치)으로 뺀다.</li>
          <li><strong>캐시는 비었을 때를 따로 설계한다.</strong> 동시 적재와 첫 사용자의 대기가 그 지점에서 생긴다.</li>
          <li><strong>무엇을 캐시할지는 데이터 성격으로 정한다.</strong> 사람마다 다른 권한은 매번 받고, 모두가 쓰는 큰 목록은 캐시에 둔다.</li>
        </ul>
        <p className="rdoc-source">원문: 기술 블로그 「전체 권한 목록 API — 캐시가 없을 때만 부르는 Redis 캐시와 TTL 12시간」</p>
      </article>
    </>
  );
}
