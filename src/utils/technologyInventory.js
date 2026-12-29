import projects, { billingOperationsProject } from "../data/projects";
import { inventoryOnlySkills, inventoryExcludedSkills, inventoryZones, projectInventoryZones } from "../data/technologyInventory";
import { groupProjectTechnologies } from "./projectTechnologies";

const projectSkills = [...projects, billingOperationsProject].flatMap((project) => project.skills);
const technologyGroups = groupProjectTechnologies([...projectSkills, ...inventoryOnlySkills].map((group) => ({
  ...group,
  value: group.value.split(",").map((token) => token.trim()).filter((token) => !inventoryExcludedSkills.has(token)).join(", ")
    // 인벤토리에서는 Spring Boot·Spring Batch(버전 표기 포함)를 Spring 하나로 합칩니다.
    // 같은 이름은 groupProjectTechnologies에서 한 번만 남습니다. 프로젝트 상세에는 원래 이름이 그대로 표시됩니다.
    .replace(/Spring (?:Boot|Batch)(?:\([^)]*\))?/g, "Spring")
    .replace(/Linux\([^)]*\)/g, "Linux"),
})));

/** 기술 이름 → 공용 분류 id. 아이콘 fallback을 고를 때 씁니다. 삽입 순서가 곧 등장 순서입니다. */
export const iconCategoryOf = new Map(technologyGroups.flatMap((group) => group.items.map((name) => [name, group.id])));

const placed = new Set(Object.values(inventoryZones).flatMap((zone) => zone.items));
export const zones = Object.fromEntries(Object.entries(inventoryZones).map(([id, zone]) => [id, { ...zone, items: zone.items.filter((name) => iconCategoryOf.has(name)) }]));
export const etcItems = [...iconCategoryOf.keys()].filter((name) => !placed.has(name));

export function buildProjectInventory({ skills, stackNotes, stackLabels }) {
  const groups = groupProjectTechnologies(skills);
  const categories = new Map(groups.flatMap(({ id, items }) => items.map((name) => [name, id])));
  const itemsOf = (id) => groups.find((group) => group.id === id)?.items ?? [];
  const databases = itemsOf("database");
  const tools = itemsOf("tools");
  const vcs = tools.filter((name) => inventoryZones.vcs.items.includes(name));
  const build = tools.filter((name) => inventoryZones.build.items.includes(name));
  const dependencies = tools.filter((name) => projectInventoryZones.dependencies.items.includes(name));
  const deploy = tools.filter((name) => inventoryZones.deploy.items.includes(name));
  const zoneItems = {
    client: itemsOf("frontend"), application: itemsOf("backend"), server: itemsOf("runtime"),
    storage: databases.filter((name) => !/^Redis\b/i.test(name)),
    cache: databases.filter((name) => /^Redis\b/i.test(name)), messaging: itemsOf("messaging"),
    vcs, build, dependencies, deploy, analysis: itemsOf("quality"), monitoring: itemsOf("monitoring"), ai: itemsOf("ai"),
    tools: tools.filter((name) => ![...vcs, ...build, ...dependencies, ...deploy].includes(name)),
  };
  const zoneMap = Object.fromEntries(Object.entries(zoneItems).map(([id, items]) => [id, {
    label: stackLabels?.[id] ?? projectInventoryZones[id]?.label ?? "개발 도구",
    detail: stackNotes?.[id],
    usage: inventoryZones[id]?.usage,
    items,
  }]));
  const entry = zoneItems.client.length ? "client" : zoneItems.messaging.length ? "messaging" : null;
  const toolGroups = [
    { title: "빌드와 개발", ids: ["vcs", "build", "dependencies", "deploy", "tools"] },
    { title: "품질과 운영", ids: ["analysis", "monitoring"] },
    { title: "AI 어시스트", ids: ["ai"] },
  ].filter(({ ids }) => ids.some((id) => zoneItems[id].length));

  return { zoneMap, categories, entry, toolGroups };
}
