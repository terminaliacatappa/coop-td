# Catappa identity

Settings → Catappa account creates a player using the current display name and preferred colour. Save the 48-character private key in a password manager before creating the account. Only the CT identifier is public. Display names can repeat. A session lasts 30 days and is cached on that device. Refresh profile reads the latest name and colour. Editing a stale profile requires refreshing first. Signing out restores the device's guest preference. Replace private key revokes other sessions. Unlinking Telegram or deleting an account requires the current private key. No email recovery is available.

Signing in never transfers progress. Cloud saves are manual snapshots of the same data as Copy save, including game settings. The last three uploads are kept until replaced or the account is deleted. Opening Cloud saves reads timestamps, stage and totals only. Upload and download use a revision check. Downloads require local confirmation and preserve one undo copy. Local progress stays on the device across account changes. Never use a name, room seat or peer-supplied ID as proof of account ownership.

## Setup

Create a Cloudflare D1 database named catappa-accounts and fill in database_id in wrangler.jsonc. Apply schema.sql to the database before deploying the Worker. Use the catappa-accounts subdomain configured in src/account.js. Set BOT_ID to the numeric ID of catappatowerbot to enable Telegram linking. No bot token is needed. Keep LOCAL unset in production. The production origin is https://terminaliacatappa.github.io. The Worker uses a rate-limit binding and a daily expired-session cleanup.

For local testing use a local D1 binding with schema.sql and run the Worker on 127.0.0.1:8788 with LOCAL=1. Serve the game on 127.0.0.1:8188. Create an account, edit the name, sign into a second isolated browser with the key, then rotate the key on the first device. Verify the second session expires and deleting the identity leaves the local save intact.

Sign-in is required before opening the menu or accepting an invite. Continue with Telegram creates an identity on first use and signs into it thereafter. Existing unlinked accounts should sign in by key first and link through Manage account. The game checks the stored session on launch. Internet access is required for this check. No save transfers occur during authentication.
