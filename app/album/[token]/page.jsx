'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { usePlayer } from '../../../context/PlayerContext.jsx';
import { Play, Clock3, Download, Heart, MoreHorizontal } from 'lucide-react';
import { downloadSong } from '../../../lib/db';
import { SkeletonHeader, SkeletonRow } from '../../../components/Skeletons';
import { getDominantColor } from '../../../lib/utils';

const AlbumPage = () => {
    const { token } = useParams();
    const [album, setAlbum] = useState(null);
    const { playTrack, currentTrack, toggleLike, isItemLiked } = usePlayer();
    const [downloading, setDownloading] = useState({});
    const [loading, setLoading] = useState(true);
    const [dominantColor, setDominantColor] = useState('rgba(255,255,255,0.1)');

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

    useEffect(() => {
        const fetchAlbum = async () => {
            try {
                const resp = await axios.get(`/api/saavn?__call=webapi.get&token=${token}&type=album`);
                setAlbum(resp.data);
                
                // EXTRACT DOMINANT COLOR
                if (resp.data.image) {
                    const color = await getDominantColor(resp.data.image.replace('150x150', '500x500'));
                    setDominantColor(color);
                }
            } catch (e) {
                console.error('Album fetch failed', e);
            } finally {
                setLoading(false);
            }
        };
        fetchAlbum();
    }, [token]);

    if (loading) return (
        <div style={{ padding: '24px' }}>
            <SkeletonHeader />
            <div style={{ marginTop: '32px' }}>
                {[1,2,3,4,5,6].map(i => <SkeletonRow key={i} />)}
            </div>
        </div>
    );

    if (!album) return <div style={{ color: '#b3b3b3', padding: '32px' }}>Album not found</div>;

    const artists = Array.isArray(album.primary_artists) ? album.primary_artists.map(a => a.name).join(', ') : album.primary_artists;
    const songList = Array.isArray(album.list) ? album.list : [];

    return (
        <div>
            {/* DYNAMIC GRADIENT HEADER */}
            <div style={{ 
                display: 'flex', 
                gap: '24px', 
                alignItems: 'flex-end', 
                padding: '24px', 
                background: `linear-gradient(to bottom, ${dominantColor}, rgba(18,18,18,0.9))`,
                transition: 'background 0.5s ease'
            }}>
                <img src={album.image?.replace('150x150', '500x500')} alt="" style={{ width: '232px', height: '232px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)', borderRadius: '4px' }} />
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Album</div>
                    <h1 style={{ fontSize: '72px', fontWeight: '900', margin: '0 0 16px -4px', letterSpacing: '-2px' }}>{album.title}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                        <span>{artists}</span>
                        <span style={{ color: '#b3b3b3', fontWeight: 'normal' }}>• {album.year} • {songList.length} songs</span>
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
                        onClick={() => toggleLike({ id: album.id, title: album.title, image: album.image, type: 'album', artist: artists, perma_url: album.perma_url })}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                        <Heart 
                            size={32} 
                            color={isItemLiked(album.id) ? "#1DB954" : "#b3b3b3"} 
                            fill={isItemLiked(album.id) ? "#1DB954" : "none"} 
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

                <div>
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
                            <div style={{ color: '#b3b3b3' }}>{album.title}</div>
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
            </div>
        </div>
    );
};

export default AlbumPage;
