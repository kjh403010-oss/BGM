/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  MonitorPlay, 
  Printer, 
  RotateCcw, 
  Sparkles, 
  Compass, 
  TrendingUp, 
  ListOrdered, 
  BookOpen, 
  ChevronRight, 
  PenTool, 
  Check, 
  X, 
  AlertCircle, 
  ArrowRight, 
  HelpCircle,
  MessageSquare,
  Sparkle
} from 'lucide-react';
import { ReportSection, YouTubeVideo, SurveyQuestion, BGMTrack } from './types';
import { 
  initialSections, 
  initialYouTubeVideos, 
  initialSurveyQuestions, 
  initialBGMTracks 
} from './data/reportData';
import AudioSynthesizer from './components/AudioSynthesizer';
import SurveySection from './components/SurveySection';
import YouTubeManager from './components/YouTubeManager';
import PresentationMode from './components/PresentationMode';

export default function App() {
  // State for report sections (editable)
  const [sections, setSections] = useState<ReportSection[]>(initialSections);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>(initialYouTubeVideos);
  const [surveyQuestions, setSurveyQuestions] = useState<SurveyQuestion[]>(initialSurveyQuestions);
  const [bgmTracks] = useState<BGMTrack[]>(initialBGMTracks);

  // General App State
  const [selectedSectionId, setSelectedSectionId] = useState<number>(1);
  const [selectedTrackId, setSelectedTrackId] = useState<string>('track-1');
  const [viewMode, setViewMode] = useState<'reader' | 'presentation'>('reader');
  
  // Section Editing state
  const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
  const [editParagraphs, setEditParagraphs] = useState<string[]>([]);
  
  // AI Assistant panel state
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [aiTargetSection, setAiTargetSection] = useState<number>(1);
  const [aiAction, setAiAction] = useState<'expand' | 'critique' | 'survey-ideas' | 'custom'>('expand');
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiError, setAiError] = useState('');

  // Handle section text edits
  const handleStartEdit = (section: ReportSection) => {
    setEditingSectionId(section.id);
    setEditParagraphs([...section.content.paragraphs]);
  };

  const handleParagraphChange = (index: number, text: string) => {
    const updated = [...editParagraphs];
    updated[index] = text;
    setEditParagraphs(updated);
  };

  const handleSaveSectionEdits = (id: number) => {
    setSections(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          content: {
            ...s.content,
            paragraphs: editParagraphs
          }
        };
      }
      return s;
    }));
    setEditingSectionId(null);
  };

  // Update specific survey values
  const handleUpdateSurveyOption = (questionId: string, optionIndex: number, newValue: number) => {
    setSurveyQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        const updatedOptions = [...q.options];
        updatedOptions[optionIndex] = {
          ...updatedOptions[optionIndex],
          value: newValue
        };
        return {
          ...q,
          options: updatedOptions
        };
      }
      return q;
    }));
  };

  const handleResetSurvey = () => {
    setSurveyQuestions(initialSurveyQuestions);
  };

  // Update YouTube Video link
  const handleUpdateVideo = (id: string, updatedFields: Partial<YouTubeVideo>) => {
    setYoutubeVideos(prev => prev.map(v => {
      if (v.id === id) {
        return { ...v, ...updatedFields };
      }
      return v;
    }));
  };

  // Reset all report content to initial baseline
  const handleResetAll = () => {
    if (window.confirm("모든 보고서 수정 사항, 유튜브 영상 정보, 설문 수치가 초기 상태로 초기화됩니다. 진행하시겠습니까?")) {
      setSections(initialSections);
      setYoutubeVideos(initialYouTubeVideos);
      setSurveyQuestions(initialSurveyQuestions);
      setSelectedSectionId(1);
      setSelectedTrackId('track-1');
      setAiResult('');
      setAiError('');
    }
  };

  // Trigger Gemini API Server-side assistant
  const handleCallAiAssistant = async () => {
    const targetSec = sections.find(s => s.id === aiTargetSection);
    if (!targetSec) return;

    setAiLoading(true);
    setAiResult('');
    setAiError('');

    try {
      const response = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: aiAction,
          currentText: targetSec.content.paragraphs.join('\n\n'),
          sectionTitle: targetSec.title,
          customPrompt: aiAction === 'custom' ? customPrompt : undefined
        })
      });

      const data = await response.json();
      if (response.ok) {
        setAiResult(data.result);
      } else {
        setAiError(data.error || "AI 도우미 응답 중 오류가 발생했습니다.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError("서버와의 연결 상태를 확인해주세요. GEMINI_API_KEY가 올바르게 설정되었는지 세팅을 점검해주세요.");
    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI expanded draft back to the report
  const handleApplyAiResult = () => {
    if (!aiResult) return;
    
    // Split result into paragraphs
    const paragraphs = aiResult
      .split('\n\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    if (paragraphs.length === 0) return;

    setSections(prev => prev.map(s => {
      if (s.id === aiTargetSection) {
        return {
          ...s,
          content: {
            ...s.content,
            paragraphs: paragraphs
          }
        };
      }
      return s;
    }));

    setIsAiPanelOpen(false);
    setAiResult('');
    // Scroll to the updated section
    setSelectedSectionId(aiTargetSection);
    const element = document.getElementById(`section-${aiTargetSection}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Browser Print trigger (PDF generation)
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* 1. App Navigation & Branding Header */}
      <header className="sticky top-0 z-30 bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800 px-4 md:px-8 py-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <BookOpen className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">학술 탐구 보고서 | High School Research</p>
              <span className="text-[10px] bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-mono px-1.5 py-0.5 rounded">
                소논문
              </span>
            </div>
            <h1 className="text-sm font-extrabold text-white tracking-tight mt-0.5">게임 BGM은 플레이어의 경험에 실질적 영향을 끼치는가?</h1>
          </div>
        </div>

        {/* High School Meta info */}
        <div className="hidden lg:flex items-center gap-5 text-right text-xs text-slate-400 bg-slate-900/60 px-4 py-1.5 rounded-xl border border-slate-800/80">
          <div>
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">탐구 주체</span>
            <span className="text-slate-300 font-medium">김철수 (2학년 3반)</span>
          </div>
          <div className="w-[1px] h-6 bg-slate-800" />
          <div>
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">지도 교사</span>
            <span className="text-slate-300 font-medium">박지성 선생님</span>
          </div>
        </div>

        {/* Global Nav actions */}
        <div className="flex items-center justify-between md:justify-end gap-2.5">
          {/* Mode Switcher */}
          <div className="bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setViewMode('reader')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === 'reader'
                  ? 'bg-slate-800 text-slate-100 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" /> 보고서 보기
            </button>
            <button
              onClick={() => setViewMode('presentation')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === 'presentation'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MonitorPlay className="w-3.5 h-3.5" /> 발표 슬라이드 모드
            </button>
          </div>

          <div className="h-6 w-[1px] bg-slate-800 hidden sm:block" />

          {/* Action buttons */}
          <button
            onClick={handlePrint}
            className="hidden sm:flex px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-semibold items-center gap-1.5 cursor-pointer text-slate-300 transition-all"
            title="교사 제출용 깔끔한 레이아웃으로 인쇄/PDF 저장"
          >
            <Printer className="w-3.5 h-3.5" /> 인쇄/PDF
          </button>

          <button
            onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all border ${
              isAiPanelOpen 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> AI 보고서 도우미
          </button>

          <button
            onClick={handleResetAll}
            className="p-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-rose-400 cursor-pointer transition-all"
            title="모든 보고서 수정사항 리셋"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      {viewMode === 'presentation' ? (
        // Full Slide Presentation Overlay
        <PresentationMode
          sections={sections}
          youtubeVideos={youtubeVideos}
          surveyQuestions={surveyQuestions}
          bgmTracks={bgmTracks}
          selectedTrackId={selectedTrackId}
          onSelectTrack={setSelectedTrackId}
          onUpdateQuestionOptions={handleUpdateSurveyOption}
          onResetSurvey={handleResetSurvey}
          onClose={() => setViewMode('reader')}
        />
      ) : (
        // Elegant E-Journal / Academic Report View
        <div className="max-w-[1400px] mx-auto px-4 py-8 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8 print:block print:p-0">
          
          {/* Report Sidebar Navigation Index (Left) */}
          <aside className="lg:col-span-1 flex flex-col gap-4 print:hidden">
            <div className="sticky top-24 bg-slate-800/40 p-4.5 rounded-2xl border border-slate-700/50 flex flex-col gap-3 shadow-xl backdrop-blur-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-1 flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-indigo-400" /> 탐구 보고서 목차
              </h3>

              <div className="flex flex-col gap-1.5">
                {sections.map((section) => {
                  const isActive = selectedSectionId === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => {
                        setSelectedSectionId(section.id);
                        const el = document.getElementById(`section-${section.id}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`w-full text-left px-3.5 py-3 rounded-xl text-xs transition-all flex items-center justify-between border cursor-pointer ${
                        isActive
                          ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300 font-semibold shadow-md shadow-indigo-950/40'
                          : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate pr-1">{section.title}</span>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'translate-x-0.5 text-indigo-400' : 'opacity-20'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Quick links */}
              <div className="border-t border-slate-800 mt-3 pt-3 flex flex-col gap-2">
                <a 
                  href="#yt-manager"
                  className="text-[11px] text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-950 flex items-center gap-1.5 transition-all"
                >
                  📺 유튜브 동영상 관리
                </a>
                <a 
                  href="#bgm-lab-anchor"
                  className="text-[11px] text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-950 flex items-center gap-1.5 transition-all"
                >
                  🎵 실시간 BGM 체험실
                </a>
                <button
                  onClick={() => setViewMode('presentation')}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 bg-indigo-950/40 border border-indigo-900/60 px-2.5 py-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-2 font-medium"
                >
                  <MonitorPlay className="w-3.5 h-3.5" /> 발표용 슬라이드 시작
                </button>
              </div>
            </div>
          </aside>

          {/* Report Paper Area (Middle & Right) */}
          <div className="lg:col-span-3 flex flex-col gap-12 print:w-full print:p-0">
            
            {/* Cover Title for print view */}
            <div className="hidden print:flex flex-col items-center justify-center text-center py-16 border-b-2 border-double border-slate-300 text-black">
              <h1 className="text-3xl font-extrabold tracking-tight">고등학교 주제 탐구 보고서</h1>
              <h2 className="text-2xl font-bold mt-4">게임의 BGM은 게임 플레이에 어떤 영향을 끼치는가?</h2>
              <div className="w-16 h-0.5 bg-black my-6" />
              <div className="text-sm space-y-1">
                <p>제출자: 고등학교 주제 탐구 학생</p>
                <p>소속: 탐구 동아리 사운드 연구 소조</p>
                <p>제출일: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Render chapters 1 to 5 */}
            {sections.map((section) => {
              const isEditing = editingSectionId === section.id;
              
              return (
                <section
                  key={section.id}
                  id={`section-${section.id}`}
                  className="bg-slate-900/30 rounded-3xl border border-slate-800/80 p-6 md:p-8 flex flex-col gap-5 relative group print:bg-white print:border-0 print:p-0 print:text-black print:text-sm"
                >
                  {/* Edit Section trigger (only when not editing) */}
                  {!isEditing && (
                    <button
                      onClick={() => handleStartEdit(section)}
                      className="absolute right-6 top-6 opacity-0 group-hover:opacity-100 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1 print:hidden"
                    >
                      <PenTool className="w-3 h-3" /> 수정하기
                    </button>
                  )}

                  {/* Section Title Header */}
                  <div>
                    <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-bold print:hidden">
                      CHAPTER 0{section.id}
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight mt-1 print:text-black print:text-lg">
                      {section.title}
                    </h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1 leading-relaxed font-sans font-medium print:text-slate-600">
                      {section.subTitle}
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="h-[1px] bg-slate-800/80 w-full print:bg-slate-300 print:my-2" />

                  {/* Editing block or paragraph text display */}
                  {isEditing ? (
                    <div className="flex flex-col gap-4">
                      <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                        <PenTool className="w-3.5 h-3.5" /> 문단 텍스트 편집 중
                      </span>

                      {editParagraphs.map((paragraph, pIdx) => (
                        <div key={pIdx} className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">문단 {pIdx + 1}</label>
                          <textarea
                            value={paragraph}
                            onChange={(e) => handleParagraphChange(pIdx, e.target.value)}
                            rows={4}
                            className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
                          />
                        </div>
                      ))}

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleSaveSectionEdits(section.id)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/15"
                        >
                          <Check className="w-3.5 h-3.5" /> 수정 사항 저장
                        </button>
                        <button
                          onClick={() => setEditingSectionId(null)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs cursor-pointer"
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display text
                    <div className="flex flex-col gap-4 text-xs md:text-sm text-slate-300 leading-relaxed font-sans print:text-black">
                      {section.content.paragraphs.map((p, idx) => (
                        <p key={idx} className="indent-2">{p}</p>
                      ))}
                    </div>
                  )}

                  {/* Bullets outline rendering if present */}
                  {section.content.bullets && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 p-5 rounded-2xl border border-slate-800/40 print:bg-slate-50 print:border-slate-300 print:text-black">
                      {section.content.bullets.map((bullet, idx) => (
                        <div key={idx} className="flex flex-col gap-1 text-left">
                          <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 print:text-black">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 print:bg-black" />
                            {bullet.title}
                          </span>
                          <p className="text-xs text-slate-400 leading-relaxed print:text-slate-700">{bullet.desc}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Section 2: Embed the Sound Synth experiment */}
                  {section.id === 2 && (
                    <div id="bgm-lab-anchor" className="mt-4 print:hidden">
                      <div className="mb-4">
                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                          [실험실 연계] 소리 분위기 체감 코너
                        </h4>
                        <p className="text-xs text-slate-400">
                          아래 실시간 재생 패널을 활성화한 뒤, 다른 음원 테마를 눌러보고 성에 진입하는 동일한 상황에서도 플레이어가 체감하는 감정이 얼마나 달라지는지 귀로 확인해보세요.
                        </p>
                      </div>
                      <AudioSynthesizer
                        tracks={bgmTracks}
                        selectedTrackId={selectedTrackId}
                        onSelectTrack={setSelectedTrackId}
                      />
                    </div>
                  )}

                  {/* Section 3: Embed YouTube analysis clips */}
                  {section.id === 3 && (
                    <div className="mt-4 flex flex-col gap-4 print:hidden">
                      <div className="border-t border-slate-800/60 pt-4">
                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                          [사례 분석] 역사적 및 장르별 오디오 연출 비교 감상
                        </h4>
                        <p className="text-xs text-slate-400">
                          보고서에 활용하기 위해 본문 2번과 3번 목차에 삽입된 유튜브 비디오 자료입니다. 영상을 재생하여 직접 분석해 보세요.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {youtubeVideos.map((video) => {
                          const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                          const match = video.url.match(regExp);
                          const videoId = (match && match[2].length === 11) ? match[2] : null;
                          const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : null;

                          return (
                            <div key={video.id} className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/60 flex flex-col justify-between gap-3">
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-mono font-semibold text-slate-500">YouTube Reference Clip</span>
                                <h5 className="text-xs font-bold text-slate-200 line-clamp-1">{video.title}</h5>
                                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{video.description}</p>
                              </div>

                              {embedUrl ? (
                                <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950 border border-slate-800/80">
                                  <iframe
                                    src={embedUrl}
                                    title={video.title}
                                    className="w-full h-full border-0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                </div>
                              ) : (
                                <span className="text-xs text-rose-400">잘못된 비디오 링크</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Section 4: Render Survey with dynamic chart visualizer */}
                  {section.id === 4 && (
                    <div className="mt-4 print:hidden">
                      <SurveySection
                        questions={surveyQuestions}
                        onUpdateQuestionOptions={handleUpdateSurveyOption}
                        onResetSurvey={handleResetSurvey}
                      />
                    </div>
                  )}

                </section>
              );
            })}

            {/* Print View Only - Text representation of Survey results so it looks beautiful on printed paper */}
            <div className="hidden print:block text-black text-xs leading-relaxed space-y-6 mt-12 border-t pt-8">
              <h3 className="text-base font-bold">[부록] 설문조사 상세 통계 데이터</h3>
              {surveyQuestions.map((q, idx) => (
                <div key={idx} className="border-b pb-4 last:border-0">
                  <p className="font-semibold">{q.question}</p>
                  <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                    {q.options.map((opt, oIdx) => (
                      <li key={oIdx}>{opt.label}: <strong>{opt.value}명</strong></li>
                    ))}
                  </ul>
                  <p className="text-slate-600 mt-2 italic">해석: {q.analysis}</p>
                </div>
              ))}
            </div>

            {/* Section: YouTube Manager Panel (Editable list) */}
            <div id="yt-manager" className="print:hidden">
              <YouTubeManager
                videos={youtubeVideos}
                onUpdateVideo={handleUpdateVideo}
              />
            </div>

            {/* Academic Bibliography / Reference Section */}
            <footer className="bg-slate-900/10 rounded-3xl border border-slate-800 p-6 flex flex-col gap-4 mt-4 print:bg-white print:border-0 print:p-0 print:text-black">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 print:text-black">
                <BookOpen className="w-4 h-4 text-indigo-400" /> 참고 문헌 (References)
              </h3>
              <div className="h-[1px] bg-slate-800 w-full print:bg-slate-300" />
              <ul className="list-decimal list-inside text-xs text-slate-400 leading-relaxed space-y-2 print:text-slate-700">
                <li>Karen Collins (2008), <i>"Game Sound: An Introduction to the History, Theory, and Practice of Video Game Music and Sound Design"</i>, MIT Press.</li>
                <li>Richard Stevens (2016), <i>"Game Audio Implementation: A Practical Guide Using the Unreal Engine"</i>, Focal Press.</li>
                <li>이승훈 (2020), "비디오게임 배경음악의 장르적 특징과 사용자 경험 몰입도의 상관관계 분석", 한국게임학회지, Vol. 20, No. 3.</li>
                <li>구글 서치 그라운딩 및 학술 연구 정보 서비스(RISS) 등 게임 음악 인지 공학 관련 선행 학술 자료 참고.</li>
              </ul>
              
              <div className="text-[10px] text-slate-500 text-center border-t border-slate-800/40 pt-4 mt-2 font-mono print:hidden tracking-wider">
                KOREA HIGH SCHOOL • CREATIVE INTEGRATED PROJECT • © 2026 RESEARCH PROJECT PORTFOLIO
              </div>
            </footer>


          </div>

          {/* 3. GEMINI SIDEBAR PANEL (AI WRITING ASSISTANT) */}
          <AnimatePresence>
            {isAiPanelOpen && (
              <motion.div
                initial={{ opacity: 0, x: 300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 300 }}
                className="fixed right-0 top-16 bottom-0 w-full max-w-[420px] bg-slate-900 border-l border-slate-800 z-40 p-6 flex flex-col gap-5 shadow-2xl overflow-y-auto print:hidden"
              >
                {/* Panel Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Sparkles className="w-4 h-4 animate-spin-slow" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1">
                      AI 보고서 보조원 <span className="text-[9px] bg-amber-950 text-amber-400 px-1.5 py-0.5 rounded font-mono">GEMINI</span>
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsAiPanelOpen(false)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Info block */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 flex gap-2.5 text-xs text-slate-300 leading-relaxed">
                  <Sparkle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    보고서의 특정 문맥을 보강하고, 교사의 시선에서 예상 수비 질문을 받아보거나 참신한 설문 질문을 만들어보세요!
                  </div>
                </div>

                {/* Form parameters */}
                <div className="flex flex-col gap-4">
                  
                  {/* Target Section Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">탐구 목차 지정</label>
                    <select
                      value={aiTargetSection}
                      onChange={(e) => setAiTargetSection(parseInt(e.target.value))}
                      className="w-full text-xs bg-slate-950 border border-slate-800 text-slate-300 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                    >
                      {sections.map(s => (
                        <option key={s.id} value={s.id}>{s.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* AI Actions Tabs */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">수행할 기능 선택</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setAiAction('expand')}
                        className={`p-2.5 rounded-lg border text-[11px] text-center font-medium cursor-pointer transition-all ${
                          aiAction === 'expand'
                            ? 'bg-slate-800 border-amber-500/50 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        문맥 학술적 보강 (깊게)
                      </button>
                      <button
                        onClick={() => setAiAction('critique')}
                        className={`p-2.5 rounded-lg border text-[11px] text-center font-medium cursor-pointer transition-all ${
                          aiAction === 'critique'
                            ? 'bg-slate-800 border-amber-500/50 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        교사의 예상 수비 질문
                      </button>
                      <button
                        onClick={() => setAiAction('survey-ideas')}
                        className={`p-2.5 rounded-lg border text-[11px] text-center font-medium cursor-pointer transition-all ${
                          aiAction === 'survey-ideas'
                            ? 'bg-slate-800 border-amber-500/50 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        추가 설문지 문항 생성
                      </button>
                      <button
                        onClick={() => setAiAction('custom')}
                        className={`p-2.5 rounded-lg border text-[11px] text-center font-medium cursor-pointer transition-all ${
                          aiAction === 'custom'
                            ? 'bg-slate-800 border-amber-500/50 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        AI 비서 자유 요청
                      </button>
                    </div>
                  </div>

                  {/* Custom Prompt Text Area (Only shown for 'custom' action) */}
                  {aiAction === 'custom' && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI 비서에게 건넬 상세 요청</label>
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        rows={3}
                        className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                        placeholder="예: '게임 사운드 중 테마 브랜딩 사례로 닌텐도를 추가해서 다듬어줘.'"
                      />
                    </div>
                  )}

                  <button
                    onClick={handleCallAiAssistant}
                    disabled={aiLoading || (aiAction === 'custom' && !customPrompt.trim())}
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {aiLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        AI 탐구 내용 분석 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-slate-950" /> Gemini AI 분석 실행
                      </>
                    )}
                  </button>
                </div>

                {/* Result area */}
                <div className="flex-1 border-t border-slate-800 pt-4 flex flex-col gap-3 overflow-y-auto">
                  {aiLoading && (
                    <div className="flex flex-col items-center justify-center py-12 gap-2">
                      <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs text-slate-400 font-mono">Gemini와 탐구 보고서 연계 중...</p>
                    </div>
                  )}

                  {aiError && (
                    <div className="p-3 bg-rose-950/20 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex gap-2 items-start">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-rose-400" />
                      <div>{aiError}</div>
                    </div>
                  )}

                  {!aiLoading && !aiError && aiResult && (
                    <div className="flex flex-col gap-3 h-full">
                      <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" /> 분석 및 보강 결과
                      </span>

                      {/* Display response as formatted paragraphs */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-300 leading-relaxed font-sans overflow-y-auto max-h-[300px] whitespace-pre-wrap select-text">
                        {aiResult}
                      </div>

                      {/* If action was 'expand' or 'custom', show Apply Button */}
                      {(aiAction === 'expand' || aiAction === 'custom') && (
                        <button
                          onClick={handleApplyAiResult}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10 transition-all"
                        >
                          <Check className="w-4 h-4" /> 분석 결과를 내 보고서 문단에 즉시 적용
                        </button>
                      )}
                    </div>
                  )}
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

    </div>
  );
}
