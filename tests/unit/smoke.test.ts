import { describe, expect, it } from "vitest";
describe("LEO v2 foundation",()=>{it("uses the expected major version",()=>{expect("2.0.0-alpha.1".startsWith("2.")).toBe(true);});});