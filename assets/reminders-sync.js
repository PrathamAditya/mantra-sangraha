/* Renews this browser's notification schedule (the next twelve months of notices) once a month. app.js loads this file only
   when localStorage "rm:refresh" has passed, which is set only on a browser that turned notifications on at /reminders/.
   It loads the calendar engine, works the schedule out with assets/reminders-cal.js and sends it to the Worker. */
(function () {
  "use strict";
  if (!window.MS || !("serviceWorker" in navigator)) return;
  const v = (document.querySelector("script[src*='/assets/app.js']") || { src: "" }).src.split("?")[1] || "";
  const need = [["Astronomy", "/assets/vendor/astronomy.min.js"], ["Kundli", "/assets/kundli.js"], ["Panchang", "/assets/panchang.js"],
    ["RM_FEST", "/assets/reminders-names.js"], ["RemCal", "/assets/reminders-cal.js"]].filter(([g]) => !window[g]).map(([, s]) => s);
  const load = (list) => new Promise((res, rej) => {
    if (!list.length) return res();
    const s = document.createElement("script"); s.src = list[0] + "?" + v;
    s.onload = () => load(list.slice(1)).then(res, rej); s.onerror = rej; document.head.appendChild(s);
  });
  const run = () => load(need).then(() => window.RemCal.sync()).catch(() => {
    // offline or a server problem: try again tomorrow
    try { localStorage.setItem("rm:refresh", String(Date.now() + 864e5)); } catch (e) { /* ignore */ }
  });
  // after the page has settled, so the visit itself is not slowed down
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 10000 }); else setTimeout(run, 3000);
})();
