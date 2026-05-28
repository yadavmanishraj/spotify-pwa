'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { usePlayer } from '../../../context/PlayerContext.jsx';
import { Play, Clock3, Download, Heart, MoreHorizontal } from 'lucide-react';
import { downloadSong } from '../../../lib/db';

const AlbumPage = () => {
    const { token } = useParams();
    const [album, setAlbum] = useState(null);
    const { playTrack } = usePlayer();
    const [downloading, setDownloading] = useState({});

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
            } catch (e) {
                console.error('Album fetch failed', e);
            }
        };
        fetchAlbum();
    }, [token]);

    if (!album) return <div style={{ color: '#b3b3b3', padding: '32px' }}>Loading...</div>;

    const artists = Array.isArray(album.primary_artists) ? album.primary_artists.map(a => a.name).join(', ') : album.primary_artists;

    return (
        <div>
            <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-end', padding: '24px', background: 'linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)' }}>
                <img src={album.image?.replace('150x150', '500x500')} alt="" style={{ width: '232px', height: '232px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)', borderRadius: '4px' }} />
                <div>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Album</div>
                    <h1 style={{ fontSize: '72px', fontWeight: '900', margin: '0 0 16px -4px', letterSpacing: '-2px' }}>{album.title}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                        <span>{artists}</span>
                        <span style={{ color: '#b3b3b3', fontWeight: 'normal' }}>• {album.year} • {album.list?.length} songs</span>
                    </div>
                </div>
            </div>

            <div style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '32px' }}>
                    <button 
                        onClick={() => playTrack(album.list[0], album.list)}
                        style={{ background: '#1DB954', borderRadius: '50%', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.1s' }}
                        className="hover-scale"
                    >
                        <Play fill="#000" color="#000" size={28} />
                    </button>
                    <Heart size={32} color="#b3b3b3" />
                    <MoreHorizontal size={32} color="#b3b3b3" />
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', color: '#b3b3b3' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            <th style={{ padding: '8px', width: '32px', fontWeight: 'normal' }}>#</th>
                            <th style={{ padding: '8px', fontWeight: 'normal' }}>Title</th>
                            <th style={{ padding: '8px', width: '48px', fontWeight: 'normal' }}><Clock3 size={16} /></th>
                        </tr>
                    </thead>
                    <tbody>
                        {album.list?.map((song, i) => (
                            <tr 
                                key={song.id} 
                                onClick={() => playTrack(song, album.list)}
                                style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                                className="track-row"
                            >
                                <td style={{ padding: '12px 8px', borderRadius: '4px 0 0 4px' }}>{i + 1}</td>
                                <td style={{ padding: '12px 8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ color: '#fff', fontWeight: '500', fontSize: '14px' }}>{song.title}</div>
                                            <div style={{ fontSize: '12px' }}>{song.artist}</div>
                                        </div>
                                        <button 
                                            disabled={downloading[song.id]}
                                            onClick={(e) => handleDownload(e, song)}
                                            style={{ color: '#b3b3b3', marginRight: '16px' }}
                                        >
                                            <Download size={16} />
                                        </button>
                                    </div>
                                </td>
                                <td style={{ padding: '12px 8px', borderRadius: '0 4px 4px 0' }}>{Math.floor(song.duration/60)}:{(song.duration%60).toString().padStart(2, '0')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .hover-scale:hover { transform: scale(1.05); }
                .track-row:hover { background: rgba(255,255,255,0.1); }
            `}</style>
        </div>
    );
};

export default AlbumPage;
