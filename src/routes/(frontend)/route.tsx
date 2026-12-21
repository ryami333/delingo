import { getCurrentUserServerFn } from "../../serverFunctions/getCurrentUserServerFn";
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

/** The guard of every page that needs a signed-in user. */
export const Route = createFileRoute("/(frontend)")({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUserServerFn();
    if (!user) {
      throw redirect({ to: "/login", search: { next: location.href } });
    }
    return { user };
  },
  component: Outlet,
});
