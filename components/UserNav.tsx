import { getCurrentUserWithProfile } from "@/lib/auth";
import UserNavClient from "./UserNavClient";

export default async function UserNav() {
  const session = await getCurrentUserWithProfile();

  return (
    <UserNavClient
      user={
        session
          ? {
              fullName: session.profile.full_name,
              avatarUrl: session.profile.avatar_url,
              role: session.profile.role,
            }
          : null
      }
    />
  );
}
