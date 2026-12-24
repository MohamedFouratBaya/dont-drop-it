# Art direction

The reference sheets and the master plan decide. In short:

- Flat facets, hard edges and visible bevels. No smooth round shapes, no `border-radius`.
- Colours: graphite and black cloth, ivory armour, orange for the Runner and hazards, cyan for energy and the Oracle, red only for danger, green only for safe.
- White box with a black X means "shoot this". White chevrons on the floor show the Oracle's directions.
- Every mesh is made from polygons by `art/kit.py`: cut, bevelled, checked for open edges and faulty faces, then shaded.
- Wear comes from one shared texture, so all new assets match.

Rebuild headless with `blender -b --python-exit-code 1 --python art/make.py -- runner` (or `arms`, `traps`; add `renders` for pictures), then `node art/pack.mjs`. In an open Blender, the script only touches its own scenes named `DEAD_END_*`.

## Known exceptions

A search of the code still finds rounder shapes in older effects and models (`maze/effects.mjs`, `maze/models.mjs`, and the Architect's start ring in `maze/view.mjs`). Most have 3 to 8 sides. They should go when their phase comes.

## Building and themes

- Sectors are blocks of 3 x 3 cells, named by column and row (A1, B2). The name is on the floor, on signs, and readable from above, so the Oracle and the Runner can use the same words.
- Every sign tells the truth. Only traps lie.
- Six older themes and the five sectors of the plan (Foundry, Containment, Blacksite, Reactor, Archive) share the same pieces and sizes. A theme sets the colours, the lamps, how much stands on the walls (`dense`), how many beams (`over`) and which pieces are common (`kit`), all in `LOOKS` in `maze/view.mjs`.
- Lamps hang in the beams and throw real light. In the Reactor the power fails for a moment now and then.

## Interface

- All colours, fonts and shared pieces are variables and classes at the top of `maze/ui.css`. It is loaded by Dead End only. One rule there keeps every corner square.
- Headings: Archivo, condensed, capitals. Text: Archivo. Numbers: Martian Mono.
- A panel is a room: four walls with one way out. A value is a row of blocks that fills up. Orange is the Runner, red the Architect, cyan the Oracle, violet a jammed signal.
- No browser-looking controls: lists are steppers or rows of buttons, questions are the game's own.
- Pictures of traps and weapons are taken from the real models with `art/items.mjs`. Take them again when a model changes.
- Brackets only show enemies that are awake and in plain sight, so the display never gives away a hidden one.
