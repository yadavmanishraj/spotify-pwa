import { openDB } from 'idb';

const DB_NAME = 'jio-spotify-db';
const STORE_SONGS = 'songs';
const STORE_LIKES = 'likes';

export const initDB = async () => {
  return openDB(DB_NAME, 2, {
    upgrade(db, oldVersion, newVersion) {
      if (!db.objectStoreNames.contains(STORE_SONGS)) {
        db.createObjectStore(STORE_SONGS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_LIKES)) {
        db.createObjectStore(STORE_LIKES, { keyPath: 'id' });
      }
    },
  });
};

// Song Downloads
export const saveSongMetadata = async (song) => {
  const db = await initDB();
  return db.put(STORE_SONGS, song);
};

export const getSavedSongs = async () => {
  const db = await initDB();
  return db.getAll(STORE_SONGS);
};

export const removeSongMetadata = async (id) => {
  const db = await initDB();
  return db.delete(STORE_SONGS, id);
};

// Liking System
export const toggleLike = async (item) => {
  const db = await initDB();
  const existing = await db.get(STORE_LIKES, item.id);
  if (existing) {
    await db.delete(STORE_LIKES, item.id);
    return false;
  } else {
    await db.put(STORE_LIKES, { ...item, likedAt: new Date().toISOString() });
    return true;
  }
};

export const isLiked = async (id) => {
  const db = await initDB();
  const item = await db.get(STORE_LIKES, id);
  return !!item;
};

export const getLikedItems = async (type = null) => {
  const db = await initDB();
  const all = await db.getAll(STORE_LIKES);
  if (type) return all.filter(item => item.type === type);
  return all;
};

/**
 * Downloads and caches a song
 */
export const downloadSong = async (song) => {
  const encUrl = song.encrypted_media_url || song.more_info?.encrypted_media_url;
  if (!encUrl) throw new Error('No media URL found');
  
  const cache = await caches.open('media-cache');
  const streamUrl = `/api/stream?url=${encodeURIComponent(encUrl)}`;
  
  try {
    const response = await fetch(streamUrl);
    if (!response.ok) throw new Error('Download failed');
    
    // Store in Cache API
    await cache.put(song.id, response);
    
    // Store metadata in IndexedDB
    await saveSongMetadata({
      ...song,
      downloadedAt: new Date().toISOString()
    });
    
    return true;
  } catch (e) {
    console.error('Download error:', e);
    return false;
  }
};

export const isDownloaded = async (id) => {
  const cache = await caches.open('media-cache');
  const match = await cache.match(id);
  return !!match;
};
