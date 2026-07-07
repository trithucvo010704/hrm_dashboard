export type SalaryValue = number | null | undefined;

function normalizeCurrency(unit?: string | null) {
  const value = (unit || "VND").trim().toUpperCase();
  if (value === "VNĐ" || value === "VND") return "VNĐ";
  return value || "VNĐ";
}

function isMillionUnit(value: number) {
  return value > 0 && value < 1000;
}

function formatAmount(value: number, unit?: string | null) {
  const currency = normalizeCurrency(unit);
  if (currency === "VNĐ" && isMillionUnit(value)) {
    return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value)} triệu VNĐ/tháng`;
  }
  return `${new Intl.NumberFormat("vi-VN").format(value)} ${currency}`;
}

export function formatSalaryRange(from: SalaryValue, to: SalaryValue, unit?: string | null) {
  const hasFrom = typeof from === "number" && Number.isFinite(from) && from > 0;
  const hasTo = typeof to === "number" && Number.isFinite(to) && to > 0;

  if (!hasFrom && !hasTo) return "Lương thỏa thuận";
  if (hasFrom && hasTo) return `${formatAmount(from as number, unit)} - ${formatAmount(to as number, unit)}`;
  if (hasFrom) return `Lương từ ${formatAmount(from as number, unit)}`;
  return `Lương đến ${formatAmount(to as number, unit)}`;
}
