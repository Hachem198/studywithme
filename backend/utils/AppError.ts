/**
 * Operational error: a status code and a message the client is allowed to see.
 * The error middleware turns these into JSON. Anything else becomes a 500.
 */
export class AppError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
