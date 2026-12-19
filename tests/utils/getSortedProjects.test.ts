import { describe, it, expect } from "vitest";
import { getSortedProjects } from "@/utils/getSortedProjects";

function makeProject(title: string, added: string, order?: number) {
  return { id: title, data: { title, added: new Date(added), order } } as any;
}

const titles = (projects: any[]) =>
  getSortedProjects(projects).map(p => p.data.title);

describe("getSortedProjects", () => {
  it("puts the most recently added project first, whatever its order", () => {
    expect(
      titles([
        makeProject("old", "2026-06-12", 1),
        makeProject("new", "2026-12-18", 10),
        makeProject("mid", "2026-10-25", 7),
      ])
    ).toEqual(["new", "mid", "old"]);
  });

  it("uses order, then title, for projects added on the same day", () => {
    expect(
      titles([
        makeProject("b", "2026-10-25"),
        makeProject("a", "2026-10-25"),
        makeProject("second", "2026-10-25T09:00:00Z", 2),
        makeProject("first", "2026-10-25", 1),
      ])
    ).toEqual(["first", "second", "a", "b"]);
  });

  it("does not mutate the input", () => {
    const input = [
      makeProject("old", "2026-06-12"),
      makeProject("new", "2026-12-18"),
    ];
    getSortedProjects(input);
    expect(input[0].data.title).toBe("old");
  });
});
