// Privileged host handlers for STC Developers.
//
// Why this exists (2026-12-07): the Supabase profile sync failed with
// "HTTP network error" (ECONNRESET) even though the stc_students
// table existed and the saved Project URL + publishable key were
// correct. Diagnosis: server actions run behind the platform egress
// proxy, whose trusted read authority covers simple GET reads — the
// sync's GET health check and table probe succeeded, but the POST
// upsert was reset by the proxy and never reached Supabase. The
// write therefore runs here, in the host process, which can make
// the POST. The key is passed server-side from the saved config and
// is never returned to the client or shown anywhere.

import {
  definePrivilegedContracts,
  definePrivilegedHandlers,
  z,
} from "@hatch/space-sdk";

export const privileged = definePrivilegedContracts({
  upsertSupabaseStudents: {
    request: z.object({
      // Supabase Project URL, e.g. https://<ref>.supabase.co
      baseUrl: z.string().min(12).max(300),
      // Publishable / anon key from the saved Supabase config.
      apiKey: z.string().min(10).max(600),
      // JSON array of stc_students rows (profile fields only —
      // passwords are never synced).
      rowsJson: z.string().max(2_000_000),
    }),
    response: z.object({
      status: z.number().int(),
      detail: z.string(),
    }),
    capabilities: ["supabase.profile-sync"],
    timeoutMs: 60_000,
  },
});

export const privilegedHandlers = definePrivilegedHandlers(privileged, {
  async upsertSupabaseStudents(args) {
    // Only ever write to a Supabase project host over HTTPS.
    let base: URL;
    try {
      base = new URL(args.baseUrl);
    } catch {
      return { status: 0, detail: "Saved Project URL is not a valid URL." };
    }
    if (base.protocol !== "https:" || !base.hostname.endsWith(".supabase.co")) {
      return {
        status: 0,
        detail: "Saved Project URL is not a Supabase project URL.",
      };
    }
    try {
      const res = await fetch(
        `${base.origin}/rest/v1/stc_students?on_conflict=username`,
        {
          method: "POST",
          headers: {
            apikey: args.apiKey,
            Authorization: `Bearer ${args.apiKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: args.rowsJson,
        },
      );
      const detail = res.ok ? "" : (await res.text()).slice(0, 300);
      return { status: res.status, detail };
    } catch (err) {
      const cause =
        err instanceof Error && err.cause instanceof Error
          ? `: ${err.cause.message}`
          : "";
      const detail = (
        err instanceof Error ? `${err.message}${cause}` : String(err)
      )
        .replaceAll(args.apiKey, "[key]")
        .slice(0, 300);
      return { status: 0, detail };
    }
  },
});
