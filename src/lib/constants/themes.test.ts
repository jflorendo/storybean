import { THEMES, THEME_MAP, isValidTheme } from "./themes";

describe("THEMES", () => {
  it("contains exactly 5 themes", () => {
    expect(THEMES).toHaveLength(5);
  });

  it("each theme has required fields", () => {
    for (const theme of THEMES) {
      expect(theme).toHaveProperty("id");
      expect(theme).toHaveProperty("label");
      expect(theme).toHaveProperty("emoji");
      expect(theme).toHaveProperty("colour");
      expect(theme).toHaveProperty("description");
    }
  });

  it("theme IDs are unique", () => {
    const ids = THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("THEME_MAP", () => {
  it("maps all theme IDs", () => {
    expect(THEME_MAP).toHaveProperty("animals");
    expect(THEME_MAP).toHaveProperty("colours");
    expect(THEME_MAP).toHaveProperty("numbers");
    expect(THEME_MAP).toHaveProperty("shapes");
    expect(THEME_MAP).toHaveProperty("values");
  });

  it("returns correct theme for ID", () => {
    expect(THEME_MAP.animals.label).toBe("Animals & Sounds");
  });
});

describe("isValidTheme", () => {
  it("returns true for valid theme IDs", () => {
    expect(isValidTheme("animals")).toBe(true);
    expect(isValidTheme("colours")).toBe(true);
    expect(isValidTheme("numbers")).toBe(true);
    expect(isValidTheme("shapes")).toBe(true);
    expect(isValidTheme("values")).toBe(true);
  });

  it("returns false for invalid theme IDs", () => {
    expect(isValidTheme("invalid")).toBe(false);
    expect(isValidTheme("")).toBe(false);
    expect(isValidTheme("ANIMALS")).toBe(false);
  });
});
