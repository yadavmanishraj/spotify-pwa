'use client';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search as SearchIcon, Play, X, Music, Disc, User, ListMusic, Heart } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext.jsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SkeletonCard, SkeletonRow } from '../../components/Skeletons';

const SearchPage = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [viewAll, setViewAll] = useState(null);
    const [fullResults, setFullResults] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const { playTrack, toggleLike, isItemLiked, updateQueue, currentTrack, queue } = usePlayer();
    const router = useRouter();
    const loaderRef = useRef(null);

    useEffect(() => {
        if (viewAll === 'Songs' && currentTrack && fullResults.some(s => s.id === currentTrack.id)) {
            if (fullResults.length > queue.length) {
                updateQueue(fullResults);
            }
        }
    }, [fullResults.length, currentTrack?.id, viewAll]);

    const performSearch = async (val) => {
        if (!val || val.trim().length < 2) {
            setResults(null);
            return;
        }
        setLoading(true);
        try {
            const resp = await axios.get(`/api/saavn?__call=autocomplete.get&query=${encodeURIComponent(val)}`);
            setResults(resp.data);
        } catch (e) {
            console.error('Search failed', e);
            setResults(null);
        } finally {
            setLoading(false);
        }
    };

    const fetchFullResults = async (reset = false) => {
        if (!viewAll || !query) return;
        if (reset) setLoading(true);
        else setLoadingMore(true);
        
        try {
            const p = reset ? 1 : page + 1;
            const typeMap = {
                'Songs': 'getResults',
                'Albums': 'getAlbumResults',
                'Artists': 'getArtistResults',
                'Playlists': 'getPlaylistResults'
            };
            const method = `search.${typeMap[viewAll]}`;
            const resp = await axios.get(`/api/saavn?__call=${method}&q=${encodeURIComponent(query)}&p=${p}&n=30`);
            
            const newItems = resp.data.results || [];
            if (reset) {
                setFullResults(newItems);
            } else {
                setFullResults(prev => {
                    const combined = [...prev, ...newItems];
                    const uniqueMap = new Map();
                    combined.forEach(item => {
                        if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
                    });
                    return Array.from(uniqueMap.values());
                });
            }
            setPage(p);
            setHasMore(newItems.length >= 20);
        } catch (e) {
            console.error('Full search failed', e);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        if (!query) {
            setResults(null);
            return;
        }
        const timer = setTimeout(() => {
            if (!viewAll) performSearch(query);
            else {
                setPage(1);
                fetchFullResults(true);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [query, viewAll]);

    useEffect(() => {
        const q = new URLSearchParams(window.location.search).get('q');
        if (q) setQuery(q);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMore && viewAll) {
                fetchFullResults();
            }
        }, { threshold: 0.1 });
        if (loaderRef.current) observer.observe(loaderRef.current);
        return () => observer.disconnect();
    }, [hasMore, viewAll, page, query]);

    const updateQuery = (val) => {
        setQuery(val);
        const url = new URL(window.location.href);
        if (val) url.searchParams.set('q', val);
        else url.searchParams.delete('q');
        window.history.replaceState({}, '', url);
    };

    const getLink = (item) => {
        const url = item.type === 'song' ? (item.album_url || item.perma_url) : item.perma_url;
        const token = url?.split('/').pop();
        const identifier = token || item.id;
        const type = item.type || (viewAll?.toLowerCase().slice(0, -1));
        
        if (type === 'playlist') return `/playlist/${identifier}`;
        if (type === 'artist') return `/artist/${identifier}`;
        return `/album/${identifier}`;
    };

    const handleCardClick = (item, list) => {
        if (item.type === 'song' || viewAll === 'Songs') {
            playTrack(item, list);
        } else {
            router.push(getLink(item));
        }
    };

    const Card = ({ item, list, isRound = false }) => {
        const liked = isItemLiked(item.id);
        const isSong = item.type === 'song' || viewAll === 'Songs';
        return (
            <div className="song-card" onClick={() => handleCardClick(item, list)}>
                <div style={{ position: 'relative', width: '100%', paddingBottom: '100%', marginBottom: '16px', borderRadius: isRound ? '50%' : '4px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
                    <img src={item.image} alt={item.title} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    {isSong && (
                        <div className="play-btn-overlay">
                            <Play fill="#000" color="#000" size={24} />
                        </div>
                    )}
                    <div className="like-btn-overlay" style={{ opacity: liked ? 1 : undefined }}>
                        <button onClick={(e) => { e.stopPropagation(); toggleLike(item); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Heart size={20} color={liked ? "#1DB954" : "#fff"} fill={liked ? "#1DB954" : "none"} />
                        </button>
                    </div>
                </div>
                <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                <div style={{ color: '#b3b3b3', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: '500' }}>
                    {item.type === 'artist' ? 'Artist' : (item.subtitle || item.artist)}
                </div>
            </div>
        );
    };

    const Section = ({ title, items, icon: Icon, isRound = false }) => {
        if (!items || items.length === 0) return null;
        return (
            <div style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Icon size={24} color="#b3b3b3" />
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', letterSpacing: '-0.5px' }}>{title}</h2>
                    </div>
                    <button onClick={() => setViewAll(title)} style={{ background: 'transparent', border: 'none', color: '#b3b3b3', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>Show all</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '24px' }}>
                    {items.slice(0, 6).map((item) => (
                        <Card key={item.id} item={item} list={items} isRound={isRound} />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div style={{ padding: '24px' }}>
            <div style={{ position: 'sticky', top: '0', background: 'transparent', padding: '16px 0', zIndex: 100, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                {viewAll && (
                    <button onClick={() => setViewAll(null)} style={{ background: '#242424', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <X size={20} color="#fff" />
                    </button>
                )}
                <div style={{ position: 'relative', width: '100%', maxWidth: '364px' }}>
                    <SearchIcon style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#000' }} size={20} />
                    <input 
                        type="text" 
                        placeholder={viewAll ? `Search in ${viewAll}` : "What do you want to listen to?"}
                        value={query}
                        onChange={(e) => updateQuery(e.target.value)}
                        style={{ width: '100%', padding: '12px 12px 12px 48px', borderRadius: '500px', border: 'none', fontSize: '14px', fontWeight: '500', color: '#000', backgroundColor: '#fff' }}
                        autoFocus
                    />
                </div>
            </div>

            <div style={{ marginTop: '24px' }}>
                {loading && (
                    <div>
                        <div className="skeleton skeleton-title" style={{ width: '200px', height: '32px', marginBottom: '32px' }} />
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '24px' }}>
                            {[1,2,3,4,5,6,7,8,9,10,11,12].map(i => <SkeletonCard key={i} />)}
                        </div>
                    </div>
                )}
                
                {!loading && viewAll && (
                    <div>
                        <h2 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '32px', color: '#fff' }}>{viewAll}</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '24px' }}>
                            {fullResults.map((item, i) => (
                                <Card key={item.id + i} item={item} list={fullResults} isRound={viewAll === 'Artists'} />
                            ))}
                        </div>
                        <div ref={loaderRef} style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '32px' }}>
                            {loadingMore && <p style={{ color: '#b3b3b3' }}>Loading more...</p>}
                        </div>
                    </div>
                )}

                {!loading && !viewAll && results && (
                    <>
                        <Section title="Songs" items={results.songs} icon={Music} />
                        <Section title="Albums" items={results.albums} icon={Disc} />
                        <Section title="Artists" items={results.artists} icon={User} isRound={true} />
                        <Section title="Playlists" items={results.playlists} icon={ListMusic} />
                    </>
                )}

                {!loading && query.length >= 2 && !results && !loadingMore && !viewAll && (
                    <p style={{ color: '#b3b3b3' }}>No results found.</p>
                )}
            </div>
        </div>
    );
};

export default SearchPage;
