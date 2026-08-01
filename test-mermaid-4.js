import { JSDOM } from 'jsdom';
const dom = new JSDOM();
global.document = dom.window.document;
global.window = dom.window;
global.CSSStyleSheet = class CSSStyleSheet {
  constructor() { this.cssRules = []; }
  insertRule() {}
  replaceSync() {}
};
global.DOMPurify = { sanitize: (x) => x };

import mermaid from 'mermaid';

const text1 = `graph TD
    A[Atoms] --> B[Nucleus]
    A --> C[Electron Cloud]
    B --> D[Protons (+)]
    B --> E[Neutrons (0)]
    C --> F[Electrons (-)]`;
    
const text2 = `graph TD
    A[Atoms] --> B[Nucleus]
    A --> C[Electron Cloud]
    B --> D["Protons (+)"]
    B --> E["Neutrons (0)"]
    C --> F["Electrons (-)"]`;

mermaid.initialize({ startOnLoad: false });

(async () => {
    try {
        await mermaid.render('id1', text1);
        console.log("Text1 Success!");
    } catch(e) {
        console.error("Text1 Error:", e.message);
    }
    
    try {
        await mermaid.render('id2', text2);
        console.log("Text2 Success!");
    } catch(e) {
        console.error("Text2 Error:", e.message);
    }
})();
