import { describe, expect, test } from "vitest";
import { jeonseCases } from "./projectCases";
import projects, { billingOperationsProject, projectCases } from "./projects";
import { highlights } from "./careerContent";
import { careerPages } from "./resumeCareer";
import homeStops from "./homeStops";
import education from "./education";
import awards from "./awards";
import licenses from "./licenses";
import abacusProjectDetails from "./abacusProjectDetails";

describe("projects", () => {
  test("slug는 중복되지 않고 URL로 쓸 수 있는 형태다", () => {
    const slugs = projects.map((project) => project.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/));
  });

  test("화면과 이력서가 요구하는 필드와 소속 회사·팀이 모두 채워져 있다", () => {
    projects.forEach((project) => {
      expect(project.companyId).toBeTruthy();
      expect(project.company).toBeTruthy();
      expect(project.team).toBeTruthy();
      expect(project.affiliation).toBeTruthy();
      expect(project.title).toBeTruthy();
      expect(project.period).toBeTruthy();
      expect(project.role).toBeTruthy();
      expect(project.mainTasks.length).toBeGreaterThan(0);
      expect(project.skills.length).toBeGreaterThan(0);
      expect(project.achievements.length).toBeGreaterThan(0);
    });
  });

  test("노선도 회사별 프로젝트에 모든 경력 프로젝트가 한 번씩 포함된다", () => {
    const listed = homeStops.flatMap((stop) => stop.entries?.map((entry) => entry.project).filter(Boolean) ?? []);
    expect(listed.map(({ slug }) => slug).sort()).toEqual(
      [...projects, billingOperationsProject].map(({ slug }) => slug).sort(),
    );
  });

  test("이력서의 모든 성과와 대표 수치가 공개된 프로젝트 사례와 일치한다", () => {
    const cases = [...projects, billingOperationsProject].flatMap(projectCases);
    const printed = careerPages.flat().flatMap(({ cases }) => cases);
    const printedPoints = printed.map(({ points }) => points.map((point) => point.replaceAll("**", "")));
    for (const { caseId, result } of cases) {
      const outcome = caseId === "static-sync" ? "SQL Injection 14건 해소" : result;
      expect(result).toContain(outcome);
      expect(printedPoints.filter((points) => points.at(-1).includes(outcome))).toHaveLength(1);
    }
    for (const points of printedPoints) {
      expect(cases.some(({ result }) => points.at(-1).startsWith(result))).toBe(true);
    }
    for (const { caseId, metric } of highlights) {
      expect(cases.find((item) => item.caseId === caseId).result).toContain(metric);
    }
  });

  test("성과 항목에는 이력서에 쓰이는 result가 있다", () => {
    projects.forEach((project) => {
      project.achievements.forEach((achievement) => {
        expect(achievement.title).toBeTruthy();
        expect(achievement.result).toBeTruthy();
      });
    });
  });
});

describe("이력 데이터", () => {
  test("목록 항목의 id는 중복되지 않는다", () => {
    [education, awards, licenses].forEach((list) => {
      const ids = list.map((item) => item.id);

      expect(new Set(ids).size).toBe(ids.length);
    });
  });
});

describe("프로젝트 상세 사례", () => {
  test("전세사기 지원 시스템의 상세 사례는 표시 순서나 제목에 의존하지 않는다", () => {
    const project = projects.find(({ slug }) => slug === "jeonse-support-system");
    const achievements = [{ title: "추가 성과" }, ...project.achievements.slice().reverse()];
    const ids = projectCases({ achievements }).map(({ caseId }) => caseId);
    expect(ids.sort()).toEqual(Object.keys(jeonseCases).sort());
  });

  test("애버커스 프로젝트의 모든 성과에 상세 사례 문장이 있다", () => {
    [...projects, billingOperationsProject].filter((project) => project.companyId === "abacus").forEach((project) => {
      const detail = abacusProjectDetails[project.slug];
      expect(detail, project.slug).toBeDefined();
      const ids = project.achievements.map(({ caseId }) => caseId);
      expect(ids.sort(), project.slug).toEqual(Object.keys(detail.cases).sort());
    });
  });
});
