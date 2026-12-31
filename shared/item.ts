/** Used by the web app and the API, so both say the same about the same input. */
export interface Item {
  id: string;
  name: string;
  createdAt: string;
}

export const MAX_NAME = 200;

/** What is wrong with a name, in words for the person typing it; null = fine. */
export function nameProblem(name: unknown): string | null {
  if (typeof name !== "string" || !name.trim()) return "Give the item a name.";
  if (name.trim().length > MAX_NAME) return `Use ${MAX_NAME} characters or fewer.`;
  return null;
}
