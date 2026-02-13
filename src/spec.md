# Specification

## Summary
**Goal:** Align the CAD command bar and keyboard shortcut behavior with AutoCAD-style commands/shortcuts, while preserving cancel behavior, command history, coordinate display, and smooth industrial UI performance.

**Planned changes:**
- Update workspace keyboard shortcut handling to support L=LINE, C=CIRCLE, M=MOVE, and two-key sequences RO=ROTATE and CO=COPY (with a short timeout), without interfering with existing tool shortcuts.
- Ensure shortcuts do not trigger while the user is typing in the Command input field.
- Ensure the command input bar supports and reliably activates tool modes for LINE, RECTANGLE, CIRCLE, MOVE, COPY, ROTATE, and DELETE, showing any parsing errors in English.
- Preserve/validate ESC-to-cancel behavior so in-progress draw/edit operations (including LINE numeric input flow) cancel cleanly without committing changes.
- Preserve/validate Command History with an on-screen recent list (at least 5), uppercase storage, and ArrowUp/ArrowDown navigation that only recalls text until Enter is pressed.
- Preserve/validate dynamic cursor coordinate display in world units (mm), remaining correct under pan/zoom and reflecting snap-to-grid when enabled.
- Maintain professional industrial UI styling and smooth performance (avoid unnecessary re-renders during pointer move and keyboard input).

**User-visible outcome:** Users can activate CAD tools via AutoCAD-style shortcuts and command bar commands, cancel operations with ESC, recall prior commands from history, and see live cursor coordinates during pan/zoom with responsive, industrial-styled UI.
