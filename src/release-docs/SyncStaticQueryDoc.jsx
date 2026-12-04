/**
 * 릴리스 문서 — 망간 동기화 범용 동적 SQL을 테이블별 정적 SQL로 (전세사기 지원관리시스템)
 * 블로그 글 dynamic-to-static-sync-query의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 망간 연계 구조(업무망 배치·sync 테이블·실시간/일괄)
 *   2장: AS-IS 범용 ${} 조립의 위험, TO-BE 테이블별 정적 statement와 statement id 화이트리스트
 *   3장: 대상 목록 누락 사고와 수습, 잘한 점·아쉬운 점, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder, Diamond } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>전세사기 지원관리시스템 · 망간 동기화 정적 SQL</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

export default function SyncStaticQueryDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · MyBatis · SQL Injection · 망간 연계</p>
        <h2 className="rdoc-title">망간 동기화의 범용 동적 SQL을 테이블별 정적 SQL로 바꾸다</h2>
        <p className="rdoc-lead">
          테이블명·컬럼명을 문자열 치환(<code>${"{}"}</code>)으로 조립하던 업무망↔인터넷망 동기화 매퍼를, 연계 대상 9개 테이블(97개 컬럼)의
          정적 statement로 재설계해 웹 취약점 점검의 SQL Injection 14건을 해소했습니다. 대상 목록을 코드에서 뽑아 테이블 하나를 빠뜨린 사고와 수습도 함께 남깁니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>SQL Injection</span><strong>14 → 0건</strong><em>국자원 웹 취약점 점검</em></div>
          <div><span>재설계 범위</span><strong>9개 테이블</strong><em>총 97개 컬럼</em></div>
          <div className="is-key"><span>교훈</span><strong>누락 1개 테이블</strong><em>목록은 운영 이력에서</em></div>
        </div>

        <h3 className="rdoc-h">1. 망간 연계 구조 — 인터넷망 DB는 업무망에서만 접근</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 260" role="img" aria-label="업무망 배치가 sync 테이블을 읽어 양쪽 DB에 MERGE하는 구조">
            <ArrowDefs />
            <rect x={0} y={4} width={300} height={250} rx="8" fill="#fafafa" stroke="#111" strokeDasharray="5 4" />
            <text x={14} y={24} fontSize="12" fontWeight="700" fill="#111">업무망 (내부망)</text>
            <rect x={380} y={4} width={260} height={250} rx="8" fill="#fff" stroke="#111" strokeDasharray="5 4" />
            <text x={394} y={24} fontSize="12" fontWeight="700" fill="#111">인터넷망 (외부망)</text>

            <Box x={20} y={40} w={150} h={50} tone="soft" lines={["sync 테이블", "(대상 테이블, row_id)"]} />
            <Box x={20} y={120} w={260} h={60} tone="accent" lines={["업무망 배치", "실시간 60초 · 일괄 매일 23시"]} />
            <Cylinder x={20} y={196} w={140} h={52} lines={["업무망 DB"]} />
            <Cylinder x={440} y={120} w={150} h={60} lines={["인터넷망 DB", "게시물·첨부·심사"]} />
            <Arrow d="M95 90 V118" label="새 row_id" lx={136} ly={108} />
            <Arrow d="M282 140 H438" label="SELECT · MERGE" lx={360} ly={132} />
            <Arrow d="M438 164 H282" dashed label="결정문 등 반영" lx={360} ly={180} />
            <Arrow d="M90 180 V194" />
            <text x={510} y={230} textAnchor="middle" fontSize="11" fill="#444">인터넷망 → 업무망 / 업무망 → 인터넷망</text>
          </svg>
          <figcaption>이벤트가 생기면 sync 테이블에 대상 테이블과 row_id를 등록하고, 배치가 그 row_id로 대상 테이블을 조회해 반대편 DB에 INSERT·UPDATE(MERGE)했습니다. 일괄 배치는 실시간 배치의 누락·어긋남을 보정합니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 원래 매퍼 — 어떤 테이블이든 되는 두 개의 statement</h3>
        <pre className="rdoc-code">{`<select id="selectSyncInfo" resultType="map">
    SELECT * FROM \${targetTable} WHERE ROW_ID = #{rowId}
</select>
<update id="updateSyncInfoReg">
    MERGE INTO \${targetTable} USING DUAL ON (ROW_ID = #{rowId})
    WHEN MATCHED THEN UPDATE SET
      <foreach collection="updateList" item="item" separator=",">
        \${item.columnName} = #{item.columnValue}
      </foreach>
    WHEN NOT MATCHED THEN INSERT (...동일한 foreach...)
</update>`}</pre>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. 무엇이 위험했나 — SQL의 뼈대가 런타임 문자열</h3>
        <table className="rdoc-table rdoc-compare">
          <thead><tr><th>기준</th><th>AS-IS 범용 동적 SQL</th><th>TO-BE 테이블별 정적 SQL</th></tr></thead>
          <tbody>
            <tr><td>치환</td><td>테이블명·UPDATE 컬럼·INSERT 컬럼을 <code>${"{}"}</code>로 조립</td><td>전부 <code>#{"{}"}</code> 바인딩, 컬럼 명시</td></tr>
            <tr><td>SQL Injection</td><td>호출 경로가 외부 입력과 닿는 순간 삽입 가능</td><td>값만 바인딩되어 구조가 바뀌지 않음</td></tr>
            <tr><td>가시성</td><td>실행될 SQL이 소스에 완성형으로 없음</td><td>리뷰·스캔 가능한 완성형 SQL</td></tr>
            <tr><td>스키마 변경</td><td><code>SELECT *</code>가 새 컬럼까지 조용히 동기화</td><td>매퍼 수정이 강제되어 변경이 드러남</td></tr>
            <tr className="is-key"><td>테이블 추가</td><td>SQL 없이 메타데이터만 넘기면 됨</td><td>select·merge 두 개를 직접 작성 (트레이드오프)</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">4. TO-BE — 테이블명은 SQL 조각이 아니라 statement 이름</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 180" role="img" aria-label="테이블명으로 statement id를 고르고, 없으면 실행이 거부된다">
            <ArrowDefs />
            <Box x={0} y={60} w={140} h={56} lines={["SyncVO", "targetTable"]} />
            <Arrow d="M140 88 H196" />
            <Diamond cx={250} cy={88} size={52} label="id 존재?" />
            <Arrow d="M302 88 H360" label="예" lx={330} ly={80} />
            <Box x={362} y={20} w={278} h={60} tone="accent" lines={["select_TB_BOARD_A", "merge_TB_BOARD_A …"]} />
            <text x={500} y={100} textAnchor="middle" fontSize="11" fill="#444">매퍼에 정의된 9개 테이블만 실행</text>
            <Arrow d="M250 140 V160 H360" label="아니오" lx={290} ly={154} />
            <Box x={362} y={136} w={278} h={40} tone="soft" lines={["실행 거부 (사실상 화이트리스트)"]} />
          </svg>
        </figure>
        <pre className="rdoc-code">{`return selectOne("SyncDAO.select_" + syncInfo.getTargetTable().toUpperCase(), syncInfo);
return update("SyncDAO.merge_" + syncInfo.getTargetTable().toUpperCase(), targetInfo);`}</pre>
        <ul className="rdoc-list">
          <li>Service·스케줄러·호출부 인터페이스는 그대로 두고 DAO와 매퍼만 바꿔 영향 범위를 DAO 계층에 가뒀습니다.</li>
          <li>원본 조회 결과가 없을 때도 merge가 돌아 반대편이 NULL로 덮일 수 있던 경로에 “원본이 있을 때만 merge, 없으면 skip + 로그” 가드를 넣었습니다.</li>
          <li>코드레이 본 분석 전에 스스로 찾아 조치해 SQL 삽입 검출 0건으로 마무리했습니다.</li>
        </ul>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">5. 사고 — 대상 목록을 코드에서 뽑은 대가</h3>
        <p>
          정적 statement를 만들 대상 목록을 소스에 하드코딩된 테이블 목록에서 뽑았습니다. 실제 연계 대상의 전수 목록은 동기화 이력(hist) 테이블에 있었고,
          코드 목록에 없던 테이블 하나의 statement가 만들어지지 않았습니다. 요청 자체가 생기지 않아 실패 로그조차 없는 <strong>조용한 연계 누락</strong>이었습니다.
        </p>
        <ol className="rdoc-chain" aria-label="누락 사고 수습 순서">
          <li><span>발견</span><strong>양쪽 데이터 어긋남</strong><em>에러 없음</em></li>
          <li><span>원인</span><strong>statement 누락</strong><em>이력 기준이면 나왔을 테이블</em></li>
          <li><span>보정</span><strong>차이 row 식별·보정 SQL</strong><em>csql + nohup 백그라운드</em></li>
          <li className="is-key"><span>재확인</span><strong>건수·키 대사</strong><em>이력 ↔ 코드 목록 일치</em></li>
        </ol>
        <pre className="rdoc-code">{`nohup csql -u <user> <db> -i sync_recover.sql > sync_recover.log 2>&1 &
tail -f sync_recover.log   # 진행 상황 모니터링`}</pre>

        <h3 className="rdoc-h">6. 잘한 점과 아쉬운 점</h3>
        <table className="rdoc-table">
          <thead><tr><th>잘한 점</th><th>아쉬운 점</th></tr></thead>
          <tbody>
            <tr><td>스캐너가 돌기 전에 구조적 위험을 찾아 조치</td><td>전환 대상 목록을 운영 이력이 아니라 코드에서 뽑음</td></tr>
            <tr><td>SQL이 소스에 완성형으로 존재 — 리뷰·스캔 가능</td><td>누락을 감지할 대사 장치를 함께 만들지 않음</td></tr>
            <tr><td>인터페이스 유지, 영향 범위를 DAO 계층으로</td><td>statement id 문자열 연결은 런타임에야 오류 — enum까지 못 감</td></tr>
            <tr><td>원본 없을 때 NULL 덮어쓰기 경로 차단</td><td>97개 컬럼 수작업 전환과 양쪽 실데이터 왕복 검증에 시간 소요</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">7. 배운 점</h3>
        <ul className="rdoc-list">
          <li>“어떤 테이블이든 되는 코드”는 “무슨 SQL이 나가는지 아무도 모르는 코드”였다.</li>
          <li><code>${"{}"}</code>는 SQL을 만들고 <code>#{"{}"}</code>는 값을 바인딩한다. “지금은 내부값이라 안전”은 현재만 보는 판단이다.</li>
          <li>전수 조사의 기준은 코드가 아니라 운영 데이터다. 대상 목록은 실적 데이터에서 뽑고 코드와 교차 검증한다.</li>
          <li>요청 자체가 없는 누락은 정합성 대사 같은 능동적 점검 없이는 드러나지 않는다.</li>
          <li>보안 조치에도 얻은 것과 포기한 것(편의 ↔ 안전·가시성)을 기록해야 되돌림을 막는다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「MyBatis 연계 로직 — 범용 동적 SQL을 테이블별 정적 SQL로 바꾼 이유」를 A4 문서로 재구성 (예시는 일반화)</p>
      </article>
    </>
  );
}
