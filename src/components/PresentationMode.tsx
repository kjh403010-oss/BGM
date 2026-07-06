/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, MonitorPlay, X, LayoutGrid, Award, FileText } from 'lucide-react';
import { ReportSection, YouTubeVideo, SurveyQuestion, BGMTrack } from '../types';
import AudioSynthesizer from './AudioSynthesizer';
import SurveySection from './SurveySection';

interface PresentationModeProps {
  sections: ReportSection[];
  youtubeVideos: YouTubeVideo[];
  surveyQuestions: SurveyQuestion[];
  bgmTracks: BGMTrack[];
  selectedTrackId: string;
  onSelectTrack: (id: string) => void;
  onUpdateQuestionOptions: (questionId: string, optionIndex: number, newValue: number) => void;
  onResetSurvey: () => void;
  onClose: () => void;
}

export default function PresentationMode({
  sections,
  youtubeVideos,
  surveyQuestions,
  bgmTracks,
  selectedTrackId,
  onSelectTrack,
  onUpdateQuestionOptions,
  onResetSurvey,
  onClose,
}: PresentationModeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const totalSlides = sections.length + 1; // 1 Title Slide + 5 Section Slides

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  // Helper to get youtube embed code safely
  const getEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a] text-slate-200 flex flex-col justify-between select-none">
      
      {/* Presentation Header */}
      <header className="p-4 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <MonitorPlay className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              탐구 발표 자료 <span className="text-[10px] bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/60 font-medium">학술 탐구 보고서</span>
            </h2>
            <p className="text-[11px] text-slate-400">주제: 게임 BGM은 플레이어의 경험에 실질적 영향을 끼치는가?</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Slides selector */}
          <div className="hidden md:flex items-center gap-1 text-xs">
            {[...Array(totalSlides)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`w-7 h-7 rounded-lg font-mono flex items-center justify-center transition-all cursor-pointer ${
                  currentSlide === i
                    ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20 border border-indigo-500/40'
                    : 'bg-slate-900 hover:bg-slate-850 text-slate-400'
                }`}
              >
                {i}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 border border-transparent hover:border-rose-950 rounded-xl cursor-pointer transition-all ml-2"
            title="발표 종료 (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Slide Canvas */}
      <main className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-16 flex items-center justify-center relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="w-full max-w-5xl h-full flex items-center justify-center"
          >
            {/* Title Slide */}
            {currentSlide === 0 ? (
              <div className="text-center flex flex-col items-center justify-center gap-6 max-w-3xl">
                <span className="text-xs md:text-sm font-mono tracking-widest text-indigo-400 uppercase bg-indigo-950/30 border border-indigo-800/30 px-3 py-1 rounded-full flex items-center gap-1.5 animate-bounce">
                  <Award className="w-4 h-4 text-amber-400" /> 고등학교 주제 탐구 발표 (Subject Exploration)
                </span>
                
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight mt-2 font-sans">
                  게임 BGM은 플레이어의<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">경험에 실질적 영향을 끼치는가?</span>
                </h1>
                
                <div className="w-20 h-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full my-3" />
                
                <div className="flex flex-col gap-1.5 text-slate-400 text-xs md:text-sm">
                  <p className="font-semibold text-slate-300">탐구 분야: 컴퓨터 공학 및 인지 미디어 사운드 설계</p>
                  <p>발표 조: 사운드 탐구 1조 | 발표자: 김철수 (2학년 3반)</p>
                </div>

                <div className="mt-8 flex gap-3 text-xs bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-slate-400 items-center justify-center max-w-sm">
                  <span className="font-mono text-indigo-400 bg-indigo-950 border border-indigo-900 px-2 py-0.5 rounded font-semibold">TIP</span>
                  <span>키보드의 <b>방향키 (← , →)</b>나 <b>스페이스바</b>를 사용하여 편리하게 슬라이드를 넘길 수 있습니다.</span>
                </div>
              </div>
            ) : currentSlide === 1 ? (
              // Section 1: Overview
              <div className="w-full flex flex-col md:flex-row gap-8 items-stretch justify-center">
                <div className="flex-1 flex flex-col justify-center gap-4">
                  <span className="text-xs font-mono text-indigo-400 tracking-wider">SLIDE 01 / CHAPTER 1</span>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">{sections[0].title}</h2>
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed font-sans">{sections[0].subTitle}</p>
                  <div className="w-12 h-1 bg-indigo-500 rounded-full my-1" />
                  
                  <div className="flex flex-col gap-4 text-xs md:text-sm text-slate-400 leading-relaxed font-sans mt-2">
                    {sections[0].content.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                {/* Bullets List Panel */}
                <div className="w-full md:w-[320px] bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center gap-4 shadow-xl">
                  {sections[0].content.bullets?.map((bullet, idx) => (
                    <div key={idx} className="flex flex-col gap-1 text-left border-b border-slate-800 last:border-0 pb-3 last:pb-0">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        {bullet.title}
                      </span>
                      <p className="text-xs text-slate-400 leading-relaxed">{bullet.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : currentSlide === 2 ? (
              // Section 2: History & Live BGM Simulator
              <div className="w-full flex flex-col lg:flex-row gap-8 items-stretch justify-center">
                <div className="flex-1 flex flex-col justify-center gap-4">
                  <span className="text-xs font-mono text-indigo-400 tracking-wider">SLIDE 02 / CHAPTER 2</span>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">{sections[1].title}</h2>
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed">{sections[1].subTitle}</p>
                  <div className="w-12 h-1 bg-indigo-500 rounded-full my-1" />
                  
                  <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-sans">
                    {sections[1].content.paragraphs[0]}
                  </p>
                  <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-sans">
                    {sections[1].content.paragraphs[2]}
                  </p>

                  {/* YouTube Video Selection Embed for Slide */}
                  <div className="mt-2">
                    <h4 className="text-xs font-semibold text-slate-300 mb-2">대표 역사적 연출 영상 시청:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {youtubeVideos.slice(0, 2).map((video) => {
                        const embedUrl = getEmbedUrl(video.url);
                        return (
                          <div key={video.id} className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-xl transition-all flex flex-col justify-between gap-1.5">
                            <span className="text-[11px] font-bold text-slate-200 line-clamp-1">{video.title}</span>
                            {embedUrl ? (
                              <div className="aspect-video w-full rounded-md overflow-hidden bg-slate-950">
                                <iframe
                                  src={embedUrl}
                                  title={video.title}
                                  className="w-full h-full border-0"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                            ) : (
                              <span className="text-[10px] text-rose-400">잘못된 비디오 링크</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Embedded BGM Synthesizer Lab */}
                <div className="w-full lg:w-[400px] flex flex-col justify-center">
                  <AudioSynthesizer
                    tracks={bgmTracks}
                    selectedTrackId={selectedTrackId}
                    onSelectTrack={onSelectTrack}
                  />
                </div>
              </div>
            ) : currentSlide === 3 ? (
              // Section 3: Genre comparative analysis
              <div className="w-full flex flex-col lg:flex-row gap-8 items-stretch justify-center">
                <div className="flex-1 flex flex-col justify-center gap-4">
                  <span className="text-xs font-mono text-indigo-400 tracking-wider">SLIDE 03 / CHAPTER 3</span>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">{sections[2].title}</h2>
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed">{sections[2].subTitle}</p>
                  <div className="w-12 h-1 bg-indigo-500 rounded-full my-1" />
                  
                  <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-sans">
                    {sections[2].content.paragraphs[1]}
                  </p>

                  <div className="flex flex-col gap-2 text-xs text-slate-400 leading-relaxed font-sans mt-2">
                    {sections[2].content.bullets?.slice(0, 3).map((bullet, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-lg">
                        <strong className="text-indigo-300 font-semibold">{bullet.title}</strong>: {bullet.desc}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Genre Videos Embed */}
                <div className="w-full lg:w-[440px] flex flex-col justify-center gap-3">
                  <h4 className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    장르별 극적 연출 플레이 예시 감상 (YouTube)
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {youtubeVideos.slice(2, 4).map((video) => {
                      const embedUrl = getEmbedUrl(video.url);
                      return (
                        <div key={video.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex flex-col gap-2">
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-200">{video.title}</span>
                            <span className="text-[10px] text-slate-500 mt-0.5">{video.description}</span>
                          </div>
                          {embedUrl ? (
                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950">
                              <iframe
                                src={embedUrl}
                                title={video.title}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <span className="text-xs text-rose-400">비디오 링크 없음</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : currentSlide === 4 ? (
              // Section 4: Survey Results & Simulation
              <div className="w-full flex flex-col gap-4 justify-center">
                <div className="text-center max-w-2xl mx-auto mb-2">
                  <span className="text-xs font-mono text-indigo-400 tracking-wider">SLIDE 04 / CHAPTER 4</span>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mt-1">{sections[3].title}</h2>
                  <p className="text-xs md:text-sm text-slate-400 mt-1 leading-relaxed">
                    학생들의 이용 패턴과 실시간 주관적 몰입도를 계측한 데이터를 시각화한 결과입니다.
                  </p>
                </div>

                {/* Interactive Survey block inside slide */}
                <div className="max-w-4xl mx-auto w-full">
                  <SurveySection
                    questions={surveyQuestions}
                    onUpdateQuestionOptions={onUpdateQuestionOptions}
                    onResetSurvey={onResetSurvey}
                  />
                </div>
              </div>
            ) : (
              // Section 5: Conclusion & Future Task
              <div className="w-full flex flex-col md:flex-row gap-8 items-stretch justify-center">
                <div className="flex-1 flex flex-col justify-center gap-4">
                  <span className="text-xs font-mono text-indigo-400 tracking-wider">SLIDE 05 / CHAPTER 5</span>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">{sections[4].title}</h2>
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed">{sections[4].subTitle}</p>
                  <div className="w-12 h-1 bg-indigo-500 rounded-full my-1" />
                  
                  <div className="flex flex-col gap-4 text-xs md:text-sm text-slate-400 leading-relaxed font-sans mt-2">
                    {sections[4].content.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                {/* Bullets conclusion and recommendations */}
                <div className="w-full md:w-[360px] bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center gap-4 shadow-xl">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-xs font-bold text-slate-300">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    탐구 마무리 제언 요약
                  </div>
                  {sections[4].content.bullets?.map((bullet, idx) => (
                    <div key={idx} className="flex flex-col gap-1 text-left border-b border-slate-800/40 last:border-0 pb-3 last:pb-0">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        {bullet.title}
                      </span>
                      <p className="text-xs text-slate-400 leading-relaxed">{bullet.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Slide Navigation Footer */}
      <footer className="p-4 bg-slate-900/90 backdrop-blur-md border-t border-slate-800/80 flex items-center justify-between">
        <button
          onClick={handlePrev}
          disabled={currentSlide === 0}
          className="px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700/80 rounded-xl cursor-pointer text-xs flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> 이전 슬라이드
        </button>

        {/* Slides Page Number indicator */}
        <span className="text-xs font-mono text-slate-400">
          Slide <strong className="text-slate-100">{currentSlide + 1}</strong> of {totalSlides}
        </span>

        <button
          onClick={handleNext}
          disabled={currentSlide === totalSlides - 1}
          className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 rounded-xl cursor-pointer text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-600/15"
        >
          다음 슬라이드 <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

    </div>
  );
}
