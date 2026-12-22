export function newSecret(): string;
export function totp(secret: string, at?: number): string;
