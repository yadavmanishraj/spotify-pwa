'use client';
import React, { useEffect, useState } from 'react';
import { getLikedItems } from '../../lib/db';
import { usePlayer } from '../../context/PlayerContext.jsx';
import { Play, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SkeletonCard } from '../../components/Skeletons';

const LibraryPage = () => {
    const [items, setItems] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const { playTrack, toggleLike } = usePlayer();
    const router = useRouter();

    const loadLibrary = async () => {
        setLoading(true);
        const liked = await getLikedItems();
        setItems(liked);
        setLoading(false);
    };

    useEffect(() => {
        loadLibrary();
    }, []);

    const filteredItems = filter === 'all' ? items : items.filter(i => i.type === filter);

    const handleUnlike = async (e, item) => {
        e.stopPropagation();
        await toggleLike(item);
        loadLibrary();
    };

    const handleCardClick = (item) => {
        if (item.type === 'song') {
            playTrack(item, filteredItems.filter(i => i.type === 'song'));
        } else {
            const token = item.perma_url?.split('/').pop();
            if (token) {
                const path = item.type === 'playlist' ? `/playlist/${token}` : 
                           item.type === 'artist' ? `/artist/${token}` : `/album/${token}`;
                router.push(path);
            }
        }
    };

    return (
        <div style={{ padding: '24px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
                {['all', 'song', 'album', 'playlist', 'artist'].map(f => (
                    <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{ 
                            background: filter === f ? '#fff' : '#242424', 
                            color: filter === f ? '#000' : '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '500px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            textTransform: 'capitalize'
                        }}
                    >
                        {f === 'all' ? 'All' : f + 's'}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '24px' }}>
                    {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
                </div>
            ) : filteredItems.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '64px', color: '#b3b3b3' }}>
                    <Heart size={64} style={{ marginBottom: '16px' }} />
                    <p>No liked items in this category.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '24px' }}>
                    {filteredItems.map((item) => (
                        <div key={item.id} className="song-card" onClick={() => handleCardClick(item)}>
                            <div style={{ position: 'relative', width: '100%', paddingBottom: '100%', marginBottom: '16px', borderRadius: item.type === 'artist' ? '50%' : '4px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
                                <img 
                                    src={item.image} 
                                    alt={item.title} 
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                
                                <div className="like-btn-overlay" style={{ opacity: 1, background: '#1DB954' }}>
                                    <button 
                                        onClick={(e) => handleUnlike(e, item)}
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}
                                    >
                                        <Heart fill="#000" color="#000" size={18} />
                                    </button>
                                </div>

                                {item.type === 'song' && (
                                    <div className="play-btn-overlay" style={{ right: '48px' }}>
                                        <Play fill="#000" color="#000" size={24} />
                                    </div>
                                )}
                            </div>
                            <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                            <div style={{ color: '#b3b3b3', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'capitalize' }}>{item.type} • {item.artist}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LibraryPage;
