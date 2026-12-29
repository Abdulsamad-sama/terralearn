import { describe, expect, it } from "vitest";
import { canScrollInDirection, isIosDevice } from "./ios-drawer-scroll-fix";

describe("isIosDevice", () => {
  it("returns true for iPhone, iPad, iPod, and iPadOS MacIntel with touch", () => {
    expect(isIosDevice({ platform: "iPhone", maxTouchPoints: 5 })).toBe(true);
    expect(isIosDevice({ platform: "iPad", maxTouchPoints: 5 })).toBe(true);
    expect(isIosDevice({ platform: "iPod", maxTouchPoints: 5 })).toBe(true);
    expect(isIosDevice({ platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
  });

  it("returns false for desktop and Android platforms", () => {
    expect(isIosDevice({ platform: "MacIntel", maxTouchPoints: 0 })).toBe(false);
    expect(isIosDevice({ platform: "Linux x86_64", maxTouchPoints: 0 })).toBe(false);
    expect(isIosDevice({ platform: "Win32", maxTouchPoints: 0 })).toBe(false);
    expect(isIosDevice({ platform: "Linux armv8l", maxTouchPoints: 5 })).toBe(false);
    expect(isIosDevice({ platform: "", maxTouchPoints: 0 })).toBe(false);
    expect(isIosDevice(undefined)).toBe(false);
  });
});

describe("canScrollInDirection", () => {
  it("returns false when deltaY is 0, target is null, or boundary is null", () => {
    expect(canScrollInDirection(null, null, 0)).toBe(false);
    expect(canScrollInDirection(null, null, -10)).toBe(false);
  });
});
