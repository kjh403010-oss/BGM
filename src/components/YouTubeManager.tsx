/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Youtube, Plus, Edit2, Check, Video, Info, ArrowRight, HelpCircle } from 'lucide-react';
import { YouTubeVideo } from '../types';

interface YouTubeManagerProps {
  videos: YouTubeVideo[];
  onUpdateVideo: (id: string, updatedFields: Partial<YouTubeVideo>) => void;
}

export default function YouTubeManager({ videos, onUpdateVideo }: YouTubeManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const [tempUrl, setTempUrl] = useState('');
  const [tempDescription, setTempDescription] = useState('');

  const startEdit = (video: YouTubeVideo) => {
    setEditingId(video.id);
    setTempTitle(video.title);
    setTempUrl(video.url);
    setTempDescription(video.description);
  };

  const saveEdit = (id: string) => {
    onUpdateVideo(id, {
      title: tempTitle,
      url: tempUrl,
      description: tempDescription,
    });
    setEditingId(null);
  };

  // Helper to extract video ID and return embed player URL
  const getEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const getThumbnailUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&auto=format&fit=crop&q=60';
  };

  return (
    <div className="p-6 bg-slate-800/40 rounded-2xl border border-slate-700/50 shadow-xl flex flex-col gap-6 id-youtube-manager">
      
      {/* Upper header information */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Youtube className="w-5.5 h-5.5 text-red-500 animate-pulse" />
            유튜브 삽입 영상 관리 패널
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            보고서의 <b>[2. 역사 및 유형]</b>과 <b>[3. 장르별 분석]</b> 항목에 삽입할 유튜브 영상을 자유롭게 편집 및 변경할 수 있습니다.
          </p>
        </div>
      </div>

      {/* Embedded list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {videos.map((video, idx) => {
          const isEditing = editingId === video.id;
          const embedUrl = getEmbedUrl(video.url);
          const belongsToChapter = idx < 2 ? '2번 목차 (역사 및 유형)' : '3번 목차 (장르별 비교)';

          return (
            <div
              key={video.id}
              className="p-5 bg-slate-950/40 rounded-xl border border-slate-800/80 hover:border-slate-800 transition-all flex flex-col gap-4 relative overflow-hidden"
            >
              {/* Corner Chapter flag */}
              <div className="absolute right-0 top-0 bg-slate-800/60 border-l border-b border-slate-700/60 text-[9px] font-mono px-2.5 py-1 rounded-bl text-slate-400 font-medium">
                {belongsToChapter}
              </div>

              {isEditing ? (
                // Editing view/form
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                    <Edit2 className="w-3.5 h-3.5" /> 영상 정보 편집 중
                  </span>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">영상 제목 (Title)</label>
                    <input
                      type="text"
                      value={tempTitle}
                      onChange={(e) => setTempTitle(e.target.value)}
                      className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-teal-500"
                      placeholder="영상 제목을 입력하세요."
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">유튜브 URL (YouTube Link)</label>
                    <input
                      type="text"
                      value={tempUrl}
                      onChange={(e) => setTempUrl(e.target.value)}
                      className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-teal-500 font-mono"
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">영상 부연 설명 (Description)</label>
                    <textarea
                      value={tempDescription}
                      onChange={(e) => setTempDescription(e.target.value)}
                      rows={2}
                      className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-teal-500 resize-none leading-relaxed"
                      placeholder="동영상에 대한 설명 또는 보고서 상의 분석을 입력하세요."
                    />
                  </div>

                  <button
                    onClick={() => saveEdit(video.id)}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1 shadow-md shadow-indigo-600/10"
                  >
                    <Check className="w-3.5 h-3.5" /> 영상 저장 및 동기화
                  </button>
                </div>
              ) : (
                // Display view
                <div className="flex flex-col gap-3 justify-between h-full">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5" /> {belongsToChapter}
                    </span>
                    <h4 className="text-sm font-bold text-slate-100 line-clamp-1">{video.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 h-9">
                      {video.description}
                    </p>
                  </div>

                  {/* Playable embedded video */}
                  {embedUrl ? (
                    <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950 border border-slate-800/80 relative group shadow-inner">
                      <iframe
                        src={embedUrl}
                        title={video.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="aspect-video w-full rounded-lg bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-center p-4">
                      <HelpCircle className="w-8 h-8 text-slate-600 mb-1" />
                      <span className="text-xs text-rose-400 font-semibold">유튜브 URL 형식이 올바르지 않습니다.</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">https://www.youtube.com/watch?v=... 형태를 사용해주세요.</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[200px]" title={video.url}>
                      {video.url}
                    </span>
                    <button
                      onClick={() => startEdit(video)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg text-[10px] font-medium cursor-pointer flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" /> 동영상 교체하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Guide widget with search tips */}
      <div className="p-4 rounded-xl bg-sky-950/15 border border-sky-500/20 flex gap-3 text-xs leading-relaxed text-slate-300 font-sans">
        <Info className="w-5 h-5 text-sky-400 shrink-0" />
        <div>
          <strong className="text-sky-300 font-semibold block mb-1">탐구 보고서에 도움 되는 영상 추천 키워드</strong>
          <p className="mb-2">
            자신의 보고서를 고등학교 제출 양식에 맞추어 보완하려면 유튜브에 아래 키워드를 검색한 뒤 해당 영상의 링크를 위 '교체하기'를 통해 붙여넣어 보세요.
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
            <li><b>"Super Mario Brothers music hardware limit"</b> (마리오 8비트 한계 돌파 분석)</li>
            <li><b>"The Legend of Zelda Breath of the Wild Dynamic Audio"</b> (젤다의 전설 다이내믹 피아노 사운드 연출)</li>
            <li><b>"How horror game music scares us"</b> (호러 게임에서 소리로 긴장을 유발하는 오디오 분석)</li>
            <li><b>"Doom Eternal Mick Gordon GDC lecture"</b> (아드레날린 분비를 유도하는 작곡가의 오디오 설계 강연)</li>
          </ul>
        </div>
      </div>

    </div>
  );
}
