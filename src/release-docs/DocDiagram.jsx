/**
 * A4 릴리스 문서에서 쓰는 SVG 도형 모음입니다. (흰 종이 위 흑백 도형)
 * 좌표는 각 그림의 viewBox 기준입니다.
 *
 * @author seulgae
 * @version 1.0, DB 원통·상자·화살표·판단 마름모
 */

/** 화살표 머리 정의. 그림(svg)마다 한 번 넣습니다. */
export function ArrowDefs() {
  return (
    <defs>
      <marker id="rdoc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
      </marker>
    </defs>
  );
}

/** 여러 줄 글자. lines[0]은 굵게 */
function Lines({ x, y, lines, size = 13 }) {
  return lines.map((line, index) => (
    <text key={line} x={x} y={y + index * (size + 5)} textAnchor="middle" fontSize={index === 0 ? size : size - 2} fontWeight={index === 0 ? 700 : 400}>
      {line}
    </text>
  ));
}

/** DB 원통 */
export function Cylinder({ x, y, w, h, lines, tone = "plain" }) {
  const ry = 9;
  const fill = tone === "accent" ? "#111" : "#fff";
  const ink = tone === "accent" ? "#fff" : "#111";
  return (
    <g color={ink}>
      <path d={`M${x} ${y + ry} V${y + h - ry} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h - ry} V${y + ry}`} fill={fill} stroke="#111" strokeWidth="1.5" />
      <ellipse cx={x + w / 2} cy={y + ry} rx={w / 2} ry={ry} fill={fill} stroke="#111" strokeWidth="1.5" />
      <g fill={ink}><Lines x={x + w / 2} y={y + h / 2 + 8} lines={lines} /></g>
    </g>
  );
}

/** 상자. dashed면 점선(외부 시스템) */
export function Box({ x, y, w, h, lines, dashed = false, tone = "plain" }) {
  const fill = tone === "accent" ? "#111" : tone === "soft" ? "#f1f1f1" : "#fff";
  const ink = tone === "accent" ? "#fff" : "#111";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={fill} stroke="#111" strokeWidth="1.5" strokeDasharray={dashed ? "5 4" : undefined} />
      <g fill={ink}><Lines x={x + w / 2} y={y + h / 2 - ((lines.length - 1) * 9) + 4} lines={lines} /></g>
    </g>
  );
}

/** 판단 마름모 */
export function Diamond({ cx, cy, size, label }) {
  return (
    <g>
      <path d={`M${cx} ${cy - size} L${cx + size} ${cy} L${cx} ${cy + size} L${cx - size} ${cy} z`} fill="#fff" stroke="#111" strokeWidth="1.5" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#111">{label}</text>
    </g>
  );
}

/** 화살표 선. label은 선 옆 설명 */
export function Arrow({ d, label, lx, ly, dashed = false }) {
  return (
    <g color="#111">
      <path d={d} fill="none" stroke="#111" strokeWidth="1.4" strokeDasharray={dashed ? "4 4" : undefined} markerEnd="url(#rdoc-arrow)" />
      {label && <text x={lx} y={ly} textAnchor="middle" fontSize="11" fill="#444">{label}</text>}
    </g>
  );
}
