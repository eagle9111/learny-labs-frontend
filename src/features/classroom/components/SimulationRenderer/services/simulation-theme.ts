/** Model colors belong to the generated lesson; app styling applies to controls. */
export const simulationPaletteRuntime = '';

export const simulationDocumentStyles = String.raw`
:root { --ink:#0a0a0a; --paper:#ffffff; --paper-warm:#f6f6f3; --line:#e6e6e1; --muted:#6b6b66; color-scheme:light; }
* { box-sizing:border-box; }
html { width:100%; min-width:0!important; background:var(--paper)!important; }
body { width:100%!important; max-width:100%!important; min-width:0!important; margin:0!important; padding:12px!important; height:auto!important; font-size:14px!important; color:var(--ink)!important; background:var(--paper-warm)!important; font-family:Arial,Helvetica,sans-serif!important; line-height:1.5; }
body * { min-width:0; max-width:100%; }
button, input[type=button], input[type=submit] { background:var(--paper)!important; color:var(--ink)!important; border:1px solid var(--line)!important; border-radius:8px!important; width:auto!important; height:36px!important; min-height:36px!important; max-height:44px!important; min-width:0!important; padding:7px 12px!important; font:500 13px/20px Arial,Helvetica,sans-serif!important; box-shadow:none!important; white-space:normal!important; cursor:pointer; touch-action:manipulation; }
button[data-learny-primary] { background:var(--ink)!important; color:var(--paper)!important; border-color:var(--ink)!important; }
button * { color:inherit!important; }
button:disabled { opacity:.45; cursor:default; }
button:focus-visible,input:focus-visible,select:focus-visible { outline:2px solid var(--ink); outline-offset:3px; }
input,select,textarea { accent-color:var(--ink)!important; font:inherit; }
input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),select,textarea { background:var(--paper)!important; color:var(--ink)!important; border:1px solid var(--line)!important; border-radius:10px; }
input[type=range] { width:min(100%,160px)!important; min-height:28px!important; height:28px!important; }
canvas,img,svg,video { max-width:100%!important; }
canvas { margin-inline:auto!important; display:block; width:auto!important; height:auto!important; max-height:170px!important; object-fit:contain; border-color:var(--line)!important; border-radius:8px; }
pre { max-width:100%; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; }
@media(max-width:480px) { button,input[type=button],input[type=submit] { height:40px!important; min-height:40px!important; } canvas { max-height:220px!important; } body { padding:12px!important; } label { white-space:normal!important; } }
`;

// Run after generated scripts too, so saved fixed-width markup and dynamic controls adapt.
export const simulationDocumentRuntime = String.raw`
(() => {
  function set(element, property, value) {
    if (element.style.getPropertyValue(property) !== value || element.style.getPropertyPriority(property) !== 'important') element.style.setProperty(property,value,'important');
  }
  const barSizes = new WeakMap();
  function adapt() {
    const buttons = Array.from(document.querySelectorAll('button'));
    const primary = buttons.find(button => /^(?:start|play|run|launch|begin|ابدأ|تشغيل)/i.test(button.textContent.trim()));
    for (const button of buttons) {
      if (button === primary) button.setAttribute('data-learny-primary','true');
      else button.removeAttribute('data-learny-primary');
    }
    for (const element of document.body.querySelectorAll('*')) {
      if (['SCRIPT','STYLE','CANVAS'].includes(element.tagName)) continue;
      const style = getComputedStyle(element);
      const bars = Array.from(element.children).filter(child => /(?:^|\s)(?:bar|array-item|sort-bar)(?:\s|$)/i.test(child.className || ''));
      if (bars.length >= 2) {
        set(element,'height','180px'); set(element,'min-height','0'); set(element,'align-items','flex-end');
        set(element,'display','flex'); set(element,'gap','8px'); set(element,'padding','12px');
        const models = bars.map(bar => {
          let model = barSizes.get(bar);
          if (!model || bar.style.height !== model.applied) {
            model = {height:parseFloat(getComputedStyle(bar).height) || 0,applied:bar.style.height};
            barSizes.set(bar,model);
          }
          return model;
        });
        const max = Math.max(1,...models.map(model=>model.height));
        bars.forEach((bar,index) => {
          const height = Math.max(4,Math.round(models[index].height/max*140));
          set(bar,'height',height+'px'); models[index].applied=bar.style.height;
          set(bar,'flex','1 1 0'); set(bar,'width','auto');
          set(bar,'border-radius','6px 6px 0 0');
          set(bar,'font-size','12px');
        });
      }
      const controls = element.querySelector('button,input');
      if (controls && ['absolute','fixed'].includes(style.position)) {
        set(element,'position','static'); set(element,'inset','auto'); set(element,'transform','none');
        set(element,'width','100%'); set(element,'margin','0 0 12px');
      }
      if (bars.length < 2 && (style.display === 'flex' || style.display === 'inline-flex' || (controls && ['absolute','fixed'].includes(style.position)))) {
        set(element,'display','flex'); set(element,'flex-wrap','wrap'); set(element,'gap','10px');
        if (parseFloat(style.padding)>16) set(element,'padding','12px');
      }
      if (style.display === 'grid' && element.scrollWidth > document.body.clientWidth) set(element,'grid-template-columns','minmax(0,1fr)');

    }
  }
  let scheduled = false;
  function schedule() { if (scheduled) return; scheduled=true; requestAnimationFrame(() => {scheduled=false;adapt();}); }
  addEventListener('error', () => parent.postMessage({type:'HTML_PREVIEW_ERROR'},'*'));
  addEventListener('DOMContentLoaded', () => {
    adapt();
    let attempts = 0;
    function ready() {
      const canvases = Array.from(document.querySelectorAll('canvas'));
      const visible = canvases.length ? canvases.some(canvas => {
        if (!canvas.width || !canvas.height) return false;
        try {
          const probe = document.createElement('canvas'); probe.width=64; probe.height=64;
          const context = probe.getContext('2d'); context.drawImage(canvas,0,0,64,64);
          const pixels = context.getImageData(0,0,64,64).data;
          for(let i=4;i<pixels.length;i+=4) if(Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2])+Math.abs(pixels[i+3]-pixels[3])>24) return true;
        } catch { return false; }
        return false;
      }) : !!document.body.innerText.trim() || !!document.querySelector('svg,img');
      if (visible) parent.postMessage({type:'HTML_PREVIEW_READY'},'*');
      else if (++attempts < 150) setTimeout(ready,100);
      else parent.postMessage({type:'HTML_PREVIEW_ERROR'},'*');
    }
    requestAnimationFrame(ready);
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','fill','stroke']});
    new ResizeObserver(schedule).observe(document.body);
  });
  addEventListener('resize',schedule);
})();`;
