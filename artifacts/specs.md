# SliceTimer: Project Description

A minimal visual countdown timer for focus sessions. Remaining time is shown as an orange slice on a
dial that shrinks until it is gone.

Status: implemented, being tested on an iPhone 15 and an iPhone 11. Terms are defined in
[`GLOSSARY.md`](../GLOSSARY.md).

## Scope

- One timer at a time, up to 120 minutes.
- Not included: pause, work/break cycles, presets, session counting, history.

## Start Screen

- iOS allows the wake lock and the chime only after a tap since the app was opened; dragging the handle does
  not count. The start screen makes sure that this tap always happens, without explaining it. The wake lock
  must be requested during the tap itself, otherwise iOS does not remember the permission.
- Opening the app offers four dials with a range of 5, 30, 60 and 120 minutes, under the title "Dial"
  ("Ziffernblatt" in German). The range is what a full circle stands for.
- Tapping a dial opens it. The time is still set by dragging the handle, and nothing starts before that.
- If a timer is still running when the app is opened, there is only a "Continue" button. The timer keeps
  counting down meanwhile, and the button leads to its dial. If it expires before the tap, the pulse appears
  directly, without the chime.
- If a timer expired while the app was closed, the pulse and message appear straight away. The tap that
  dismisses them leads to the start screen.
- Returning to an app that is still open shows the dial as it was left.
- While no timer is running, a small button on the dial leads back to the start screen. After expiry or
  cancelling, the dial stays the same.
- The start screen is the same on all devices.
- Each choice is shown as a small dial with its own notches and orange segments: two by two in portrait,
  side by side in landscape.

### Ranges

| Range   | Small notch, snaps to | Large notch with number | Orange segments  |
|---------|-----------------------|-------------------------|------------------|
| 5 min   | 10 seconds            | 1 minute                | 5 of 1 minute    |
| 30 min  | 30 seconds            | 5 minutes               | 6 of 5 minutes   |
| 60 min  | 1 minute              | 5 minutes               | 12 of 5 minutes  |
| 120 min | 5 minutes             | 10 minutes              | 12 of 10 minutes |

- While dragging, the 5 and 30-minute dials show minutes and seconds, e.g. "2:30". The others show minutes.
- A timer stays unchanged if the handle moves by less than half a small notch.
- One arrow key press moves the handle by one small notch.
- The break message still needs a timer of 15 minutes or more, whatever the range.

## Dial

- Full circle representing the range, with 0 at north and values increasing clockwise.
- Small and large notches as listed under Ranges; the large ones are numbered.
- The slice spans from north clockwise to the remaining time and shrinks smoothly.
- No numeric readout, except the selected time in the centre while dragging.
- Portrait and landscape, with the dial centred and as large as fits.

## Look

- Own design with an orange slice, not a copy of the Time Timer product. This includes numerals, handle,
  colours and app icon.
- The slice looks like a cut orange: one segment between two large notches, on leaf green.
- Light and dark variants follow the system setting. The slice must stand out clearly in both, with
  a contrast of at least 3:1 against the dial.

### Credit

- "built with 🫶 by chris", with "chris" linking to https://chris-hoffmann.ch.
- A footer in portrait; in landscape a sidebar on the right with the text reading bottom to top.
- Its background contrasts with the page: dark in light mode, light in dark mode.

## Setting the Timer

- Only the handle can be dragged. It sits on the rim at the slice's edge and rests at north when the dial is
  empty. Its touch area is larger than its visible size.
- Values snap to the small notches.
- The drag stops at both ends: clockwise past north holds at the full range, counter-clockwise past north holds at 0.
- There is no start button. Releasing the handle at a value above 0 starts the timer.
- The handle also works with arrow keys and is exposed to screen readers as a slider.

### Changing a Running Timer

- The timer keeps running while the handle is held and is replaced only on release.
- Releasing less than half a small notch from where the handle was grabbed, or an interrupted drag, leaves the
  timer unchanged.
- Releasing at 0 cancels the timer, without any expiry signal.

## Expiry

- One gentle chime of 2-3 seconds, plus vibration where supported.
- The dial pulses until touched anywhere. Dragging the handle ends the pulse and sets a new timer in one motion.
- If the timer expired while the app was hidden or closed, reopening it shows the pulse without the chime.
- The chime respects silent mode.

### Expiry Message

- On expiry, a message appears on a circle inside the notches, around the pulse. It appears and disappears together with
  the pulse, including when reopening the app after expiry. Cancelling a timer shows no message.
- Timers set to 15 minutes or more show a short praise followed by a break suggestion, e.g.
  "Well done! Take a walk." Shorter ones are probably the break itself and only show "Time's up!".
- Praise and suggestion are picked at random and independently, never the same one twice in a row. The
  message stays the same until dismissed.
- The text swings back and forth between 50 degrees either side of the top, 12 seconds each way, slowing
  down at the turning points. It starts on the right, so the praise is read first.
- The pulse is a disc in the middle of the dial, so the text sits on the calm dial face and stays readable.
  Text and handle never overlap.
- With reduced motion, the text stands still, centred at the top.
- Screen readers announce "Time's up!", followed by praise and suggestion if there are any.
- Translated by meaning into all four languages, with informal address. Praise and suggestion together have
  at most 55 characters, so they fit the circle.

| Praise         | Suggestion              |
|----------------|-------------------------|
| Good job!      | Get some water.         |
| Well done!     | Get yourself a coffee.  |
| Nice work!     | Take a walk.            |
| You did it!    | Go meditate.            |
| Great focus!   | Stretch a little.       |
|                | Get some fresh air.     |
|                | Rest your eyes.         |
|                | Have a healthy snack.   |

### Muted Device Toast

- On iPhone and iPad, a popover toast appears whenever a timer starts:
  "If your device is muted, SliceTimer will not ring when time is up!"
- It fades after about 10 seconds and never blocks the timer. "Don't show again" turns it off permanently.
- It is worded conditionally because web apps cannot detect silent mode on iOS.

## Wake Lock

- Held while a timer runs and for one minute after expiry, or until the pulse is dismissed.
- Not requested before the first tap on the start screen.
- Requested again when the app becomes visible, because the browser releases it when the page is hidden.
- If it is refused (e.g. Low Power Mode), the timer keeps running and a small icon shows that the screen may
  turn off.

## Platform

- Installable PWA that works offline.
- Current versions of iOS Safari, Android Chrome and the main desktop browsers; phone and tablet first.
- Must run on an iPhone 11 with iOS 18.4 or later, the first version where wake lock works in Home Screen apps.
- A running timer survives reload and restart by storing its end timestamp locally. Remaining time is always
  derived from that timestamp, never from counting ticks.
- Updates install silently and take effect the next time the app is opened, never during a running timer.
- English, German, French and Spanish, following the device language, with English as the fallback.

## Stack

| Concern | Choice            |
|---------|-------------------|
| Code    | TypeScript, no UI framework |
| Build   | Vite, pnpm        |
| PWA     | `vite-plugin-pwa` |
| Dial    | SVG               |
| Input   | Pointer Events    |
| Tests   | Vitest            |
| Hosting | GitHub Pages via GitHub Actions, public repo `slicetimer` |

## Known Limitations

- No alarm while the app is in the background or the screen is locked.
- No vibration on iPhone, so a muted iPhone gets only the visual signal.

## Future Improvements

- Fine-tune the swing speed of the expiry message on the phone.
- Expand the lists of praise and break suggestions.

## To Verify on the iPhone

- Wake lock in the installed app, including after leaving and returning.
- The chime plays at expiry when not muted, and stays silent when muted.
- The toast, handle and dial are usable in both orientations.
