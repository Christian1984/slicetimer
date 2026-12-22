import { minutesAt } from './drag';

const SLICE_RADIUS = 82;
const NOTCH_START = 87;
const NUMBER_RADIUS = 108;
/** Keeps the message clear of the handle outside it and the pulse inside it. */
const MESSAGE_RADIUS = 60;
const PULSE_RADIUS = 52;
const SEGMENT_MINUTES = 5;
const SEGMENT_ROUNDING = 3;
const SEGMENT_INSET = SEGMENT_ROUNDING + 0.8;
/** Angles are meaningless this close to the centre, so the drag ignores them. */
const DEAD_ZONE_RADIUS = 12;

export interface DialView {
  minutes: number;
  /** Shown in the centre while dragging. */
  selectedMinutes: number | null;
  /** Swings around the pulse once the timer has expired. */
  expiryMessage: string | null;
}

function pointAt(minutes: number, radius: number): string {
  const angle = (minutes / 60) * 2 * Math.PI;
  return `${(Math.sin(angle) * radius).toFixed(3)} ${(-Math.cos(angle) * radius).toFixed(3)}`;
}

function sectorPath(minutes: number): string {
  if (minutes <= 0) return '';
  // An arc cannot end where it starts, so a full hour stops just short of north.
  const end = Math.min(minutes, 59.999);
  const largeArc = end > 30 ? 1 : 0;
  const r = SLICE_RADIUS;
  return `M0 0L${pointAt(0, r)}A${r} ${r} 0 ${largeArc} 1 ${pointAt(end, r)}Z`;
}

/** One segment of the orange. A thick round-joined stroke rounds its corners, hence the inset. */
function segmentPath(index: number): string {
  const halfAngle = Math.PI / 12;
  const middle = (index + 0.5) * SEGMENT_MINUTES;
  const outer = SLICE_RADIUS - SEGMENT_INSET;
  const inset = (Math.asin(SEGMENT_INSET / outer) / (2 * Math.PI)) * 60;
  const start = pointAt(index * SEGMENT_MINUTES + inset, outer);
  const end = pointAt((index + 1) * SEGMENT_MINUTES - inset, outer);
  const tip = pointAt(middle, SEGMENT_INSET / Math.sin(halfAngle));
  return `M${tip}L${start}A${outer} ${outer} 0 0 1 ${end}Z`;
}

/** Starts at south, so that the middle of the path is at north. */
function messageCirclePath(): string {
  const r = MESSAGE_RADIUS;
  return `M0 ${r}A${r} ${r} 0 0 1 0 ${-r}A${r} ${r} 0 0 1 0 ${r}`;
}

function notches(): string {
  return Array.from({ length: 60 }, (_, minute) => {
    const large = minute % 5 === 0;
    const [x1, y1] = pointAt(minute, NOTCH_START).split(' ');
    const [x2, y2] = pointAt(minute, NOTCH_START + (large ? 9 : 5)).split(' ');
    return `<line class="${large ? 'notch notch-large' : 'notch'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
}

function numbers(): string {
  return Array.from({ length: 12 }, (_, i) => {
    const [x, y] = pointAt(i * 5, NUMBER_RADIUS).split(' ');
    return `<text class="number" x="${x}" y="${y}" dy="0.35em">${i * 5}</text>`;
  }).join('');
}

function segments(): string {
  return Array.from({ length: 12 }, (_, i) => `<path d="${segmentPath(i)}"/>`).join('');
}

export class Dial {
  readonly handle: SVGGElement;
  private readonly sector: SVGPathElement;
  private readonly message: SVGTextPathElement;
  private readonly selection: SVGGElement;
  private readonly selectionText: SVGTextElement;

  constructor(private readonly svg: SVGSVGElement) {
    svg.innerHTML = `
      <defs>
        <clipPath id="slice-clip"><path class="sector"/></clipPath>
        <path id="message-circle" d="${messageCirclePath()}"/>
      </defs>
      <circle class="face" r="99"/>
      ${notches()}${numbers()}
      <g clip-path="url(#slice-clip)">
        <circle class="pith" r="${SLICE_RADIUS}"/>
        <g class="segments" stroke-width="${SEGMENT_ROUNDING * 2}">${segments()}</g>
      </g>
      <circle class="pulse" r="${PULSE_RADIUS}"/>
      <text class="message"><textPath href="#message-circle" startOffset="50%"></textPath></text>
      <g class="selection" visibility="hidden">
        <circle r="31"/><text dy="0.35em"></text>
      </g>
      <g class="handle">
        <circle class="handle-touch-area" cy="${-SLICE_RADIUS}" r="24"/>
        <circle class="handle-focus" cy="${-SLICE_RADIUS}" r="13"/>
        <circle class="handle-grip" cy="${-SLICE_RADIUS}" r="9"/>
      </g>`;
    this.handle = svg.querySelector('.handle')!;
    this.sector = svg.querySelector('.sector')!;
    this.message = svg.querySelector('.message textPath')!;
    this.selection = svg.querySelector('.selection')!;
    this.selectionText = svg.querySelector('.selection text')!;
  }

  render({ minutes, selectedMinutes, expiryMessage }: DialView): void {
    this.sector.setAttribute('d', sectorPath(minutes));
    this.handle.setAttribute('transform', `rotate(${minutes * 6})`);
    this.selection.setAttribute('visibility', selectedMinutes === null ? 'hidden' : 'visible');
    this.selectionText.textContent = selectedMinutes === null ? '' : String(selectedMinutes);
    if (this.message.textContent !== (expiryMessage ?? '')) this.message.textContent = expiryMessage;
    this.svg.classList.toggle('expired', expiryMessage !== null);
  }

  /** The dial position under the pointer, or null too close to the centre to tell. */
  pointerMinutes(event: PointerEvent): number | null {
    const matrix = this.svg.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return Math.hypot(x, y) < DEAD_ZONE_RADIUS ? null : minutesAt(x, y);
  }
}
