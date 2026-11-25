export function populated<T>(value: number | T | null | undefined): T | null {
  return typeof value === "object" && value !== null ? value : null;
}
