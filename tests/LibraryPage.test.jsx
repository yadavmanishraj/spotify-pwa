import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LibraryPage from '../app/library/page';
import { PlayerProvider } from '../context/PlayerContext.jsx';
import { describe, it, expect, vi } from 'vitest';
import * as db from '../lib/db';

// Mock DB
vi.mock('../lib/db', () => ({
    getSavedSongs: vi.fn(),
    removeSongMetadata: vi.fn()
}));

const wrapper = ({ children }) => <PlayerProvider>{children}</PlayerProvider>;

describe('LibraryPage', () => {
    it('should render empty state', async () => {
        db.getSavedSongs.mockResolvedValue([]);
        render(<LibraryPage />, { wrapper });
        
        expect(screen.getByText(/No downloaded songs yet/i)).toBeInTheDocument();
    });

    it('should render saved songs', async () => {
        db.getSavedSongs.mockResolvedValue([
            { id: '1', title: 'Saved Song', artist: 'Test Artist', image: 'test.jpg' }
        ]);
        
        render(<LibraryPage />, { wrapper });
        
        await waitFor(() => {
            expect(screen.getByText('Saved Song')).toBeInTheDocument();
        });
    });
});
