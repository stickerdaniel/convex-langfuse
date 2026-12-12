// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";

interface Step {
  id?: string;
  uses?: string;
  with?: Record<string, unknown>;
}

interface Job {
  if?: string;
  needs?: string | string[];
  uses?: string;
  with?: Record<string, unknown>;
  outputs?: Record<string, string>;
  permissions?: Record<string, string>;
  steps?: Step[];
}

const { permissions, jobs } = parseYaml(
  readFileSync(
    path.resolve(import.meta.dirname, "../.github/workflows/release.yml"),
    "utf8",
  ),
) as { permissions?: Record<string, string>; jobs: Record<string, Job> };
const pack = jobs.pack!;
const release = jobs["github-release"]!;
const PIN = /^stickerdaniel\/pr-guardrails@([0-9a-f]{40})$/u;

describe("GitHub release", () => {
  it("calls the shared release workflow at the action pin", () => {
    const actionPin = (pack.steps ?? []).flatMap(
      (step) => PIN.exec(step.uses ?? "")?.[1] ?? [],
    );
    expect(actionPin).toHaveLength(1);
    expect(release.uses).toBe(
      `stickerdaniel/pr-guardrails/.github/workflows/github-release.yml@${actionPin[0]}`,
    );
  });

  it("gives only the release job contents: write, after the publish", () => {
    expect(permissions).toEqual({ contents: "read" });
    expect(release.permissions).toEqual({ contents: "write" });
    expect(release.needs).toEqual(["pack", "publish"]);
    const writers = Object.entries(jobs).filter(
      ([, job]) => (job.permissions ?? permissions)?.contents === "write",
    );
    expect(writers.map(([id]) => id)).toEqual(["github-release"]);
  });

  it("also releases a version npm already has", () => {
    expect(release.if?.replace(/\s+/gu, " ").trim()).toBe(
      "${{ !cancelled() && needs.pack.result == 'success' && (needs.publish.result == 'success' || (needs.publish.result == 'skipped' && needs.pack.outputs.publish == 'false')) }}",
    );
  });

  it("verifies the pushed tag and releases the notes witness of the pack job", () => {
    expect(pack.steps?.find((step) => step.id === "notes")?.with).toMatchObject(
      {
        check: "release-notes",
        "release-tag": "${{ github.ref_name }}",
        "notes-artifact": "release-notes",
      },
    );
    expect(pack.outputs).toMatchObject({
      "notes-artifact-id": "${{ steps.notes.outputs.notes-artifact-id }}",
      "notes-sha256": "${{ steps.notes.outputs.notes-sha256 }}",
    });
    expect(release.with).toEqual({
      tag: "${{ github.ref_name }}",
      commit: "${{ github.sha }}",
      mode: "verify",
      "notes-artifact-id": "${{ needs.pack.outputs.notes-artifact-id }}",
      "notes-sha256": "${{ needs.pack.outputs.notes-sha256 }}",
    });
  });
});
