import "server-only";

import {
  SUPABASE_ANON_KEY_NAMES,
  SUPABASE_SERVICE_KEY_NAMES,
  SUPABASE_URL_NAMES,
  resolveSupabaseConfig,
} from "@/lib/server/env";

/**
 * Deployment environment diagnostics.
 *
 * Shows which variable names this build actually resolved, and which are still
 * missing. Names only — a value is never rendered, serialised or logged, so this
 * panel is safe on a private page.
 */
export default function EnvStatus() {
  const config = resolveSupabaseConfig();

  const rows: {
    label: string;
    names: readonly string[];
    resolved: string | null;
  }[] = [
    {
      label: "Project URL",
      names: SUPABASE_URL_NAMES,
      resolved: config.sources.url,
    },
    {
      label: "Anon / publishable key",
      names: SUPABASE_ANON_KEY_NAMES,
      resolved: config.sources.anonKey,
    },
    {
      label: "Service-role key",
      names: SUPABASE_SERVICE_KEY_NAMES,
      resolved: config.sources.serviceRoleKey,
    },
  ];

  return (
    <div className="admin-stack">
      {rows.map((row) => (
        <div className="admin-rule" key={row.label}>
          <div>
            <strong>{row.label}</strong>
            <p className="admin-subtitle mt-1">
              {row.resolved ? (
                <>
                  Read from{" "}
                  <code className="rounded bg-page px-1 py-0.5">
                    {row.resolved}
                  </code>
                </>
              ) : (
                <>None of {row.names.join(", ")} is set</>
              )}
            </p>
          </div>
          <span
            className={[
              "admin-chip",
              row.resolved
                ? "bg-[#e9f7ef] text-[#12633c]"
                : "bg-[#fdecea] text-[#8a1c12]",
            ].join(" ")}
          >
            {row.resolved ? "Present" : "Missing"}
          </span>
        </div>
      ))}

      <p className="admin-copy">
        {config.authReady && config.serverReady
          ? "Sign-in and the editorial database are both configured. No action needed."
          : "Add the missing names in the hosting dashboard, then redeploy. NEXT_PUBLIC_* values are captured at build time, so a variable added after the last build only takes effect after a new deployment — the server-only names (SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY) are read at runtime and work on the next request."}
      </p>
    </div>
  );
}
