'use client';
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { toggleLike as dbToggleLike, getLikedItems } from '../lib/db';
import axios from 'axios';

const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.5);
    const [likedItems, setLikedItems] = useState([]);
    const [isShuffle, setIsShuffle] = useState(false);
    const [repeatMode, setRepeatMode] = useState('OFF');
    const [showQueue, setShowQueue] = useState(false);
    const [showLyrics, setShowLyrics] = useState(false);
    const [lyrics, setLyrics] = useState(null);
    
    const audioRef = useRef(null);
    const queueRef = useRef([]);
    const indexRef = useRef(-1);
    const shuffleRef = useRef(false);
    const repeatRef = useRef('OFF');

    useEffect(() => { queueRef.current = queue; }, [queue]);
    useEffect(() => { indexRef.current = currentIndex; }, [currentIndex]);
    useEffect(() => { shuffleRef.current = isShuffle; }, [isShuffle]);
    useEffect(() => { repeatRef.current = repeatMode; }, [repeatMode]);

    const loadLikes = async () => {
        const allLiked = await getLikedItems();
        setLikedItems(allLiked);
    };

    const fetchLyrics = async (id) => {
        setLyrics(null);
        try {
            const resp = await axios.get(`/api/saavn?__call=lyrics.getLyrics&lyrics_id=${id}`);
            if (resp.data?.lyrics) {
                setLyrics(resp.data.lyrics.replace(/<br>/g, '\n'));
            }
        } catch (e) {
            console.error('Lyrics fetch failed');
        }
    };

    const playNext = (auto = false) => {
        const q = queueRef.current;
        const i = indexRef.current;
        const mode = repeatRef.current;
        const shuffle = shuffleRef.current;

        if (q.length === 0 || i === -1) return;

        if (auto && mode === 'ONE') {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
            return;
        }

        let nextIndex;
        if (shuffle) {
            nextIndex = Math.floor(Math.random() * q.length);
            if (nextIndex === i && q.length > 1) nextIndex = (nextIndex + 1) % q.length;
        } else {
            nextIndex = i + 1;
            if (nextIndex >= q.length) {
                if (mode === 'ALL') nextIndex = 0;
                else return;
            }
        }
        playTrack(q[nextIndex]);
    };

    const playPrevious = () => {
        const q = queueRef.current;
        const i = indexRef.current;
        if (q.length === 0 || i === -1) return;
        if (audioRef.current && audioRef.current.currentTime > 3) {
            audioRef.current.currentTime = 0;
            return;
        }
        const prevIndex = (i - 1 + q.length) % q.length;
        playTrack(q[prevIndex]);
    };

    useEffect(() => {
        if (!audioRef.current) {
            const audio = new Audio();
            audioRef.current = audio;
            if (typeof window !== 'undefined') window._test_audio = audio;
            audio.addEventListener('timeupdate', () => setProgress(audio.currentTime));
            audio.addEventListener('durationchange', () => setDuration(audio.duration || 0));
            audio.addEventListener('ended', () => playNext(true));
            audio.addEventListener('play', () => setIsPlaying(true));
            audio.addEventListener('pause', () => setIsPlaying(false));
            audio.addEventListener('error', () => setTimeout(() => playNext(true), 1000));
        }
        loadLikes();
    }, []);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = volume;
    }, [volume]);

    useEffect(() => {
        if (currentTrack?.id && showLyrics) fetchLyrics(currentTrack.id);
    }, [currentTrack?.id, showLyrics]);

    const playTrack = async (track, newQueue = []) => {
        if (newQueue.length > 0) {
            setQueue(newQueue);
            queueRef.current = newQueue;
        }
        const q = queueRef.current;
        const index = q.findIndex(t => t.id === track.id);
        setCurrentIndex(index);
        indexRef.current = index;
        
        if (currentTrack?.id === track.id) {
            togglePlay();
        } else {
            setCurrentTrack(track);
            const encUrl = track.encrypted_media_url || track.more_info?.encrypted_media_url;
            if (audioRef.current && encUrl) {
                try {
                    audioRef.current.pause();
                    audioRef.current.src = `/api/stream?url=${encodeURIComponent(encUrl)}`;
                    audioRef.current.load();
                    audioRef.current.play().catch(e => {
                        if (e.name !== 'AbortError') console.error('[Player] Play error:', e.message);
                    });
                } catch (e) { console.error('[Player] Setup failed'); }
            }
        }
    };

    const updateQueue = (newQueue) => {
        if (!newQueue || newQueue.length === 0) return;
        setQueue(newQueue);
        queueRef.current = newQueue;
        if (currentTrack) {
            const index = newQueue.findIndex(t => t.id === currentTrack.id);
            if (index !== -1) {
                setCurrentIndex(index);
                indexRef.current = index;
            }
        }
    };

    const togglePlay = () => {
        if (!audioRef.current || !currentTrack) return;
        if (audioRef.current.paused) audioRef.current.play().catch(() => {});
        else audioRef.current.pause();
    };

    const toggleShuffle = () => setIsShuffle(!isShuffle);
    const toggleRepeat = () => {
        const modes = ['OFF', 'ALL', 'ONE'];
        setRepeatMode(modes[(modes.indexOf(repeatMode) + 1) % modes.length]);
    };

    const toggleLike = async (item) => {
        await dbToggleLike(item);
        await loadLikes();
    };

    const isItemLiked = (id) => likedItems.some(i => i.id === id);
    const seek = (time) => { if (audioRef.current) { audioRef.current.currentTime = time; setProgress(time); } };

    return (
        <PlayerContext.Provider value={{
            currentTrack, isPlaying, queue, currentIndex, progress, duration,
            volume, setVolume, isShuffle, toggleShuffle, repeatMode, toggleRepeat,
            showQueue, setShowQueue, showLyrics, setShowLyrics, lyrics,
            playTrack, updateQueue, playNext: () => playNext(false), playPrevious,
            togglePlay, toggleLike, isItemLiked, likedItems, seek
        }}>
            {children}
        </PlayerContext.Provider>
    );
};

export const usePlayer = () => useContext(PlayerContext);
