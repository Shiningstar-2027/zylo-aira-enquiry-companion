<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Visitor writes (enquiries, audit requests, Aira chats) go through server functions or `/api/aira/chat` using the admin client; no table grants anon access. Why: visitors must never read leads.
- Owner access is the `admin` role in `user_roles`, granted by a trigger when a verified email is listed in `owner_emails`; every admin server function calls `assertOwner`. Why: never trust the client for who is the owner.
- Lead business rules (temperature, stats, checklist effects) live in `src/lib/lead-rules.ts` with tests in `src/test/lead-rules.test.ts`. Why: one tested place for rules the owner relies on.
- AI calls use `streamText`/`generateText` in `src/lib/aira.server.ts`, each with a labelled non-AI fallback. Why: the site must keep working when AI is unavailable.
- Brand colours are only the `ink` and `aqua` tokens in `src/styles.css` plus neutral slates. Why: two-colour brand rule.
- Showcase calculations live in client-safe `src/lib/diagnostic.ts` with tests; voice demos use pre-generated CDN audio with `preload="none"`, never runtime speech generation. Why: transparent estimates and no per-listen AI usage or initial audio downloads.

- The sitemap derives public static URLs from route `staticData.sitemap` decisions via `src/lib/sitemap.ts`; private layouts exclude their subtree. Why: future routes must explicitly decide indexability without leaking owner pages.
