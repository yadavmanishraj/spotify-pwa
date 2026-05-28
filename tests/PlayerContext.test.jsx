import { renderHook, act } from '@testing-library/react';
import { PlayerProvider, usePlayer } from '../context/PlayerContext';
import { describe, it, expect, vi } from 'vitest';

const wrapper = ({ children }) => <PlayerProvider>{children}</PlayerProvider>;

describe('PlayerContext', () => {
    it('should set current track and play', async () => {
        const { result } = renderHook(() => usePlayer(), { wrapper });
        
        const track = {
            id: '1',
            title: 'Test Song',
            encrypted_media_url: 'token123'
        };

        await act(async () => {
            await result.current.playTrack(track);
        });

        expect(result.current.currentTrack).toEqual(track);
        expect(result.current.isPlaying).toBe(true);
    });

    it('should toggle play/pause', async () => {
        const { result } = renderHook(() => usePlayer(), { wrapper });
        
        const track = { id: '1', title: 'Test Song', encrypted_media_url: 'token' };

        await act(async () => {
            await result.current.playTrack(track);
        });

        await act(async () => {
            result.current.togglePlay();
        });

        expect(result.current.isPlaying).toBe(false);
    });
});
