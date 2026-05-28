import './globals.css';
import { Inter } from 'next/font/google';
import { PlayerProvider } from '../context/PlayerContext.jsx';
import Sidebar from '../components/Sidebar';
import PlayerBar from '../components/PlayerBar';
import PlayerOverlays from '../components/PlayerOverlays';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'JioSpotify',
  description: 'Premium JioSaavn-to-Spotify PWA',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <PlayerProvider>
          <div className="spotify-layout">
            <Sidebar />
            <main className="main-content">
              <PlayerOverlays />
              {children}
            </main>
            <PlayerBar />
          </div>
        </PlayerProvider>
      </body>
    </html>
  );
}
