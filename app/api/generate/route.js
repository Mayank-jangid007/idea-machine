import { NextResponse } from 'next/server';
import { generateDemo } from '../../../lib/demo';
import { attachImages } from '../../../lib/images';

const TYPES = ['Song', 'Short Film', 'YouTube Video'];
const LANGUAGES = ['English', 'Hinglish', 'Hindi'];
const VIBES = ['Hype', 'Emotional', 'Funny', 'Cinematic'];

function buildPrompt({ topic, type, language, vibe }) {
  const langNote = {
    English: 'Write everything in English.',
    Hinglish: 'Write titles and the description in Hinglish (Hindi written in Roman/Latin script, mixed with English the way young Indian creators actually write).',
    Hindi: 'Write titles and the description in Hindi (Devanagari script).',
  }[language];

  return `You are the content strategist for a small AI film and music studio. We are releasing a ${type} about: "${topic}".
Vibe/mood: ${vibe}.
${langNote}

Return ONLY a JSON object with this exact shape:
{
  "titles": [exactly 10 strings],
  "description": "one string, 120-180 words",
  "hashtags": [15 to 20 strings, without the # symbol]
}

Rules:
- Titles must be click-worthy and specific to the topic, but never lie about the content. Mix formats: questions, statements, "how/why" angles, emotional hooks.
- The description's first line must be a hook. Then a short paragraph about the release, then a call to action (like, comment, subscribe). Use line breaks (\\n) between paragraphs.
- Hashtags must be relevant to the topic, the format (${type}) and the vibe. No spaces inside a hashtag.
- No markdown, no extra keys, no commentary outside the JSON.`;
}

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3-flash-preview'];

async function askGeminiOnce(input, apiKey, model) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(input) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.9 },
      }),
    }
  );

  if (!res.ok) throw new Error(`Gemini API responded ${res.status} (${model})`);

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response');

  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);

  if (!Array.isArray(parsed.titles) || typeof parsed.description !== 'string' || !Array.isArray(parsed.hashtags)) {
    throw new Error('Gemini returned an unexpected shape');
  }

  return {
    titles: parsed.titles.map(String).slice(0, 10),
    description: parsed.description.trim(),
    hashtags: parsed.hashtags.map((h) => String(h).replace(/^#/, '').trim()).filter(Boolean).slice(0, 20),
  };
}

async function askGemini(input, apiKey) {
  // Try the fast lite model first, then fall back to the full flash models —
  // a single model can be temporarily overloaded (HTTP 503), and the chain
  // keeps generation working through those spikes.
  let lastErr;
  for (const model of MODELS) {
    try {
      return await askGeminiOnce(input, apiKey, model);
    } catch (err) {
      lastErr = err;
      console.error(`Gemini model ${model} failed:`, err.message);
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const topic = String(body.topic || '').trim();
  const type = TYPES.includes(body.type) ? body.type : 'Song';
  const language = LANGUAGES.includes(body.language) ? body.language : 'English';
  const vibe = VIBES.includes(body.vibe) ? body.vibe : 'Hype';

  if (!topic) {
    return NextResponse.json({ error: 'Please enter a topic first.' }, { status: 400 });
  }
  if (topic.length > 200) {
    return NextResponse.json({ error: 'Topic is too long — keep it under 200 characters.' }, { status: 400 });
  }

  const input = { topic, type, language, vibe };
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const demo = generateDemo(input);
    return NextResponse.json({ mode: 'demo', ...demo, titles: attachImages(demo.titles) });
  }

  try {
    const result = await askGemini(input, apiKey);
    return NextResponse.json({ mode: 'live', ...result, titles: attachImages(result.titles) });
  } catch (err) {
    console.error('Gemini request failed:', err);
    return NextResponse.json(
      { error: 'The AI could not generate ideas right now. Please try again in a moment.' },
      { status: 502 }
    );
  }
}
