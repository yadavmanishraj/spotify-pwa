import { describe, it, expect } from 'vitest';
import axios from 'axios';

describe('API Integration', () => {
    it('should return valid audio stream from /api/stream', async () => {
        const encryptedUrl = 'ID2ieOjCrwfgWvL5sXl4B1ImC5QfbsDySan+n+AW12BvOaQj7cuGfg8Ed085rYUtqDj8DQY3nIMQdr42ScGdtRw7tS9a8Gtq';
        const url = `http://localhost:3000/api/stream?url=${encodeURIComponent(encryptedUrl)}`;
        
        const resp = await axios.get(url, { responseType: 'arraybuffer' });
        
        expect(resp.status).toBe(200);
        expect(resp.headers['content-type']).toContain('audio');
        expect(parseInt(resp.headers['content-length'])).toBeGreaterThan(1000000); // > 1MB
    });
});
