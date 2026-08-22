import { getCurrentUser } from "@/server/auth";
import { HOME_CAMPUS } from "@/data/campuses";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <NavbarClient
      campusLabel={HOME_CAMPUS.shortName}
      user={
        user
          ? {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              avatarUrl: user.avatarUrl,
            }
          : null
      }
    />
  );
}
