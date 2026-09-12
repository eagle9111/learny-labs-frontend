import { QuizDetailsResponse, QuizTakeResponse, QuizQuestionDetail, QuizStudentQuestion } from '@/core/interfaces/quiz.interface';
import { TextFormattingService } from '@/core/services/text_formatting.service';

interface ExportPdfOptions {
  quiz: QuizDetailsResponse | QuizTakeResponse;
  withAnswers?: boolean;
  projectName?: string;
}

export class QuizPdfExportService {
  /**
   * Generates a clean, beautifully formatted PDF printable test / answer sheet with KaTeX math formula rendering.
   */
  public static exportQuizPdf({ quiz, withAnswers = false, projectName }: ExportPdfOptions): void {
    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
      return;
    }

    const isDetailView = (q: any): q is QuizDetailsResponse => {
      return Array.isArray(q.questions) && q.questions.length > 0 && 'explanation' in q.questions[0];
    };

    const hasAnswersAvailable = withAnswers && isDetailView(quiz);
    const questions = quiz.questions || [];

    const difficultyLabel = quiz.difficulty ? quiz.difficulty.toUpperCase() : 'STANDARD';
    const curriculumLabel = quiz.curriculum ? `Curriculum: ${quiz.curriculum}` : '';
    const gradeLabel = quiz.grade_level ? `Grade: ${quiz.grade_level}` : '';
    const dateFormatted = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const metaTags = [curriculumLabel, gradeLabel, `Difficulty: ${difficultyLabel}`]
      .filter(Boolean)
      .join('  •  ');

    // Build Question Cards HTML
    const questionsHtml = questions
      .map((q, idx) => {
        const qOrder = q.question_order || idx + 1;
        const qText = TextFormattingService.formatForBoard(q.question_text || '');
        const qDetail = hasAnswersAvailable ? (q as QuizQuestionDetail) : null;
        const correctOpt = qDetail?.correct_option_id?.toUpperCase() || '';
        const explanation = TextFormattingService.formatForBoard(qDetail?.explanation || '');

        const optionsHtml = (q.options || [])
          .map((opt) => {
            const isCorrect = hasAnswersAvailable && opt.id.toUpperCase() === correctOpt;
            const optText = TextFormattingService.formatForBoard(opt.text || '');
            return `
              <div class="option-row ${isCorrect ? 'correct-option' : ''}">
                <div class="option-bubble ${isCorrect ? 'bubble-correct' : ''}">${opt.id}</div>
                <div class="option-text">${optText}</div>
                ${isCorrect ? '<div class="correct-badge">✓ Correct Answer</div>' : ''}
              </div>
            `;
          })
          .join('');

        const explanationHtml =
          hasAnswersAvailable && explanation
            ? `
              <div class="explanation-box">
                <div class="explanation-header">💡 Explanation & Key Concepts:</div>
                <div class="explanation-content">${explanation}</div>
              </div>
            `
            : '';

        return `
          <div class="question-card">
            <div class="question-header">
              <span class="question-number">Question ${qOrder}</span>
              ${q.topic ? `<span class="question-topic">${q.topic}</span>` : ''}
            </div>
            <div class="question-text">${qText}</div>
            <div class="options-container">
              ${optionsHtml}
            </div>
            ${explanationHtml}
          </div>
        `;
      })
      .join('');

    // If answers are included, append an Answer Key Table
    let answerKeySummaryHtml = '';
    if (hasAnswersAvailable) {
      const summaryRows = (questions as QuizQuestionDetail[])
        .map(
          (q, idx) => `
          <tr class="key-row">
            <td class="key-q">Q${q.question_order || idx + 1}</td>
            <td class="key-ans"><strong>${q.correct_option_id?.toUpperCase() || '-'}</strong></td>
            <td class="key-topic">${q.topic || 'General'}</td>
          </tr>
        `
        )
        .join('');

      answerKeySummaryHtml = `
        <div class="answer-key-section">
          <h2 class="section-heading">Answer Key Quick Reference</h2>
          <table class="key-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Correct Option</th>
                <th>Topic / Focus</th>
              </tr>
            </thead>
            <tbody>
              ${summaryRows}
            </tbody>
          </table>
        </div>
      `;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${quiz.title} - ${withAnswers ? 'Answer Key & Explanations' : 'Practice Test'}</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css" />
        <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
        <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
        <style>
          @page {
            size: A4 portrait;
            margin: 18mm 16mm 18mm 16mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #111827;
            background: #ffffff;
            margin: 0;
            padding: 0;
            font-size: 13px;
            line-height: 1.5;
          }

          /* Header Styling */
          .test-header {
            border-bottom: 2px solid #111827;
            padding-bottom: 12px;
            margin-bottom: 20px;
          }
          .brand-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 6px;
          }
          .brand-title {
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #4b5563;
          }
          .test-badge {
            font-size: 11px;
            font-weight: 700;
            padding: 2px 8px;
            border-radius: 4px;
            background: ${hasAnswersAvailable ? '#ecfdf5' : '#f3f4f6'};
            color: ${hasAnswersAvailable ? '#065f46' : '#1f2937'};
            border: 1px solid ${hasAnswersAvailable ? '#a7f3d0' : '#e5e7eb'};
          }
          .quiz-main-title {
            font-size: 20px;
            font-weight: 800;
            color: #111827;
            margin: 4px 0 6px 0;
          }
          .meta-row {
            font-size: 11px;
            color: #6b7280;
            margin-bottom: 12px;
          }
          .student-fields {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr;
            gap: 16px;
            margin-top: 14px;
            padding-top: 10px;
            border-top: 1px dashed #d1d5db;
          }
          .field-item {
            display: flex;
            align-items: flex-end;
            font-size: 12px;
            font-weight: 600;
            color: #374151;
          }
          .field-line {
            flex: 1;
            border-bottom: 1px solid #9ca3af;
            margin-left: 6px;
            min-height: 18px;
          }

          /* Questions Layout */
          .questions-list {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }
          .question-card {
            page-break-inside: avoid;
            break-inside: avoid;
            padding: 12px 14px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            background: #ffffff;
          }
          .question-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 6px;
          }
          .question-number {
            font-size: 12px;
            font-weight: 800;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 0.03em;
          }
          .question-topic {
            font-size: 10px;
            font-weight: 600;
            color: #6b7280;
            background: #f3f4f6;
            padding: 2px 6px;
            border-radius: 4px;
          }
          .question-text {
            font-size: 13.5px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 10px;
            line-height: 1.45;
          }
          .options-container {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .option-row {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 5px 8px;
            border-radius: 6px;
            border: 1px solid #f3f4f6;
            background: #fafafa;
          }
          .correct-option {
            background: #ecfdf5 !important;
            border-color: #10b981 !important;
          }
          .option-bubble {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 1.5px solid #9ca3af;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #374151;
            flex-shrink: 0;
            background: #ffffff;
          }
          .bubble-correct {
            border-color: #059669;
            background: #059669;
            color: #ffffff;
          }
          .option-text {
            font-size: 12.5px;
            color: #1f2937;
            flex: 1;
          }
          .correct-badge {
            font-size: 10px;
            font-weight: 700;
            color: #059669;
            margin-left: auto;
          }

          /* Explanation Box */
          .explanation-box {
            margin-top: 10px;
            padding: 8px 10px;
            background: #eff6ff;
            border-left: 3px solid #3b82f6;
            border-radius: 4px;
            font-size: 11.5px;
          }
          .explanation-header {
            font-weight: 700;
            color: #1e40af;
            margin-bottom: 3px;
          }
          .explanation-content {
            color: #1e3a8a;
            line-height: 1.45;
          }

          /* Answer Key Section */
          .answer-key-section {
            page-break-before: always;
            break-before: page;
            margin-top: 24px;
            padding-top: 16px;
            border-top: 2px solid #111827;
          }
          .section-heading {
            font-size: 16px;
            font-weight: 800;
            margin-bottom: 12px;
            color: #111827;
          }
          .key-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }
          .key-table th, .key-table td {
            border: 1px solid #e5e7eb;
            padding: 6px 10px;
            text-align: left;
          }
          .key-table th {
            background: #f3f4f6;
            font-weight: 700;
          }
          .key-q {
            width: 80px;
            font-weight: 600;
          }
          .key-ans {
            width: 120px;
            color: #059669;
          }
          .key-row:nth-child(even) {
            background: #fafafa;
          }

          /* Footer */
          .test-footer {
            margin-top: 24px;
            padding-top: 12px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 10px;
            color: #9ca3af;
          }
        </style>
      </head>
      <body>
        <div class="test-header">
          <div class="brand-row">
            <div class="brand-title">Learny Labs ${projectName ? `• ${projectName}` : ''}</div>
            <div class="test-badge">${hasAnswersAvailable ? 'ANSWER KEY & EXPLANATIONS' : 'STUDENT PRACTICE TEST'}</div>
          </div>
          <h1 class="quiz-main-title">${quiz.title}</h1>
          <div class="meta-row">
            <span>Total Questions: ${questions.length}</span>
            ${metaTags ? `  •  ${metaTags}` : ''}
            <span>  •  Generated: ${dateFormatted}</span>
          </div>
          ${
            !hasAnswersAvailable
              ? `
            <div class="student-fields">
              <div class="field-item">Student Name: <span class="field-line"></span></div>
              <div class="field-item">Date: <span class="field-line"></span></div>
              <div class="field-item">Score: <span class="field-line"></span></div>
            </div>
          `
              : ''
          }
        </div>

        <div class="questions-list">
          ${questionsHtml}
        </div>

        ${answerKeySummaryHtml}

        <div class="test-footer">
          Generated with Learny Labs AI Assessment Engine • ${quiz.title}
        </div>

        <script>
          function renderMathAndPrint() {
            try {
              if (typeof renderMathInElement === 'function') {
                renderMathInElement(document.body, {
                  delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '$', right: '$', display: false},
                    {left: '\\(', right: '\\)', display: false},
                    {left: '\\[', right: '\\]', display: true}
                  ],
                  throwOnError: false
                });
              }
            } catch (e) {
              console.error('KaTeX rendering error:', e);
            }
            setTimeout(function() {
              window.print();
            }, 400);
          }
          if (document.readyState === 'complete') {
            renderMathAndPrint();
          } else {
            window.addEventListener('load', renderMathAndPrint);
          }
        </script>
      </body>
      </html>
    `;

    // Create invisible iframe to trigger clean browser print dialog
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
    }

    // Cleanup iframe after printing
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 60000);
  }
}
