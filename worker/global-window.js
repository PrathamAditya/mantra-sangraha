// src/library.js assigns to `window.*`; in the Worker that is the global object. Imported first by engine.js.
if (typeof globalThis.window === "undefined") globalThis.window = globalThis;
