import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  MoreHorizontal, 
  SkipBack, 
  Play, 
  Pause, 
  SkipForward, 
  Quote, 
  Laptop,
  Headphones,
  Speaker,
  Check,
  Volume1,
  Volume2,
  X,
  Plus,
  Minus,
  ListMusic,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { Song, PlayerLayout } from '../types';

interface GlassPlayerProps {
  song: Song;
  isPlaying: boolean;
  currentTime: number;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  layout: PlayerLayout;
  onToggleLayout: (layout: PlayerLayout) => void;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  isShowQueue: boolean;
  onShowQueueToggle: () => void;
}

export default function GlassPlayer({
  song,
  isPlaying,
  currentTime,
  onPlayPause,
  onNext,
  onPrev,
  onSeek,
  layout,
  onToggleLayout,
  isFavorited,
  onToggleFavorite,
  speed,
  onSpeedChange,
  volume,
  onVolumeChange,
  isShowQueue,
  onShowQueueToggle,
}: GlassPlayerProps) {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  const lyricLineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // State
  const [isHoveringProgress, setIsHoveringProgress] = useState(false);
  const [showDeviceMenu, setShowDeviceMenu] = useState(false);
  const [activeDevice, setActiveDevice] = useState('AirPods Max');

  const devices = [
    { name: 'AirPods Max', type: 'headphones', desc: 'Active Noise Cancelling' },
    { name: 'Apple Vision Pro', type: 'spatial', desc: 'Spatial Audio Enabled' },
    { name: 'MacBook Pro Speakers', type: 'laptop', desc: 'Built-in Audio' },
    { name: 'Living Room HomePod', type: 'speaker', desc: 'AirPlay Stereo Pair' },
  ];

  // Formatting utilities
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progressPercent = (currentTime / song.duration) * 100;

  // Handles
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickRatio = Math.max(0, Math.min(1, clickX / width));
    onSeek(clickRatio * song.duration);
  };

  const handleProgressDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickRatio = Math.max(0, Math.min(1, clickX / width));
    onSeek(clickRatio * song.duration);
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickRatio = Math.max(0, Math.min(1, clickX / width));
    onVolumeChange(clickRatio);
  };

  // Find active lyric index
  const activeLyricIndex = song.lyrics.reduce((acc, line, idx) => {
    if (currentTime >= line.time) {
      return idx;
    }
    return acc;
  }, 0);

  // Scroll active lyric into center
  useEffect(() => {
    if (layout === 'lyrics' && activeLyricIndex !== -1 && lyricLineRefs.current[activeLyricIndex] && lyricsContainerRef.current) {
      const activeElement = lyricLineRefs.current[activeLyricIndex];
      const container = lyricsContainerRef.current;

      const elementOffsetTop = activeElement.offsetTop;
      const elementHeight = activeElement.offsetHeight;
      const containerHeight = container.offsetHeight;

      container.scrollTo({
        top: elementOffsetTop - containerHeight / 2 + elementHeight / 2,
        behavior: 'smooth',
      });
    }
  }, [activeLyricIndex, layout]);

  // Adjust speed
  const increaseSpeed = () => {
    const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
    const currentIndex = speeds.indexOf(speed);
    if (currentIndex < speeds.length - 1) {
      onSpeedChange(speeds[currentIndex + 1]);
    }
  };

  const decreaseSpeed = () => {
    const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
    const currentIndex = speeds.indexOf(speed);
    if (currentIndex > 0) {
      onSpeedChange(speeds[currentIndex - 1]);
    }
  };

  // Class strings based on active layout (width/height controlled strictly by motion inline styles to prevent conflicts)
  let containerClasses = "relative overflow-hidden text-white select-none bg-slate-900/35 border border-white/10 backdrop-blur-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.6)]";

  if (layout === 'vertical') {
    containerClasses += " rounded-[36px] flex flex-row items-stretch";
  } else if (layout === 'lyrics') {
    containerClasses += " rounded-[36px] flex flex-row items-stretch";
  } else if (layout === 'mini') {
    containerClasses += " rounded-[28px] flex flex-col";
  }

  return (
    <motion.div
      id="unified-player-card"
      animate={{ 
        width: layout === 'lyrics' ? 800 : layout === 'mini' ? 380 : 360,
        height: layout === 'mini' ? 176 : 610
      }}
      transition={{ type: 'spring', damping: 28, stiffness: 140 }}
      className={containerClasses}
    >
      {/* Dynamic Background Glow representing the theme of the current song */}
      <div 
        className="absolute -inset-20 -z-20 opacity-25 mix-blend-color-dodge blur-[100px] pointer-events-none transition-all duration-1000"
        style={{ backgroundColor: song.themeColor }}
      />

      {/* ========================================================= */}
      {/* 1. MINI LAYOUT */}
      {/* ========================================================= */}
      {layout === 'mini' && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="flex flex-col justify-between w-full h-full p-5"
        >
          {/* Top Row: Mini Info */}
          <div className="flex items-center gap-3.5 w-full">
            <motion.div 
              layoutId="album-art"
              className="w-[52px] h-[52px] rounded-xl overflow-hidden shadow-md flex-shrink-0"
              animate={{ scale: isPlaying ? 1.04 : 0.96 }}
              transition={{ duration: 0.5 }}
            >
              <img 
                src={song.coverUrl} 
                alt={song.title} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            </motion.div>
            
            <div className="flex-1 min-w-0 pr-1">
              <motion.h3 
                layoutId="song-title"
                className="text-[15px] font-bold tracking-tight text-white uppercase truncate font-sans text-left"
              >
                {song.title}
              </motion.h3>
              <motion.p 
                layoutId="song-artist"
                className="text-[12px] font-medium text-white/55 truncate flex items-center gap-1.5 mt-0.5"
              >
                <span>{song.artist}</span>
                <span className="inline-block w-1 h-1 bg-white/40 rounded-full" />
                <span className="text-[10px] font-bold text-white/40 tracking-wider uppercase font-sans">
                  {song.badge}
                </span>
              </motion.p>
            </div>

            {isPlaying && (
              <div className="flex items-end gap-0.5 h-3.5 pr-2">
                <span className="w-[2px] bg-white rounded-full animate-[bounce_0.8s_infinite_100ms]" style={{ height: '40%' }} />
                <span className="w-[2px] bg-white rounded-full animate-[bounce_0.8s_infinite_300ms]" style={{ height: '100%' }} />
                <span className="w-[2px] bg-white rounded-full animate-[bounce_0.8s_infinite_200ms]" style={{ height: '60%' }} />
              </div>
            )}
          </div>

          {/* Middle Row: Progress Slider */}
          <div className="flex items-center gap-2 text-[10px] font-bold text-white/50 font-mono tracking-wider">
            <span className="w-8 text-right">{formatTime(currentTime)}</span>
            <div 
              ref={progressBarRef}
              onClick={handleProgressClick}
              onMouseMove={handleProgressDrag}
              onMouseEnter={() => setIsHoveringProgress(true)}
              onMouseLeave={() => setIsHoveringProgress(false)}
              className="relative flex-1 h-4 flex items-center cursor-pointer group"
            >
              <div className="absolute left-0 right-0 h-[4px] bg-white/12 rounded-full" />
              <div 
                className="absolute left-0 h-[4px] bg-white/80 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
              <motion.div 
                className="absolute w-[8px] h-[8px] bg-white rounded-full shadow-sm"
                style={{ left: `calc(${progressPercent}% - 4px)` }}
                animate={{ scale: isHoveringProgress ? 1.4 : 0 }}
                transition={{ duration: 0.15 }}
              />
            </div>
            <span className="w-8 text-left">{formatTime(song.duration)}</span>
          </div>

          {/* Bottom Row: Compact Controls */}
          <div className="flex items-center justify-between mt-1 px-1">
            <div className="flex items-center gap-1.5">
              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={onToggleFavorite}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isFavorited ? 'text-yellow-300 bg-white/10' : 'text-white/60 hover:text-white'
                }`}
                title="Favorite"
              >
                <Star size={15} fill={isFavorited ? "currentColor" : "none"} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={() => onToggleLayout('vertical')}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
                title="Expand to Full Player"
              >
                <Maximize2 size={15} />
              </motion.button>
            </div>

            <div className="flex items-center gap-5">
              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={onPrev}
                className="text-white/70 hover:text-white p-1 cursor-pointer"
              >
                <SkipBack size={18} fill="currentColor" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onPlayPause}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white text-slate-900 shadow-sm cursor-pointer"
              >
                {isPlaying ? (
                  <Pause size={16} fill="currentColor" strokeWidth={1} />
                ) : (
                  <Play size={16} fill="currentColor" className="ml-0.5" strokeWidth={1} />
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={onNext}
                className="text-white/70 hover:text-white p-1 cursor-pointer"
              >
                <SkipForward size={18} fill="currentColor" />
              </motion.button>
            </div>

            <motion.button
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.88 }}
              onClick={onShowQueueToggle}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isShowQueue ? 'text-white bg-white/12' : 'text-white/60 hover:text-white'
              }`}
            >
              <ListMusic size={16} />
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* 2. VERTICAL & LYRICS EXPANDED LAYOUT */}
      {/* ========================================================= */}
      {layout !== 'mini' && (
        <>
          {/* LEFT PLAYER PANEL (Vertical Control Card) */}
          <div className="w-[360px] h-full p-7 flex flex-col justify-between flex-shrink-0 relative">
            {/* Main Cover Art */}
            <motion.div 
              layoutId="album-art"
              className="relative w-full h-[320px] rounded-[24px] overflow-hidden group shadow-lg"
            >
              <motion.img
                key={song.id}
                src={song.coverUrl}
                alt={song.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-[24px] select-none pointer-events-none"
                animate={{ scale: isPlaying ? 1.02 : 0.98 }}
                transition={{ duration: 0.8 }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/40 pointer-events-none" />
            </motion.div>

            {/* Meta Info Section */}
            <div className="flex flex-col gap-5 mt-4">
              <div className="flex items-center justify-between w-full">
                <div className="flex-1 min-w-0 pr-4 text-left">
                  <motion.h2 
                    layoutId="song-title"
                    className="text-xl font-bold tracking-tight text-white uppercase truncate font-sans"
                  >
                    {song.title}
                  </motion.h2>
                  <motion.p 
                    layoutId="song-artist"
                    className="text-[14px] font-medium text-white/60 truncate mt-0.5 font-sans"
                  >
                    {song.artist}
                  </motion.p>
                </div>

                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <motion.button
                    whileHover={{ scale: 1.06, backgroundColor: 'rgba(255, 255, 255, 0.18)' }}
                    whileTap={{ scale: 0.94 }}
                    onClick={onToggleFavorite}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors border border-white/5 cursor-pointer ${
                      isFavorited ? 'bg-white/20 text-yellow-300' : 'bg-white/8 text-white/80'
                    }`}
                  >
                    <Star size={17} fill={isFavorited ? "currentColor" : "none"} />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.06, backgroundColor: 'rgba(255, 255, 255, 0.18)' }}
                    whileTap={{ scale: 0.94 }}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-white/8 text-white/80 border border-white/5 cursor-pointer"
                  >
                    <MoreHorizontal size={17} />
                  </motion.button>
                </div>
              </div>

              {/* Progress Track */}
              <div className="flex flex-col gap-2">
                <div 
                  ref={progressBarRef}
                  onClick={handleProgressClick}
                  onMouseMove={handleProgressDrag}
                  onMouseEnter={() => setIsHoveringProgress(true)}
                  onMouseLeave={() => setIsHoveringProgress(false)}
                  className="relative h-6 flex items-center cursor-pointer group"
                >
                  <div className="absolute left-0 right-0 h-[5px] bg-white/15 rounded-full" />
                  <div 
                    className="absolute left-0 h-[5px] bg-white rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                  <motion.div 
                    className="absolute w-[10px] h-[10px] bg-white rounded-full shadow-md"
                    style={{ left: `calc(${progressPercent}% - 5px)` }}
                    animate={{ scale: isHoveringProgress ? 1.4 : 0 }}
                    transition={{ duration: 0.15 }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-white/50 tracking-wider font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 border border-white/10 rounded-md font-sans text-[10px] font-bold tracking-wide uppercase text-white/70">
                    {song.badge === 'Dolby Atmos' ? 'Dolby Atmos' : 'Lossless'}
                  </div>
                  <span>{formatTime(song.duration)}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-9 mt-1 mb-2">
              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={onPrev}
                className="p-2 text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <SkipBack size={26} fill="currentColor" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onPlayPause}
                className="w-16 h-16 rounded-full flex items-center justify-center bg-white text-slate-950 shadow-md cursor-pointer"
              >
                {isPlaying ? (
                  <Pause size={28} fill="currentColor" strokeWidth={1} />
                ) : (
                  <Play size={28} fill="currentColor" className="ml-1" strokeWidth={1} />
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.88 }}
                onClick={onNext}
                className="p-2 text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <SkipForward size={26} fill="currentColor" />
              </motion.button>
            </div>

            {/* Bottom Bar */}
            <div className="relative flex items-center justify-between pt-4 border-t border-white/8 mt-1 px-1">
              <AnimatePresence>
                {showDeviceMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.9 }}
                    animate={{ opacity: 1, y: -10, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.9 }}
                    className="absolute bottom-14 right-0 w-[240px] bg-slate-900/90 border border-white/12 backdrop-blur-2xl rounded-2xl p-2.5 shadow-2xl z-30 text-left flex flex-col gap-1"
                  >
                    <div className="px-2.5 py-1 text-[10px] font-bold text-white/40 uppercase tracking-wider">
                      Output Devices
                    </div>
                    {devices.map((dev) => {
                      const isActive = activeDevice === dev.name;
                      return (
                        <button
                          key={dev.name}
                          onClick={() => {
                            setActiveDevice(dev.name);
                            setShowDeviceMenu(false);
                          }}
                          className={`flex items-center gap-3 w-full p-2 rounded-xl text-left transition-all cursor-pointer ${
                            isActive ? 'bg-white/10 text-white font-semibold' : 'text-white/60 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <div className="text-white/80">
                            {dev.type === 'headphones' && <Headphones size={14} />}
                            {dev.type === 'spatial' && <Headphones size={14} className="text-blue-400" />}
                            {dev.type === 'laptop' && <Laptop size={14} />}
                            {dev.type === 'speaker' && <Speaker size={14} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] truncate">{dev.name}</div>
                            <div className="text-[9px] text-white/40 truncate">{dev.desc}</div>
                          </div>
                          {isActive && <Check size={12} className="text-blue-400" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => onToggleLayout(layout === 'lyrics' ? 'vertical' : 'lyrics')}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  layout === 'lyrics' ? 'text-blue-400 bg-white/10' : 'text-white/45 hover:text-white/80'
                }`}
                title="Toggle Synced Lyrics Panel"
              >
                <Quote size={20} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => onToggleLayout('mini')}
                className="p-2 rounded-xl text-white/45 hover:text-white/80 cursor-pointer"
                title="Switch to Mini Widget"
              >
                <Minimize2 size={20} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setShowDeviceMenu(!showDeviceMenu)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  showDeviceMenu ? 'text-white bg-white/12' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {activeDevice === 'AirPods Max' || activeDevice === 'Apple Vision Pro' ? (
                  <Headphones size={20} />
                ) : activeDevice === 'Living Room HomePod' ? (
                  <Speaker size={20} />
                ) : (
                  <Laptop size={20} />
                )}
              </motion.button>
            </div>
          </div>

          {/* SLIDING LYRICS DRAWER PANEL */}
          <AnimatePresence>
            {layout === 'lyrics' && (
              <motion.div
                key="lyrics-drawer"
                initial={{ width: 0, opacity: 0, x: 30 }}
                animate={{ width: 440, opacity: 1, x: 0 }}
                exit={{ width: 0, opacity: 0, x: 30 }}
                transition={{ type: 'spring', damping: 26, stiffness: 130 }}
                className="h-full flex flex-col justify-between p-7 bg-black/15 border-l border-white/5 overflow-hidden flex-shrink-0 w-[440px] text-left relative"
              >
                {/* Synced Lyrics Scrollable Container */}
                <div 
                  ref={lyricsContainerRef}
                  className="flex-1 overflow-y-auto pr-2 flex flex-col gap-6 scrollbar-none pb-24 pt-20"
                  style={{ 
                    maskImage: 'linear-gradient(to bottom, transparent 0%, white 15%, white 85%, transparent 100%)', 
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, white 15%, white 85%, transparent 100%)' 
                  }}
                >
                  {song.lyrics.map((line, idx) => {
                    const isActive = idx === activeLyricIndex;
                    return (
                      <div
                        key={idx}
                        ref={el => lyricLineRefs.current[idx] = el}
                        onClick={() => onSeek(line.time)}
                        className={`transition-all duration-700 ease-out cursor-pointer text-left py-1 origin-left select-none text-[21px] font-bold font-sans tracking-tight leading-relaxed
                          ${isActive 
                            ? 'text-white scale-100 opacity-100 filter blur-0 translate-x-0' 
                            : 'text-white/30 scale-[0.96] opacity-65 filter blur-[0.4px] hover:text-white/60 hover:opacity-90'
                          }`}
                      >
                        {line.text}
                      </div>
                    );
                  })}
                </div>

                {/* Drawer Footer Controls */}
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                  {/* Close Lyrics Panel */}
                  <motion.button
                    whileHover={{ scale: 1.08, backgroundColor: 'rgba(255, 255, 255, 0.16)' }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => onToggleLayout('vertical')}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-white/8 text-white border border-white/5 shadow-sm cursor-pointer"
                    title="Collapse Lyrics"
                  >
                    <X size={16} />
                  </motion.button>

                  {/* Playback speed slider button */}
                  <div className="flex items-center gap-3 bg-white/8 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/5 shadow-md text-[11px] font-bold text-white/90">
                    <button 
                      onClick={decreaseSpeed}
                      className="p-1 text-white/50 hover:text-white cursor-pointer"
                    >
                      <Minus size={12} className="stroke-[2.5px]" />
                    </button>
                    <span className="min-w-[70px] text-center font-mono">
                      Speed {speed.toFixed(2)}x
                    </span>
                    <button 
                      onClick={increaseSpeed}
                      className="p-1 text-white/50 hover:text-white cursor-pointer"
                    >
                      <Plus size={12} className="stroke-[2.5px]" />
                    </button>
                  </div>

                  {/* Volume slider proxy inside drawer */}
                  <div className="flex items-center gap-2 bg-white/8 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 shadow-md">
                    <Volume1 size={13} className="text-white/50" />
                    <div 
                      onClick={handleVolumeClick}
                      className="relative w-16 h-3 flex items-center cursor-pointer group"
                    >
                      <div className="absolute left-0 right-0 h-[3px] bg-white/20 rounded-full" />
                      <div 
                        className="absolute left-0 h-[3px] bg-white/80 rounded-full"
                        style={{ width: `${volume * 100}%` }}
                      />
                    </div>
                    <Volume2 size={13} className="text-white/50" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}
