import type { UserRole } from "@/lib/types";

export function canCreateProjects(role: UserRole | null): boolean {
  return role === "builder" || role === "mentor" || role === "organizer";
}

export function canEditProject(
  role: UserRole | null,
  userId: string | undefined,
  ownerProfileId: string | undefined
): boolean {
  if (!role || !userId) return false;
  if (role === "organizer") return true;
  if (role === "visitor") return false;
  return Boolean(ownerProfileId && ownerProfileId === userId);
}

export function canClaimHelp(role: UserRole | null): boolean {
  return role === "mentor" || role === "organizer";
}

export function canToggleMentor(
  role: UserRole | null,
  userId: string | undefined,
  mentorId: string
): boolean {
  if (!role || !userId) return false;
  if (role === "organizer") return true;
  return role === "mentor" && userId === mentorId;
}

export function roleLabel(role: UserRole): string {
  switch (role) {
    case "visitor":
      return "Visitor";
    case "builder":
      return "Builder";
    case "mentor":
      return "Mentor";
    case "organizer":
      return "Organizer";
  }
}
