import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

export interface GeneratedQuestion {
  text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

interface GenerateQuestionsDto {
  quizId: string;
  topic: string;
  category: string;
  difficulty: string;
  count: number;
  language?: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey = process.env.ANTHROPIC_API_KEY || '';
  private readonly model = 'claude-sonnet-4-20250514';

  constructor(private readonly db: DatabaseService) {}

  async generateQuestions(dto: GenerateQuestionsDto): Promise<GeneratedQuestion[]> {
    if (!this.apiKey) {
      throw new BadRequestException('ANTHROPIC_API_KEY is not configured. Add it to your .env file.');
    }

    const count = Math.min(Math.max(dto.count || 5, 1), 10);
    const prompt = this.buildPrompt(dto.topic, dto.category, dto.difficulty, count, dto.language);

    this.logger.log(`Generating ${count} questions for: ${dto.topic} (${dto.category}/${dto.difficulty})`);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      this.logger.error(`Claude API error: ${err}`);
      throw new BadRequestException(`AI generation failed: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const questions = this.parseQuestions(text);

    if (questions.length === 0) {
      throw new BadRequestException('AI returned no valid questions. Try a different topic.');
    }

    return questions;
  }

  async generateAndSave(dto: GenerateQuestionsDto): Promise<{ saved: number; questions: any[] }> {
    const quiz = await this.db.get<any>(`SELECT * FROM quizzes WHERE id=$1`, [dto.quizId]);
    if (!quiz) throw new BadRequestException('Quiz not found');

    const generated = await this.generateQuestions(dto);
    const saved: any[] = [];

    const maxOrder = await this.db.get<any>(
      `SELECT COALESCE(MAX(sort_order), -1) as m FROM questions WHERE quiz_id=$1`,
      [dto.quizId],
    );
    let nextOrder = (maxOrder?.m ?? -1) + 1;

    for (const q of generated) {
      const id = uuidv4();
      await this.db.run(
        `INSERT INTO questions(id,quiz_id,text,option_a,option_b,option_c,option_d,correct_answer,explanation,sort_order)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [id, dto.quizId, q.text, q.option_a, q.option_b, q.option_c, q.option_d,
         q.correct_answer, q.explanation, nextOrder++],
      );
      saved.push({ id, ...q });
    }

    this.logger.log(`Saved ${saved.length} AI-generated questions to quiz ${dto.quizId}`);
    return { saved: saved.length, questions: saved };
  }

  async previewQuestions(dto: Omit<GenerateQuestionsDto, 'quizId'>): Promise<GeneratedQuestion[]> {
    return this.generateQuestions({ ...dto, quizId: '' });
  }

  private buildPrompt(topic: string, category: string, difficulty: string, count: number, language = 'English'): string {
    const diffMap: Record<string, string> = {
      BEGINNER:     'simple vocabulary and basic concepts, suitable for A1-A2 level',
      INTERMEDIATE: 'moderate complexity, suitable for B1-B2 level',
      ADVANCED:     'complex grammar, advanced vocabulary, suitable for C1-C2 and IELTS preparation',
    };
    const catMap: Record<string, string> = {
      GRAMMAR:    'English grammar rules, tenses, articles, prepositions, sentence structure',
      VOCABULARY: 'English vocabulary, synonyms, antonyms, word meanings, collocations',
      READING:    'reading comprehension, inference, vocabulary in context, text analysis',
      IELTS_BASIC:'IELTS exam preparation, academic English, formal writing, listening strategies',
    };

    return `You are an expert English language teacher creating quiz questions for language learners.

Generate EXACTLY ${count} multiple-choice questions about: "${topic}"
Category: ${catMap[category] || category}
Difficulty: ${diffMap[difficulty] || difficulty}
${language !== 'English' ? `Explanations should be in ${language} but questions and options must be in English.` : ''}

CRITICAL: Respond ONLY with a valid JSON array. No markdown, no explanation, no preamble.

Required format:
[
  {
    "text": "The complete question text?",
    "option_a": "First option",
    "option_b": "Second option",
    "option_c": "Third option",
    "option_d": "Fourth option",
    "correct_answer": "A",
    "explanation": "Clear explanation of why this is correct."
  }
]

Rules:
- correct_answer must be exactly one of: "A", "B", "C", or "D"
- All 4 options must be plausible
- Vary the correct answer position
- Generate exactly ${count} questions`;
  }

  private parseQuestions(text: string): GeneratedQuestion[] {
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      const parsed = JSON.parse(jsonMatch[0]);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((q: any) =>
          q.text && q.option_a && q.option_b && q.option_c && q.option_d &&
          q.correct_answer && ['A','B','C','D'].includes(q.correct_answer.toUpperCase()),
        )
        .map((q: any) => ({
          text:           String(q.text).trim(),
          option_a:       String(q.option_a).trim(),
          option_b:       String(q.option_b).trim(),
          option_c:       String(q.option_c).trim(),
          option_d:       String(q.option_d).trim(),
          correct_answer: q.correct_answer.toUpperCase() as 'A' | 'B' | 'C' | 'D',
          explanation:    String(q.explanation || '').trim(),
        }));
    } catch (e) {
      this.logger.error('Failed to parse AI response:', e);
      return [];
    }
  }
}
