const lines = (t = "") => t.split("\n").map((l) => l.trim()).filter(Boolean);

// "Web: .NET, Laravel" -> { group: "Web", items: [".NET", "Laravel"] }
export const parseSkills = (t) =>
  lines(t).map((l) => {
    const i = l.indexOf(":");
    if (i < 0) return { group: "Skills", items: l.split(",").map((s) => s.trim()).filter(Boolean) };
    return { group: l.slice(0, i).trim(), items: l.slice(i + 1).split(",").map((s) => s.trim()).filter(Boolean) };
  });

// "4+ | Years of experience" -> { value: "4+", label: "Years of experience" }
export const parseStats = (t) =>
  lines(t).map((l) => {
    const [value, ...rest] = l.split("|");
    return { value: value.trim(), label: rest.join("|").trim() };
  });

// "Role | Company | Period | Description"
export const parseExperience = (t) =>
  lines(t).map((l) => {
    const [role = "", company = "", period = "", ...desc] = l.split("|").map((s) => s.trim());
    return { role, company, period, description: desc.join(" | ") };
  });
