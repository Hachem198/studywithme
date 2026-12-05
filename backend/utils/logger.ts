/**
 * The only logger. Prefixes every line with [backend].
 */
export const logger = {
  info(message: string): void {
    console.log(`[backend] ${message}`);
  },
  error(message: string, error?: unknown): void {
    if (error === undefined) {
      console.error(`[backend] ${message}`);
      return;
    }
    console.error(`[backend] ${message}`, error);
  },
};
