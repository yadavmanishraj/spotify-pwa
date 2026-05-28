'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { usePlayer } from '../../../context/PlayerContext.jsx';
import { Play, Heart, MoreHorizontal, CheckCircle2, User } from 'lucide-react';
import { SkeletonRow } from '../../../components/Skeletons';
import { getDominantColor } from '../../../lib/utils';
import Link from 'next/link';

const ArtistPage = () => {
    const { token } = useParams();
    const [artist, setArtist] = useState(null);
    const { playTrack, currentTrack, toggleLike, isItemLiked } = usePlayer();
    const [loading, setLoading] = useState(true);
    const [dominantColor, setDominantColor] = useState('rgba(255,255,255,0.1)');

    const fetchArtist = async () => {
        try {
            const resp = await axios.get(`/api/saavn?__call=webapi.get&token=${token}&type=artist`);
            setArtist(resp.data);
            
            if (resp.data.image) {
                const color = await getDominantColor(resp.data.image.replace('150x150', '500x500'));
                setDominantColor(color);
            }
        } catch (e) {
            console.error('Artist fetch failed', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArtist();
    }, [token]);

    if (loading) return (
        <div style={{ padding: '24px' }}>
            <div className="skeleton" style={{ height: '40dvh', borderRadius: '8px', marginBottom: '32px' }} />
            {[1,2,3,4,5,6].map(i => <SkeletonRow key={i} />)}
        </div>
    );

    if (!artist) return <div style={{ color: '#b3b3b3', padding: '32px' }}>Artist not found</div>;

    const songs = artist.topSongs || [];
    const albums = artist.topAlbums || [];
    const singles = artist.singles || [];
    const similar = artist.similarArtists || [];
    const liked = isItemLiked(artist.id);

    const getLink = (item) => {
        const t = item.perma_url?.split('/').pop();
        if (!t) return '#';
        if (item.type === 'playlist') return `/playlist/${t}`;
        if (item.type === 'artist') return `/artist/${t}`;
        return `/album/${t}`;
    };

    const SmallShelf = ({ title, items, isRound = false }) => {
        if (!items || items.length === 0) return null;
        return (
            <section style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>{title}</h2>
                <div className="shelf-container no-scrollbar">
                    {items.slice(0, 10).map((item, i) => (
                        <div key={item.id + i} className="shelf-item">
                            <div className="song-card">
                                <Link href={getLink(item)} style={{ textDecoration: 'none' }}>
                                    <div style={{ position: 'relative', width: '100%', paddingBottom: '100%', marginBottom: '16px', borderRadius: isRound ? '50%' : '4px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
                                        <img src={item.image} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                    </div>
                                    <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                                    <div style={{ color: '#b3b3b3', fontSize: '14px' }}>{isRound ? 'Artist' : item.subtitle || 'Album'}</div>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    };

    return (
        <div>
            {/* HERO HEADER */}
            <div style={{ 
                position: 'relative', 
                height: '40dvh', 
                display: 'flex', 
                alignItems: 'flex-end', 
                padding: '40px 32px', 
                background: `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.8)), url(${artist.image?.replace('150x150', '500x500')})`, 
                backgroundSize: 'cover', 
                backgroundPosition: 'center 20%',
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `linear-gradient(to bottom, transparent, ${dominantColor})`, opacity: 0.6 }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <CheckCircle2 size={24} color="#3d91f9" fill="#fff" />
                        <span style={{ fontSize: '14px', fontWeight: 'bold' }}>Verified Artist</span>
                    </div>
                    <h1 style={{ fontSize: '96px', fontWeight: '900', margin: '0 0 16px -4px', letterSpacing: '-4px', color: '#fff', lineHeight: 1 }}>{artist.name}</h1>
                    <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
                        {parseInt(artist.fan_count || artist.follower_count || 0).toLocaleString()} monthly listeners
                    </div>
                </div>
            </div>

            <div style={{ 
                padding: '24px 32px', 
                background: `linear-gradient(to bottom, ${dominantColor}33, #121212 200px)`,
            }}>
                {/* CONTROLS */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '40px' }}>
                    <button 
                        onClick={() => songs.length > 0 && playTrack(songs[0], songs)}
                        style={{ background: '#1DB954', border: 'none', borderRadius: '50%', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 8px 16px rgba(0,0,0,0.3)' }}
                    >
                        <Play fill="#000" color="#000" size={28} />
                    </button>
                    <button 
                        onClick={() => toggleLike({ id: artist.id, title: artist.name, image: artist.image, type: 'artist', perma_url: artist.perma_url })}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: liked ? '#1DB954' : '#fff' }}
                    >
                        <Heart 
                            size={32} 
                            fill={liked ? "#1DB954" : "none"} 
                        />
                    </button>
                    <button style={{ color: '#fff', border: '1px solid #727272', padding: '8px 24px', borderRadius: '500px', fontWeight: 'bold', fontSize: '12px', background: 'transparent', cursor: 'pointer' }}>FOLLOW</button>
                    <MoreHorizontal size={32} color="#b3b3b3" style={{ cursor: 'pointer' }} />
                </div>

                <div style={{ display: 'flex', gap: '48px', marginBottom: '64px' }}>
                    {/* POPULAR SONGS */}
                    <div style={{ flex: 2 }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>Popular</h2>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {songs.slice(0, 5).map((song, i) => (
                                <div 
                                    key={song.id} 
                                    onClick={() => playTrack(song, songs)}
                                    className={`track-row ${currentTrack?.id === song.id ? 'active' : ''}`}
                                    style={{ gridTemplateColumns: '48px 1fr 120px' }}
                                >
                                    <div style={{ color: currentTrack?.id === song.id ? '#1DB954' : '#b3b3b3' }}>{i + 1}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <img src={song.image} style={{ width: '40px', height: '40px', borderRadius: '4px' }} alt="" />
                                        <div style={{ color: currentTrack?.id === song.id ? '#1DB954' : '#fff', fontWeight: '500' }}>{song.title}</div>
                                    </div>
                                    <div style={{ textAlign: 'right', color: '#b3b3b3' }}>{Math.floor(song.duration/60)}:{(song.duration%60).toString().padStart(2, '0')}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ARTIST PICK / LATEST */}
                    {artist.latest_release?.[0] && (
                        <div style={{ flex: 1 }}>
                             <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>Latest Release</h2>
                             <div className="song-card" style={{ background: '#181818', padding: '20px' }}>
                                <img src={artist.latest_release[0].image} style={{ width: '80px', height: '80px', borderRadius: '4px', marginBottom: '16px' }} alt="" />
                                <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '4px' }}>{artist.latest_release[0].title}</div>
                                <div style={{ color: '#b3b3b3', fontSize: '14px' }}>{artist.latest_release[0].subtitle || 'Single'}</div>
                             </div>
                        </div>
                    )}
                </div>

                {/* DISCOGRAPHY */}
                <SmallShelf title="Albums" items={albums} />
                <SmallShelf title="Singles and EPs" items={singles} />
                <SmallShelf title="Fans also like" items={similar} isRound={true} />

                {/* BIO SECTION */}
                {artist.bio && (
                    <section style={{ marginBottom: '64px', maxWidth: '800px' }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>About</h2>
                        <div style={{ background: '#181818', padding: '32px', borderRadius: '8px', lineHeight: '1.6', color: '#b3b3b3' }}>
                             <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>{artist.name}</div>
                             <p>{artist.bio.replace(/<[^>]*>?/gm, '')}</p>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default ArtistPage;
