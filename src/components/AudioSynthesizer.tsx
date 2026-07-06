/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Volume2, VolumeX, ShieldAlert, Sparkles, Heart, HelpCircle, Flame, Gamepad2, Info } from 'lucide-react';
import { BGMTrack } from '../types';

interface AudioSynthesizerProps {
  tracks: BGMTrack[];
  selectedTrackId: string;
  onSelectTrack: (id: string) => void;
}

export default function AudioSynthesizer({
  tracks,
  selectedTrackId,
  onSelectTrack,
}: AudioSynthesizerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [synthStatus, setSynthStatus] = useState<'idle' | 'running' | 'unsupported'>('idle');

  // Web Audio API refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);
  const beatCountRef = useRef(0);

  const currentTrack = tracks.find(t => t.id === selectedTrackId) || tracks[0];

  // Initialize Audio Context on click
  const initAudio = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) {
        setSynthStatus('unsupported');
        return false;
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtxClass();
        masterGainRef.current = audioCtxRef.current.createGain();
        masterGainRef.current.gain.value = isMuted ? 0 : volume;
        masterGainRef.current.connect(audioCtxRef.current.destination);
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      setSynthStatus('running');
      return true;
    } catch (e) {
      console.error('Audio initialization failed', e);
      setSynthStatus('unsupported');
      return false;
    }
  };

  const stopActiveNodes = () => {
    activeNodesRef.current.forEach(node => {
      try {
        (node as any).stop?.();
        node.disconnect();
      } catch (err) {
        // ignore
      }
    });
    activeNodesRef.current = [];
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      // Stop
      setIsPlaying(false);
      stopAudioLoop();
    } else {
      // Start
      const success = initAudio();
      if (success) {
        setIsPlaying(true);
        startAudioLoop();
      }
    }
  };

  // Adjust volume
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Adjust track on changes
  useEffect(() => {
    if (isPlaying) {
      stopActiveNodes();
      beatCountRef.current = 0;
    }
  }, [selectedTrackId]);

  const stopAudioLoop = () => {
    if (schedulerTimerRef.current) {
      clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    stopActiveNodes();
  };

  // Start Synthesis loop
  const startAudioLoop = () => {
    stopAudioLoop();
    beatCountRef.current = 0;

    // Scheduler ticks every 200ms
    schedulerTimerRef.current = window.setInterval(() => {
      if (!audioCtxRef.current || !masterGainRef.current) return;
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      const masterGain = masterGainRef.current;
      const now = ctx.currentTime;
      const beat = beatCountRef.current;

      const tempoBPM = currentTrack.tempo || 100;
      const beatDuration = 60 / tempoBPM; // duration of quarter note

      // Choose different sound presets based on track type
      const style = currentTrack.audioStyle;

      if (style === 'silent') {
        // Play nothing, pure silence simulation
        beatCountRef.current = (beat + 1) % 8;
        return;
      }

      if (style === 'adventure') {
        // Adventure Epic Fanfare: C -> G -> Am -> F
        // Chord roots: C3(130Hz), G2(98Hz), A2(110Hz), F2(87Hz)
        const roots = [130.81, 98.00, 110.00, 87.31];
        const chordIndex = Math.floor(beat / 4) % roots.length;
        const rootFreq = roots[chordIndex];

        // Synthesize a bass/pad backing chord
        if (beat % 4 === 0) {
          // Play root & fifth
          playTone(ctx, masterGain, rootFreq, 'triangle', 0.15, beatDuration * 3.5, now);
          playTone(ctx, masterGain, rootFreq * 1.5, 'triangle', 0.1, beatDuration * 3.5, now);
          playTone(ctx, masterGain, rootFreq * 2.0, 'sine', 0.1, beatDuration * 3.5, now);
        }

        // Heroic pentatonic melody on eighth notes
        const melodyPattern = [1, 1.25, 1.5, 1.66, 1.875, 2.0, 2.5, 3.0];
        const melodyStep = beat % 8;
        let melodyNote = rootFreq * 3.0; // standard oct higher

        // Heroic rhythm
        if (melodyStep === 0 || melodyStep === 2 || melodyStep === 3 || melodyStep === 5 || melodyStep === 6) {
          const multiplier = melodyPattern[(melodyStep * 3 + chordIndex) % melodyPattern.length];
          melodyNote = rootFreq * 2 * multiplier;
          playTone(ctx, masterGain, melodyNote, 'triangle', 0.12, beatDuration * 0.7, now, true);
        }
      } 
      
      else if (style === 'horror') {
        // Horror Dissonant Drone & Screeches
        // Low ominous drone (C1 32Hz, C#1 34Hz for intense beating dissonance)
        if (beat % 8 === 0) {
          playTone(ctx, masterGain, 32.70, 'sawtooth', 0.12, beatDuration * 7.5, now);
          playTone(ctx, masterGain, 34.65, 'sawtooth', 0.08, beatDuration * 7.5, now); // Dissonant semi-tone interval
        }

        // Random screeching horror strings
        if (Math.random() < 0.45) {
          const highNotes = [1200, 1250, 1310, 1500]; // Very high dissonant frequencies
          const freq = highNotes[Math.floor(Math.random() * highNotes.length)];
          // Sweeping vibrato or sudden burst
          const synthType = Math.random() > 0.5 ? 'sawtooth' : 'triangle';
          playTone(ctx, masterGain, freq, synthType, 0.04, beatDuration * 0.5, now, false, true);
        }

        // Suspicious low ping (dull heartbeat)
        if (beat % 2 === 0) {
          playTone(ctx, masterGain, 55.0, 'sine', 0.25, 0.2, now, true); // short thud
        }
      } 
      
      else if (style === 'peaceful') {
        // Peaceful Serene Harp (Sine arpeggios, gentle envelope)
        const roots = [146.83, 164.81, 196.00, 220.00]; // D3, E3, G3, A3
        const chordIndex = Math.floor(beat / 8) % roots.length;
        const rootFreq = roots[chordIndex];

        // Soft ambient base
        if (beat % 8 === 0) {
          playTone(ctx, masterGain, rootFreq, 'sine', 0.2, beatDuration * 7.8, now);
          playTone(ctx, masterGain, rootFreq * 1.5, 'sine', 0.1, beatDuration * 7.8, now);
        }

        // Serene delicate arpeggio
        const arpPattern = [1, 1.2, 1.5, 1.8, 2.0, 2.4, 3.0, 4.0];
        const noteIndex = beat % 8;
        const arpNote = rootFreq * arpPattern[noteIndex];
        
        // Gentle ping
        playTone(ctx, masterGain, arpNote, 'sine', 0.14, beatDuration * 1.5, now, false, false, true);
      } 
      
      else if (style === 'retro') {
        // Retro 8-bit platformer - fast square waves
        // Play rapid bouncy arpeggios (super mario style)
        // Progression: I - IV - V - I (C4, F4, G4, C4)
        const bases = [261.63, 349.23, 392.00, 261.63];
        const baseFreq = bases[Math.floor(beat / 4) % bases.length];
        
        // Jump melody pattern
        const retroMelody = [1, 1.25, 1.5, 1.875, 2.0, 1.5, 2.5, 1.25];
        const noteFactor = retroMelody[beat % retroMelody.length];
        
        // Crisp square wave sound with zero delay
        playTone(ctx, masterGain, baseFreq * noteFactor, 'square', 0.08, beatDuration * 0.45, now, true);
        
        // Retro snare/noise burst on 2 and 6
        if (beat % 4 === 2) {
          // Play a noise burst
          playNoiseBurst(ctx, masterGain, 0.04, 0.1, now);
        }
      }

      beatCountRef.current = (beat + 1) % 16;
    }, 220); // standard tick rate
  };

  // Sound generator helper
  const playTone = (
    ctx: AudioContext,
    destination: AudioNode,
    frequency: number,
    type: OscillatorType,
    gainVal: number,
    duration: number,
    startTime: number,
    isStaccato = false,
    hasPitchSlide = false,
    hasHarpEnvelope = false
  ) => {
    try {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, startTime);

      if (hasPitchSlide) {
        // Slide pitch upwards or downwards for spooky effect
        osc.frequency.exponentialRampToValueAtTime(frequency * 0.4, startTime + duration);
      }

      // Gain Envelope
      gainNode.gain.setValueAtTime(0.001, startTime);
      
      if (hasHarpEnvelope) {
        // slow rise, long slow fall
        gainNode.gain.linearRampToValueAtTime(gainVal, startTime + 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      } else if (isStaccato) {
        // instant rise, instant drop
        gainNode.gain.linearRampToValueAtTime(gainVal, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.02);
      } else {
        // sustain chord
        gainNode.gain.linearRampToValueAtTime(gainVal, startTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(gainVal * 0.8, startTime + duration - 0.1);
        gainNode.gain.linearRampToValueAtTime(0.001, startTime + duration);
      }

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(startTime);
      osc.stop(startTime + duration);

      activeNodesRef.current.push(osc);
      activeNodesRef.current.push(gainNode);

      // garbage collection after playing
      setTimeout(() => {
        activeNodesRef.current = activeNodesRef.current.filter(n => n !== osc && n !== gainNode);
        try {
          osc.disconnect();
          gainNode.disconnect();
        } catch(e) {}
      }, (duration + 1) * 1000);
    } catch (e) {
      // ignore errors during extreme rapid triggers
    }
  };

  // Noise generator for retro drums
  const playNoiseBurst = (ctx: AudioContext, destination: AudioNode, gainVal: number, duration: number, startTime: number) => {
    try {
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, startTime);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(gainVal, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(destination);

      noise.start(startTime);
      noise.stop(startTime + duration);

      activeNodesRef.current.push(noise);
      activeNodesRef.current.push(gainNode);
    } catch (e) {}
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopAudioLoop();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  // Visual helper for the current active theme
  const getThemeMeta = () => {
    switch (currentTrack.audioStyle) {
      case 'adventure':
        return {
          bg: 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300',
          accent: 'bg-emerald-500',
          icon: ShieldAlert,
          shadow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
          animation: "adventure-walk",
          sceneText: "용감한 성 기사가 안개 낀 용의 동굴을 향해 당차게 전진합니다! 웅장한 호른 소리가 기사의 발걸음을 더욱 단단하게 받쳐줍니다.",
          visuals: "⚔️🐉🏰🏃‍♂️🌲"
        };
      case 'horror':
        return {
          bg: 'bg-rose-950/40 border-rose-500/30 text-rose-300',
          accent: 'bg-rose-600',
          icon: Flame,
          shadow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',
          animation: "horror-shake",
          sceneText: "기사가 버려진 어두운 숲속 오두막에서 기괴한 괴물과 마주쳤습니다! 등 뒤를 서늘하게 비틀어버리는 불협화음이 공포감을 극대화합니다.",
          visuals: "👻🧟‍♂️🏚️🌒💀"
        };
      case 'peaceful':
        return {
          bg: 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300',
          accent: 'bg-cyan-500',
          icon: Heart,
          shadow: 'shadow-[0_0_20px_rgba(6,182,212,0.15)]',
          animation: "peaceful-float",
          sceneText: "기사가 무사히 퀘스트를 마치고 따뜻한 아궁이가 켜진 쉼터 마을로 귀환했습니다. 감미로운 하프 소리에 지친 몸과 마음이 녹아내립니다.",
          visuals: "🏡🌟🧚‍♀️🧙‍♂️💤"
        };
      case 'retro':
        return {
          bg: 'bg-amber-950/40 border-amber-500/30 text-amber-300',
          accent: 'bg-amber-500',
          icon: Sparkles,
          shadow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
          animation: "retro-bounce",
          sceneText: "8비트 도트 세상 속 귀여운 캐릭터가 장애물을 뛰어넘으며 코인을 수집합니다! 경쾌한 칩튠 소리에 손가락 리듬감이 저절로 살아납니다.",
          visuals: "👾🪙🧱🍄🚀"
        };
      case 'silent':
      default:
        return {
          bg: 'bg-slate-900 border-slate-700 text-slate-400',
          accent: 'bg-slate-600',
          icon: HelpCircle,
          shadow: 'shadow-none',
          animation: "static",
          sceneText: "음악과 어떠한 효과음도 흐르지 않는 완벽한 적막... 같은 그래픽인데도 불구하고 아무런 긴장감도, 모험의 설렘도 전혀 느껴지지 않는 극단적인 심심함을 직접 느껴보세요.",
          visuals: "⚪🧍‍♂️⬛🪵🌫️"
        };
    }
  };

  const themeMeta = getThemeMeta();

  return (
    <div className={`p-6 rounded-2xl border transition-all duration-500 ${themeMeta.bg} ${themeMeta.shadow} id-bgm-synthesizer`}>
      <div className="flex flex-col md:flex-row gap-6 items-stretch">
        
        {/* Interactive Visual Canvas Panel */}
        <div className="flex-1 min-h-[220px] bg-slate-950/80 rounded-xl p-4 flex flex-col justify-between border border-slate-800 relative overflow-hidden">
          {/* Neon Sound Wave background representation */}
          <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
            {isPlaying && currentTrack.audioStyle !== 'silent' && (
              <div className="flex items-center gap-1">
                {[...Array(16)].map((_, i) => (
                  <motion.div
                    key={i}
                    className={`w-1.5 rounded-full ${themeMeta.accent}`}
                    animate={{
                      height: [15, Math.random() * 90 + 20, 15],
                    }}
                    transition={{
                      duration: 0.8 + i * 0.05,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Canvas Title Header */}
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 z-10">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Gamepad2 className="w-3.5 h-3.5" /> BGM 실시간 반응 체감 시뮬레이터
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 font-mono">
              BPM {currentTrack.tempo}
            </span>
          </div>

          {/* Animated Interactive Scene */}
          <div className="my-6 flex flex-col items-center justify-center text-center z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTrack.audioStyle}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-4xl md:text-5xl tracking-widest mb-3 select-none flex items-center gap-2"
              >
                {isPlaying && currentTrack.audioStyle !== 'silent' ? (
                  // Custom animations per mood
                  currentTrack.audioStyle === 'adventure' ? (
                    <motion.div animate={{ x: [-5, 5, -5] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                      {themeMeta.visuals}
                    </motion.div>
                  ) : currentTrack.audioStyle === 'horror' ? (
                    <motion.div animate={{ rotate: [-3, 3, -3], scale: [0.98, 1.02, 0.98] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                      {themeMeta.visuals}
                    </motion.div>
                  ) : currentTrack.audioStyle === 'peaceful' ? (
                    <motion.div animate={{ y: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}>
                      {themeMeta.visuals}
                    </motion.div>
                  ) : (
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.4, ease: "easeOut" }}>
                      {themeMeta.visuals}
                    </motion.div>
                  )
                ) : (
                  <div className="opacity-40">{themeMeta.visuals}</div>
                )}
              </motion.div>
            </AnimatePresence>

            <p className="text-xs md:text-sm text-slate-300 px-4 max-w-md mt-1 leading-relaxed min-h-[48px] flex items-center justify-center">
              {themeMeta.sceneText}
            </p>
          </div>

          {/* Status Bar */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 z-10 bg-slate-900/60 p-2 rounded-lg border border-slate-800/40">
            <span className="flex items-center gap-1 font-mono">
              <Info className="w-3.5 h-3.5 text-sky-400" /> 
              {isPlaying ? '실시간 신시사이저 소리 재생 중' : 'BGM 실험실이 비활성화 상태입니다.'}
            </span>
            <span className="font-mono text-slate-400">
              {currentTrack.genre}
            </span>
          </div>

        </div>

        {/* Controls Panel */}
        <div className="w-full md:w-[280px] flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5 text-slate-200">
              연구주제 입증: 분위기 변경해보기
            </h3>

            {/* Track Selector buttons */}
            <div className="flex flex-col gap-2">
              {tracks.map((track) => {
                const isSelected = track.id === selectedTrackId;
                return (
                  <button
                    key={track.id}
                    onClick={() => onSelectTrack(track.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-all text-xs flex items-center justify-between group cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-500/50 text-indigo-200 font-semibold shadow-md shadow-indigo-950/40'
                        : 'bg-slate-950/40 border-slate-800/85 text-slate-400 hover:bg-slate-900/60 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium group-hover:text-white transition-colors">{track.name}</span>
                      <span className="text-[10px] text-slate-500">{track.genre}</span>
                    </div>
                    {isSelected && (
                      <span className="flex h-2 w-2 relative">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${themeMeta.accent}`}></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${themeMeta.accent}`}></span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Player Widget */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/60 flex flex-col gap-3">
            {synthStatus === 'unsupported' ? (
              <div className="text-xs text-rose-400 font-mono text-center">
                이 브라우저는 Web Audio API를 지원하지 않습니다.
              </div>
            ) : (
              <>
                {/* Active Switcher */}
                <button
                  onClick={handleTogglePlay}
                  className={`w-full py-2 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    isPlaying
                      ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-950/20'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/20'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" /> 소리 끄기 (실험실 중단)
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" /> BGM 실험실 활성화 (사운드 켜기)
                    </>
                  )}
                </button>

                {/* Master Volume Slider */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="text-slate-400 hover:text-white transition-colors p-1"
                    title={isMuted ? "음소거 해제" : "음소거"}
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <span className="text-[10px] font-mono text-slate-500 w-8 text-right">
                    {isMuted ? 'MUTE' : `${Math.round(volume * 100)}%`}
                  </span>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
