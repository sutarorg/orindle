export function startStack(options?: { appPort?: number }): Promise<{
  base: string; databaseUrl: string; log: () => string; stop: () => Promise<void>;
  fake: { url: string; objects: Map<string, Buffer> };
}>;
