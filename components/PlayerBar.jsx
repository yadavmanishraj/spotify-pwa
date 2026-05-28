'use client';
import React from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';
import Link from 'next/link';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Mic2, ListMusic, MonitorSpeaker, Heart, Repeat1 } from 'lucide-react';

const PlayerBar = () => {
    const { 
        currentTrack, isPlaying, togglePlay, progress, duration, seek, 
        volume, setVolume, toggleLike, isItemLiked, playNext, playPrevious,
        isShuffle, toggleShuffle, repeatMode, toggleRepeat,
        showQueue, setShowQueue, showLyrics, setShowLyrics
    } = usePlayer();

    const formatTime = (time) => {
        if (!time) return "0:00";
        const min = Math.floor(time / 60);
        const sec = Math.floor(time % 60);
        return `${min}:${sec.toString().padStart(2, '0')}`;
    };

    const getAlbumLink = () => {
        const url = currentTrack.album_url || currentTrack.perma_url;
        if (!url) return '#';
        const token = url.split('/').pop();
        return `/album/${token}`;
    };

    const getArtistLink = () => {
        const url = currentTrack.artist_url;
        if (!url) return '#';
        const token = url.split('/').pop();
        return `/artist/${token}`;
    };

    if (!currentTrack) return (
        <div className="player-bar" style={{ cursor: 'default' }}>
            {/* SKELETON STATE FOR PLAYER BAR */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '30%' }}>
                <div className="skeleton" style={{ width: '56px', height: '56px', borderRadius: '4px' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div className="skeleton" style={{ width: '120px', height: '14px' }} />
                    <div className="skeleton" style={{ width: '80px', height: '11px' }} />
                </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '40%', opacity: 0.5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <Shuffle size={16} color="#b3b3b3" />
                    <SkipBack size={20} fill="#b3b3b3" color="#b3b3b3" />
                    <button style={{ background: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Play size={16} fill="#000" color="#000" style={{ marginLeft: '2px' }} />
                    </button>
                    <SkipForward size={20} fill="#b3b3b3" color="#b3b3b3" />
                    <Repeat size={16} color="#b3b3b3" />
                </div>
                <div className="slider-container" style={{ pointerEvents: 'none' }}>
                    <div className="slider-fill" style={{ width: '0%' }} />
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '30%', justifyContent: 'flex-end', opacity: 0.5 }}>
                <Mic2 size={16} color="#b3b3b3" />
                <ListMusic size={16} color="#b3b3b3" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Volume2 size={16} color="#b3b3b3" />
                    <div className="slider-container" style={{ width: '93px' }}>
                        <div className="slider-fill" style={{ width: '50%' }} />
                    </div>
                </div>
            </div>
        </div>
    );

    const liked = isItemLiked(currentTrack.id);

    return (
        <div className="player-bar">
            {/* Left: Track Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '30%' }}>
                <Link href={getAlbumLink()}>
                    <img src={currentTrack.image} alt="" style={{ width: '56px', height: '56px', borderRadius: '4px', cursor: 'pointer' }} />
                </Link>
                <div style={{ overflow: 'hidden' }}>
                    <Link href={getAlbumLink()} style={{ textDecoration: 'none' }}>
                        <div className="hover-underline" style={{ fontWeight: 'bold', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>{currentTrack.title}</div>
                    </Link>
                    <Link href={getArtistLink()} style={{ textDecoration: 'none' }}>
                        <div className="hover-underline" style={{ fontSize: '11px', color: '#b3b3b3', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentTrack.artist}</div>
                    </Link>
                </div>
                <button 
                    onClick={() => toggleLike(currentTrack)}
                    style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', marginLeft: '8px' }}
                >
                    <Heart 
                        size={16} 
                        color={liked ? "#1DB954" : "#b3b3b3"} 
                        fill={liked ? "#1DB954" : "none"} 
                    />
                </button>
            </div>

            {/* Center: Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '40%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <Shuffle 
                        size={16} 
                        color={isShuffle ? "#1DB954" : "#b3b3b3"} 
                        style={{ cursor: 'pointer' }} 
                        onClick={toggleShuffle}
                    />
                    <button onClick={playPrevious} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                        <SkipBack size={20} fill="#fff" color="#fff" />
                    </button>
                    <button 
                        onClick={togglePlay}
                        style={{ background: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.1s' }}
                    >
                        {isPlaying ? <Pause size={16} fill="#000" color="#000" /> : <Play size={16} fill="#000" color="#000" style={{ marginLeft: '2px' }} />}
                    </button>
                    <button onClick={playNext} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                        <SkipForward size={20} fill="#fff" color="#fff" />
                    </button>
                    
                    <button onClick={toggleRepeat} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}>
                        {repeatMode === 'ONE' ? (
                            <Repeat1 size={16} color="#1DB954" />
                        ) : (
                            <Repeat size={16} color={repeatMode === 'ALL' ? "#1DB954" : "#b3b3b3"} />
                        )}
                    </button>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                    <span style={{ fontSize: '11px', color: '#b3b3b3', width: '40px', textAlign: 'right' }}>{formatTime(progress)}</span>
                    <div className="slider-container" onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const percent = (e.clientX - rect.left) / rect.width;
                        seek(percent * duration);
                    }}>
                        <div className="slider-fill" style={{ width: `${(progress / duration) * 100}%` }} />
                    </div>
                    <span style={{ fontSize: '11px', color: '#b3b3b3', width: '40px' }}>{formatTime(duration)}</span>
                </div>
            </div>

            {/* Right: Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '30%', justifyContent: 'flex-end' }}>
                <Mic2 
                    size={16} 
                    color={showLyrics ? "#1DB954" : "#b3b3b3"} 
                    style={{ cursor: 'pointer' }} 
                    onClick={() => { setShowLyrics(!showLyrics); setShowQueue(false); }}
                />
                <ListMusic 
                    size={16} 
                    color={showQueue ? "#1DB954" : "#b3b3b3"} 
                    style={{ cursor: 'pointer' }} 
                    onClick={() => { setShowQueue(!showQueue); setShowLyrics(false); }}
                />
                <MonitorSpeaker size={16} color="#b3b3b3" style={{ cursor: 'pointer' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Volume2 size={16} color="#b3b3b3" />
                    <div className="slider-container" style={{ width: '93px' }} onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const percent = (e.clientX - rect.left) / rect.width;
                        setVolume(Math.max(0, Math.min(1, percent)));
                    }}>
                        <div className="slider-fill" style={{ width: `${volume * 100}%` }} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlayerBar;
