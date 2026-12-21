import { auth } from "./auth.ts";
import { getRequestHeaders } from "@tanstack/react-start/server";

export type SessionUser = { id: string; name: string; email: string };

/** Returns the signed-in user of the current request, or null. */
export const getSessionUser = async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: getRequestHeaders() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
};
