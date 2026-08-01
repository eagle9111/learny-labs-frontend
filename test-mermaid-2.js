import { JSDOM } from 'jsdom';
const dom = new JSDOM();
global.document = dom.window.document;
global.window = dom.window;

import mermaid from 'mermaid';

const text3 = `graph TD
    A[Atoms] --> B[Nucleus]
    A --> C[Electron Cloud]
    B --> D["Protons (+)"]
    B --> E["Neutrons (0)"]
    C --> F["Electrons (-)"]`;

mermaid.initialize({ startOnLoad: false });

mermaid.render('id3', text3)
  .then(({ svg }) => console.log("Text3 Success!"))
  .catch(e => console.error("Text3 Error:", e.message));
