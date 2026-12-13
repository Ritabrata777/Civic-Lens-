import { HeaderNavPill } from "./HeaderNavPill";
import { SOSModal } from "../SOSModal";
import { HeaderActions } from "./HeaderActions";
import { getAuthUserId } from "@/lib/auth-server";
import { getUserById } from "@/server/data";

export async function Header() {
  const userId = await getAuthUserId();
  const isLoggedIn = !!userId;
  let isAdmin = false;

  if (userId) {
    const user = await getUserById(userId);
    isAdmin = user?.role === 'admin';
  }

  return (
    <HeaderNavPill
      isLoggedIn={isLoggedIn}
      isAdmin={isAdmin}
      sosSlot={<SOSModal isLoggedIn={isLoggedIn} compact />}
      actionsSlot={<HeaderActions isLoggedIn={isLoggedIn} />}
    />
  );
}

