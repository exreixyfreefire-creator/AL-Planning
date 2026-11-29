import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { payload, model } = body || {};
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Server GEMINI_API_KEY is not configured in Vercel Environment Variables.' },
        { status: 500 }
      );
    }

    const candidates = [
      model,
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.6-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.5-flash'
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    let lastStatus = 500;
    let lastMsg = 'Gemini API request failed';

    for (const m of candidates) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(payload)
        }
      );

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ data, usedModel: m }, { status: 200 });
      }

      lastStatus = res.status;
      try {
        const errJson = await res.json();
        lastMsg = errJson?.error?.message || `API error ${res.status}`;
      } catch (_) {
        lastMsg = `API error ${res.status}`;
      }

      if (res.status !== 404) break;
    }

    return NextResponse.json({ error: lastMsg }, { status: lastStatus });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unexpected server error' },
      { status: 500 }
    );
  }
}
