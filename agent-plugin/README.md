# Rank By AI MCP server (portable plugin)

`plugin.json` and `mcp.json` in the [Agent Plugins](https://agent-plugins.org) 1.1.0 format, for hosts that read it
(for example Rakazo). They point at the hosted server `https://rankbyai.live/api/mcp`.

Sign-in is OAuth 2.1 with PKCE and dynamic client registration: choose Sign in on the installed server and approve in
the browser. No key goes in these files. An API key from your Rank By AI dashboard also works, as a bearer token in
the host's settings for the server.

The skills for this server are in `plugins/rankbyai/skills/`; the four free skills in `skills/` need no account.
