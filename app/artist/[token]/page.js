'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { usePlayer } from '../../../context/PlayerContext.jsx';
import { Play, Heart, MoreHorizontal } from 'lucide-react';

const ArtistPage = () => {
    const { token } = useParams();
    const [artist, setArtist] = useState(null);
    const { playTrack } = usePlayer();

    useEffect(() => {
        const fetchArtist = async () => {
            try {
                const resp = await axios.get(`/api/saavn?__call=webapi.get&token=${token}&type=artist`);
                setArtist(resp.data);
            } catch (e) {
                console.error('Artist fetch failed', e);
            }
        };
        fetchArtist();
    }, [token]);

    if (!artist) return <div style={{ color: '#b3b3b3', padding: '32px' }}>Loading...</div>;

    const songs = artist.topSongs || [];

    return (
        <div>
            <div style={{ 
                position: 'relative', 
                height: '40dvh', 
                display: 'flex', 
                alignItems: 'flex-end', 
                padding: '24px', 
                background: `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.8)), url(${artist.image?.replace('150x150', '500x500')})`, 
                backgroundSize: 'cover', 
                backgroundPosition: 'center'
            }}>
                <h1 style={{ fontSize: '96px', fontWeight: '900', margin: 0, letterSpacing: '-4px' }}>{artist.name}</h1>
            </div>

            <div style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '32px' }}>
                    <button 
                        onClick={() => playTrack(songs[0], songs)}
                        style={{ background: '#1DB954', borderRadius: '50%', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <Play fill="#000" color="#000" size={28} />
                    </button>
                    <button style={{ color: '#fff', border: '1px solid #727272', padding: '8px 24px', borderRadius: '500px', fontWeight: 'bold', fontSize: '12px', background: 'transparent' }}>FOLLOW</button>
                    <MoreHorizontal size={32} color="#b3b3b3" />
                </div>

                <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#fff' }}>Popular</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', color: '#b3b3b3' }}>
                    <tbody>
                        {songs.map((song, i) => (
                            <tr 
                                key={song.id} 
                                onClick={() => playTrack(song, songs)}
                                style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                                className="track-row"
                            >
                                <td style={{ padding: '12px 8px', width: '32px', borderRadius: '4px 0 0 4px' }}>{i + 1}</td>
                                <td style={{ padding: '12px 8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <img src={song.image} style={{ width: '40px', height: '40px', borderRadius: '4px' }} alt="" />
                                    <div style={{ color: '#fff', fontWeight: '500', fontSize: '14px' }}>{song.title}</div>
                                </td>
                                <td style={{ padding: '12px 8px' }}>{song.album}</td>
                                <td style={{ padding: '12px 8px', textAlign: 'right', borderRadius: '0 4px 4px 0' }}>{Math.floor(song.duration/60)}:{(song.duration%60).toString().padStart(2, '0')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .track-row:hover { background: rgba(255,255,255,0.1); }
            `}</style>
        </div>
    );
};

export default ArtistPage;
