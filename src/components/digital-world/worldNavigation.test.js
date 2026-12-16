import { describe, expect, it } from 'vitest';
import {
  BUILDINGS,
  LOCATIONS,
  PARKED_CAR,
  isBuildingBlocked,
  isInRiver,
  isBridgeWalkable,
  getCarForwardVector,
  isTreeBlocked,
  isNpcBlocked,
  isOnRoad,
  isWorldWalkable,
  isHouseWalkable,
  isDeveloperUniverseWalkable,
  isDeveloperUniverseRoad,
  isDeveloperUniverseHouseBlocked,
  isDeveloperUniverseWater,
  isDeveloperUniverseHorseBlocked,
} from './worldNavigation.js';

describe('3D world navigation', () => {
  it('defines one entrance and one approach point for every project building', () => {
    expect(LOCATIONS).toHaveLength(5);
    expect(BUILDINGS).toHaveLength(5);
    for (const building of BUILDINGS) {
      expect(isBuildingBlocked(building.center[0], building.center[1])).toBe(true);
      expect(isBuildingBlocked(building.door[0], building.door[1])).toBe(false);
      expect(isBuildingBlocked(building.approach[0], building.approach[1])).toBe(false);
    }
  });

  it('keeps cars and robots separate from project houses', () => {
    for (const routePoint of [
      [-11.2, -11.2], [11.2, -11.2], [11.2, 11.2], [-11.2, 11.2],
      [16.8, 16.8], [-16.8, 16.8], [-16.8, -16.8], [16.8, -16.8],
    ]) {
      expect(isBuildingBlocked(...routePoint)).toBe(false);
    }
    expect(isOnRoad(-14, 0)).toBe(true);
    expect(isOnRoad(0, 14)).toBe(true);
  });

  it('blocks river water while allowing the bridge', () => {
    expect(isInRiver(44, 0)).toBe(true);
    expect(isBridgeWalkable(44, 0)).toBe(true);
    expect(isWorldWalkable(44, 20)).toBe(false);
    expect(isWorldWalkable(44, 0)).toBe(true);
  });

  it('places the drivable parked car on a mapped road intersection', () => {
    expect(PARKED_CAR.position).toEqual([0, 0, -14]);
    expect(PARKED_CAR.heading).toBe(0);
    expect(isOnRoad(PARKED_CAR.position[0], PARKED_CAR.position[2])).toBe(true);
  });

  it('uses the personal car local +X axis as its forward direction', () => {
    expect(getCarForwardVector(0)).toEqual({ x: 1, z: -0 });
    expect(getCarForwardVector(Math.PI / 2).x).toBeCloseTo(0);
    expect(getCarForwardVector(Math.PI / 2).z).toBeCloseTo(-1);
  });

  it('allows roads but blocks trees and NPCs', () => {
    expect(isWorldWalkable(0, -14)).toBe(true);
    expect(isWorldWalkable(0, 14)).toBe(true);
    expect(isWorldWalkable(0, 0)).toBe(true);
    expect(isTreeBlocked(-24, -7)).toBe(true);
    expect(isNpcBlocked(-8, 21)).toBe(true);
  });

  it('keeps every project door and approach within the walkable entrance zone', () => {
    for (const building of BUILDINGS) {
      expect(isWorldWalkable(building.door[0], building.door[1], 0.85)).toBe(true);
      expect(isWorldWalkable(building.approach[0], building.approach[1], 0.85)).toBe(true);
    }
  });

  it('blocks house walls, closed doors, furniture and map boundaries', () => {
    expect(isHouseWalkable(0, 11)).toBe(true);
    expect(isHouseWalkable(-21, 0)).toBe(false);
    expect(isHouseWalkable(0, 15)).toBe(false);
    expect(isHouseWalkable(0, 15, 0.72, { entrance: false })).toBe(false);
    expect(isHouseWalkable(0, 15, 0.72, { entrance: true })).toBe(true);
    expect(isHouseWalkable(-12.9, 0, 0.72, { workroom: false })).toBe(false);
    expect(isHouseWalkable(-12.9, 0, 0.72, { workroom: true })).toBe(true);
    expect(isHouseWalkable(-8.2, 4.2)).toBe(false);
  });

  it('keeps the developer universe inside bounds and outside stations, trees and pavilion walls', () => {
    expect(isDeveloperUniverseWalkable(0, 28)).toBe(true);
    expect(isDeveloperUniverseWalkable(-23, -5)).toBe(false);
    expect(isDeveloperUniverseWalkable(-36, -30)).toBe(false);
    expect(isDeveloperUniverseWalkable(49, 0)).toBe(true);
    expect(isDeveloperUniverseWalkable(65, 0)).toBe(false);
    expect(isDeveloperUniverseWalkable(0, -34)).toBe(false);
    expect(isDeveloperUniverseWalkable(0, -29)).toBe(false);
    expect(isDeveloperUniverseWalkable(0, -26)).toBe(true);
  });

  it('provides an illuminated central road for the visitor car', () => {
    expect(isDeveloperUniverseRoad(0, 34)).toBe(true);
    expect(isDeveloperUniverseRoad(0, 10)).toBe(true);
    expect(isDeveloperUniverseRoad(20, 10)).toBe(true);
    expect(isDeveloperUniverseRoad(20, 20)).toBe(false);
  });

  it('blocks colorful houses, pond water and the horse without blocking roads', () => {
    expect(isDeveloperUniverseHouseBlocked(-52, -46)).toBe(true);
    expect(isDeveloperUniverseHouseBlocked(0, 10)).toBe(false);
    expect(isDeveloperUniverseWater(-46, 42)).toBe(true);
    expect(isDeveloperUniverseWater(0, 10)).toBe(false);
    expect(isDeveloperUniverseHorseBlocked(44, -18)).toBe(true);
    expect(isDeveloperUniverseHorseBlocked(0, 10)).toBe(false);
  });
});
