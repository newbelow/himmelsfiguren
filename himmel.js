"use strict";

const Sky = (() => {
  const hour = 3600000;
  const bodies = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  const angles = [
    ["Konjunktion", 0], ["Sextil", 60], ["Quadrat", 90], ["Trigon", 120], ["Opposition", 180]
  ];

  const normalize = value => (value % 360 + 360) % 360;
  const sign = longitude => Math.floor(normalize(longitude) / 30);

  // Convert the components shown by a time zone to a comparable wall-clock value.
  function clockIn(zone) {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    });
    return instant => {
      const parts = {};
      for (const { type, value } of format.formatToParts(instant)) {
        if (type !== "literal") parts[type] = Number(value);
      }
      return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    };
  }

  // Check both sides of any clock change. Zero matches means a gap, two a fold.
  function instants(wall, zone) {
    const clock = clockIn(zone);
    const offsets = new Set();
    for (const delta of [-36, -12, 0, 12, 36]) {
      const sample = wall + delta * hour;
      offsets.add(clock(sample) - sample);
    }
    return [...offsets].map(offset => wall - offset)
      .filter(instant => clock(instant) === wall)
      .sort((a, b) => a - b);
  }

  function offsetText(milliseconds) {
    const seconds = Math.round(Math.abs(milliseconds) / 1000);
    const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60];
    if (seconds % 60) parts.push(seconds % 60);
    return "UTC" + (milliseconds < 0 ? "−" : "+") + parts.map(n => String(n).padStart(2, "0")).join(":");
  }

  function dayBounds(instant, wall, zone) {
    const clock = clockIn(zone);
    const start = Math.floor(wall / (24 * hour)) * 24 * hour;
    function edge(direction) {
      let inside = instant;
      let outside = instant + direction * 50 * hour;
      while (Math.abs(outside - inside) > 1000) {
        const middle = Math.floor((inside + outside) / 2000) * 1000;
        const local = clock(middle);
        if (local >= start && local < start + 24 * hour) inside = middle;
        else outside = middle;
      }
      return inside;
    }
    return [edge(-1), edge(1)];
  }

  function daylight(midnight, place) {
    // Midnight is the calendar date encoded as UTC, not an instant in the local zone.
    let anchor;
    for (const localHour of [12, 6, 18, 0, 23]) {
      anchor = instants(midnight + localHour * hour, place.zone)[0];
      if (anchor !== undefined) break;
    }
    if (anchor === undefined) return null;

    const [start, last] = dayBounds(anchor, midnight, place.zone);
    const end = last + 1000;
    const observer = new Astronomy.Observer(place.lat, place.lon, 0);
    const events = [];
    // Search the actual local day, including short or long days at clock changes.
    // A long day can even contain the same type of event twice.
    for (const [kind, direction, twilight] of [
      ["dawn", 1, true], ["rise", 1, false], ["set", -1, false], ["dusk", -1, true]
    ]) {
      let from = start - 1000;
      while (from < end) {
        const args = ["Sun", observer, direction, new Date(from), (end - from) / (24 * hour)];
        const found = twilight ? Astronomy.SearchAltitude(...args, -6) : Astronomy.SearchRiseSet(...args);
        if (!found || found.date.getTime() >= end) break;
        const instant = found.date.getTime();
        if (instant >= start) events.push({ kind, instant });
        from = instant + 1000;
      }
    }
    events.sort((a, b) => a.instant - b.instant);
    const time = new Date(anchor);
    const sun = Astronomy.Equator("Sun", time, observer, true, true);
    const altitude = Astronomy.Horizon(time, observer, sun.ra, sun.dec).altitude;
    return { start, end, events, altitude };
  }

  function longitude(index, time) {
    return Astronomy.Ecliptic(Astronomy.GeoVector(bodies[index], time, true)).elon;
  }

  function positions(instant) {
    const time = Astronomy.MakeTime(new Date(instant));
    return bodies.map((_, index) => longitude(index, time));
  }

  function risingPoint(instant, place) {
    const time = Astronomy.MakeTime(new Date(instant));
    const observer = new Astronomy.Observer(place.lat, place.lon, 0);
    const rotation = Astronomy.CombineRotation(
      Astronomy.Rotation_ECT_EQD(time), Astronomy.Rotation_EQD_HOR(time, observer)
    );
    // For ecliptic (cos λ, sin λ, 0), solve altitude = 0. Of the two
    // horizon crossings, take the eastern one (the local y axis is west).
    const [x, y] = rotation.rot;
    const angle = Math.atan2(-x[2], y[2]);
    const west = x[1] * Math.cos(angle) + y[1] * Math.sin(angle);
    return normalize(angle * 180 / Math.PI + (west > 0 ? 180 : 0));
  }

  // Intersect the requested wall-clock interval with each constant-offset part
  // of the day. A repeated hour can give two separate, equally valid intervals.
  function timeSlices(from, until, zone) {
    const clock = clockIn(zone);
    const offsetAt = time => clock(time) - time;
    const slices = [];
    let start = from - 30 * hour;
    const limit = until + 30 * hour;
    let offset = offsetAt(start);
    function append(end) {
      const left = Math.max(start, from - offset);
      const right = Math.min(end, until - offset);
      if (left < right) slices.push({start: left, end: right, offset});
    }
    for (let t = start + 3 * hour; t < limit; t += 3 * hour) {
      const next = offsetAt(t);
      if (next === offset) continue;
      let before = t - 3 * hour;
      let after = t;
      while (after - before > 1000) {
        const mid = Math.floor((before + after) / 2000) * 1000;
        if (offsetAt(mid) === offset) before = mid;
        else after = mid;
      }
      append(after);
      start = after;
      offset = next;
    }
    append(limit);
    return slices;
  }

  function risingIntervals(slice, place) {
    const sections = [];
    const zodiacAt = time => sign(risingPoint(time, place));
    let start = slice.start;
    let zodiac = zodiacAt(start);
    // At high latitudes some signs rise in quick succession.
    const step = Math.abs(place.lat) > 65 ? 5000 : 60000;
    function check(left, right, rightSign) {
      if (rightSign === zodiac) return;
      if (right - left > 1000) {
        const middle = Math.floor((left + right) / 2000) * 1000;
        check(left, middle, zodiacAt(middle));
        check(middle, right, rightSign);
        return;
      }
      sections.push({start, end: right, zodiac, offset: slice.offset});
      start = right;
      zodiac = rightSign;
    }
    for (let t = start; t < slice.end - 1000; t += step) {
      const right = Math.min(t + step, slice.end - 1000);
      check(t, right, zodiacAt(right));
    }
    sections.push({start, end: slice.end, zodiac, offset: slice.offset});
    return sections;
  }

  function rangeChart(from, until, place) {
    const slices = timeSlices(from, until, place.zone);
    if (!slices.length) return null;
    const windows = slices.flatMap(slice => risingIntervals(slice, place));
    const duration = slices.reduce((sum, s) => sum + s.end - s.start, 0);
    let remaining = Math.floor(duration / 2000) * 1000;
    for (const slice of slices) {
      const length = slice.end - slice.start;
      if (remaining < length) {
        const instant = slice.start + remaining;
        const range = {from, until, windows, slices};
        return chart(instant, instant + slice.offset, place, true, range);
      }
      remaining -= length;
    }
  }

  function aspects(points) {
    const found = [];
    for (const [i, a] of points.entries()) {
      for (let j = i + 1; j < points.length; j++) {
        const delta = Math.abs(a.longitude - points[j].longitude);
        const separation = Math.min(delta, 360 - delta);
        for (const [name, angle] of angles) {
          const deviation = Math.abs(separation - angle);
          const limit = (angle === 60 ? 4 : 6) + (i < 2 ? 2 : 0);
          if (deviation <= limit) found.push({ i, j, name, angle, deviation });
        }
      }
    }
    return found.sort((a, b) => a.deviation - b.deviation);
  }

  function chart(instant, wall, place, approximate, range = null) {
    const asc = approximate ? null : risingPoint(instant, place);
    const samples = [];
    if (approximate) {
      const intervals = range ? range.slices.map(s => [s.start, s.end - 1000]) : [dayBounds(instant, wall, place.zone)];
      for (const [first, last] of intervals) {
        for (let step = 0; step <= 8; step++) {
          samples.push(positions(first + (last - first) * step / 8));
        }
      }
    }
    const points = positions(instant).map((longitude, index) => {
      const zodiac = sign(longitude);
      const possible = new Set(samples.map(sample => sign(sample[index])));
      possible.add(zodiac);
      return {
        index, longitude, zodiac, signs: [...possible],
        house: asc === null ? null : (zodiac - sign(asc) + 12) % 12 + 1
      };
    });
    return { instant, wall, place, asc, points, aspects: aspects(points), approximate, range };
  }

  return { instants, chart, rangeChart, sign, offsetText, daylight, longitude };
})();
