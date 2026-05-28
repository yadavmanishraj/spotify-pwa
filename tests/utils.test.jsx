import { describe, it, expect } from 'vitest';
import { decryptMediaUrl, formatSong } from '../lib/utils';

describe('decryptMediaUrl', () => {
    it('should decrypt a valid JioSaavn token to a 320kbps URL', () => {
        // Valid token for "Gehra Hua"
        const token = 'ID2ieOjCrwfgWvL5sXl4B1ImC5QfbsDySan+n+AW12BvOaQj7cuGfg8Ed085rYUtqDj8DQY3nIMQdr42ScGdtRw7tS9a8Gtq';
        const result = decryptMediaUrl(token);
        
        expect(result).toContain('http');
        expect(result).toContain('_320.mp4');
    });

    it('should return null for invalid or empty tokens', () => {
        expect(decryptMediaUrl('')).toBeNull();
        expect(decryptMediaUrl(null)).toBeNull();
        expect(decryptMediaUrl('invalid-token')).toBeNull();
    });
});

describe('formatSong', () => {
    it('should format a raw song object correctly', () => {
        const raw = {
            id: '123',
            title: 'Test &quot;Song&quot;',
            more_info: {
                album: 'Test Album',
                artistMap: {
                    primary_artists: [{ name: 'Test Artist' }]
                },
                encrypted_media_url: 'token123',
                duration: '300'
            },
            image: 'https://test.com/150x150.jpg'
        };

        const result = formatSong(raw);

        expect(result.id).toBe('123');
        expect(result.title).toBe('Test "Song"');
        expect(result.album).toBe('Test Album');
        expect(result.artist).toBe('Test Artist');
        expect(result.image).toBe('https://test.com/500x500.jpg');
        expect(result.encrypted_media_url).toBe('token123');
    });

    it('should handle missing fields gracefully', () => {
        const raw = { id: '1' };
        const result = formatSong(raw);
        expect(result.id).toBe('1');
        expect(result.title).toBe('');
    });
});
