/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser
  app.use(express.json());

  // Initialize Google Gen AI
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } else {
    console.warn("Warning: GEMINI_API_KEY is not defined in environment variables. AI Writing Assistant will not work.");
  }

  // --- API Routes ---

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasApiKey: !!apiKey });
  });

  // AI Assistant Endpoint for research expansion
  app.post('/api/gemini/assist', async (req, res) => {
    const { action, currentText, sectionTitle, customPrompt } = req.body;

    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY가 설정되지 않아 AI 기능을 이용할 수 없습니다. AI Studio UI 상단의 Secrets 패널에서 API 키를 설정해주세요."
      });
    }

    try {
      let systemInstruction = "너는 고등학교 학술 동아리 및 과제 탐구(소논문) 보고서 작성을 돕는 친절하고 전문적인 고등 교사 및 교육 전문 AI 비서야. 학생들의 글쓰기 수준과 표현을 다듬어 주되, 고등학생 수준에 맞으면서도 학술적인 어조(하오체 또는 합쇼체/하십시오체, 주로 격식 있는 서술형 문체 '~다')로 공손하고 깊이 있게 답변해줘. 출처나 참고 사례를 언급해 주는 것도 좋아.";
      let prompt = "";

      if (action === 'expand') {
        prompt = `
내가 작성한 고등학교 주제 탐구 보고서의 [${sectionTitle}] 항목 문단이야:
---
${currentText}
---

이 문단을 고등학생 수준에서 더욱 설득력 있고 학술적인 표현으로 2~3배 정도 깊이 있게 살을 붙여서 서술형 문장으로 보강해줘. 
관련 연구나 실제 역사적 배경, 구체적인 사례(예: 모바일 게임, 보스 레이드, 게임 개발 트렌드 등)를 추가해서 풍성한 문단으로 새로 작성해줘. 
답변은 다른 군더더기 서론 없이, 즉시 보고서에 복사해서 넣을 수 있는 '다듬어진 한 장의 보고서 문단' 형태로만 완성해 출력해줘.
`;
      } else if (action === 'critique') {
        prompt = `
내 보고서의 [${sectionTitle}] 내용이야:
---
${currentText}
---

이 내용을 고등학교 탐구 발표회나 심사 교사의 시각에서 면접관처럼 핵심적인 질문 또는 보완해야 할 점(크리틱)을 3가지 정도 제안해줘.
예를 들어 '이러한 가설은 통계적으로 어떻게 증명 가능한가?' 또는 '일반적인 게임과 경쟁형 게임의 BGM 효과 차이는 무엇인가?' 같은 심도 깊은 논점을 제시해주고, 이에 대해 추가 연구를 한다면 어떻게 대답할 수 있을지 힌트도 짧게 덧붙여줘.
학생에게 전하는 격려 섞인 친절한 말투로 답해줘.
`;
      } else if (action === 'survey-ideas') {
        prompt = `
게임 BGM이 게임에 미치는 영향을 학생들에게 설문조사 하려고 해. 
주제: [${sectionTitle}]
기존 내용: ${currentText}

고등학생 100~200명을 대상으로 학교에서 구글 폼(Google Forms)이나 네이버 오피스로 간편하게 물어볼 수 있는 참신하고 직관적인 추가 설문 질문 문항 3가지를 만들어줘. 
각 문항마다 객관식 보기 문항 예시(예: 매우 그렇다, 그렇다...)도 함께 제안해줘.
`;
      } else {
        // Custom request
        prompt = `
내 보고서 [${sectionTitle}] 항목에 대한 학생의 요청: "${customPrompt}"
기존 텍스트:
---
${currentText}
---

이 요청사항에 맞게 보고서 텍스트를 고등학교 탐구 보고서에 걸맞는 아주 수려하고 명확한 문체로 재작성해주거나 적절히 대답해줘. 다른 군더더기 잡담은 일절 배제하고 오직 보고서에 어울리는 풍부한 한국어 텍스트나 조언으로 답변을 완성해줘.
`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      const text = response.text || "답변을 생성하는 데 실패했습니다.";
      res.json({ result: text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: `AI 생성 오류가 발생했습니다: ${error.message || error}` });
    }
  });

  // --- Vite Middleware for Dev, serving files for Prod ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Listen to 0.0.0.0 and port 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on http://0.0.0.0:${PORT}`);
  });
}

startServer();
