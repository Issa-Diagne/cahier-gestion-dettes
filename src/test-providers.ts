import { Provider } from '@angular/core';

// Depuis Node 25, un localStorage vide propre à Node masque celui de jsdom : on remet le bon.
const { jsdom } = globalThis as unknown as { jsdom: { window: Window } };
Object.defineProperty(globalThis, 'localStorage', { value: jsdom.window.localStorage, configurable: true });

export default [] satisfies Provider[];
