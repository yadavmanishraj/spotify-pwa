import { NextResponse } from 'next/server';
import axios from 'axios';

const BASE_URL = 'https://www.jiosaavn.com/api.php';
const DEFAULT_PARAMS = {
    api_version: 4,
    _format: 'json',
    _marker: 0,
    ctx: 'web6dot0'
};

const formatSong = (song) => {
    if (!song) return null;
    const encUrl = song.more_info?.encrypted_media_url || song.encrypted_media_url;
    return {
        id: song.id,
        type: 'song',
        title: (song.title || song.name || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '),
        subtitle: (song.subtitle || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '),
        image: song.image?.replace('150x150', '500x500'),
        perma_url: song.perma_url,
        album_url: song.more_info?.album_url || song.album_url,
        artist_url: song.more_info?.artistMap?.primary_artists?.[0]?.perma_url || song.more_info?.artist_url || song.artist_url,
        album: song.more_info?.album || song.album || song.subtitle,
        artist: song.more_info?.artistMap?.primary_artists?.[0]?.name || song.more_info?.primary_artists || song.artist || song.subtitle,
        encrypted_media_url: encUrl,
        duration: song.more_info?.duration || song.duration,
        has_lyrics: song.more_info?.has_lyrics === 'true' || song.has_lyrics === 'true' || !!song.lyrics_id
    };
};

const formatEntity = (item) => {
    if (!item) return null;
    if (item.type === 'song') return formatSong(item);
    
    return {
        id: item.id,
        type: item.type || 'playlist',
        title: (item.title || item.name || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '),
        subtitle: (item.subtitle || item.description || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '),
        image: item.image?.replace('150x150', '500x500'),
        perma_url: item.perma_url,
        artist: item.more_info?.music || item.music || item.subtitle || item.artist
    };
};

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());

    try {
        let response = await axios.get(BASE_URL, {
            params: {
                ...DEFAULT_PARAMS,
                ...params
            }
        });
        
        let data = response.data;

        // SPECIAL HANDLING FOR ARTIST DETALS
        if (params.__call === 'webapi.get' && params.type === 'artist') {
            let artistId = data.id;
            
            // If ID is missing, the token might actually BE the ID
            if (!artistId && params.token) {
                artistId = params.token;
            }

            if (artistId) {
                try {
                    const fullResp = await axios.get(BASE_URL, {
                        params: {
                            ...DEFAULT_PARAMS,
                            __call: 'artist.getArtistPageDetails',
                            artistId: artistId
                        }
                    });
                    if (fullResp.data && !fullResp.data.error) {
                        data = { ...data, ...fullResp.data };
                    }
                } catch (e) {
                    console.error('Artist full fetch failed');
                }
            }
        }

        // Auto-resolve empty lists with contents
        if ((params.__call === 'webapi.get' || params.__call === 'playlist.getDetails' || params.__call === 'artist.getArtistPageDetails') && params.type !== 'artist') {
            const contents = data.more_info?.contents;
            if ((!data.list || data.list.length === 0) && contents) {
                const songResp = await axios.get(BASE_URL, {
                    params: {
                        ...DEFAULT_PARAMS,
                        __call: 'song.getDetails',
                        pids: contents
                    }
                });
                data.list = songResp.data.songs || [];
            }
        }

        if (params.__call === 'song.getDetails' && data.songs) {
            data.songs = data.songs.map(formatSong).filter(Boolean);
        } else if (params.__call === 'webapi.get' || params.__call === 'playlist.getDetails' || params.__call === 'artist.getArtistPageDetails') {
            if (params.type === 'artist' || params.__call?.includes('artist')) {
                if (data.topSongs) data.topSongs = data.topSongs.map(formatSong).filter(Boolean);
                if (data.topAlbums) data.topAlbums = data.topAlbums.map(formatEntity).filter(Boolean);
                if (data.dedicated_artist_playlist) data.dedicated_artist_playlist = data.dedicated_artist_playlist.map(formatEntity).filter(Boolean);
                if (data.featured_artist_playlist) data.featured_artist_playlist = data.featured_artist_playlist.map(formatEntity).filter(Boolean);
                if (data.singles) data.singles = data.singles.map(formatEntity).filter(Boolean);
                if (data.latest_release) data.latest_release = data.latest_release.map(formatEntity).filter(Boolean);
                if (data.similarArtists) data.similarArtists = data.similarArtists.map(formatEntity).filter(Boolean);
            } else {
                if (Array.isArray(data.list)) {
                    data.list = data.list.map(formatSong).filter(Boolean);
                } else {
                    data.list = [];
                }
            }
        } else if (params.__call?.startsWith('search.get')) {
            const results = data.results || data.list || data.songs || data;
            if (Array.isArray(results)) {
                return NextResponse.json({
                    results: results.map(formatEntity).filter(Boolean),
                    total: data.total,
                    start: data.start
                });
            }
        } else if (params.__call === 'autocomplete.get') {
            return NextResponse.json({
                songs: data.songs?.data?.map(formatSong).filter(Boolean) || [],
                albums: data.albums?.data?.map(formatEntity).filter(Boolean) || [],
                artists: data.artists?.data?.map(formatEntity).filter(Boolean) || [],
                playlists: data.playlists?.data?.map(formatEntity).filter(Boolean) || []
            });
        } else if (params.__call === 'webapi.getLaunchData') {
            const modules = data.modules || {};
            const result = {
                sections: Object.keys(modules)
                    .sort((a, b) => (modules[a].position || 0) - (modules[b].position || 0))
                    .map(key => {
                        const meta = modules[key];
                        const items = data[key];
                        if (!items || !Array.isArray(items)) return null;
                        
                        return {
                            id: key,
                            title: meta.title || key,
                            items: items.map(formatEntity).filter(Boolean)
                        };
                    })
                    .filter(Boolean)
            };
            return NextResponse.json(result);
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Saavn Proxy Error:', error.message);
        return NextResponse.json({ error: 'Failed to fetch from Saavn' }, { status: 500 });
    }
}
