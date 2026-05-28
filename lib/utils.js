const CryptoJS = require('crypto-js');

const SECRET_KEY = '38346b6d';

/**
 * Decrypts a JioSaavn media URL token.
 */
export const decryptMediaUrl = (url) => {
    if (!url) return null;
    try {
        const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
        const decrypted = CryptoJS.DES.decrypt(
            { ciphertext: CryptoJS.enc.Base64.parse(url) },
            key,
            { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 }
        );
        const res = decrypted.toString(CryptoJS.enc.Utf8);
        if (!res) return null;
        return res.replace(/_96\.mp4|_160\.mp4/, '_320.mp4');
    } catch (e) {
        return null;
    }
};

/**
 * Formats a raw JioSaavn song object.
 */
export const formatSong = (song) => {
    const encUrl = song.more_info?.encrypted_media_url || song.encrypted_media_url;
    return {
        id: song.id,
        title: (song.title || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
        subtitle: (song.subtitle || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
        image: song.image?.replace('150x150', '500x500'),
        perma_url: song.perma_url,
        album: song.more_info?.album || song.album || song.subtitle,
        artist: song.more_info?.artistMap?.primary_artists?.[0]?.name || song.artist || song.subtitle,
        encrypted_media_url: encUrl,
        duration: song.more_info?.duration || song.duration,
        has_lyrics: song.more_info?.has_lyrics === 'true' || song.has_lyrics === 'true'
    };
};

/**
 * Extracts the dominant color from an image URL.
 * Uses a canvas-based sampling approach.
 */
export const getDominantColor = (imageUrl) => {
    return new Promise((resolve) => {
        if (!imageUrl) return resolve('#121212');
        
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = imageUrl;
        
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 1;
            canvas.height = 1;
            
            ctx.drawImage(img, 0, 0, 1, 1);
            const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
            
            // Adjust brightness if too dark or too bright
            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            if (brightness < 40) {
                // Too dark, boost it
                resolve(`rgb(${r + 40}, ${g + 40}, ${b + 40})`);
            } else if (brightness > 220) {
                // Too bright, dim it
                resolve(`rgb(${r - 40}, ${g - 40}, ${b - 40})`);
            } else {
                resolve(`rgb(${r}, ${g}, ${b})`);
            }
        };
        
        img.onerror = () => resolve('#121212');
    });
};
