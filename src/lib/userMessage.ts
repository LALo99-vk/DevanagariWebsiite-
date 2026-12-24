/** An error whose message is written for customers and is safe to show them. */
export class CustomerError extends Error {}

export const SHOP_PHONE = "9964560622";

/** The error's own text only if it was written for customers, else the fallback. */
export const userMessage = (error: unknown, fallback: string) =>
  error instanceof CustomerError ? error.message : fallback;
