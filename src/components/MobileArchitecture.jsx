/**
 * 구성도의 구성 요소와 연결을 모바일에서 접고 펼칠 수 있는 세로 목록으로 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./ArchitectureDiagrams.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {object} props.figure 노드와 연결 목록을 가진 구성도
 * @param {string|null} props.selectedId 현재 선택된 노드 ID
 * @param {Set<string|null>} props.connected 선택 노드와 연결된 노드 ID 집합
 * @param {function} props.onSelect 노드 선택 콜백
 * @param {string} props.uid 접근성 연결에 사용할 구성도 고유 ID
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function MobileArchitecture({ figure, selectedId, connected, onSelect, uid }) {
  const groups = figure.zones.map((zone) => ({ ...zone, nodes: [] }));
  const other = { label: "연결 대상", nodes: [] };
  figure.nodes.forEach((node) => {
    const x = node.x + node.w / 2;
    const y = node.y + node.h / 2;
    const zone = groups.filter((group) => x >= group.x && x <= group.x + group.w && y >= group.y && y <= group.y + group.h)
      .sort((a, b) => a.w * a.h - b.w * b.h)[0];
    (zone || other).nodes.push(node);
  });
  const nodes = new Map(figure.nodes.map((node) => [node.id, node]));
  const flows = new Map();
  figure.edges.forEach((edge) => {
    const key = JSON.stringify([edge.from, edge.to, edge.label, edge.type, edge.both]);
    if (flows.has(key)) flows.get(key).count += 1;
    else flows.set(key, { ...edge, count: 1 });
  });

  return (
    <div className="arch-mobile-layout" aria-label={`${figure.title} 모바일 구성도`}>
      <p className="arch-mobile-summary">{figure.summary}</p>
      <div className="arch-mobile-zones">{[...groups, other].filter((group) => group.nodes.length).map((group) => (
        <section className="arch-mobile-zone" key={group.label}>
          <h5>{group.label}</h5>
          {group.nodes.map((node) => (
            <div key={node.id} className={`arch-mobile-component${selectedId && !connected.has(node.id) ? " arch-mobile-muted" : ""}`}>
              <button type="button" className="arch-mobile-node" aria-label={`${node.title} 역할 보기`} aria-expanded={node.id === selectedId} aria-controls={node.id === selectedId ? `${uid}-mobile-${node.id}` : undefined} onClick={() => onSelect(node.id)}>
                <span className="arch-mobile-node-heading">{node.logo && <img src={`/tech-logos/${node.logo}.svg`} alt="" width="22" height="22" loading="lazy" />}<strong>{node.title}</strong>{node.owned && <small>{figure.ownershipLabel ?? "담당 개선"}</small>}</span>
                <span className="arch-mobile-node-lines">{node.lines.join(" · ")}</span>
              </button>
              {node.id === selectedId && <p id={`${uid}-mobile-${node.id}`} className="arch-mobile-detail">{node.detail}</p>}
            </div>
          ))}
        </section>
      ))}</div>
      <section className="arch-mobile-connections" aria-label="구성 요소 연결 흐름">
        <h5>연결 흐름</h5>
        <ul>{[...flows.entries()].map(([key, flow]) => (
          <li key={key} className={selectedId && flow.from !== selectedId && flow.to !== selectedId ? "arch-mobile-muted" : undefined}>
            {flow.label && <span className="arch-mobile-flow-label">{flow.label}</span>}
            <div className="arch-mobile-flow"><span>{nodes.get(flow.from)?.title}</span><b aria-label={flow.both ? "양방향" : "전달"}>{flow.both ? "↔" : "→"}</b><span>{nodes.get(flow.to)?.title}</span>{flow.count > 1 && <small>×{flow.count}</small>}</div>
          </li>
        ))}</ul>
      </section>
    </div>
  );
}
