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

  // Determine premium vivid liquidColors based on active song for 100% Liquid Glass effect
  const getBlobColors = (songId: string) => {
    switch (songId) {
      case 'good-feelings':
        return {
          blob1: 'rgba(64, 96, 160, 0.45)',    // Rich slate periwinkle blue
          blob2: 'rgba(192, 160, 128, 0.45)',   // Sunset peach/rose gold
          blob3: 'rgba(32, 64, 128, 0.45)',     // Deep sunset navy
          blob4: 'rgba(128, 128, 160, 0.35)',   // Dusty slate lavender
        };
      case 'kill-bill':
        return {
          blob1: 'rgba(160, 192, 192, 0.45)',   // Sage green / pastel teal
          blob2: 'rgba(192, 192, 224, 0.45)',   // Soft cool lavender-grey
          blob3: 'rgba(32, 64, 96, 0.4)',       // Deep steel navy-grey
          blob4: 'rgba(0, 32, 64, 0.5)',        // Midnight navy
        };
      case 'drivers-license':
      default:
        return {
          blob1: 'rgba(160, 160, 192, 0.45)',   // Soft periwinkle lavender
          blob2: 'rgba(192, 160, 192, 0.42)',   // Dusty rose mauve
          blob3: 'rgba(160, 128, 160, 0.35)',   // Amethyst purple
          blob4: 'rgba(64, 32, 0, 0.45)',       // Earthy deep copper-brown shadow
        };
    }
  };

  const blobColors = getBlobColors(song.id);

  // Class strings based on active layout (width/height controlled strictly by motion inline styles to prevent conflicts)
  // Perfectly matches Apple glass specifications: bg-white/[0.06], inset top border, drop shadow layers
  let containerClasses = "relative overflow-hidden text-white select-none bg-white/[0.07] border border-white/12 border-t-white/25 border-l-white/20 border-r-white/5 border-b-black/15 backdrop-blur-[40px] shadow-[0_35px_80px_rgba(0,0,0,0.65),_inset_0_1px_0_rgba(255,255,255,0.12)]";

  if (layout === 'vertical') {
    containerClasses += " rounded-[36px] flex flex-row items-stretch";
  } else if (layout === 'lyrics') {
    containerClasses += " rounded-[36px] flex flex-row items-stretch";
  } else if (layout === 'mini') {
    containerClasses += " rounded-[24px] flex flex-row items-center";
  }

  return (
    <motion.div
      id="unified-player-card"
      animate={{ 
        width: layout === 'lyrics' ? 800 : layout === 'mini' ? 380 : 360,
        height: layout === 'mini' ? 76 : 610
      }}
      transition={{ type: 'spring', damping: 28, stiffness: 140 }}
      className={containerClasses}
    >
      {/* Self-contained 100% LiquidGlass Animation Keyframes */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fluid-liquid-1 {
          0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); }
          33% { transform: translate(45px, -60px) scale(1.25) rotate(120deg); }
          66% { transform: translate(-30px, 35px) scale(0.8) rotate(240deg); }
        }
        @keyframes fluid-liquid-2 {
          0%, 100% { transform: translate(0px, 0px) scale(1.15) rotate(180deg); }
          50% { transform: translate(-55px, 50px) scale(0.8) rotate(0deg); }
        }
        @keyframes fluid-liquid-3 {
          0%, 100% { transform: translate(0px, 0px) scale(0.85) rotate(270deg); }
          40% { transform: translate(60px, 40px) scale(1.2) rotate(90deg); }
        }
        @keyframes fluid-liquid-4 {
          0%, 100% { transform: translate(0px, 0px) scale(1.2) rotate(0deg); }
          60% { transform: translate(-45px, -45px) scale(0.9) rotate(180deg); }
        }
        @keyframes specular-shine {
          0% { transform: rotate(15deg) translateY(-20%) translateX(-10%); }
          50% { transform: rotate(15deg) translateY(-18%) translateX(-8%); }
          100% { transform: rotate(15deg) translateY(-20%) translateX(-10%); }
        }
      `}} />

      {/* SVG Liquid Goo Filter */}
      <svg className="absolute w-0 h-0 pointer-events-none" style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="liquid-glass-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="25" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 42 -15" result="goo" />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      {/* Dynamic Background Fluid Layer (100% LiquidGlass) */}
      <div 
        className="absolute inset-0 -z-20 overflow-hidden rounded-[inherit] pointer-events-none opacity-40 mix-blend-color-dodge"
        style={{ filter: 'url(#liquid-glass-goo)' }}
      >
        <div 
          className="absolute -top-1/4 -left-1/4 w-4/5 h-4/5 rounded-full filter blur-[15px] transition-all duration-1000" 
          style={{ 
            backgroundColor: blobColors.blob1,
            animation: 'fluid-liquid-1 14s infinite ease-in-out' 
          }} 
        />
        <div 
          className="absolute -bottom-1/4 -right-1/4 w-4/5 h-4/5 rounded-full filter blur-[15px] transition-all duration-1000" 
          style={{ 
            backgroundColor: blobColors.blob2,
            animation: 'fluid-liquid-2 18s infinite ease-in-out' 
          }} 
        />
        <div 
          className="absolute top-1/4 left-1/4 w-3/5 h-3/5 rounded-full filter blur-[15px] transition-all duration-1000" 
          style={{ 
            backgroundColor: blobColors.blob3,
            animation: 'fluid-liquid-3 12s infinite ease-in-out' 
          }} 
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-3/5 h-3/5 rounded-full filter blur-[15px] transition-all duration-1000" 
          style={{ 
            backgroundColor: blobColors.blob4,
            animation: 'fluid-liquid-4 16s infinite ease-in-out' 
          }} 
        />
      </div>

      {/* Specular Glossy Reflection overlay (curved physical look) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden -z-10 rounded-[inherit]">
        <div 
          className="absolute top-0 left-0 w-[200%] h-[200%] bg-gradient-to-b from-white/[0.08] via-white/[0.01] to-transparent pointer-events-none"
          style={{ 
            transform: 'rotate(15deg) translateY(-20%) translateX(-10%)',
            animation: 'specular-shine 10s infinite ease-in-out'
          }}
        />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      {/* Physical Micro-Grain / Tactile Frost Texture */}
      <div className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none mix-blend-overlay -z-10 rounded-[inherit] overflow-hidden">
        <svg width="100%" height="100%">
          <filter id="glass-micro-noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#glass-micro-noise)" />
        </svg>
      </div>

      {/* ========================================================= */}
      {/* 1. MINI LAYOUT */}
      {/* ========================================================= */}
      {layout === 'mini' && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="flex items-center justify-between w-full h-full px-4 relative"
        >
          {/* Left section: Cover Art + Text */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <motion.div 
              layoutId="album-art"
              className="w-11 h-11 rounded-xl overflow-hidden shadow-md flex-shrink-0 border border-white/10"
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
            
            <div className="flex flex-col min-w-0 text-left">
              <motion.h3 
                layoutId="song-title"
                className="text-[14px] font-bold tracking-tight text-white uppercase truncate font-sans"
              >
                {song.title}
              </motion.h3>
              <motion.p 
                layoutId="song-artist"
                className="text-[11px] font-semibold text-white/50 truncate flex items-center gap-1.5 mt-0.5"
              >
                <span>{song.artist}</span>
                <span className="inline-block w-1 h-1 bg-white/30 rounded-full" />
                <span className="text-[9px] font-bold text-white/45 tracking-wider uppercase">
                  {song.badge}
                </span>
              </motion.p>
            </div>
          </div>

          {/* Right section: Play/Pause, Next, Expand */}
          <div className="flex items-center gap-3 flex-shrink-0 pl-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onPlayPause}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white text-slate-950 shadow-md cursor-pointer hover:bg-white/90 transition-all"
            >
              {isPlaying ? (
                <Pause size={15} fill="currentColor" strokeWidth={1.5} />
              ) : (
                <Play size={15} fill="currentColor" className="ml-0.5" strokeWidth={1.5} />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onNext}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              title="Next Song"
            >
              <SkipForward size={16} fill="currentColor" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onToggleLayout('vertical')}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              title="Expand to Full Player"
            >
              <Maximize2 size={15} />
            </motion.button>
          </div>

          {/* Subtle CarPlay/Apple-style 2.5px progress bar at the very bottom edge */}
          <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/10 rounded-b-[24px] overflow-hidden">
            <div 
              className="h-full bg-white/75 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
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
              className={`relative w-full h-[320px] rounded-[24px] overflow-hidden group transition-all duration-700 ${
                isPlaying 
                  ? 'shadow-[0_30px_60px_rgba(0,0,0,0.65)] scale-[1.03]' 
                  : 'shadow-[0_15px_35px_rgba(0,0,0,0.4)] scale-95'
              }`}
            >
              <motion.img
                key={song.id}
                src={song.coverUrl}
                alt={song.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-[24px] select-none pointer-events-none"
                animate={{ scale: isPlaying ? 1.02 : 1 }}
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
                  <div className="absolute left-0 right-0 h-[4px] bg-white/20 rounded-full transition-all duration-300 group-hover:h-[6px]" />
                  <div 
                    className="absolute left-0 h-[4px] bg-white rounded-full transition-all duration-300 group-hover:h-[6px]"
                    style={{ width: `${progressPercent}%` }}
                  />
                  <motion.div 
                    className="absolute w-2.5 h-2.5 bg-white rounded-full shadow-lg"
                    style={{ left: `calc(${progressPercent}% - 5px)` }}
                    animate={{ scale: isHoveringProgress ? 1.5 : 0 }}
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
                        className={`transition-all duration-700 ease-out cursor-pointer text-left py-1.5 origin-left select-none text-[21px] font-bold font-sans tracking-tight leading-relaxed
                          ${isActive 
                            ? 'text-white scale-[1.04] opacity-100 filter blur-0 translate-x-0 font-extrabold drop-shadow-[0_4px_16px_rgba(255,255,255,0.2)]' 
                            : 'text-white/25 scale-[0.93] opacity-40 filter blur-[1px] hover:text-white/60 hover:opacity-80 hover:blur-0'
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
