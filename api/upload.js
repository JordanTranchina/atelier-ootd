import { put } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({ error: 'Vercel Blob storage is not configured' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { id, dataUrl } = body;
    if (!id || !dataUrl || !dataUrl.startsWith('data:')) {
      return res.status(400).json({ error: 'Missing id or dataUrl' });
    }

    const [meta, b64] = dataUrl.split(',');
    const mime = (meta.match(/:(.*?);/) || [])[1] || 'image/jpeg';
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
    const buffer = Buffer.from(b64, 'base64');
    const safeId = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
    const storagePath = `wardrobe-photos/${safeId}.${ext}`;

    const blob = await put(storagePath, buffer, {
      access: 'public',
      contentType: mime,
      addRandomSuffix: false,
      allowOverwrite: true
    });

    return res.status(200).json({ url: blob.url, storagePath });
  } catch (err) {
    console.error('Upload API error:', err);
    return res.status(500).json({ error: err.message || 'Upload failed' });
  }
}
