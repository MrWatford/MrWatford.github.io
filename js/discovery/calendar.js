/* =========================================================
   Classroom calendar — picks the same daily/weekly item for
   everyone, based on the date in the classroom's time zone.
   No clock math in milliseconds (so daylight-saving changes
   can't skip or repeat a day), and the viewer's own time zone
   doesn't matter.
   ========================================================= */
(function () {
  "use strict";

  const TIME_ZONE = "America/Chicago";   // classroom time zone
  const ANCHOR = "2026-11-30";           // a Monday: week 0 / day 0 of every rotation

  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  // "2026-12-01" → whole-day number (days since 1970-01-01). null if not a real date.
  function dayNumber(key) {
    const m = DATE_RE.exec(String(key || ""));
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    const t = Date.UTC(y, mo - 1, d);
    const back = new Date(t);
    if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
    return Math.round(t / 86400000);
  }

  // whole-day number → "YYYY-MM-DD"
  function keyFromDay(n) {
    const dt = new Date(n * 86400000);
    return dt.getUTCFullYear() + "-" +
      String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" +
      String(dt.getUTCDate()).padStart(2, "0");
  }

  let fmt = null;
  // Today's date in the classroom, as "YYYY-MM-DD".
  function todayKey(now) {
    try {
      if (!fmt) fmt = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
      const parts = {};
      fmt.formatToParts(now || new Date()).forEach(function (p) { parts[p.type] = p.value; });
      return parts.year + "-" + parts.month + "-" + parts.day;
    } catch (e) {
      // Very old browser without time zones: fall back to the device's date.
      const d = now || new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
  }

  // Always-positive remainder, so dates before the anchor still work.
  function mod(a, n) { return ((a % n) + n) % n; }

  const ANCHOR_DAY = dayNumber(ANCHOR);

  window.ClassroomCalendar = {
    TIME_ZONE: TIME_ZONE,
    ANCHOR: ANCHOR,
    todayKey: todayKey,
    dayNumber: dayNumber,
    keyFromDay: keyFromDay,
    mod: mod,
    // Days since the anchor (negative before it).
    dayIndex: function (key) { return dayNumber(key) - ANCHOR_DAY; },
    // Weeks since the anchor Monday. A new week starts each Monday.
    weekIndex: function (key) { return Math.floor((dayNumber(key) - ANCHOR_DAY) / 7); },
    // The Monday that starts the week containing this date.
    mondayOf: function (key) { const n = dayNumber(key); return keyFromDay(n - mod(n - ANCHOR_DAY, 7)); },
    isMonday: function (key) { const n = dayNumber(key); return n !== null && mod(n - ANCHOR_DAY, 7) === 0; },
    isDateKey: function (key) { return dayNumber(key) !== null; },

    /* Calls onChange(newKey) when the classroom date changes while the
       page stays open (midnight, or waking a sleeping Chromebook). */
    watch: function (onChange) {
      let last = todayKey();
      function check() {
        const k = todayKey();
        if (k !== last) { last = k; onChange(k); }
      }
      setInterval(check, 60000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
      window.addEventListener("focus", check);
      window.addEventListener("pageshow", check);
    }
  };
})();
