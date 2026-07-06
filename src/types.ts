/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ReportSection {
  id: number;
  title: string;
  subTitle: string;
  content: {
    paragraphs: string[];
    bullets?: { title: string; desc: string }[];
  };
}

export interface YouTubeVideo {
  id: string;
  title: string;
  url: string;
  description: string;
}

export interface SurveyQuestion {
  id: string;
  question: string;
  type: 'pie' | 'bar' | 'radar';
  options: { label: string; value: number; color: string }[];
  analysis: string;
}

export interface BGMTrack {
  id: string;
  name: string;
  genre: string;
  tempo: number; // BPM
  description: string;
  audioStyle: 'adventure' | 'horror' | 'peaceful' | 'retro' | 'silent';
}
