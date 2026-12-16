import { get, put, del } from '@vercel/blob';

const STATE_PATH = 'state/atelier-state.json';

async function readState() {
  try {
    const result = await get(STATE_PATH, { access: 'public', useCache: false });
    if (result && result.statusCode === 200) {
      const text = await new Response(result.stream).text();
      return JSON.parse(text);
    }
  } catch {}
  return {
    owner: process.env.ATELIER_OWNER_EMAIL || 'jordan12522@gmail.com',
    updatedAt: Date.now(),
    wardrobeItems: [],
    savedLooks: [],
    wearLogs: [],
    dailyToggles: null,
    wishlist: [],
    dismissedRecs: []
  };
}

async function writeState(state) {
  state.updatedAt = Date.now();
  await put(STATE_PATH, JSON.stringify(state), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0
  });
  return state;
}

function mergeById(existing, incoming) {
  const map = new Map(existing.map(item => [item.id, item]));
  for (const item of incoming) {
    if (item && item.id) map.set(item.id, { ...map.get(item.id), ...item });
  }
  return Array.from(map.values());
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({ error: 'Vercel Blob storage is not configured' });
  }

  try {
    if (req.method === 'GET') {
      const state = await readState();
      return res.status(200).json(state);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const state = await readState();

      switch (body.action) {
        case 'upsertItems': {
          const items = (body.items || []).filter(i => i && !i.isDemo);
          if (items.length) {
            state.wardrobeItems = mergeById(state.wardrobeItems || [], items);
            await writeState(state);
          }
          return res.status(200).json({ ok: true, count: state.wardrobeItems.length });
        }
        case 'deleteItem': {
          const id = body.id;
          state.wardrobeItems = (state.wardrobeItems || []).filter(i => i.id !== id);
          if (body.storagePath) {
            try { await del(body.storagePath); } catch {}
          }
          await writeState(state);
          return res.status(200).json({ ok: true });
        }
        case 'upsertLook': {
          if (body.look && body.look.id) {
            state.savedLooks = mergeById(state.savedLooks || [], [body.look]);
            await writeState(state);
          }
          return res.status(200).json({ ok: true });
        }
        case 'deleteLook': {
          state.savedLooks = (state.savedLooks || []).filter(l => l.id !== body.id);
          await writeState(state);
          return res.status(200).json({ ok: true });
        }
        case 'upsertWearLog': {
          if (body.entry && body.entry.id) {
            const merged = mergeById(state.wearLogs || [], [body.entry]);
            merged.sort((a, b) => (b.ts || 0) - (a.ts || 0));
            state.wearLogs = merged.slice(0, 60);
            await writeState(state);
          }
          return res.status(200).json({ ok: true });
        }
        case 'upsertDailyToggles': {
          if (body.dailyToggles && body.dailyToggles.date) {
            state.dailyToggles = body.dailyToggles;
            await writeState(state);
          }
          return res.status(200).json({ ok: true });
        }
        case 'upsertCalendarUrl': {
          state.calendarUrl = (body.calendarUrl || '').trim();
          await writeState(state);
          return res.status(200).json({ ok: true });
        }
        case 'upsertWishlist': {
          if (body.item && body.item.id) {
            state.wishlist = mergeById(state.wishlist || [], [body.item]);
            await writeState(state);
          }
          return res.status(200).json({ ok: true });
        }
        case 'deleteWishlist': {
          state.wishlist = (state.wishlist || []).filter(w => w.id !== body.id);
          await writeState(state);
          return res.status(200).json({ ok: true });
        }
        case 'upsertDismissedRecs': {
          state.dismissedRecs = Array.isArray(body.dismissedRecs) ? body.dismissedRecs : [];
          await writeState(state);
          return res.status(200).json({ ok: true });
        }
        default:
          return res.status(400).json({ error: 'Unknown sync action' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Sync API error:', err);
    return res.status(500).json({ error: err.message || 'Internal sync error' });
  }
}
