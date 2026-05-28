import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const BASE_URL = 'https://www.jiosaavn.com/api.php';
const DEFAULT_PARAMS = {
    api_version: 4,
    _format: 'json',
    _marker: 0,
    ctx: 'web6dot0'
};

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const encryptedUrl = searchParams.get('url');
    const range = request.headers.get('range');

    if (!encryptedUrl) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    try {
        // 1. Get Playable URL from Saavn
        const authUrl = `${BASE_URL}?${new URLSearchParams({
            ...DEFAULT_PARAMS,
            __call: 'song.generateAuthToken',
            url: encryptedUrl,
            bitrate: '320'
        }).toString()}`;

        const authResp = await fetch(authUrl, {
            headers: {
                'Referer': 'https://www.jiosaavn.com/',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36'
            }
        });

        const authData = await authResp.json();
        const playableUrl = authData.auth_url;
        
        if (!playableUrl) throw new Error('No playable URL found');

        // 2. Forward request to CDN with Range support
        const cdnHeaders = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36',
            'Referer': 'https://www.jiosaavn.com/'
        };
        
        if (range) {
            cdnHeaders['Range'] = range;
        }

        const streamResp = await fetch(playableUrl, { headers: cdnHeaders });

        if (!streamResp.ok && streamResp.status !== 206) {
            throw new Error(`CDN Error: ${streamResp.status}`);
        }

        // 3. Construct response with appropriate headers for seeking
        const responseHeaders = new Headers();
        responseHeaders.set('Content-Type', streamResp.headers.get('content-type') || 'audio/mpeg');
        responseHeaders.set('Accept-Ranges', 'bytes');
        responseHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
        responseHeaders.set('Access-Control-Allow-Origin', '*');

        if (streamResp.headers.get('content-range')) {
            responseHeaders.set('Content-Range', streamResp.headers.get('content-range'));
        }
        if (streamResp.headers.get('content-length')) {
            responseHeaders.set('Content-Length', streamResp.headers.get('content-length'));
        }

        return new NextResponse(streamResp.body, {
            status: streamResp.status,
            headers: responseHeaders
        });
        
    } catch (error) {
        console.error('[StreamProxy] Error:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
