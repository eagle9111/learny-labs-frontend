import { JSDOM } from 'jsdom';
const dom = new JSDOM();
global.document = dom.window.document;
global.window = dom.window;
global.CSSStyleSheet = class CSSStyleSheet {
  constructor() { this.cssRules = []; }
  insertRule() {}
  replaceSync() {}
};

import mermaid from 'mermaid';

const text1 = `graph TD
    A[Atoms] --> B[Nucleus]
    A --> C[Electron Cloud]
    B --> D[Protons (+)]
    B --> E[Neutrons (0)]
    C --> F[Electrons (-)]`;

mermaid.initialize({ startOnLoad: false });
mermaid.render('id1', text1)
  .then(({ svg }) => console.log("Text1 Success!"))
  .catch(e => {
    console.error("Text1 Error:", e.message);
  });
