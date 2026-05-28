'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { usePlayer } from '../../../context/PlayerContext.jsx';
import { Play, Clock3, Download, Heart, MoreHorizontal } from 'lucide-react';
import { downloadSong } from '../../../lib/db';
import { SkeletonHeader, SkeletonRow } from '../../../components/Skeletons';
import { getDominantColor } from '../../../lib/utils';

const PlaylistPage = () => {
    const { token } = useParams();
    const [playlist, setPlaylist] = useState(null);
    const { playTrack, currentTrack, toggleLike, isItemLiked, updateQueue, queue } = usePlayer();
    const [downloading, setDownloading] = useState({});
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [dominantColor, setDominantColor] = useState('rgba(30,215,96,0.2)');
    const loaderRef = useRef(null);

    // Sync queue if current playlist is being played
    useEffect(() => {
        if (playlist?.list && currentTrack && playlist.list.some(s => s.id === currentTrack.id)) {
            if (playlist.list.length > queue.length) {
                updateQueue(playlist.list);
            }
        }
    }, [playlist?.list.length, currentTrack?.id]);

    const handleDownload = async (e, song) => {
        e.stopPropagation();
        setDownloading(prev => ({ ...prev, [song.id]: true }));
        try {
            await downloadSong(song);
        } catch (err) {
            console.error('Download failed', err);
        } finally {
            setDownloading(prev => ({ ...prev, [song.id]: false }));
        }
    };

    const fetchMore = async () => {
        if (loadingMore || !hasMore || !playlist?.id) return;
        console.log('Fetching more playlist items, page:', page + 1);
        setLoadingMore(true);
        try {
            const nextP = page + 1;
            const resp = await axios.get(`/api/saavn?__call=playlist.getDetails&listid=${playlist.id}&p=${nextP}&n=50`);
            const newItems = resp.data.list || [];
            
            if (newItems.length > 0) {
                setPlaylist(prev => {
                    const combined = [...prev.list, ...newItems];
                    const uniqueMap = new Map();
                    combined.forEach(item => {
                        if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
                    });
                    return {
                        ...prev,
                        list: Array.from(uniqueMap.values())
                    };
                });
                setPage(nextP);
                setHasMore(newItems.length >= 50);
            } else {
                setHasMore(false);
            }
        } catch (e) {
            console.error('Fetch more failed', e);
        } finally {
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const resp = await axios.get(`/api/saavn?__call=webapi.get&token=${token}&type=playlist&n=50&p=1`);
                setPlaylist(resp.data);
                setHasMore(resp.data.more === "true" || (parseInt(resp.data.list_count) > (resp.data.list?.length || 0)));
                
                if (resp.data.image) {
                    const color = await getDominantColor(resp.data.image.replace('150x150', '500x500'));
                    setDominantColor(color);
                }
            } catch (e) {
                console.error('Initial fetch failed', e);
            } finally {
                setLoading(false);
            }
        };
        fetchInitial();
    }, [token]);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMore) {
                fetchMore();
            }
        }, { threshold: 0.1 });

        if (loaderRef.current) observer.observe(loaderRef.current);
        return () => observer.disconnect();
    }, [hasMore, page, playlist?.id]);

    if (loading) return (
        <div style={{ padding: '24px' }}>
            <SkeletonHeader />
            <div style={{ marginTop: '32px' }}>
                {[1,2,3,4,5,6].map(i => <SkeletonRow key={i} />)}
            </div>
        </div>
    );

    if (!playlist) return <div style={{ color: '#b3b3b3', padding: '32px' }}>Playlist not found</div>;

    const liked = isItemLiked(playlist.id);
    const songList = Array.isArray(playlist.list) ? playlist.list : [];

    return (
        <div>
            <div style={{ 
                display: 'flex', 
                gap: '24px', 
                alignItems: 'flex-end', 
                padding: '24px', 
                background: `linear-gradient(to bottom, ${dominantColor}, rgba(18,18,18,0.9))`,
                transition: 'background 0.5s ease'
            }}>
                <img src={playlist.image?.replace('150x150', '500x500')} alt="" style={{ width: '232px', height: '232px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)', borderRadius: '4px' }} />
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Playlist</div>
                    <h1 style={{ fontSize: '72px', fontWeight: '900', margin: '0 0 16px -4px', letterSpacing: '-2px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical' }}>{playlist.title}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                        <span>{playlist.firstname || 'JioSpotify'}</span>
                        <span style={{ color: '#b3b3b3', fontWeight: 'normal' }}>• {playlist.list_count || songList.length} songs • {playlist.follower_count} followers</span>
                    </div>
                </div>
            </div>

            <div style={{ padding: '24px', background: 'rgba(18,18,18,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '32px' }}>
                    <button 
                        onClick={() => songList.length > 0 && playTrack(songList[0], songList)}
                        style={{ background: '#1DB954', border: 'none', borderRadius: '50%', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.1s' }}
                        onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
                        onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <Play fill="#000" color="#000" size={28} />
                    </button>
                    <button 
                        onClick={() => toggleLike({ id: playlist.id, title: playlist.title, image: playlist.image, type: 'playlist', perma_url: playlist.perma_url, artist: playlist.firstname || 'JioSpotify' })}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                        <Heart 
                            size={32} 
                            color={liked ? "#1DB954" : "#b3b3b3"} 
                            fill={liked ? "#1DB954" : "none"} 
                        />
                    </button>
                    <MoreHorizontal size={32} color="#b3b3b3" style={{ cursor: 'pointer' }} />
                </div>

                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '16px', padding: '0 16px 8px 16px', display: 'grid', gridTemplateColumns: '48px 1fr 1fr 120px', color: '#b3b3b3', fontSize: '12px', textTransform: 'uppercase' }}>
                    <div>#</div>
                    <div>Title</div>
                    <div>Album</div>
                    <div style={{ textAlign: 'right' }}><Clock3 size={16} /></div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {songList.map((song, i) => (
                        <div 
                            key={song.id + i} 
                            onClick={() => playTrack(song, songList)}
                            className={`track-row ${currentTrack?.id === song.id ? 'active' : ''}`}
                        >
                            <div style={{ color: currentTrack?.id === song.id ? '#1DB954' : '#b3b3b3' }}>{i + 1}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <img src={song.image} style={{ width: '40px', height: '40px', borderRadius: '4px' }} alt="" />
                                <div>
                                    <div style={{ color: currentTrack?.id === song.id ? '#1DB954' : '#fff', fontWeight: '500' }}>{song.title}</div>
                                    <div style={{ color: '#b3b3b3', fontSize: '12px' }}>{song.artist}</div>
                                </div>
                            </div>
                            <div style={{ color: '#b3b3b3' }}>{song.album}</div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '16px' }}>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); toggleLike({ ...song, type: 'song' }); }}
                                    style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                                >
                                    <Heart 
                                        size={16} 
                                        color={isItemLiked(song.id) ? "#1DB954" : "#b3b3b3"} 
                                        fill={isItemLiked(song.id) ? "#1DB954" : "none"} 
                                    />
                                </button>
                                <button 
                                    disabled={downloading[song.id]}
                                    onClick={(e) => handleDownload(e, song)}
                                    style={{ background: 'transparent', border: 'none', color: '#b3b3b3', cursor: 'pointer' }}
                                >
                                    <Download size={16} />
                                </button>
                                <span style={{ color: '#b3b3b3', width: '40px', textAlign: 'right' }}>{Math.floor(song.duration/60)}:{(song.duration%60).toString().padStart(2, '0')}</span>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div ref={loaderRef} style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '16px' }}>
                    {loadingMore && <p style={{ color: '#b3b3b3' }}>Loading more...</p>}
                </div>
            </div>
        </div>
    );
};

export default PlaylistPage;
