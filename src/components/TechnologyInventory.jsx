import { useEffect, useState } from "react";
import { FiMonitor, FiCpu, FiDatabase, FiLayers, FiShare2, FiServer } from "react-icons/fi";
import { buildProjectInventory, etcItems, iconCategoryOf, zones } from "../utils/technologyInventory";
import ProjectTechnologyItem from "./ProjectTechnologyItem";
import "../styles/projectTechnologies.css";
import "../styles/technologyInventory.css";

// 데스크톱 구조도와 모바일 표에서 같은 도구별 활용 설명을 사용합니다.
function renderTechnology(name, usage, categories = iconCategoryOf) {
  return <ProjectTechnologyItem key={name} name={name} category={categories.get(name)} detail={usage?.[name]} />;
}

/**
 * 기술을 아키텍처의 담당 영역 또는 개발 도구 모음에 표시합니다.
 * @see "./ProjectTechnologyItem.jsx"
 * @param {object} props 인벤토리 영역 속성
 * @param {string} props.id 기술 영역 ID
 * @param {import("react").ElementType} [props.icon] 영역을 나타내는 아이콘
 * @param {string} [props.heading=h4] 영역 제목에 사용할 HTML 태그
 * @returns {import("react").ReactElement|null} 기술 영역 또는 등록된 항목이 없을 때 null
 */
function Zone({ id, icon: Icon, heading: Heading = "h4", zoneMap = zones, categories }) {
  const zone = zoneMap[id];
  if (!zone?.items.length) return null;
  return (
    <div className={`stack-zone stack-zone-${id}`}>
      {Icon && <Icon className="stack-symbol" aria-hidden="true" />}
      <div>
        <Heading>{zone.label}</Heading>
        {zone.detail && <p>{zone.detail}</p>}
        <ul className={zone.usage ? "project-technology-items stack-usage-list" : "project-technology-items"}>
          {zone.items.map((name) => renderTechnology(name, zone.usage, categories))}
        </ul>
      </div>
    </div>
  );
}

function StackTopology({ zoneMap = zones, categories, entry = "client", entryLabel = "HTTP 요청" }) {
  const zoneProps = { zoneMap, categories };
  const targets = ["storage", "cache", "messaging"].filter((id) => id !== entry && zoneMap[id]?.items.length);

  return (
    <div className="stack-topology">
      {entry && <Zone id={entry} icon={entry === "client" ? FiMonitor : FiShare2} {...zoneProps} />}
      {entry && <span className="stack-http">{entryLabel}</span>}
      <div className="stack-host">
        <Zone id="application" icon={FiCpu} {...zoneProps} />
        <Zone id="server" icon={FiServer} {...zoneProps} />
      </div>
      {targets.length > 0 && (
        <div className="stack-targets" aria-label="애플리케이션의 데이터 처리와 외부 연계">
          {targets.map((id) => (
            <Zone key={id} id={id} icon={{ storage: FiDatabase, cache: FiLayers, messaging: FiShare2 }[id]} {...zoneProps} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ProjectStackInventory({ stack, number }) {
  const { zoneMap, categories, entry, toolGroups } = buildProjectInventory(stack);

  return (
    <section id="stack" className="project-case-section technology-inventory route-inventory" aria-labelledby="stack-title">
      <p className="project-case-kicker">{number} · TECH STACK</p>
      <h2 id="stack-title">사용 기술</h2>
      <div className="stack-blueprint">
        <StackTopology zoneMap={zoneMap} categories={categories} entry={entry} entryLabel={entry === "messaging" ? "이벤트 구독" : "HTTP 요청"} />
      </div>
      {toolGroups.length > 0 && (
        <div className="stack-toolbelt">
          {toolGroups.map(({ title, ids }) => (
            <section key={title}>
              {ids[0] !== "ai" && <h4 className="route-tool-title">{title}</h4>}
              {ids.map((id) => <Zone key={id} id={id} zoneMap={zoneMap} categories={categories} />)}
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * 모바일에서 각 영역의 기술과 사용 경험을 두 열로 표시합니다.
 * @see "TechnologyInventory"
 * @returns {import("react").ReactElement} 모바일 사용 기술 표
 */
function InventoryTable() {
  const rows = [...Object.values(zones), { label: "기타 도구", items: etcItems }];
  return (
    <table className="inventory-table" aria-labelledby="technology-inventory-title">
      <thead><tr><th scope="col">영역</th><th scope="col">사용 기술과 경험</th></tr></thead>
      <tbody>
        {rows.filter((row) => row.items.length > 0).map(({ label, items, detail, usage }) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>
              <ul className={usage ? "project-technology-items stack-usage-list" : "project-technology-items"}>
                {items.map((name) => renderTechnology(name, usage))}
              </ul>
              {detail && <p>{detail}</p>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const mobileQuery = "(max-width: 720px)";

/**
 * 여러 프로젝트에서 수행한 업무를 웹 서비스의 요청 흐름에 대응시킵니다.
 * @see "./ProjectTechnologyItem.jsx"
 * @returns {import("react").ReactElement} 화면 크기에 맞춘 기술 인벤토리
 */
export default function TechnologyInventory() {
  const [mobile, setMobile] = useState(() => window.matchMedia?.(mobileQuery).matches ?? false);
  useEffect(() => {
    const media = window.matchMedia?.(mobileQuery);
    if (!media) return;
    const updateLayout = () => setMobile(media.matches);
    updateLayout();
    media.addEventListener("change", updateLayout);
    return () => media.removeEventListener("change", updateLayout);
  }, []);

  return (
    <section className="technology-inventory" id="skills" aria-labelledby="technology-inventory-title">
      <header>
        <h2 id="technology-inventory-title">기술 인벤토리</h2>
      </header>
      {mobile ? <InventoryTable /> : (
        <>
          <section className="stack-blueprint" aria-labelledby="stack-service-title">
            <h3 id="stack-service-title">보유 기술 아키텍처</h3>
            <StackTopology />
          </section>
          <div className="stack-toolbelt">
            <section>
              <h3>빌드와 배포</h3>
              <Zone id="vcs" /><Zone id="build" /><Zone id="deploy" />
            </section>
            <section>
              <h3>품질과 운영</h3>
              <Zone id="analysis" /><Zone id="monitoring" />
            </section>
            <section>
              <Zone id="ai" heading="h3" />
            </section>
          </div>
          {etcItems.length > 0 && (
            <div className="stack-zone">
              <h4>기타 도구</h4>
              <ul className="project-technology-items">{etcItems.map((name) => <ProjectTechnologyItem key={name} name={name} category={iconCategoryOf.get(name)} />)}</ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
