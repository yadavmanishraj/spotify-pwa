'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Library, Plus, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext.jsx';

const Sidebar = () => {
    const pathname = usePathname();
    const { likedItems } = usePlayer();
    const [filter, setFilter] = useState('all');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (likedItems) setIsLoaded(true);
    }, [likedItems]);

    const getLink = (item) => {
        const token = item.perma_url?.split('/').pop();
        const identifier = token || item.id;
        if (!identifier) return '#';
        if (item.type === 'playlist') return `/playlist/${identifier}`;
        if (item.type === 'artist') return `/artist/${identifier}`;
        return `/album/${identifier}`;
    };

    const filteredLiked = filter === 'all' ? likedItems : likedItems.filter(i => i.type === filter);

    return (
        <div className="sidebar">
            <div className="sidebar-section">
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {[
                        { name: 'Home', href: '/', icon: Home },
                        { name: 'Search', href: '/search', icon: Search },
                    ].map(item => (
                        <Link 
                            key={item.name}
                            href={item.href} 
                            style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '20px', 
                                color: pathname === item.href ? '#fff' : '#b3b3b3', 
                                fontSize: '16px', 
                                fontWeight: 'bold',
                                transition: 'color 0.2s',
                                textDecoration: 'none'
                            }}
                        >
                            <item.icon size={24} /> {item.name}
                        </Link>
                    ))}
                </nav>
            </div>
            
            <div className="sidebar-scrollable no-scrollbar">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#b3b3b3', marginBottom: '16px' }}>
                    <Link href="/library" style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 'bold', color: pathname === '/library' ? '#fff' : '#b3b3b3', textDecoration: 'none' }}>
                        <Library size={24} /> Your Library
                    </Link>
                    <Plus size={20} style={{ cursor: 'pointer' }} />
                </div>

                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '8px' }} className="no-scrollbar">
                    {['all', 'playlist', 'artist', 'album'].map(f => (
                        <span 
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{ 
                                background: filter === f ? '#fff' : '#242424', 
                                color: filter === f ? '#000' : '#fff',
                                padding: '6px 12px', 
                                borderRadius: '500px', 
                                fontSize: '12px', 
                                fontWeight: 'bold', 
                                whiteSpace: 'nowrap', 
                                cursor: 'pointer',
                                textTransform: 'capitalize'
                            }}
                        >
                            {f === 'all' ? 'All' : f + 's'}
                        </span>
                    ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {!isLoaded ? (
                        [1,2,3].map(i => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px' }}>
                                <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '4px', flexShrink: 0 }} />
                                <div style={{ flex: 1 }}>
                                    <div className="skeleton skeleton-text" style={{ width: '80%' }} />
                                    <div className="skeleton skeleton-text" style={{ width: '40%' }} />
                                </div>
                            </div>
                        ))
                    ) : (
                        <>
                            {likedItems.some(i => i.type === 'song') && (filter === 'all' || filter === 'playlist') && (
                                <Link href="/library?filter=song" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', borderRadius: '4px', transition: 'background 0.2s', textDecoration: 'none' }}>
                                    <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #450af5, #c4efd9)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Heart size={20} fill="#fff" color="#fff" />
                                    </div>
                                    <div style={{ overflow: 'hidden' }}>
                                        <div style={{ fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Liked Songs</div>
                                        <div style={{ fontSize: '13px', color: '#b3b3b3' }}>Playlist • {likedItems.filter(i => i.type === 'song').length} songs</div>
                                    </div>
                                </Link>
                            )}

                            {filteredLiked.filter(i => i.type !== 'song').map((item) => (
                                <Link 
                                    key={item.id} 
                                    href={item.type === 'song' ? '#' : getLink(item)} 
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px', 
                                        padding: '8px', 
                                        borderRadius: '4px', 
                                        transition: 'background 0.2s', 
                                        textDecoration: 'none',
                                        background: pathname === getLink(item) ? '#232323' : 'transparent'
                                    }}
                                >
                                    <img 
                                        src={item.image} 
                                        style={{ width: '48px', height: '48px', borderRadius: item.type === 'artist' ? '50%' : '4px', objectFit: 'cover', flexShrink: 0 }} 
                                        alt="" 
                                    />
                                    <div style={{ overflow: 'hidden' }}>
                                        <div style={{ fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                                        <div style={{ fontSize: '13px', color: '#b3b3b3', textTransform: 'capitalize' }}>
                                            {item.type} • {item.artist || (item.type === 'artist' ? 'Artist' : 'Collection')}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
