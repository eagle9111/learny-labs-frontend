import { describe, expect, it, vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { simulationPaletteRuntime, simulationDocumentRuntime, simulationDocumentStyles } from '../../components/SimulationRenderer/services/simulation-theme';

class Context {
  canvas = {width:300,height:200};
  font = '14px Arial';
  fill = '#000000';
  stroke = '#000000';
  paints: string[] = [];
  labels: string[] = [];
  get fillStyle() { return this.fill; }
  set fillStyle(value: string) { this.fill = ({black:'#000000',white:'#ffffff'} as Record<string,string>)[value] || value; }
  get strokeStyle() { return this.stroke; }
  set strokeStyle(value: string) { this.stroke = value; }
  getTransform() { return {a:1}; }
  fillRect(_x: number,_y: number,_width: number,_height: number) { void [_x,_y,_width,_height]; this.paints.push(this.fillStyle); }
  fillText(_text: string,_x: number,_y: number) { void [_text,_x,_y]; this.labels.push(this.fillStyle); }
  strokeText(_text: string,_x: number,_y: number) { void [_text,_x,_y]; this.labels.push(this.strokeStyle); }
}

describe('simulation visual contrast', () => {
  it('preserves the model canvas colors, background and labels', () => {
    class IsolatedContext extends Context {}
    for(const property of ['fillStyle','strokeStyle']) Object.defineProperty(IsolatedContext.prototype,property,Object.getOwnPropertyDescriptor(Context.prototype,property)!);
    runInNewContext(simulationPaletteRuntime,{CanvasRenderingContext2D:IsolatedContext});
    const context = new IsolatedContext();
    context.fillStyle = 'black';
    context.fillRect(0,0,300,200);
    context.fillRect(20,40,30,80);
    context.fillStyle = '#ef4444';
    context.fillRect(20,40,30,80);
    context.fillStyle = '#2563eb';
    context.fillRect(80,40,30,80);
    context.fillStyle = 'white';
    context.fillText('Collision velocity',20,20);
    expect(context.paints).toEqual(['#000000','#000000','#ef4444','#2563eb']);
    expect(context.labels).toEqual(['#ffffff']);
  });

  it('keeps HTML model and SVG colors while styling only the controls', () => {
    document.body.innerHTML = `<style>${simulationDocumentStyles}</style><button>Play</button><div id="model" style="background:linear-gradient(red,blue)"><div class="bar" style="height:40px;background-color:red;color:white"></div><div class="bar" style="height:60px;background-color:blue;color:white"></div></div><svg><rect fill="red" stroke="blue"/></svg>`;
    const listeners = new Map<string, () => void>();
    class Observer { observe() {} }
    runInNewContext(simulationDocumentRuntime, {
      document, getComputedStyle: window.getComputedStyle.bind(window),
      addEventListener: (name: string, callback: () => void) => listeners.set(name,callback),
      parent: {postMessage:vi.fn()}, requestAnimationFrame:vi.fn(), setTimeout:vi.fn(),
      MutationObserver:Observer, ResizeObserver:Observer,
    });
    listeners.get('DOMContentLoaded')?.();
    const bars = document.querySelectorAll<HTMLElement>('.bar');
    expect(bars[0].style.backgroundColor).toBe('red');
    expect(bars[1].style.backgroundColor).toBe('blue');
    expect(bars[0].style.color).toBe('white');
    expect(document.querySelector<HTMLElement>('#model')?.style.backgroundImage).toContain('gradient');
    expect(document.querySelector('rect')?.getAttribute('fill')).toBe('red');
    expect(document.querySelector('button')?.hasAttribute('data-learny-primary')).toBe(true);
  });
});
