import { turnAt } from './drag';
import { formatSelection, rangeSeconds, type Range } from './range';

const SLICE_RADIUS = 82;
const NOTCH_START = 87;
const NUMBER_RADIUS = 108;
/** Keeps the message clear of the handle outside it and the pulse inside it. */
const MESSAGE_RADIUS = 60;
const PULSE_RADIUS = 52;
const SEGMENT_ROUNDING = 3;
const SEGMENT_INSET = SEGMENT_ROUNDING + 0.8;
/** Angles are meaningless this close to the centre, so the drag ignores them. */
const DEAD_ZONE_RADIUS = 12;

export interface DialView {
  range: Range;
  seconds: number;
  /** Shown in the centre while dragging. */
  selectedSeconds: number | null;
  /** Swings around the pulse once the timer has expired. */
  expiryMessage: string | null;
}

function pointAt(turn: number, radius: number): string {
  const angle = turn * 2 * Math.PI;
  return `${(Math.sin(angle) * radius).toFixed(3)} ${(-Math.cos(angle) * radius).toFixed(3)}`;
}

function sectorPath(turn: number): string {
  if (turn <= 0) return '';
  // An arc cannot end where it starts, so a full circle stops just short of north.
  const end = Math.min(turn, 0.99999);
  const largeArc = end > 0.5 ? 1 : 0;
  const r = SLICE_RADIUS;
  return `M0 0L${pointAt(0, r)}A${r} ${r} 0 ${largeArc} 1 ${pointAt(end, r)}Z`;
}

/** Starts at south, so that the middle of the path is at north. */
function messageCirclePath(): string {
  const r = MESSAGE_RADIUS;
  return `M0 ${r}A${r} ${r} 0 0 1 0 ${-r}A${r} ${r} 0 0 1 0 ${r}`;
}

/** One segment of the orange. A thick round-joined stroke rounds its corners, hence the inset. */
function segmentPath(index: number, count: number): string {
  const outer = SLICE_RADIUS - SEGMENT_INSET;
  const inset = Math.asin(SEGMENT_INSET / outer) / (2 * Math.PI);
  const start = pointAt(index / count + inset, outer);
  const end = pointAt((index + 1) / count - inset, outer);
  const tip = pointAt((index + 0.5) / count, SEGMENT_INSET / Math.sin(Math.PI / count));
  return `M${tip}L${start}A${outer} ${outer} 0 0 1 ${end}Z`;
}

function numberedCount(range: Range): number {
  return rangeSeconds(range) / range.numberedSeconds;
}

function face(range: Range): string {
  const count = rangeSeconds(range) / range.stepSeconds;
  const notches = Array.from({ length: count }, (_, i) => {
    const large = (i * range.stepSeconds) % range.numberedSeconds === 0;
    const from = pointAt(i / count, NOTCH_START);
    const to = pointAt(i / count, NOTCH_START + (large ? 9 : 5));
    return `<path class="${large ? 'notch notch-large' : 'notch'}" d="M${from}L${to}"/>`;
  });
  return `<circle class="face" r="99"/>${notches.join('')}`;
}

function numbers(range: Range): string {
  const count = numberedCount(range);
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = pointAt(i / count, NUMBER_RADIUS).split(' ');
    return `<text class="number" x="${x}" y="${y}" dy="0.35em">${(i * range.numberedSeconds) / 60}</text>`;
  }).join('');
}

function orange(range: Range): string {
  const count = numberedCount(range);
  const segments = Array.from({ length: count }, (_, i) => `<path d="${segmentPath(i, count)}"/>`);
  return `
    <circle class="pith" r="${SLICE_RADIUS}"/>
    <g class="segments" stroke-width="${SEGMENT_ROUNDING * 2}">${segments.join('')}</g>`;
}

/** A small picture of a dial. Its numbers would be too small to read, so it has none. */
export function dialPreview(range: Range): string {
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true">${face(range)}${orange(range)}</svg>`;
}

export class Dial {
  readonly handle: SVGGElement;
  private range: Range | null = null;
  private readonly face: SVGGElement;
  private readonly orange: SVGGElement;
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
      <g class="dial-face"></g>
      <g class="orange" clip-path="url(#slice-clip)"></g>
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
    this.face = svg.querySelector('.dial-face')!;
    this.orange = svg.querySelector('.orange')!;
    this.sector = svg.querySelector('.sector')!;
    this.message = svg.querySelector('.message textPath')!;
    this.selection = svg.querySelector('.selection')!;
    this.selectionText = svg.querySelector('.selection text')!;
  }

  render({ range, seconds, selectedSeconds, expiryMessage }: DialView): void {
    this.showRange(range);
    const turn = seconds / rangeSeconds(range);
    this.sector.setAttribute('d', sectorPath(turn));
    this.handle.setAttribute('transform', `rotate(${turn * 360})`);

    const selected = selectedSeconds === null ? '' : formatSelection(selectedSeconds, range);
    this.selection.setAttribute('visibility', selected ? 'visible' : 'hidden');
    this.selection.dataset.length = String(selected.length);
    this.selectionText.textContent = selected;

    if (this.message.textContent !== (expiryMessage ?? '')) this.message.textContent = expiryMessage;
    this.svg.classList.toggle('expired', expiryMessage !== null);
  }

  /** The dial position under the pointer, or null too close to the centre to tell. */
  pointerTurn(event: PointerEvent): number | null {
    const matrix = this.svg.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return Math.hypot(x, y) < DEAD_ZONE_RADIUS ? null : turnAt(x, y);
  }

  private showRange(range: Range): void {
    if (range === this.range) return;
    this.range = range;
    this.face.innerHTML = face(range) + numbers(range);
    this.orange.innerHTML = orange(range);
  }
}
