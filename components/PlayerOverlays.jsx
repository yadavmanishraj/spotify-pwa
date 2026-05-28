'use client';
import React from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';
import { X, Music, Mic2 } from 'lucide-react';

const PlayerOverlays = () => {
    const { 
        showQueue, setShowQueue, queue, currentTrack, playTrack, 
        showLyrics, setShowLyrics, lyrics 
    } = usePlayer();

    if (!showQueue && !showLyrics) return null;

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(to bottom, #222222, #121212)',
            zIndex: 200,
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '32px', fontWeight: 'bold' }}>
                    {showQueue ? 'Queue' : 'Lyrics'}
                </h2>
                <button 
                    onClick={() => { setShowQueue(false); setShowLyrics(false); }}
                    style={{ background: '#242424', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                    <X color="#fff" />
                </button>
            </div>

            {showQueue && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <h3 style={{ fontSize: '18px', color: '#b3b3b3', marginBottom: '16px' }}>Now Playing</h3>
                    {currentTrack && (
                        <div className="track-row active" style={{ background: 'rgba(255,255,255,0.1)' }}>
                            <div style={{ color: '#1DB954' }}>1</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <img src={currentTrack.image} style={{ width: '40px', height: '40px', borderRadius: '4px' }} alt="" />
                                <div>
                                    <div style={{ color: '#1DB954', fontWeight: '500' }}>{currentTrack.title}</div>
                                    <div style={{ color: '#b3b3b3', fontSize: '12px' }}>{currentTrack.artist}</div>
                                </div>
                            </div>
                            <div style={{ color: '#b3b3b3' }}>{currentTrack.album}</div>
                        </div>
                    )}

                    <h3 style={{ fontSize: '18px', color: '#b3b3b3', margin: '32px 0 16px 0' }}>Next In Queue</h3>
                    {queue.slice(queue.findIndex(t => t.id === currentTrack?.id) + 1).map((song, i) => (
                        <div key={song.id + i} className="track-row" onClick={() => playTrack(song)}>
                            <div>{i + 2}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <img src={song.image} style={{ width: '40px', height: '40px', borderRadius: '4px' }} alt="" />
                                <div>
                                    <div style={{ color: '#fff', fontWeight: '500' }}>{song.title}</div>
                                    <div style={{ color: '#b3b3b3', fontSize: '12px' }}>{song.artist}</div>
                                </div>
                            </div>
                            <div style={{ color: '#b3b3b3' }}>{song.album}</div>
                        </div>
                    ))}
                </div>
            )}

            {showLyrics && (
                <div style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: lyrics ? 'flex-start' : 'center',
                    padding: '0 10%'
                }}>
                    {lyrics ? (
                        <pre style={{ 
                            whiteSpace: 'pre-wrap', 
                            fontFamily: 'inherit', 
                            fontSize: '32px', 
                            fontWeight: 'bold', 
                            color: '#fff',
                            lineHeight: '1.6',
                            textAlign: 'center'
                        }}>
                            {lyrics}
                        </pre>
                    ) : (
                        <div style={{ textAlign: 'center', color: '#b3b3b3' }}>
                            <Mic2 size={64} style={{ marginBottom: '16px' }} />
                            <p style={{ fontSize: '24px' }}>No lyrics found for this song.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PlayerOverlays;
