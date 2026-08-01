import { JSDOM } from 'jsdom';
const dom = new JSDOM();
global.document = dom.window.document;
global.window = dom.window;

import mermaid from 'mermaid';

const text1 = `graph TD
    A[Atoms] --> B[Nucleus]
    A --> C[Electron Cloud]
    B --> D[Protons (+)]
    B --> E[Neutrons (0)]
    C --> F[Electrons (-)]`;

const text2 = "graph TD\n    A[Atoms] --> B[Nucleus]\n    A --> C[Electron Cloud]\n    B --> D[Protons (+)]\n    B --> E[Neutrons (0)]\n    C --> F[Electrons (-)]";

mermaid.initialize({ startOnLoad: false });
mermaid.render('id1', text1)
  .then(({ svg }) => console.log("Text1 Success!"))
  .catch(e => console.error("Text1 Error:", e.message));

mermaid.render('id2', text2)
  .then(({ svg }) => console.log("Text2 Success!"))
  .catch(e => console.error("Text2 Error:", e.message));
