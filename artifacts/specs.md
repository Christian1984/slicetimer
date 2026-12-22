# Time Timer: Project Description

A minimal visual countdown timer for pomodoro-style focus sessions. Remaining time is shown as a red
"pizza slice" on a 60-minute dial that shrinks until it is gone.

Status: draft, to be refined in a grill-with-docs session.

## Requirements

### Dial

- Full circle representing 60 minutes, with 0 at north.
- Values increase clockwise (15 at east, 30 at south, 45 at west).
- A notch every minute; every fifth minute has a larger notch and a number.
- The red slice spans from 0 clockwise to the current value.

### Interaction

- The slice is set by dragging, with mouse or finger.
- There is no start button: whenever the dragged value is > 0, the countdown starts immediately.
- As time passes, the slice's edge moves back counter-clockwise towards 0.

### Platform

- Installable PWA.
- Holds a screen wake lock via the Screen Wake Lock API to keep the display lit.

## Proposed Stack

Proposed, not yet confirmed.

| Concern      | Choice                             | Why                                                       |
|--------------|------------------------------------|-----------------------------------------------------------|
| Language     | TypeScript                         | Type safety for the angle and time calculations           |
| UI           | No framework                       | One screen and very little state                          |
| Build        | Vite                               | Fast dev server, static output                            |
| PWA          | `vite-plugin-pwa`                  | Generates the manifest and service worker                 |
| Dial         | SVG                                | Scales to any screen, stylable with CSS                   |
| Input        | Pointer Events                     | One code path for mouse and touch                         |
| Tests        | Vitest                             | Covers the angle and countdown logic                      |

## Technical Constraints

- Browsers throttle timers in background tabs, so remaining time must be derived from a stored end
  timestamp rather than by counting ticks.
- The browser releases the wake lock when the page is hidden; it must be requested again when the page
  becomes visible.
- Wake lock and service workers need a secure context (HTTPS or localhost). Wake lock requests can also be
  refused, e.g. on low battery, and the timer must keep working without it.
- A web app without a push server cannot reliably raise an alarm while in the background or on a locked screen.

## Open Questions

1. Does the countdown run during a drag, or start on release?
2. Do dragged values snap to whole minutes?
3. North is both 0 and 60: how is a full 60 minutes set, and what happens when dragging past north?
4. Can dragging start anywhere on the dial, or only at the slice's edge?
5. What happens at 0: sound, vibration, visual cue, or nothing?
6. Is the wake lock held only while counting down, or whenever the app is open?
7. Does dragging back to 0 cancel silently? Is there a pause?
8. Is remaining time also shown as digits?
9. Does a running timer survive a reload or app restart?
10. Are pomodoro cycles (work/break) in scope, or only a single countdown?
11. Which devices and browsers are targeted, and where is the app hosted?
