function unfoldIcs(raw) {
  return raw.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
}

function classifyEvent(summary, startHour) {
  const s = (summary || '').toLowerCase();
  if (/\b(wedding|gala|black tie|cocktail|funeral|formal)\b/.test(s)) return 'formal';
  if (/\b(dinner|drinks|date|bar|party|concert|show|restaurant|happy hour|club|theater|theatre)\b/.test(s) || (startHour !== null && startHour >= 18)) return 'evening';
  if (/\b(office|onsite|on-site|in-person|interview|presentation|client|conference|meetup|lunch|coffee)\b/.test(s)) return 'client';
  if (/\b(gym|workout|run|hike|golf|tennis|yoga|swim|pilates)\b/.test(s)) return 'active';
  return 'wfh';
}

function parseTodayEvents(icsText, targetYmd) {
  const unfolded = unfoldIcs(icsText);
  const blocks = unfolded.split('BEGIN:VEVENT').slice(1);
  const events = [];

  for (const block of blocks) {
    const endIdx = block.indexOf('END:VEVENT');
    const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
    const lines = body.split(/\r?\n/);
    let summary = '', dtstart = '', rrule = '';

    for (const line of lines) {
      if (line.startsWith('SUMMARY')) {
        summary = line.slice(line.indexOf(':') + 1).replace(/\\,/g, ',').replace(/\\n/g, ' ').trim();
      } else if (line.startsWith('DTSTART')) {
        dtstart = line.slice(line.indexOf(':') + 1).trim();
      } else if (line.startsWith('RRULE')) {
        rrule = line.slice(line.indexOf(':') + 1).trim();
      }
    }

    if (!summary || !dtstart) continue;
    const datePart = dtstart.slice(0, 8);
    if (!/^\d{8}$/.test(datePart)) continue;

    let matchesToday = datePart === targetYmd;
    if (!matchesToday && rrule && datePart <= targetYmd) {
      const y = Number(targetYmd.slice(0, 4)), m = Number(targetYmd.slice(4, 6)) - 1, d = Number(targetYmd.slice(6, 8));
      const targetDow = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][new Date(y, m, d).getDay()];
      const sy = Number(datePart.slice(0, 4)), sm = Number(datePart.slice(4, 6)) - 1, sd = Number(datePart.slice(6, 8));
      const startDow = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][new Date(sy, sm, sd).getDay()];
      const untilMatch = rrule.match(/UNTIL=(\d{8})/);
      const notExpired = !untilMatch || targetYmd <= untilMatch[1];

      if (notExpired) {
        if (rrule.includes('FREQ=DAILY')) matchesToday = true;
        else if (rrule.includes('FREQ=WEEKLY')) {
          const byDay = rrule.match(/BYDAY=([A-Z,]+)/);
          if (byDay) matchesToday = byDay[1].split(',').includes(targetDow);
          else matchesToday = startDow === targetDow;
        }
      }
    }

    if (!matchesToday) continue;

    let startHour = null;
    let startLabel = 'All day';
    const timeMatch = dtstart.match(/T(\d{2})(\d{2})/);
    if (timeMatch) {
      startHour = Number(timeMatch[1]);
      const mins = timeMatch[2];
      const h12 = startHour % 12 || 12;
      const ampm = startHour >= 12 ? 'pm' : 'am';
      startLabel = mins === '00' ? `${h12}${ampm}` : `${h12}:${mins}${ampm}`;
    }

    events.push({
      summary,
      startHour,
      startLabel,
      kind: classifyEvent(summary, startHour)
    });
  }

  events.sort((a, b) => (a.startHour ?? -1) - (b.startHour ?? -1));
  return events.slice(0, 10);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    let icsUrl = (body.url || '').trim();
    const dateYmd = (body.dateYmd || '').replace(/-/g, '');
    if (!icsUrl || !/^\d{8}$/.test(dateYmd)) {
      return res.status(400).json({ error: 'Missing calendar URL or date' });
    }
    if (icsUrl.startsWith('webcal://')) icsUrl = 'https://' + icsUrl.slice('webcal://'.length);
    if (!/^https?:\/\//i.test(icsUrl)) {
      return res.status(400).json({ error: 'Invalid calendar URL' });
    }

    const r = await fetch(icsUrl, { headers: { 'User-Agent': 'Atelier-OOTD/1.0' } });
    if (!r.ok) return res.status(502).json({ error: `Calendar fetch failed (${r.status})` });
    const text = await r.text();
    if (!text.includes('BEGIN:VCALENDAR')) {
      return res.status(400).json({ error: 'URL did not return an ICS calendar feed' });
    }

    const events = parseTodayEvents(text, dateYmd);
    return res.status(200).json({ dateYmd, events });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Calendar error' });
  }
}
