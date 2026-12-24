<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/cabra-oscuro.png">
    <img src="assets/cabra.png" width="240" alt="A very serious goat chewing a page of scribbles">
  </picture>
</p>

<h1 align="center">pxxrgvng</h1>

<p align="center">
  <em>Eats the filler. Only comes down with proof.</em>
</p>

<p align="center"><sub><a href="README.md">Español</a> &middot; English</sub></p>

---

pxxrgvng is a skill for AI agents, written in Spanish. You ask the way you talk ("make this better", "it looks odd", "it's slow"). The goat looks at what is really there, works out what you want to see at the end, borrows a method from someone who already solved that problem, and stays up there until it has proof.

The skill answers in your language. Its cards are in Spanish, and the ten long guides are in English.

## The ladder

1. **Look.** Open the real page, code or data.
2. **Understand.** Name the result a person will see. Ask only what the project cannot answer, with a recommendation.
3. **Choose.** The card that fits best, never the whole library.
4. **Set the check.** Run it before touching anything.
5. **Change little.** Remove first, add second.
6. **Prove and report.** Repeat the check on the real thing. The final message fits on a phone screen and says what was left untested.

If two attempts with the same idea fail, go back to step 1.

## Commands

| Command | What it does |
|---|---|
| `/pxxrgvng <anything>` | Climbs the ladder with your task |
| `/pxxrgvng revisar <what>` | Review: tries to break it, reports what it can demonstrate, changes nothing |
| `/pxxrgvng debatir <decision>` | Debate: **one** decision, the fact behind it, and the signal that would reopen it |

## What is inside

- **Eyes.** [`mirar.mjs`](skills/pxxrgvng/scripts/mirar.mjs) opens your page on a phone and a desktop size, takes screenshots and lists what can be measured: overflow, contrast, small tap targets, dead links, keyboard focus, errors. Run it again later and it tells you what changed. It uses the Chrome, Edge, Brave or Chromium you already have, needs Node 22 or newer, and never clicks or submits anything. Its report is in Spanish.
- **14 topic cards:** architecture, bugs, checking, agent workflow, copy and scripts, design, components, forms, accessibility, motion, speed, data, publishing and rollback, security.
- **Published methods** from Andrej Karpathy, Lauren Tan, Boris Cherny and Anthropic, Ryan Lopopolo and OpenAI, Addy Osmani, Matt Pocock, Mitchell Hashimoto, Kent Beck and more. They are summaries with links, and [the source list](skills/pxxrgvng/fuentes.md) says how much of each text was read. Nobody named here took part in or endorses this project.
- **Ten full guides by [Matt Pocock](https://github.com/mattpocock/skills)** (MIT).

## Install

**Claude Code**, as two separate messages:

```
/plugin marketplace add Alexisblancoo/pxxrgvng
```
```
/plugin install pxxrgvng@pxxrgvng
```

As a plugin, the command is `/pxxrgvng:pxxrgvng`.

**By hand:** copy `skills/pxxrgvng` into `~/.claude/skills/`.

**Other agents:** copy [AGENTS.md](AGENTS.md) into your project.

## Credits and license

[MIT](LICENSE). Third-party work and its licenses are in [TERCEROS.md](TERCEROS.md). The README structure is inspired by [ponytail](https://github.com/DietrichGebert/ponytail). No relation to the music group.
