/**
 * 릴리스 문서 — JSch에서 Apache MINA SSHD로, 서버 용량 모니터링 (전세사기 지원관리시스템)
 * 블로그 글 jsch-to-mina-sshd의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 수집 구조(Quartz → SSH → 12대 서버 → DB → 관리자 화면)
 *   2장: JSch 암호화 협상 실패와 MINA SSHD 교체, SSH 단계별 구현 선택
 *   3장: 수집 명령과 파싱, 스케줄러 함정, 화면 조회, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>전세사기 지원관리시스템 · SSH 서버 용량 모니터링</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

export default function ServerMonitoringSshDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · SSH · Apache MINA SSHD · Quartz</p>
        <h2 className="rdoc-title">월말 수기 점검을 SSH 주기 수집으로 — JSch에서 MINA SSHD로</h2>
        <p className="rdoc-lead">
          월말마다 서버에 직접 접속해 메모리·디스크를 적어 오던 일을, WAS가 SSH로 각 서버에 명령을 실행해 4시간마다 수집하는 관리자 화면으로 바꿨습니다.
          운영 WEB 서버와의 암호화 협상 실패는 서버 보안 수준을 낮추지 않고 클라이언트를 교체해 풀었습니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>개선 전</span><strong>월말 수기</strong><em>서버마다 free · df 입력</em></div>
          <div><span>수집 주기</span><strong>4시간</strong><em>Quartz cron 0 0 */4 * * ?</em></div>
          <div className="is-key"><span>운영 인프라</span><strong>12대</strong><em>WEB·WAS·DB 1·2번</em></div>
        </div>

        <h3 className="rdoc-h">1. 설계 — 에이전트 대신 WAS가 SSH로 물어본다</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 270" role="img" aria-label="Quartz 스케줄러가 SSH 클라이언트로 각 서버에 명령을 실행하고 DB에 저장, 관리자 화면에서 조회">
            <ArrowDefs />
            <Box x={0} y={10} w={170} h={56} tone="accent" lines={["Quartz 스케줄러", "4시간 · 대표 WAS 1대"]} />
            <Arrow d="M170 38 H230" />
            <Box x={232} y={10} w={170} h={56} lines={["SSH 클라이언트", "MINA SSHD 2.16.0"]} />
            <Arrow d="M402 38 H452" label="EXEC" lx={427} ly={30} />
            {[["인터넷망 WEB", 0], ["인터넷망 WAS", 1], ["업무망 WEB", 2], ["업무망 WAS", 3]].map(([label, index]) => (
              <g key={label}>
                <rect x={454} y={4 + index * 34} width={186} height={28} rx="4" fill="#fff" stroke="#111" strokeWidth="1.2" />
                <text x={547} y={22 + index * 34} textAnchor="middle" fontSize="11" fill="#111">{label}</text>
              </g>
            ))}
            <text x={547} y={154} textAnchor="middle" fontSize="11" fill="#444">free -h · top · df -h</text>
            <Cylinder x={232} y={110} w={170} h={70} lines={["접속 정보 테이블", "비밀번호 DAMO 암호화"]} />
            <Arrow d="M317 108 V68" dashed label="복호화해 접속" lx={366} ly={92} />
            <Arrow d="M547 160 V212 H404" label="파싱 → 저장" lx={480} ly={204} />
            <Cylinder x={232} y={190} w={170} h={70} lines={["수집 이력", "서버별 최신 1건"]} />
            <Arrow d="M232 225 H172" />
            <Box x={0} y={196} w={170} h={58} tone="soft" lines={["관리자 화면", "메모리 탭 · 디스크 탭"]} />
          </svg>
          <figcaption>공공 인프라에서 서버마다 에이전트를 설치하는 승인 비용이 커서 SSH 방식을 골랐습니다. 접속 정보를 DB로 관리해 서버가 늘어도 재배포 없이 row 하나로 대상에 추가됩니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 수집 누락은 어떻게 알았나</h3>
        <p>실패를 화면에 별도 상태로 보이지는 않았습니다. 정해진 수집 시간대에 데이터가 쌓이지 않으면 이상으로 보고 점검했고, 실제로 WAS·WEB 접속 계정 비밀번호가 바뀐 경우가 있었습니다. DAMO 암호화 보관은 저장 방식일 뿐 바뀐 비밀번호를 자동으로 감지하지는 않습니다.</p>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. JSch가 WEB 서버 앞에서 멈춘 이유 — 암호화 협상</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 180" role="img" aria-label="JSch가 제시한 알고리즘과 WEB 서버 sshd 허용 목록이 겹치지 않아 협상이 실패한다">
            <ArrowDefs />
            <Box x={0} y={10} w={230} h={34} tone="soft" lines={["WAS · JSch 클라이언트"]} />
            {["구형 kex · 호스트 키", "ssh-rsa (SHA-1)", "최신 알고리즘 모름"].map((item, index) => (
              <g key={item}>
                <rect x={0} y={52 + index * 30} width={230} height={24} rx="3" fill="#fff" stroke="#999" />
                <text x={115} y={68 + index * 30} textAnchor="middle" fontSize="11" fill="#111">{item}</text>
              </g>
            ))}
            <Box x={410} y={10} w={230} h={34} tone="soft" lines={["운영 WEB · sshd"]} />
            {["최신 kex · 호스트 키", "ssh-rsa 비활성 (보안 정책)", "구형 방식 거부"].map((item, index) => (
              <g key={item}>
                <rect x={410} y={52 + index * 30} width={230} height={24} rx="3" fill="#fff" stroke="#999" />
                <text x={525} y={68 + index * 30} textAnchor="middle" fontSize="11" fill="#111">{item}</text>
              </g>
            ))}
            <Arrow d="M232 70 H408" label="제시 목록 교환" lx={320} ly={62} />
            <Arrow d="M408 112 H232" dashed />
            <rect x={262} y={120} width={116} height={30} rx="4" fill="#111" />
            <text x={320} y={140} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">공통분모 없음</text>
            <text x={320} y={174} textAnchor="middle" fontSize="11" fill="#444">인증 단계에 가기 전에 접속 실패</text>
          </svg>
        </figure>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>선택지</th><th>내용</th><th>판단</th></tr></thead>
          <tbody>
            <tr><td>서버 설정 낮추기</td><td>sshd_config에서 구형 알고리즘 허용</td><td>보안 점검을 받는 시스템이라 제외</td></tr>
            <tr className="is-key"><td>클라이언트 교체</td><td>Apache MINA SSHD 2.16.0</td><td>대상 서버 허용 알고리즘과 호환 — 채택</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">원인은 <code>/etc/ssh/sshd_config</code>와 <code>ssh -vvv</code> 협상 로그를 비교해 찾았습니다. MINA SSHD가 모든 OS·sshd 정책과 항상 호환된다는 뜻은 아니며, JDK·보안 Provider·서버 정책 조합을 확인해야 합니다.</p>

        <h3 className="rdoc-h">4. 구현 — 단계마다의 선택 이유</h3>
        <table className="rdoc-table">
          <thead><tr><th>단계</th><th>선택</th><th>이유</th></tr></thead>
          <tbody>
            <tr><td>연결·인증</td><td><code>verify(10, SECONDS)</code></td><td>API가 비동기 Future. 죽은 서버 한 대가 전체 수집을 멈추지 않게 모든 단계에 10초 상한</td></tr>
            <tr><td>명령 실행</td><td><code>CHANNEL_EXEC</code></td><td>셸 채널은 프롬프트 파싱이 필요. EXEC는 “채널 닫힘 = 명령 종료”가 명확</td></tr>
            <tr><td>출력</td><td><code>setOut</code> / <code>setErr</code> 분리</td><td>실패 시 “명령을 찾을 수 없음” 같은 원인이 로그에 남음</td></tr>
            <tr><td>종료 대기</td><td><code>waitFor(CLOSED, 10초)</code></td><td>TIMEOUT 이벤트와 exit status로 성공·실패 구분 필요</td></tr>
            <tr><td>정리</td><td>finally: 채널 → 세션 → 클라이언트</td><td>close 예외가 원본 예외를 덮지 않게 원본을 보관하고 close 예외는 로깅</td></tr>
          </tbody>
        </table>
        <pre className="rdoc-code">{`ClientSession session = client.connect(user, host, port)
        .verify(10, TimeUnit.SECONDS).getSession();
session.addPasswordIdentity(password);
session.auth().verify(10, TimeUnit.SECONDS);
ClientChannel channel = session.createChannel(ClientChannel.CHANNEL_EXEC, command);`}</pre>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">5. 수집 명령과 파싱 — 왜 이 명령이었나</h3>
        <table className="rdoc-table">
          <thead><tr><th>대상</th><th>명령</th><th>파싱·판단</th></tr></thead>
          <tbody>
            <tr><td>메모리</td><td><code>free -h</code></td><td><code>Gi</code>/<code>Mi</code>를 보고서 표기(G/M)로 정규식 정리</td></tr>
            <tr><td>CPU</td><td><code>top -bn1</code></td><td>배치 모드라 제어 문자 없이 파싱. 80% 초과면 이상으로 판단</td></tr>
            <tr><td>디스크</td><td><code>df -h</code></td><td>마운트 포인트 기준. 공유 스토리지는 WAS에만 있어 WEB은 제외</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">로컬에는 운영과 같은 마운트가 없어 다른 마운트 포인트를 읽도록 분기해 파싱 로직을 테스트했습니다. 원문의 vmstat 폴백 명령은 설명용 예시입니다.</p>

        <h3 className="rdoc-h">6. 스케줄러의 함정과 안전장치</h3>
        <ol className="rdoc-chain" aria-label="스케줄러 안전장치">
          <li><span>함정</span><strong>Spring 주입 안 됨</strong><em>JobDataMap으로 서비스 전달</em></li>
          <li><span>WAS 2대</span><strong>대표 1대만 수집</strong><em>properties 활성화 플래그</em></li>
          <li><span>개발 PC</span><strong>이중 차단</strong><em>profile !dev + 서버 타입</em></li>
          <li className="is-key"><span>장애</span><strong>1번 중단 시 2번</strong><em>수집 유지</em></li>
        </ol>

        <h3 className="rdoc-h">7. 화면 조회 — toMap을 버그 검출기로</h3>
        <p>서버별 최신 1건을 <code>"WAS_1"</code>, <code>"WEB_2"</code> 키의 Map으로 넘깁니다. <code>Collectors.toMap</code>에 merge 함수를 일부러 넣지 않아, 키가 중복되면(= “서버별 최신 1건” 쿼리가 깨짐) 조용히 덮지 않고 예외로 드러나게 했습니다. 조회가 실패해도 화면은 뜨도록 finally에서 빈 Map을 넣었습니다.</p>

        <h3 className="rdoc-h">8. 결과</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>구분</th><th>이전</th><th>이후</th></tr></thead>
          <tbody>
            <tr><td>확인 방법</td><td>서버마다 터미널 접속해 free·df 입력</td><td>관리자 화면 메모리·디스크 탭</td></tr>
            <tr className="is-key"><td>월말 보고</td><td>서버 들어가서 적어 오기</td><td>4시간마다 쌓인 데이터 정리</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">9. 배운 점</h3>
        <ul className="rdoc-list">
          <li>라이브러리 선택 기준은 인지도가 아니라 대상 환경과의 호환성이다.</li>
          <li>sshd_config, 협상 로그, 마운트 구성, 망 분리 — 실패 원인과 파싱 조건은 코드 바깥에 있었다.</li>
          <li>모니터링 코드는 감시 대상보다 튼튼해야 한다. 정상 경로보다 실패 경로에 더 많은 코드를 썼다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「JSch가 WEB 서버 앞에서 멈춘 날 — Apache MINA SSHD로 서버 용량 모니터링 만들기」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
