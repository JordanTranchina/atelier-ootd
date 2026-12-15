export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    provider: 'vercel-blob',
    configured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    owner: process.env.ATELIER_OWNER_EMAIL || 'jordan12522@gmail.com'
  });
}
