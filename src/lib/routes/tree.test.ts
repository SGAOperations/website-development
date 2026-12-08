import { describe, it, expect } from "vitest";
import { buildRouteTree, planRouteMove } from "./tree";

const routes = [
  { id: 1, path: "/" },
  { id: 2, path: "/ffff" },
  { id: 3, path: "/ffff/test", parentId: 2 },
  { id: 4, path: "/about" },
];

describe("buildRouteTree", () => {
  it("nests by path when parentId is missing", () => {
    const tree = buildRouteTree(routes);
    expect(tree).toHaveLength(1);
    expect(tree[0].children.map((c) => c.path)).toEqual(["/about", "/ffff"]);
    expect(tree[0].children[1].children.map((c) => c.path)).toEqual(["/ffff/test"]);
  });
});

describe("planRouteMove", () => {
  it("rewrites subtree paths", () => {
    const changes = planRouteMove(routes, 2, 4);
    expect(changes.map((c) => c.path)).toEqual(["/about/ffff", "/about/ffff/test"]);
  });
  it("moves to root", () => {
    expect(planRouteMove(routes, 3, 1)[0].path).toBe("/test");
  });
  it("rejects moving into a descendant", () => {
    expect(() => planRouteMove(routes, 2, 3)).toThrow();
  });
  it("rejects collisions", () => {
    const r = [...routes, { id: 5, path: "/about/ffff" }];
    expect(() => planRouteMove(r, 2, 4)).toThrow(/already exists/);
  });
});
