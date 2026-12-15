import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { createStation } from "./station";
import {
  buildAnamorph,
  placeShards,
  projectFromStation,
  STATION_DISTANCE,
} from "./anamorph";
import {
  FRAME_SHARDS,
  markBox,
  MARK_MARGIN,
  SIGNAL_SHARD,
  TALOS_HEIGHT,
  TALOS_SHARDS,
  VERTEX_COUNT,
} from "./mark";

const placed = placeShards(TALOS_SHARDS, { frame: FRAME_SHARDS });

describe("the Station Point (D35)", () => {
  it("lines every corner up with the flat mark from the station point", () => {
    placed.forEach(({ front, back }, index) => {
      TALOS_SHARDS[index].forEach(([u, v], k) => {
        for (const point of [front[k], back[k]]) {
          const [x, y] = projectFromStation(point);
          expect(x).toBeCloseTo(u, 6);
          expect(y).toBeCloseTo(v, 6);
        }
      });
    });
  });

  it("really is in depth: the shards leave the mark's plane", () => {
    const depths = placed.map(({ anchor }) => anchor[2]);
    expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(2);
    // Every corner stays in front of the camera.
    for (const { front, back } of placed) {
      for (const [, , z] of [...front, ...back]) {
        expect(z).toBeLessThan(STATION_DISTANCE - 1);
      }
    }
  });

  it("is the same sculpture on every visit", () => {
    expect(placeShards(TALOS_SHARDS, { frame: FRAME_SHARDS })).toEqual(placed);
  });

  it("turns one small fragment red, never part of the frame", () => {
    expect(SIGNAL_SHARD).toBeGreaterThanOrEqual(FRAME_SHARDS);
    expect(SIGNAL_SHARD).toBeLessThan(TALOS_SHARDS.length);
  });

  it("builds every part, with one fill per triangle corner", () => {
    const model = buildAnamorph(TALOS_SHARDS, { signal: SIGNAL_SHARD });
    const triangles = TALOS_SHARDS.reduce(
      (sum, shard) => sum + shard.length - 2,
      0,
    );
    expect(model.fronts.getAttribute("position").count).toBe(triangles * 3);
    expect(model.fronts.getAttribute("aOrder").count).toBe(triangles * 3);
    // Three hairlines per corner: front, back and the depth between.
    expect(model.edges.getAttribute("position").count).toBe(VERTEX_COUNT * 6);
    expect(model.rays.getAttribute("position").count).toBe(
      TALOS_SHARDS.length * 2,
    );
  });

  it("draws the mark exactly where its still is, unstretched", () => {
    for (const [width, height] of [
      [440, 300],
      [280, 194],
      [600, 260],
    ]) {
      const camera = new PerspectiveCamera();
      const station = createStation();
      station.step(
        { camera, size: { width, height }, invalidate: () => {} },
        0,
        { x: 0, y: 0, active: false, paused: false },
        { angle: () => {}, locked: () => {}, ready: () => {} },
      );
      camera.updateMatrixWorld();
      // The mark's right and top edges, seen from the station point, in px.
      const right = new Vector3(1, 0, 0).project(camera).x * (width / 2);
      const top =
        new Vector3(0, TALOS_HEIGHT / 2, 0).project(camera).y * (height / 2);
      const box = markBox(width, height);
      expect(right).toBeCloseTo(box.width / 2, 6);
      expect(top).toBeCloseTo(box.height / 2, 6);
      station.dispose();
    }
  });

  it("frames the mark the same way at any size", () => {
    for (const [width, height] of [
      [440, 300],
      [280, 194],
      [600, 260],
    ]) {
      const box = markBox(width, height);
      expect(box.width).toBeLessThanOrEqual(width / MARK_MARGIN + 1e-9);
      expect(box.height).toBeLessThanOrEqual(height / MARK_MARGIN + 1e-9);
      expect(box.height / box.width).toBeCloseTo(TALOS_HEIGHT / 2, 9);
    }
  });
});
