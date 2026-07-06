/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, PieChart, Users, RefreshCw, Plus, Minus, Info, ClipboardCheck } from 'lucide-react';
import { SurveyQuestion } from '../types';

interface SurveySectionProps {
  questions: SurveyQuestion[];
  onUpdateQuestionOptions: (questionId: string, optionIndex: number, newValue: number) => void;
  onResetSurvey: () => void;
}

export default function SurveySection({
  questions,
  onUpdateQuestionOptions,
  onResetSurvey,
}: SurveySectionProps) {
  const [activeQuestionId, setActiveQuestionId] = useState<string>(questions[0].id);
  const [isEditing, setIsEditing] = useState(false);

  const activeQuestion = questions.find(q => q.id === activeQuestionId) || questions[0];

  // Calculate total respondents for the active question
  const totalRespondents = activeQuestion.options.reduce((sum, opt) => sum + opt.value, 0);

  // Helper to draw SVG Pie/Donut paths
  const renderDonutChart = () => {
    let accumulatedPercentage = 0;
    const radius = 60;
    const strokeWidth = 16;
    const circumference = 2 * Math.PI * radius;

    return (
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-4">
        {/* SVG Donut */}
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-slate-800"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Segments */}
            {activeQuestion.options.map((opt, idx) => {
              const percentage = totalRespondents > 0 ? opt.value / totalRespondents : 0;
              const strokeLength = percentage * circumference;
              const strokeOffset = circumference - (accumulatedPercentage * circumference);
              accumulatedPercentage += percentage;

              return (
                <motion.circle
                  key={idx}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke={opt.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: strokeOffset }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Centered Total respondents display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">응답 인원</span>
            <span className="text-xl font-bold text-slate-100">{totalRespondents}명</span>
            <span className="text-[10px] text-indigo-400 font-mono">100%</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 flex flex-col gap-3 min-w-[200px]">
          {activeQuestion.options.map((opt, idx) => {
            const percentage = totalRespondents > 0 ? (opt.value / totalRespondents) * 100 : 0;
            return (
              <div key={idx} className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: opt.color }} />
                  <span className="text-slate-300 font-medium">{opt.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-100 font-bold font-mono">{opt.value}명</span>
                  <span className="text-slate-500 font-mono w-12 text-right">({percentage.toFixed(1)}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Helper to draw horizontal SVG bar charts
  const renderBarChart = () => {
    const maxValue = Math.max(...activeQuestion.options.map(o => o.value), 1);

    return (
      <div className="flex flex-col gap-4 py-4">
        {activeQuestion.options.map((opt, idx) => {
          const percentage = totalRespondents > 0 ? (opt.value / totalRespondents) * 100 : 0;
          const barWidthPercent = (opt.value / maxValue) * 100;

          return (
            <div key={idx} className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">{opt.label}</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-slate-100 font-bold">{opt.value}명</span>
                  <span className="text-slate-500">({percentage.toFixed(1)}%)</span>
                </div>
              </div>
              <div className="h-6 bg-slate-900 rounded-lg overflow-hidden border border-slate-800/60 flex items-center p-0.5 relative">
                <motion.div
                  className="h-full rounded-md"
                  style={{ backgroundColor: opt.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidthPercent}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Helper to draw custom Radial List charts for Radar/Polar representations
  const renderRadialList = () => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
        {activeQuestion.options.map((opt, idx) => {
          const percentage = totalRespondents > 0 ? (opt.value / totalRespondents) * 100 : 0;
          
          return (
            <div key={idx} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/60 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: opt.color }} />
              <div className="pl-2">
                <p className="text-xs text-slate-400 font-mono mb-1">{idx + 1}순위 선호</p>
                <h4 className="text-xs font-semibold text-slate-100">{opt.label}</h4>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold font-mono text-slate-100">{opt.value}명</div>
                <div className="text-[10px] font-mono text-slate-400">{percentage.toFixed(1)}%</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderActiveChart = () => {
    switch (activeQuestion.type) {
      case 'pie':
        return renderDonutChart();
      case 'bar':
        return renderBarChart();
      case 'radar':
      default:
        return renderRadialList();
    }
  };

  return (
    <div className="p-6 bg-slate-800/40 rounded-2xl border border-slate-700/50 shadow-xl flex flex-col gap-6 id-survey-section">
      
      {/* Upper header section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-indigo-400" />
            실제 고등학생 설문 조사 데이터 분석기
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            조사 대상: 교내 고등학생 120명 | 실제 설문 응답 결과를 시각화하고 심층적으로 해석합니다.
          </p>
        </div>

        {/* Editing Trigger Button & Reset Button */}
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-all ${
              isEditing
                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            {isEditing ? '수정 완료' : '설문 수치 직접 수정하기 (시뮬레이터)'}
          </button>
          
          {isEditing && (
            <button
              onClick={onResetSurvey}
              className="p-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer transition-all"
              title="설문조사 기본 수치로 리셋"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs list of questions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {questions.map((q) => {
          const isActive = q.id === activeQuestionId;
          return (
            <button
              key={q.id}
              onClick={() => setActiveQuestionId(q.id)}
              className={`text-left p-3.5 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between ${
                isActive
                  ? 'bg-indigo-950/60 border-indigo-500/50 text-indigo-200 shadow-md shadow-indigo-950/40'
                  : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:bg-slate-950 hover:text-slate-300'
              }`}
            >
              <span className="font-semibold line-clamp-2 leading-relaxed mb-2">{q.question}</span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                {q.type === 'pie' ? <PieChart className="w-3.5 h-3.5" /> : <BarChart3 className="w-3.5 h-3.5" />}
                {q.type === 'pie' ? '원그래프' : q.type === 'bar' ? '막대그래프' : '순위 리스트'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive simulation editing form */}
      {isEditing && (
        <div className="p-4 rounded-xl bg-amber-950/10 border border-amber-500/20 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Users className="w-4 h-4" />
            설문 응답 인원 직접 조절 시뮬레이션
          </div>
          <p className="text-[11px] text-slate-400">
            아래 옵션의 설문 응답자 수를 버튼으로 늘리거나 줄여보세요. 차트와 총 응답률이 실시간으로 동기화됩니다!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-1">
            {activeQuestion.options.map((opt, optIdx) => (
              <div key={optIdx} className="flex items-center justify-between p-2 bg-slate-950/60 rounded-lg border border-slate-800/80">
                <span className="text-xs text-slate-300 font-medium truncate max-w-[120px]">{opt.label}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateQuestionOptions(activeQuestion.id, optIdx, Math.max(0, opt.value - 2))}
                    className="p-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-bold font-mono text-slate-100 min-w-[24px] text-center">{opt.value}명</span>
                  <button
                    onClick={() => onUpdateQuestionOptions(activeQuestion.id, optIdx, opt.value + 2)}
                    className="p-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main visualization output display */}
      <div className="p-5 bg-slate-950/40 rounded-xl border border-slate-800/80">
        <h4 className="text-sm font-semibold text-slate-200 mb-3 font-sans">
          {activeQuestion.question}
        </h4>

        {renderActiveChart()}

        {/* Detailed interpretation analysis */}
        <div className="mt-5 pt-4 border-t border-slate-800/60 flex flex-col gap-2">
          <span className="text-[10px] font-mono text-indigo-400 flex items-center gap-1 uppercase tracking-wider">
            <Info className="w-3.5 h-3.5" /> 통계 심층 해석 (Analysis Takeaway)
          </span>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {activeQuestion.analysis}
          </p>
        </div>
      </div>

    </div>
  );
}
