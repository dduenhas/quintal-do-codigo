import * as Blockly from 'blockly';

const STEP = 15;
const CX = 80;
const CY = 80;
const RADIUS = 54;

function wrapAngle(value: number): number {
  const snapped = Math.round(value / STEP) * STEP;
  return ((snapped % 360) + 360) % 360;
}

function handPoint(angle: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return {
    x: CX + Math.cos(rad) * RADIUS,
    y: CY - Math.sin(rad) * RADIUS,
  };
}

export class FieldAngleClock extends Blockly.FieldNumber {
  private clock: SVGSVGElement | null = null;
  private hand: SVGLineElement | null = null;
  private knob: SVGCircleElement | null = null;
  private readout: HTMLElement | null = null;
  private dragging = false;

  constructor(value?: string | number) {
    super(value ?? 45, 0, 359, 1);
  }

  static override fromJson(options: Blockly.FieldNumberFromJsonConfig): FieldAngleClock {
    const raw = options.value;
    const value = typeof raw === 'number' || typeof raw === 'string' ? raw : 45;
    return new FieldAngleClock(value);
  }

  override getAriaTypeName(): string {
    return 'ângulo do voo';
  }

  protected override getDisplayText_(): string {
    return `${this.getValue() ?? 0}°`;
  }

  protected override showEditor_(): void {
    const content = Blockly.DropDownDiv.getContentDiv();
    content.replaceChildren(this.buildEditor());
    Blockly.DropDownDiv.setColour('#fff8f5', '#c95d3f');
    Blockly.DropDownDiv.showPositionedByField(this, () => this.clearEditor());
    this.paint();
  }

  private buildEditor(): HTMLElement {
    const editor = document.createElement('div');
    editor.className = 'angle-editor';

    const help = document.createElement('p');
    help.className = 'angle-help';
    help.textContent = 'Arraste o ponteiro. 0 vai para a direita, 90 para cima.';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'angle-clock');
    svg.setAttribute('viewBox', '0 0 160 160');
    svg.setAttribute('role', 'slider');
    svg.setAttribute('aria-label', 'Direção do voo');
    svg.setAttribute('aria-valuemin', '0');
    svg.setAttribute('aria-valuemax', '359');
    this.clock = svg;

    const face = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    face.setAttribute('cx', String(CX));
    face.setAttribute('cy', String(CY));
    face.setAttribute('r', '68');
    face.setAttribute('class', 'angle-face');

    const ticks = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    ticks.setAttribute('class', 'angle-ticks');
    for (let mark = 0; mark < 360; mark += 30) {
      const outer = handPoint(mark);
      const innerRad = (mark * Math.PI) / 180;
      const inner = {
        x: CX + Math.cos(innerRad) * (mark % 90 === 0 ? 46 : 52),
        y: CY - Math.sin(innerRad) * (mark % 90 === 0 ? 46 : 52),
      };
      const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      tick.setAttribute('x1', String(inner.x));
      tick.setAttribute('y1', String(inner.y));
      tick.setAttribute('x2', String(outer.x));
      tick.setAttribute('y2', String(outer.y));
      ticks.append(tick);
    }

    const labels = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    labels.setAttribute('class', 'angle-marks');
    for (const mark of [0, 90, 180, 270]) {
      const spot = handPoint(mark);
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      const pull = mark === 0 ? 10 : mark === 180 ? -10 : 0;
      const lift = mark === 90 ? -8 : mark === 270 ? 12 : 4;
      text.setAttribute('x', String(CX + (spot.x - CX) * 1.22 + pull));
      text.setAttribute('y', String(CY + (spot.y - CY) * 1.22 + lift));
      text.textContent = String(mark);
      labels.append(text);
    }

    const hand = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    hand.setAttribute('class', 'angle-hand');
    hand.setAttribute('x1', String(CX));
    hand.setAttribute('y1', String(CY));
    this.hand = hand;

    const knob = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    knob.setAttribute('class', 'angle-knob');
    knob.setAttribute('r', '8');
    this.knob = knob;

    const hub = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    hub.setAttribute('class', 'angle-hub');
    hub.setAttribute('cx', String(CX));
    hub.setAttribute('cy', String(CY));
    hub.setAttribute('r', '5');

    svg.append(face, ticks, labels, hand, knob, hub);
    svg.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    svg.addEventListener('pointermove', (event) => this.onPointerMove(event));
    svg.addEventListener('pointerup', (event) => this.onPointerUp(event));
    svg.addEventListener('pointercancel', (event) => this.onPointerUp(event));

    const spin = document.createElement('div');
    spin.className = 'angle-spin';
    const down = this.stepButton('Diminuir 15 graus', '↓', -STEP);
    const readout = document.createElement('span');
    readout.className = 'angle-readout';
    this.readout = readout;
    const up = this.stepButton('Aumentar 15 graus', '↑', STEP);
    spin.append(down, readout, up);

    editor.append(help, svg, spin);
    editor.addEventListener('mousedown', (event) => event.stopPropagation());
    editor.addEventListener('pointerdown', (event) => event.stopPropagation());
    return editor;
  }

  private stepButton(label: string, glyph: string, delta: number): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'angle-step';
    button.setAttribute('aria-label', label);
    button.textContent = glyph;
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.apply(Number(this.getValue() ?? 0) + delta);
    });
    return button;
  }

  private onPointerDown(event: PointerEvent): void {
    if (!this.clock) return;
    this.dragging = true;
    this.clock.setPointerCapture(event.pointerId);
    this.aim(event);
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.dragging) return;
    this.aim(event);
  }

  private onPointerUp(event: PointerEvent): void {
    if (!this.dragging || !this.clock) return;
    this.dragging = false;
    if (this.clock.hasPointerCapture(event.pointerId)) this.clock.releasePointerCapture(event.pointerId);
  }

  private aim(event: PointerEvent): void {
    if (!this.clock) return;
    const rect = this.clock.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const degrees = (Math.atan2(-dy, dx) * 180) / Math.PI;
    this.apply(degrees);
  }

  private apply(value: number): void {
    this.setValue(wrapAngle(value));
    this.paint();
  }

  private paint(): void {
    const angle = Number(this.getValue() ?? 0);
    const point = handPoint(angle);
    this.hand?.setAttribute('x2', String(point.x));
    this.hand?.setAttribute('y2', String(point.y));
    this.knob?.setAttribute('cx', String(point.x));
    this.knob?.setAttribute('cy', String(point.y));
    if (this.readout) this.readout.textContent = `${angle}°`;
    this.clock?.setAttribute('aria-valuenow', String(angle));
    this.clock?.setAttribute('aria-valuetext', `${angle} graus`);
  }

  private clearEditor(): void {
    this.dragging = false;
    this.clock = null;
    this.hand = null;
    this.knob = null;
    this.readout = null;
  }
}
