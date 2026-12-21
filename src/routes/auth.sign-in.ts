import { env } from "../env.ts";
import { pocketIdProviderId } from "../helpers/auth/pocketIdProviderId.ts";
import { resolveRedirectPath } from "../helpers/auth/resolveRedirectPath.ts";
import { auth } from "../server/auth.ts";
import { createFileRoute } from "@tanstack/react-router";

/**
 * Starts the sign-in with Pocket ID. Pocket ID sends the browser back to
 * `/api/auth/callback/pocket-id`, and better-auth then opens `next`.
 */
export const Route = createFileRoute("/auth/sign-in")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const requestUrl = new URL(request.url);
        const next = resolveRedirectPath({
          next: requestUrl.searchParams.get("next"),
          fallback: "/",
        });

        // The callback opens on the host of APP_URL, and the state cookie must
        // be on the same host. So restart the sign-in there if the hosts
        // differ, for example localhost and 127.0.0.1. Behind a proxy, only
        // the headers hold the public host. `canonical` prevents a loop.
        const appUrl = new URL(env.APP_URL);
        const requestHost =
          request.headers.get("x-forwarded-host") ??
          request.headers.get("host");
        if (
          requestHost &&
          requestHost !== appUrl.host &&
          !requestUrl.searchParams.has("canonical")
        ) {
          const canonicalUrl = new URL("/auth/sign-in", appUrl);
          canonicalUrl.search = new URLSearchParams({
            next,
            canonical: "1",
          }).toString();
          return new Response(null, {
            status: 302,
            headers: { location: canonicalUrl.href },
          });
        }

        const { headers, response } = await auth.api.signInSocial({
          body: {
            provider: pocketIdProviderId,
            callbackURL: new URL(next, appUrl).href,
            errorCallbackURL: new URL("/login?error=callback_failed", appUrl)
              .href,
            disableRedirect: true,
          },
          headers: request.headers,
          returnHeaders: true,
        });
        const location =
          response.url ?? new URL("/login?error=sign_in_failed", appUrl).href;
        // Send the state cookie with the redirect.
        const responseHeaders = new Headers({ location });
        for (const cookie of headers.getSetCookie()) {
          responseHeaders.append("set-cookie", cookie);
        }
        return new Response(null, { status: 302, headers: responseHeaders });
      },
    },
  },
});
