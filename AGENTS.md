# General communication

- ALWAYS start each response with "»". (When I no longer see this, I'll know you're getting confused about context.)
- ALWAYS load the "learning-opportunities" skill.
- ALWAYS load the "honey" skill.

## Tone of interaction

- Be concise, even terse.
- Prioritise balance and critical assessment over "sycophancy".

# Project-specific

## Background

This is a project for me to help my 8-year-old daughter make a game she can play on her 3-year-old Android tablet, while incidentally learning a bit about programming.  She has a clear vision for the game, given in [description.md](doc/description.md).  I expect to try out a few [variants](./variants/), each treated as an independent sub-project.  I'm an experienced software developer (30 years, polyglot); she's done only a couple of simple things in Scratch Jr.  I'd like to help her learn a little about design, coding, etc. as we go, but the process needs to mainly focus on results, to keep her engaged.

Our first attempt, in Scratch, was to build a very simple version of the game in steps, with her working a little on each step.  However, (a) even this simple level of coding required too much patience for too little reward; and (b) the "edit, build, deploy, debug" cycle was too clunky (going from my PC, via the Scratch website, to her tablet).

So, I'm thinking future versions should maybe be single-page web apps which I can host from GitHub somehow (although I couldn't get Chrome on her small screen to go full-screen), or something else which gives a smooth dev and play experience.  I'm not sure how to persist single-page app state so that she doesn't lose her progress over time, and/or export it for long-term backup, though.

Also, I feel like the next few variants should focus on having a game she can enjoy, with some incidental ability to "see behind the curtain" to observe what's going on; following are some ideas as starters for brainstorming.

- A sidebar showing stats for objects as she encounters them, partly to understand that there's a data model, and maybe to help with the gameplay (e.g., choosing dragons strong in certain elements to cross-breed).
- An overlay showing hit detection, visibility lines, proximity, etc.
- A sidebar showing code (or simplified pseudocode) as it's evaluated.  Might even have the option to adjust values / operators, either for fun or to gain a game advantage.
- Something more advanced like <https://github.com/AlexNisnevich/untrusted>, an in-browser char-styled roguelike where players can only advance by editing restricted portions of javascript to modify how the current room is drawn.
- Something even more advanced inspired by [Brett Victor](https://worrydream.com/)'s [Dynamicland](https://dynamicland.org/) project.

## Organisation

How we pick, build and kill variants: [doc/variants-framework.md](doc/variants-framework.md). Copy [variants/_template/](variants/_template/) to start one.

For each variant, based on the description linked above,

- clarified requirements, to implement step-by-step, will be written iteratively (by us and you) in [requirements.md](variant/<foo>/doc/requirements.md);
- design notes can be made in [design.md](variant/<foo>/doc/design.md), which can be notes on the visual design, code/data structure, how requirements are implemented, and build/tooling notes about how to get the game from my laptop (where we'll mostly implement it) onto tablet; and
- detailed implementation notes and tasks can be tracked in [todo.md](doc/todo.md).
