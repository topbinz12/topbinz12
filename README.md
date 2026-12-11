# usage-band

A Claude Code mod that keeps a row above the chat box showing your plan usage:

```
5h: 34% (resets 2h 12m)  ·  Week: 61% (resets 3d 4h)  ·  Context: 18%  ·  ~$1.42 est.
```

- **5h / Week**: share of your plan's 5-hour and weekly limits used, and when each resets (yellow at 70%, red at 90%).
- **Context**: how full the conversation's context window is.
- **~$ est.**: a local cost estimate, not a bill.

It only reads figures Claude Code already tracks; it makes no model calls and uses none of your usage.

## Install

In Claude Code:

```
/plugin install usage-band --marketplace topbinz12/topbinz12
```

### Cloud sessions

Cloud sessions start on a fresh machine each time. To load it automatically in sessions on a repository, add this to that repository's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "usage-band": { "source": { "source": "github", "repo": "topbinz12/topbinz12" } }
  },
  "enabledPlugins": { "usage-band@usage-band": true }
}
```
