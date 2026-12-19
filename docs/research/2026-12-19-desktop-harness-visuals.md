# Desktop harness choice for teacher-sab visuals

## Recommendation

Try the Antigravity App first for a single desktop harness that can do general
knowledge work, coding, and render the teacher-sab MCP Apps UI. Google documents
MCP Apps in Antigravity App v2.34+, while its CLI and IDE surfaces run MCP tools
as plain text. The app also offers Software Engineering and Knowledge Work
layouts on personal Google accounts.

OpenCode Desktop is the lowest-friction alternative because it shares the
user's existing OpenCode MCP configuration and fits their primary workflow.
Its MCP Apps UI support was restored as experimental in v2.6.3, so use it as a
familiarity-first option when experimental visual rendering is acceptable.

Codex App is already a capable general agent app and shares `~/.codex/config.toml`
with Codex CLI. OpenAI documents stdio MCP support and MCP Apps rendering in
ChatGPT, but does not currently document standard MCP Apps UI rendering in the
Codex desktop surface. Keep Codex configured for teacher-sab's tools and text
fallback; don't choose it specifically for inline visuals.

## Primary sources

- [Antigravity MCP Apps](https://antigravity.google/docs/mcp-apps/)
- [Antigravity: choosing a surface](https://antigravity.google/docs/learn/choosing-a-surface/)
- [OpenCode Desktop](https://opencode.ai/desktop)
- [OpenCode MCP servers](https://opencode.ai/docs/mcp-servers/)
- [OpenCode v2.6.3 release notes](https://opencode.ai/changelog/v2.6.3)
- [OpenAI: MCP for ChatGPT and Codex](https://learn.chatgpt.com/docs/extend/mcp)
- [OpenAI: Codex app](https://openai.com/index/introducing-the-codex-app/)
