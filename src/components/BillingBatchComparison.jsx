import "../styles/billingBatchComparison.css";

const flows = [
  {
    label: "AS-IS · 단일 요금제 처리",
    steps: [
      ["CSV 1개", "파일당 요금제 유형 하나"],
      ["단일 Tasklet", "한 요금제의 과금 데이터 처리"],
      ["과금 반영", "단일 요금제 기준으로 반영"],
    ],
  },
  {
    label: "TO-BE · 4개 요금제 유형 분류·적재",
    steps: [
      ["CSV 읽기 · ItemReader", "지정 SFTP 디렉터리에서 입력 조회"],
      ["유형 분류 · ItemProcessor", "A·B·C·D로 분류하고 적재 형식으로 변환"],
      ["DB 적재 · ItemWriter", "분류 결과를 Chunk 단위로 적재"],
    ],
  },
];

export default function BillingBatchComparison() {
  return (
    <figure className="billing-batch-comparison" aria-label="파일 처리 배치 전환 전후 구조도">
      {flows.map(({ label, steps }) => (
        <div key={label} className="billing-batch-flow">
          <strong className="billing-batch-flow-label">{label}</strong>
          <ol aria-label={label}>
            {steps.map(([title, description]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{description}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption>운영자는 전달받은 CSV를 수정 없이 지정 디렉터리에 업로드합니다. 이후 네 유형 분류와 DB 적재는 배치가 자동으로 수행합니다.</figcaption>
    </figure>
  );
}
