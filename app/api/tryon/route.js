import { NextResponse } from 'next/server';

// POST /api/tryon
// Server-side only. The Clothsy API key NEVER leaves the server and is
// never sent to the browser. Right now the key is not provisioned yet
// (HackTheFashion API access form submitted, key expected by email),
// so this route honestly reports "not configured" instead of faking a result.
//
// Once CLOTHSY_API_KEY is set in the server environment, the flow is:
//   1. POST /images (person photo + garment photo, or public HTTPS URLs)
//      -> image ids (valid 24h)
//   2. POST /tryons { personImageId, garmentImageId, title, consent: true }
//      -> tryon id
//   3. Sync endpoint (waits up to ~55s) or poll GET /tryons/{id} every 2-3s
//      until status === 'success' | 'failed'
//   4. Return resultUrl + the Clothsy machine-readable "made with AI" label.
// Docs: https://clothsyai.fabricvton.com/docs/api/
// Base:  https://api.clothsyai.fabricvton.com/api/v1

export async function POST(req) {
  const apiKey = process.env.CLOTHSY_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: 'CLOTHSY_API_KEY_NOT_CONFIGURED',
        message:
          'Virtual try-on is not live yet: the Clothsy API key has not been provisioned. ' +
          'Your photo and garment selection are saved in the browser — run try-on again once the key is connected.',
      },
      { status: 503 }
    );
  }

  // Key present: real Clothsy integration goes here (server-side only).
  // Kept intentionally unimplemented in the skeleton so no request is ever
  // sent with a placeholder or test key.
  return NextResponse.json(
    { ok: false, error: 'TRYON_NOT_IMPLEMENTED', message: 'Try-on integration is wired up next once the key arrives.' },
    { status: 501 }
  );
}
