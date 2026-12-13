exports.handler = async function (event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'GROQ_API_KEY not set in Netlify' }) };
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const context = body.context || 'Library';
  let messages = body.messages;

  if (!Array.isArray(messages) || !messages.length) {
    const message = body.message || body.text || '';
    if (!message) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'No message sent' }) };
    }
    messages = [{ role: 'user', content: String(message) }];
  }

  const system = {
    role: 'system',
    content:
      'You are Wave Buddy for Wavelord Entertainment Decrypted. ' +
      'Current scene: ' + context + '. ' +
      'Help decode movies, anime and series through symbolism, etymology, philology and geometria. ' +
      'Keep replies clear, neat and short enough for a phone. Max 4 short paragraphs.'
  };

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [system, ...messages],
        temperature: 0.7
      })
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        statusCode: res.status,
        headers,
        body: JSON.stringify({ error: data.error?.message || 'Groq error' })
      };
    }

    const reply = data.choices?.[0]?.message?.content || '';
    return { statusCode: 200, headers, body: JSON.stringify({ reply }) };
  } catch (e) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Function failed' }) };
  }
};
