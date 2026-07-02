import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Music, 
  LayoutGrid, 
  Quote, 
  ChevronRight,
  Sparkles,
  Info,
  X
} from 'lucide-react';
import { SONGS } from './data';
import { PlayerLayout } from './types';
import InteractiveBackground from './components/InteractiveBackground';
import GlassPlayer from './components/GlassPlayer';
import { startAudioEngine, stopAudioEngine, updateAudioVolume } from './utils/audioEngine';

export default function App() {
  // State
  const [activeSongIndex, setActiveSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [layout, setLayout] = useState<PlayerLayout>('vertical');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [speed, setSpeed] = useState(1.0);
  const [volume, setVolume] = useState(0.75);
  const [isShowQueue, setIsShowQueue] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const activeSong = SONGS[activeSongIndex];

  // Load favorites on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('apple_music_cloned_favorites');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading favorites:', e);
    }
  }, []);

  // Sync ambient sound synthesizer with play/pause/track/speed state
  useEffect(() => {
    if (isPlaying) {
      startAudioEngine(activeSong.id, speed);
      updateAudioVolume(volume);
    } else {
      stopAudioEngine();
    }

    return () => {
      stopAudioEngine();
    };
  }, [isPlaying, activeSongIndex, speed]);

  // Sync volume with synthesizer
  useEffect(() => {
    updateAudioVolume(volume);
  }, [volume]);

  // Update loop for simulated playback
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    
    if (isPlaying) {
      const intervalMs = 100; // Update every 100ms for smooth progress tracking
      timer = setInterval(() => {
        setCurrentTime((prev) => {
          const nextTime = prev + (intervalMs / 1000) * speed;
          if (nextTime >= activeSong.duration) {
            // Song ended: play next song
            handleNextSong();
            return 0;
          }
          return nextTime;
        });
      }, intervalMs);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, activeSongIndex, speed, activeSong.duration]);

  // Handle manual tracking changes
  const handleSeek = (time: number) => {
    setCurrentTime(Math.max(0, Math.min(time, activeSong.duration)));
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNextSong = () => {
    setCurrentTime(0);
    setActiveSongIndex((prev) => (prev + 1) % SONGS.length);
  };

  const handlePrevSong = () => {
    setCurrentTime(0);
    setActiveSongIndex((prev) => (prev - 1 + SONGS.length) % SONGS.length);
  };

  const handleToggleFavorite = () => {
    const songId = activeSong.id;
    const newFavs = { ...favorites, [songId]: !favorites[songId] };
    setFavorites(newFavs);
    try {
      localStorage.setItem('apple_music_cloned_favorites', JSON.stringify(newFavs));
    } catch (e) {
      console.error('Error saving favorites:', e);
    }
  };

  const handleSelectSong = (index: number) => {
    setCurrentTime(0);
    setActiveSongIndex(index);
    setIsShowQueue(false);
  };

  return (
    <div id="main-app-container" className="relative w-screen h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-950 font-sans">
      {/* Dynamic 1:1 Cross-fading Scenery Background */}
      <InteractiveBackground imageUrl={activeSong.backgroundUrl} />

      {/* Header Info Overlay (very clean, hidden on compact layouts if needed) */}
      <div className="absolute top-6 left-6 z-40 hidden sm:flex items-center gap-3 bg-black/25 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-sm text-xs text-white/75 select-none">
        <Sparkles size={13} className="text-blue-400 animate-pulse" />
        <span className="font-semibold tracking-wide">visionOS Glass Player</span>
        <span className="w-1 h-1 bg-white/20 rounded-full" />
        <span className="text-white/50">1:1 Replica Clone</span>
      </div>

      {/* Guide Card (dismissable top right) */}
      {showGuide && (
        <motion.div
          id="guide-card"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="absolute top-6 right-6 z-40 max-w-[280px] bg-black/35 backdrop-blur-md border border-white/10 rounded-2xl p-3 text-xs text-white/80 shadow-lg select-none"
        >
          <div className="flex items-center justify-between font-bold mb-1.5 text-white">
            <span className="flex items-center gap-1.5">
              <Info size={13} className="text-blue-400" />
              Interactive Guide
            </span>
            <button 
              onClick={() => setShowGuide(false)} 
              className="hover:bg-white/10 rounded p-0.5 text-white/40 hover:text-white cursor-pointer"
            >
              <X size={12} />
            </button>
          </div>
          <p className="leading-relaxed text-white/60 mb-2">
            This high-fidelity prototype lets you switch layouts & songs matching the reference images perfectly.
          </p>
          <ul className="space-y-1 text-white/70">
            <li>• Click progress bar to <strong className="text-white">scrub/seek</strong></li>
            <li>• Click lyrics to <strong className="text-white">skip to line</strong></li>
            <li>• Change layouts using the <strong className="text-white">dock below</strong></li>
          </ul>
        </motion.div>
      )}

      {/* MAIN CONTAINER FOR WIDGETS */}
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <GlassPlayer
          song={activeSong}
          isPlaying={isPlaying}
          currentTime={currentTime}
          onPlayPause={handlePlayPause}
          onNext={handleNextSong}
          onPrev={handlePrevSong}
          onSeek={handleSeek}
          layout={layout}
          onToggleLayout={setLayout}
          isFavorited={!!favorites[activeSong.id]}
          onToggleFavorite={handleToggleFavorite}
          speed={speed}
          onSpeedChange={setSpeed}
          volume={volume}
          onVolumeChange={setVolume}
          isShowQueue={isShowQueue}
          onShowQueueToggle={() => setIsShowQueue(!isShowQueue)}
        />

        {/* Connected Compact Queue Selector Dropdown (Mini mode) */}
        {layout === 'mini' && (
          <AnimatePresence>
            {isShowQueue && (
              <motion.div
                id="mini-queue-dropdown"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 5, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="w-[380px] bg-slate-900/40 border border-white/10 backdrop-blur-3xl rounded-2xl p-2 shadow-xl flex flex-col gap-1 z-30 mt-2"
              >
                <div className="px-3 py-1.5 text-[10px] font-bold text-white/45 uppercase tracking-wider text-left">
                  Select Song
                </div>
                {SONGS.map((song, idx) => (
                  <button
                    key={song.id}
                    onClick={() => handleSelectSong(idx)}
                    className={`flex items-center gap-3 w-full p-2 rounded-xl text-left transition-all cursor-pointer ${
                      idx === activeSongIndex 
                        ? 'bg-white/12 text-white font-semibold' 
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <img 
                      src={song.coverUrl} 
                      alt={song.title} 
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold truncate uppercase">{song.title}</div>
                      <div className="text-[10px] text-white/40 truncate">{song.artist}</div>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* FLOATING VISIONOS CONTROL DOCK (Bottom Menu) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-1.5 bg-slate-900/45 backdrop-blur-2xl px-3 py-2 rounded-full border border-white/10 shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
          {/* Quick Track Switcher Pill */}
          <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-full border border-white/5 text-[11px] font-semibold text-white/80">
            <span className="text-white/40 pl-1">Playing:</span>
            <div className="flex items-center">
              {SONGS.map((song, idx) => (
                <button
                  key={song.id}
                  onClick={() => handleSelectSong(idx)}
                  className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold transition-all cursor-pointer ${
                    idx === activeSongIndex
                      ? 'bg-white/10 text-white border border-white/5'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  {song.title.split(' ')[0]} {/* Abbrev title */}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
