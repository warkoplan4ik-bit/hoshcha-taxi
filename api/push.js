const webpush = require('web-push');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'hoshcha-taxi-push', urgency: 'high' });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const pub = process.env.VAPID_PUBLIC_KEY || 'BMjF75gKN6SL-UzNKJ-5j2BIgDaglbhtxCsTbjIBP_JG5xgjG5Hf9ZjZ0We0TbdyvpgO2dzEcV4s02zfAatH6pE';
  const priv = process.env.VAPID_PRIVATE_KEY || 'WdSa-LeL52Wu50Ll3F42praoVAVx0Ma4GLwvHfx9Qt8';

  try {
    webpush.setVapidDetails('mailto:taxi@hoshcha.ua', pub, priv);
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    if (!body.subscription || !body.subscription.endpoint) {
      return res.status(400).json({ error: 'Missing push subscription' });
    }
    const payload = JSON.stringify({
      title: body.title || 'Таксі Гоща',
      body: body.body || 'Оновлення статусу поїздки',
      url: body.url || '/',
      tag: body.tag || 'hoshcha-taxi-order',
      ts: Date.now()
    });
    await webpush.sendNotification(body.subscription, payload, {
      TTL: 3600,
      urgency: 'high'
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err && err.message ? err.message : 'Push failed' });
  }
};
