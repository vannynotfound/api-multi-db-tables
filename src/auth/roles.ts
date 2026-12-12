export const ROLES = ['admin', 'user'] as const;
export type Role = (typeof ROLES)[number];

export type AuthenticatedUser = { id: number; username: string; role: Role };

export function isRole(value: unknown): value is Role {
    return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
