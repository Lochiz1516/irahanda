/**
 * Convert a local date and time to UTC.
 *
 * Countries have changed their clocks many times. Sri Lanka, for example, was
 * 6 hours ahead of UTC from October 1996 to April 2006, not 5½ as it is today.
 * JavaScript's built-in time zone rules know this history, so we ask them.
 */

const DAY = 24 * 60 * 60 * 1000;

/** How far ahead of UTC a time zone was at one instant, in milliseconds. */
export function offsetAt(instant, timeZone) {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const part = {};
  for (const { type, value } of format.formatToParts(instant)) part[type] = Number(value);
  const clock = Date.UTC(
    part.year, part.month - 1, part.day, part.hour, part.minute, part.second,
  );
  return clock - instant;
}

/**
 * @param {string} date  for example "1998-04-03"
 * @param {string} time  for example "22:15"
 * @returns {{utc: Date, offset: number, repeated: boolean} | null}
 *   null if the clocks jumped forward and this time never happened.
 *   `repeated` is true if the clocks went back and it happened twice. The first one is used.
 */
export function localToUtc(date, time, timeZone) {
  const clock = Date.parse(`${date}T${time}Z`); // what the clock showed, read as if it were UTC

  // The offset one day earlier and one day later is normally the same. If the
  // clocks changed in between, then both offsets may fit this time, or neither.
  const offsets = new Set([offsetAt(clock - DAY, timeZone), offsetAt(clock + DAY, timeZone)]);
  const instants = [...offsets]
    .map((offset) => clock - offset)
    .filter((instant) => instant + offsetAt(instant, timeZone) === clock)
    .sort((a, b) => a - b);

  if (instants.length === 0) return null;
  return {
    utc: new Date(instants[0]),
    offset: clock - instants[0],
    repeated: instants.length > 1,
  };
}
