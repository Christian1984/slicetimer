# SliceTimer

A visual countdown that shows remaining time as a shrinking slice of a dial.

## Language

**Timer**:
A single countdown from a set duration, at most the range of its dial. Timers stand alone and are never chained into cycles.
_Avoid_: Pomodoro, session, interval

**Dial**:
The full circle a timer is set on, with zero at north and values increasing clockwise.
_Avoid_: Clock, face

**Range**:
The time a full circle of the dial stands for: 5, 30, 60 or 120 minutes.
_Avoid_: Scale, duration, mode

**Notch**:
A mark on the dial's edge. Small notches are the steps of the range, large ones carry a number.
_Avoid_: Tick

**Slice**:
The orange sector from north clockwise to the remaining time.
_Avoid_: Pizza slice, wedge, disk

**Handle**:
The visible grip on the slice's moving edge, and the only part of the dial that can be dragged.
_Avoid_: Knob, thumb

**Cancel**:
To end a timer early by dragging the handle back to zero. A cancelled timer does not expire.
_Avoid_: Stop, reset

**Expire**:
To reach zero by counting down.
_Avoid_: Finish, complete
