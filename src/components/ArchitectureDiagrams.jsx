import { useId, useRef, useState } from "react";
import diagramsBySlug from "../data/architectureDiagrams";
import MobileArchitecture from "./MobileArchitecture";
import "../styles/architectureDiagrams.css";

/**
 * 아키텍처 도구 이름과 등록된 로고를 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "ArchitectureDiagrams"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.name 기술 이름
 * @param {string|null} props.logo 로고 파일 식별자
 * @returns {import("react").ReactElement} 기술 이름과 로고를 담은 요소
 */
function Tech({ name, logo }) {
  return <span className="arch-tech">{logo && <img src={`/tech-logos/${logo}.svg`} alt="" loading="lazy" width="22" height="22" />}<span>{name}</span></span>;
}

/**
 * 구성도와 모바일 목록에 선택 상태를 공유하고 구성 요소의 역할과 확대 보기를 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "./MobileArchitecture.jsx"
 * @param {object} props 컴포넌트 속성
 * @param {object} props.figure 노드·연결·설명이 담긴 구성도
 * @param {string} props.theme 구성도 색상 테마
 * @param {boolean} props.expandable 확대 보기 제공 여부
 * @param {boolean} props.showHelp 조작 도움말 표시 여부
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function Diagram({ figure, theme, expandable, showHelp }) {
  const [selectedId, setSelectedId] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const uid = useId().replace(/:/g, "");
  const selected = figure.nodes.find((node) => node.id === selectedId);
  const connected = new Set([selectedId]);
  figure.edges.forEach((edge) => {
    if (edge.from === selectedId || edge.to === selectedId) { connected.add(edge.from); connected.add(edge.to); }
  });
  /**
   * 구성 요소를 선택하거나 이미 선택한 요소의 선택을 해제합니다.
   * @param {string} id 구성 요소 ID
   */
  const select = (id) => setSelectedId((previous) => previous === id ? null : id);

  /**
   * 기본 구성도와 확대 구성도가 서로 다른 SVG 참조 ID를 사용하도록 렌더링합니다.
   * @param {string} suffix 보기 유형을 구분하는 ID 접미사
   * @returns {import("react").ReactElement} 구성도 SVG
   */
  function canvas(suffix) {
    const prefix = `${uid}-${suffix}`;
    return (
      <svg viewBox={`0 0 960 ${figure.height}`} className="arch-canvas" role="group" aria-label={figure.summary}>
        <title>{figure.title}</title><desc>{figure.summary}</desc>
        <defs>
          {["data", "lookup", "retry"].map((type) => <marker key={type} id={`${prefix}-${type}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" className={`arch-arrowhead arch-${type}`} /></marker>)}
          <pattern id={`${prefix}-grid`} width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#dce4ed" /></pattern>
        </defs>
        <rect width="960" height={figure.height} fill={`url(#${prefix}-grid)`} />
        {figure.zones.map((zone) => <g key={zone.label} className={zone.owned ? "arch-zone arch-zone-owned" : "arch-zone"}>
          <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="14" />
          <text x={zone.x + 16} y={zone.y + 27}>{zone.label}</text>
        </g>)}
        {figure.edges.map((edge, index) => <g key={index} className={`arch-edge arch-${edge.type}${selectedId && edge.from !== selectedId && edge.to !== selectedId ? " arch-dim" : ""}`}>
          <path d={edge.d} markerEnd={`url(#${prefix}-${edge.type})`} markerStart={edge.both ? `url(#${prefix}-${edge.type})` : undefined} />
          {edge.label && <text x={edge.x} y={edge.y} textAnchor="middle">{edge.label}</text>}
        </g>)}
        {figure.nodes.map((node) => <g key={node.id} transform={`translate(${node.x} ${node.y})`} className={`arch-node${node.owned ? " arch-node-owned" : ""}${selectedId && !connected.has(node.id) ? " arch-dim" : ""}`} role="button" tabIndex={0} aria-pressed={node.id === selectedId} aria-label={`${node.title} 역할 보기`} onClick={() => select(node.id)} onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(node.id); }
        }}>
          {node.kind === "decision" ? <>
            <polygon className="arch-node-bg" points={`${node.w / 2},0 ${node.w},${node.h / 2} ${node.w / 2},${node.h} 0,${node.h / 2}`} />
            <text className="arch-node-title arch-decision-title" x={node.w / 2} y={node.h / 2 + 5} textAnchor="middle">{node.title}</text>
          </> : <>
          <rect className="arch-node-bg" width={node.w} height={node.h} rx="10" />
          {node.logo ? <image href={`/tech-logos/${node.logo}.svg`} x="14" y="12" width={node.logo === "oracle" ? "68" : "29"} height="29" aria-hidden="true" /> : node.kind === "database" ? <g className="arch-glyph" aria-hidden="true"><path d="M15 19 V35 C15 42 43 42 43 35 V19" /><ellipse cx="29" cy="19" rx="14" ry="5" /><path d="M15 27 C15 34 43 34 43 27" /></g> : <g className="arch-glyph" aria-hidden="true"><rect x="15" y="14" width="29" height="23" rx="4" /><path d="M20 22 H38 M20 29 H33" /></g>}
          {node.owned && <text className="arch-ownership" x={node.w - 12} y="29" textAnchor="end">{figure.ownershipLabel ?? "담당 개선"}</text>}
          <text className="arch-node-title" x="14" y="59">{node.title}</text>
          {node.lines.map((line, index) => <text className="arch-node-line" key={line} x="14" y={80 + index * 17}>{line}</text>)}
          </>}
        </g>)}
      </svg>
    );
  }

  return <figure className={`arch-figure arch-theme-${theme}`}>
    <div className="arch-figure-heading"><h4>{figure.title}</h4>{expandable && <button type="button" ref={trigger} onClick={() => dialog.current.showModal()}>크게 보기 ↗</button>}</div>
    <div className="arch-scroll arch-desktop-scroll" tabIndex={0} role="region" aria-label={`${figure.title} · 데스크톱 구성도`}>{canvas("inline")}</div>
    <MobileArchitecture figure={figure} selectedId={selectedId} connected={connected} onSelect={select} uid={uid} />
    <figcaption>
      <div className="arch-legend">{figure.notes.map((note) => <span key={note}>{note}</span>)}</div>
      {showHelp && <p className="arch-help">구성 요소를 누르면 연결된 흐름과 역할을 볼 수 있습니다. 모바일에서는 구성 요소와 연결 흐름을 세로로 확인할 수 있습니다.</p>}
      <div className="arch-selection" aria-live="polite"><strong>{selected ? selected.title : "그림 읽는 순서"}</strong><p>{selected ? selected.detail : figure.summary}</p></div>
      <ol className="arch-reading-guide">{figure.guide.map(([title, body]) => <li key={title}><strong>{title}</strong><p>{body}</p></li>)}</ol>
    </figcaption>
    {expandable && <dialog className={`arch-dialog arch-theme-${theme}`} ref={dialog} aria-label={`${figure.title} 확대`} onClose={() => trigger.current?.focus()} onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="arch-dialog-heading"><strong>{figure.title}</strong><button type="button" onClick={() => dialog.current.close()}>닫기 ×</button></div>
      <div className="arch-scroll">{canvas("expanded")}</div>
      <div className="arch-selection" aria-live="polite"><strong>{selected ? selected.title : "구성 요소를 눌러 역할 확인"}</strong><p>{selected ? selected.detail : figure.summary}</p></div>
    </dialog>}
  </figure>;
}

/**
 * 프로젝트 구성도를 조회하고 지정한 그림과 배경 설명을 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../data/architectureDiagrams.js"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.slug 프로젝트 주소 식별자
 * @param {boolean} [props.expandable=true] 확대 보기 제공 여부
 * @param {string[]} [props.figureIds] 표시할 구성도 ID 목록
 * @param {boolean} [props.showContext=true] 프로젝트 및 기술 설명 표시 여부
 * @param {boolean} [props.showHelp=true] 구성도 조작 도움말 표시 여부
 * @returns {import("react").ReactElement|null} 표시할 화면 또는 데이터가 없을 때 null
 */
export default function ArchitectureDiagrams({ slug, expandable = true, figureIds, showContext = true, showHelp = true }) {
  const data = diagramsBySlug[slug];
  if (!data) return null;
  return <div className="architecture-diagrams">
    {showContext && <p className="arch-intro">{data.intro}</p>}
    {showContext && data.businessContext && <div className="arch-business-context"><span>{data.businessContext.label}</span><div>{data.businessContext.items.map((name) => <Tech key={name} name={name} />)}</div><small>{data.businessContext.description}</small></div>}
    {data.figures.filter((figure) => !figureIds || figureIds.includes(figure.id)).map((figure) => <Diagram key={figure.id} figure={figure} theme={data.theme} expandable={expandable} showHelp={showHelp} />)}
    {showContext && <div className="arch-tool-context"><h4>이 흐름을 개발·운영할 때 사용한 도구</h4><div className="arch-tool-groups">{data.supporting.map((group) => <section key={group.title}><h5>{group.title}</h5><div className="arch-tool-list">{group.tools.map(([name, logo]) => <Tech key={name} name={name} logo={logo} />)}</div><p>{group.text}</p></section>)}</div></div>}
  </div>;
}
