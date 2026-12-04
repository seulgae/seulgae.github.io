/**
 * 릴리스 문서 — GW 연동 오류 일일 메일 보고 체계 (LGU+ 빌링 GW)
 * 블로그 글 gw-daily-error-reporting-workflow의 내용을 A4 3장으로 다시 그린 문서입니다.
 *   1장: 개요·성과, 원인을 알아도 조치가 끝나지 않던 문제, 오류 유형별 확인 내용
 *   2장: 일일 보고 흐름, 역할 구분, 메일 표 예시
 *   3장: 잔여 오류 재발행, 결과, 다시 한다면, 배운 점
 *
 * @author seulgae
 * @version 1.0, 블로그 글을 A4 문서로 재구성
 */
import { Arrow, ArrowDefs, Box, Cylinder } from "./DocDiagram";

const TOTAL = 3;

function PageHead({ no }) {
  return (
    <header className="rdoc-head">
      <span>LGU+ 빌링 GW · 일일 오류 보고 체계</span>
      <span>{no} / {TOTAL}</span>
    </header>
  );
}

/** 왼쪽에서 오른쪽으로 이어지는 단계 상자들 (두 줄 배치) */
function StepFlow({ steps, label }) {
  const perRow = 3;
  return (
    <svg viewBox="0 0 640 196" role="img" aria-label={label}>
      <ArrowDefs />
      {steps.map(([title, sub, tone], index) => {
        const row = Math.floor(index / perRow);
        const col = row === 0 ? index % perRow : perRow - 1 - (index % perRow);
        const x = col * 220;
        const y = row * 108 + 6;
        return <Box key={title} x={x} y={y} w={196} h={72} tone={tone} lines={[`${index + 1}. ${title}`, sub]} />;
      })}
      <Arrow d="M196 42 H218" />
      <Arrow d="M416 42 H438" />
      <Arrow d="M538 78 V112" />
      <Arrow d="M438 150 H418" />
      <Arrow d="M218 150 H198" />
    </svg>
  );
}

export default function GwDailyReportDoc() {
  return (
    <>
      {/* ---------- 1장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={1} />
        <p className="rdoc-kicker">RELEASE · Operations · Collaboration</p>
        <h2 className="rdoc-title">연동 오류를 담당자의 조치로 연결하는 일일 메일 보고 체계</h2>
        <p className="rdoc-lead">
          GW 모니터링에 남은 미처리 오류를 파트별 표로 정리해 담당 운영자에게 매일 메일로 보내고 PL·PM을 참조에 넣었습니다.
          운영 데이터의 판단은 담당 파트에 두면서, 오류가 조치로 이어지게 만든 업무 방식입니다.
        </p>

        <div className="rdoc-metrics">
          <div><span>공유 주기</span><strong>매일</strong><em>파트별 미처리 내역 표</em></div>
          <div><span>받는 사람</span><strong>운영자 + PL·PM</strong><em>같은 현황을 기준으로</em></div>
          <div className="is-key"><span>주간 연동 오류</span><strong>약 70 → 5건</strong><em>각 파트 조치와 함께</em></div>
        </div>

        <h3 className="rdoc-h">1. 문제 — 원인을 알아도 조치가 끝나지 않았다</h3>
        <figure className="rdoc-figure">
          <svg viewBox="0 0 640 170" role="img" aria-label="연동 파트와 업무 파트 사이에서 보정 요청이 되돌아오는 구조">
            <ArrowDefs />
            <Cylinder x={0} y={40} w={120} h={76} lines={["GW 모니터링", "실패 내역"]} />
            <Arrow d="M120 78 H178" />
            <Box x={180} y={40} w={160} h={76} lines={["연동 파트", "실패·원인 확인"]} />
            <Box x={460} y={40} w={180} h={76} lines={["업무 파트 운영자", "값이 맞는지 판단"]} />
            <Arrow d="M340 64 H458" label="원인 전달" lx={400} ly={56} />
            <Arrow d="M458 98 H342" dashed label="보정 요청이 되돌아옴" lx={400} ly={118} />
            <text x={320} y={160} textAnchor="middle" fontSize="12" fontWeight="700" fill="#111">→ 판단·조치가 이어지지 않고 오류가 미처리로 남음</text>
          </svg>
          <figcaption>보정 프로그램이 있어도 업무상 올바른 값은 그 데이터를 쓰는 운영자가 판단해야 했습니다. 연동 파트가 운영 데이터를 임의로 수정하지 않았습니다.</figcaption>
        </figure>

        <h3 className="rdoc-h">2. 건수만으로는 다음 행동이 정해지지 않았다</h3>
        <table className="rdoc-table">
          <thead><tr><th>오류 유형</th><th>확인할 내용</th></tr></thead>
          <tbody>
            <tr><td>이벤트 처리 순서 문제</td><td>현재 이벤트에 필요한 선행 데이터가 준비되어 있는지</td></tr>
            <tr><td>컬럼 바이트 초과 (화면 MS949 ↔ 응용 DB)</td><td>화면에서 통과한 값이 대상 컬럼 바이트 길이 안에 들어가는지</td></tr>
            <tr><td>신규 컬럼·매핑 누락</td><td>발행 데이터와 대상 테이블을 잇는 규칙이 반영되어 있는지</td></tr>
            <tr><td>발행 누락·원천 데이터 불일치</td><td>필요한 데이터가 발행되었는지, 발행 값이 실제 업무 데이터와 맞는지</td></tr>
          </tbody>
        </table>
      </article>

      {/* ---------- 2장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={2} />
        <h3 className="rdoc-h">3. 일일 보고 흐름</h3>
        <figure className="rdoc-figure">
          <StepFlow
            label="일일 보고 흐름 여섯 단계"
            steps={[
              ["실패 데이터 확인", "메시지 저장 내역·GW 화면"],
              ["원인 확인", "로그와 데이터"],
              ["표로 정리", "담당 파트·남은 조치", "soft"],
              ["일일 메일 공유", "운영자 수신 · PL/PM 참조", "accent"],
              ["담당 파트 조치", "업무 데이터 확인·보정"],
              ["반영 재확인", "GW 모니터링·대사"],
            ]}
          />
        </figure>

        <h3 className="rdoc-h">4. 누가 무엇을 하나 — 역할 구분</h3>
        <table className="rdoc-table">
          <thead><tr><th>역할</th><th>하는 일</th></tr></thead>
          <tbody>
            <tr className="is-key"><td>연동 파트 (본인)</td><td>실패·원인 조사, 미처리 내역을 빠짐없이 정리해 매일 공유, 반영 결과 재확인</td></tr>
            <tr><td>업무 파트 운영자</td><td>값의 의미와 수정 영향을 판단하고 보정 프로그램 등으로 조치</td></tr>
            <tr><td>청구·과금 PM</td><td>실패 데이터별 담당 운영자 배분·관리</td></tr>
            <tr><td>PL·PM (참조)</td><td>담당자가 받은 요청과 같은 현황으로 파트별 남은 일 검토</td></tr>
            <tr><td>발행 파트</td><td>원천 값이 문제인 건의 수정과 재발행</td></tr>
          </tbody>
        </table>

        <h3 className="rdoc-h">5. 메일 표에는 다음에 할 일을 담았다</h3>
        <table className="rdoc-table">
          <thead><tr><th>확인 대상</th><th>원인·현재 상태</th><th>담당 파트에 요청할 내용</th></tr></thead>
          <tbody>
            <tr><td>선행 데이터가 없는 실패</td><td>현재 이벤트에 필요한 데이터 확인 필요</td><td>선행 데이터의 존재·발행 여부 확인</td></tr>
            <tr><td>컬럼 길이 초과 값</td><td>원천 값과 대상 바이트 길이 조건 불일치</td><td>유지할 값과 보정 가능 범위 확인</td></tr>
            <tr><td>원천·대상 불일치</td><td>발행 값과 업무 데이터 정합성 확인 필요</td><td>올바른 값 판단 후 보정 조치 검토</td></tr>
          </tbody>
        </table>
        <p className="rdoc-note">공유 방식의 취지를 보여 주는 예시이며 실제 메일 양식·운영 데이터가 아닙니다. 실무에서는 오류를 찾을 식별 정보와 담당 파트가 함께 붙습니다. 특이한 데이터도 남은 이유와 함께 공유해 목록에서 사라지지 않게 했습니다.</p>
      </article>

      {/* ---------- 3장 ---------- */}
      <article className="release-a4 rdoc">
        <PageHead no={3} />
        <h3 className="rdoc-h">6. 잔여 오류는 발행 파트의 수정·재발행으로</h3>
        <p>5건 수준으로 줄어든 뒤에도 모델명의 특수기호, <code>NOT NULL</code> 컬럼에 대응하는 값의 <code>null</code> 발행처럼 원천 값 자체를 고쳐야 하는 건이 남았습니다. 연동 파트가 임의 값을 채우지 않고 발행 파트에 직접 요청했습니다.</p>
        <ol className="rdoc-chain" aria-label="잔여 오류 재발행 흐름">
          <li><span>확인</span><strong>잔여 실패 데이터</strong><em>특수기호·필수값 누락</em></li>
          <li><span>요청</span><strong>발행 파트에 메일</strong><em>어느 항목, 어떤 조건</em></li>
          <li><span>조치</span><strong>수정 후 재발행</strong><em>발행 파트</em></li>
          <li className="is-key"><span>확인</span><strong>재연동 결과</strong><em>원천·대상 정합성</em></li>
        </ol>

        <h3 className="rdoc-h">7. 결과</h3>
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
          <figcaption>약 70건은 운영 중 파악한 주간 수준의 어림값입니다. 메일 보고만의 효과를 따로 잰 수치가 아니며, 원인 분석·대응 절차 정비·각 파트의 조치가 함께 만든 결과입니다.</figcaption>
        </figure>
        <p>연동 데이터는 각 파트의 요금 생성·과금 배치로 이어졌습니다. 월초·월중·월말 운영 작업에 차질이 없도록 오류를 쌓아 두지 않고 조치로 연결하려 했습니다.</p>

        <h3 className="rdoc-h">8. 지금 다시 운영한다면</h3>
        <ul className="rdoc-list">
          <li>미처리 사유(업무 판단 대기·원천 수정 대기·재발행 대기)와 마지막 확인 내역을 기록한다.</li>
          <li>월초·월중·월말 요금 생성·과금 작업과 연결되는 건을 먼저 본다.</li>
          <li>미처리 기간, 재발행 요청 후 처리 시간, 같은 원인의 재발 건을 지표로 남긴다.</li>
        </ul>

        <h3 className="rdoc-h">9. 배운 점</h3>
        <ul className="rdoc-list">
          <li>운영의 완료 기준은 원인 파악이 아니라 후속 업무(요금 생성·과금)의 정상 진행까지다.</li>
          <li>조사할 것은 조사하고, 담당자가 판단할 부분은 구체적인 요청으로 바꾸고, 반영 결과를 다시 확인한다.</li>
          <li>공유 자료는 현황 전달을 넘어 받는 사람의 다음 행동을 정할 수 있어야 한다.</li>
        </ul>
        <p className="rdoc-source">출처: 블로그 글 「연동 오류를 담당자의 조치로 연결하기」를 A4 문서로 재구성</p>
      </article>
    </>
  );
}
