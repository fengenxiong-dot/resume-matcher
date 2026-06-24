export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { endpoint, apiKey, modelName, messages } = req.body;

  if (!endpoint || !apiKey) {
    return res.status(400).json({ error: 'Missing endpoint or apiKey' });
  }

  try {
    const base = endpoint.replace(/\/+$/, '');
    const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000); // Vercel hobby 限 10s

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages,
        temperature: 0.3,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = errText;
      try {
        const parsed = JSON.parse(errText);
        errMsg = typeof parsed.error === 'string' ? parsed.error : (parsed.error?.message || errText);
      } catch {}
      return res.status(response.status).json({
        error: `[HTTP ${response.status}] ${errMsg}`,
      });
    }

    const data = await response.json();
    if (data.error) {
      const msg = typeof data.error === 'string' ? data.error : (data.error.message || JSON.stringify(data.error));
      return res.status(400).json({ error: `[API Error] ${msg}` });
    }
    return res.json(data);
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: '请求超时（9秒），AI API 响应太慢' });
    }
    return res.status(500).json({ error: `[网络错误] ${err.message || 'Proxy error'}` });
  }
}
