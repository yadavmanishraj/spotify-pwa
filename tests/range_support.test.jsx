import { describe, it, expect } from 'vitest';
import axios from 'axios';

describe('Range Request Support', () => {
    it('should return 206 Partial Content when Range header is provided', async () => {
        const encryptedUrl = 'ID2ieOjCrwfgWvL5sXl4B1ImC5QfbsDySan+n+AW12BvOaQj7cuGfg8Ed085rYUtqDj8DQY3nIMQdr42ScGdtRw7tS9a8Gtq';
        const url = `http://localhost:3000/api/stream?url=${encodeURIComponent(encryptedUrl)}`;
        
        const resp = await axios.get(url, {
            headers: { 'Range': 'bytes=0-100' },
            responseType: 'arraybuffer'
        });
        
        expect(resp.status).toBe(206);
        expect(resp.headers['accept-ranges']).toBe('bytes');
        expect(resp.headers['content-range']).toContain('bytes 0-100/');
        expect(resp.data.byteLength).toBe(101);
    });
});
