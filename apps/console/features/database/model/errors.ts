export class DatabaseConflictError extends Error {
  readonly status = 409;

  constructor(message: string) {
    super(message);
    this.name = "DatabaseConflictError";
  }
}

export function isUniqueViolation(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "23505");
}
