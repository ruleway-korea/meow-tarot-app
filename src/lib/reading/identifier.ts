import { authService } from "../../services/auth-service";

export type CreditIdentifier = { userId?: string; guestId?: string };

export async function resolveCreditIdentifier(user: Record<string, unknown> | null): Promise<CreditIdentifier> {
  const userId = user && typeof user.id === "string" ? user.id : undefined;
  if (userId) return { userId };
  return { guestId: await authService.getGuestId() };
}

export async function resolveChatIdentifier(user: Record<string, unknown> | null): Promise<{ user_id?: string; guest_id?: string }> {
  const id = await resolveCreditIdentifier(user);
  return id.userId ? { user_id: id.userId } : { guest_id: id.guestId };
}
