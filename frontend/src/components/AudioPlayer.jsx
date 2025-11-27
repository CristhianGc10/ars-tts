// src/components/AudioPlayer.jsx

import { useEffect, useRef, useState } from 'react';

function formatTime(seconds) {
    if (!isFinite(seconds)) return '0:00';
    const s = Math.floor(seconds % 60);
    const m = Math.floor(seconds / 60);
    const ss = s.toString().padStart(2, '0');
    return `${m}:${ss}`;
}

export function AudioPlayer({ src }) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleLoaded = () => {
            setDuration(audio.duration || 0);
        };
        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime || 0);
        };
        const handleEnded = () => {
            setIsPlaying(false);
            setCurrentTime(0);
        };

        audio.addEventListener('loadedmetadata', handleLoaded);
        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('loadedmetadata', handleLoaded);
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    useEffect(() => {
        // Si cambia el src, resetea estado
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
    }, [src]);

    const handlePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            audio
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        }
    };

    const handleSeek = (event) => {
        const audio = audioRef.current;
        if (!audio || !duration) return;
        const value = Number(event.target.value);
        const newTime = (value / 100) * duration;
        audio.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const progress =
        duration > 0
            ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
            : 0;

    return (
        <div className="audio-player">
            <audio ref={audioRef} src={src} style={{ display: 'none' }} />

            <div className="audio-main-row">
                <button
                    type="button"
                    className="audio-play-button"
                    onClick={handlePlayPause}
                >
                    {isPlaying ? '⏸' : '▶'}
                </button>

                <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={handleSeek}
                    className="audio-slider"
                />
            </div>

            <div className="audio-time-row">
                <span className="audio-time">{formatTime(currentTime)}</span>
                <span className="audio-time audio-time-total">
                    {formatTime(duration)}
                </span>
            </div>
        </div>
    );
}
