import BillingBatchComparison from "../components/BillingBatchComparison";

function PageHead({ page }) {
  return (
    <header className="rdoc-head">
      <span>Spring Batch · CSV 분류 및 DB 적재 · 2023.02–2023.03</span>
      <span>{page} / 2</span>
    </header>
  );
}

export default function VColoringBillingChunkDoc() {
  return (
    <>
      <article className="release-a4 rdoc rdoc-flow">
        <PageHead page={1} />
        <h2 className="rdoc-title">대용량 CSV를 4개 유형으로 분류해 DB 적재를 자동화하다</h2>
        <p className="rdoc-lead">
          기존에는 CSV 한 파일에 요금제 유형이 하나만 들어왔고, 단일 Tasklet에서 해당 요금제의 과금 데이터를 처리했습니다.
          요금제가 A·B·C·D 네 유형으로 나뉘면서, 받은 CSV를 그대로 올리면 배치가 유형을 분류해 DB에 적재하도록 확장했습니다.
        </p>

        <h3 className="rdoc-h">1. 요금제 분리 전후의 처리 흐름</h3>
        <BillingBatchComparison />

        <h3 className="rdoc-h">2. 직접 구현한 범위</h3>
        <p>
          기존 JSch 모듈의 SSH 연결과 SFTP 접근 흐름을 파악한 뒤, 그 모듈을 호출해 지정 디렉터리에서 CSV를 찾아 읽는 로직을 작성했습니다.
          ItemProcessor에서 각 행을 A·B·C·D로 분류해 적재 형식으로 변환하고, ItemWriter에서 결과를 DB에 기록하도록 구성했습니다.
        </p>
        <p>유형별 처리 규칙은 DB의 REF 테이블로, 입력 파일 위치는 SFTP 경로 설정으로 관리했습니다.</p>

        <h3 className="rdoc-h">3. 약 10만 건 규모에서 Chunk 방식을 선택한 이유</h3>
        <p>
          기존 Tasklet은 한 요금제의 대상을 조회하고 파일 처리까지 맡았습니다. 대상 조회 범위만 넓히면 유형별 분류 규칙과 DB 적재 로직의 변경이
          같은 클래스에 모입니다. 저는 분류 규칙이 바뀌어도 파일을 읽는 방식과 DB에 쓰는 방식을 따로 유지할 수 있도록 책임을 나눴습니다.
        </p>
        <ul>
          <li><strong>분류 기준과 기록 단위 분리</strong> · A·B·C·D는 데이터의 업무 유형입니다. Chunk 크기는 변환된 결과를 어느 정도씩 묶어 DB에 기록할지 정하는 기준입니다.</li>
          <li><strong>DB에 쓰는 양 제어</strong> · CSV 전체를 한 트랜잭션으로 묶으면 한 번에 기록할 양과 실패 시 되돌릴 범위가 커집니다. 결과를 Chunk로 나눠 기록하도록 설계했습니다.</li>
          <li><strong>묶음 크기의 기준</strong> · 작은 Chunk는 쓰기와 커밋이 잦고, 큰 Chunk는 한 번에 보관할 데이터와 롤백 범위가 커집니다. 처리량과 실패 시 영향 범위를 함께 고려해야 했습니다.</li>
        </ul>
      </article>

      <article className="release-a4 rdoc rdoc-flow">
        <PageHead page={2} />
        <h3 className="rdoc-h">4. JobPass에서 실패한 배치 이어서 실행</h3>
        <p>
          운영 배치의 실행과 재실행은 JobPass에서 했습니다. 배치가 실패하면 원인을 조치한 뒤 재실행해,
          마지막으로 DB에 커밋된 Chunk 다음부터 이어서 처리하도록 구성했습니다.
        </p>
        <p>
          Spring Batch는 Chunk가 성공할 때 DB 쓰기를 커밋합니다. 재시작을 지원하는 Reader는 <code>ItemStream</code>을 통해 읽은 위치를
          <code>ExecutionContext</code>에 저장합니다. 재시작 시 그 위치를 복원하므로, 이미 커밋한 범위는 유지하고 실패한 Chunk부터 재처리할 수 있습니다.
        </p>

        <h3 className="rdoc-h">5. 개선 결과</h3>
        <ul>
          <li><strong>대용량 데이터 분류·적재</strong> · 약 10만 건 규모로 기억하는 CSV를 한 번의 실행에서 네 유형으로 분류하고, 처리 결과를 Chunk 단위로 적재할 수 있게 했습니다.</li>
          <li><strong>CSV 업로드 후 유형별 처리 자동화</strong> · 운영자는 받은 CSV를 그대로 올리고, 이후 A·B·C·D 네 유형의 분류와 DB 적재는 배치가 수행합니다.</li>
          <li><strong>실패 이후 재처리 범위 축소</strong> · JobPass에서 재실행하면 성공한 범위는 유지한 채 남은 데이터부터 처리할 수 있습니다.</li>
        </ul>
        <p className="rdoc-note">약 10만 건은 당시 기억에 따른 입력 규모입니다.</p>
      </article>
    </>
  );
}
