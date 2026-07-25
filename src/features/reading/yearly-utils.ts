import type { MonthData } from "../../types/reading";

export function getNext12Months(): string[] {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  const dates: string[] = [];

  for (let i = 0; i < 12; i += 1) {
    if (month > 11) {
      month = 0;
      year += 1;
    }
    dates.push(`${year}-${String(month + 1).padStart(2, "0")}`);
    month += 1;
  }

  return dates;
}

export function buildMonthDataList(): MonthData[] {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  const list: MonthData[] = [];

  for (let i = 0; i < 12; i += 1) {
    if (month > 11) {
      month = 0;
      year += 1;
    }
    list.push({
      id: `${year}-${String(month + 1).padStart(2, "0")}`,
      month,
      year,
      label: "",
      status: "pending",
    });
    month += 1;
  }

  return list;
}

export function parseMonthId(monthId: string) {
  const [year, monthNum] = monthId.split("-");
  return { year, monthNum };
}
