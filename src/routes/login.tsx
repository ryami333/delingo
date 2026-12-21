import { LoginPage } from "../components/LoginPage";
import { getCurrentUserServerFn } from "../serverFunctions/getCurrentUserServerFn";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({
    next: z.string().optional().catch(undefined),
    error: z.string().optional().catch(undefined),
  }),
  beforeLoad: async () => {
    if (await getCurrentUserServerFn()) {
      throw redirect({ to: "/" });
    }
  },
  component: function LoginRoute() {
    return <LoginPage {...Route.useSearch()} />;
  },
});
