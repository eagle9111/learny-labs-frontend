import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { Exam, ExamQuestion } from '@/core/services/exam.service';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import { GeometryDiagram } from '../GeometryDiagram/GeometryDiagram';

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 36,
    paddingHorizontal: 36,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.4,
    color: '#1e293b',
    backgroundColor: '#ffffff',
  },

  /* ---------------- SIMPLE MINIMALIST HEADER ---------------- */
  headerContainer: {
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    paddingBottom: 8,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  headerFieldCol: {
    width: '42%',
  },
  headerTitleCol: {
    width: '38%',
    textAlign: 'center',
  },
  headerScoreCol: {
    width: '20%',
    alignItems: 'flex-end',
  },
  headerLabelText: {
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#334155',
    marginBottom: 4,
  },
  institutionTitle: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
    textAlign: 'center',
  },
  examSubHeader: {
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#64748b',
    textAlign: 'center',
  },

  /* Score Box */
  scoreBox: {
    width: 80,
    height: 36,
    borderWidth: 1,
    borderColor: '#64748b',
    borderRadius: 3,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  scoreTitle: {
    fontSize: 7,
    fontFamily: 'Helvetica',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  scoreBlank: {
    fontSize: 8.5,
    fontFamily: 'Helvetica',
    color: '#0f172a',
    marginTop: 1,
  },

  /* Directions Banner */
  directionsBanner: {
    borderWidth: 0.5,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  directionsText: {
    fontSize: 8,
    fontFamily: 'Helvetica',
    color: '#475569',
    textAlign: 'center',
  },

  /* ---------------- SECTION HEADERS ---------------- */
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 8,
    paddingBottom: 2,
    borderBottomWidth: 0.75,
    borderBottomColor: '#cbd5e1',
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionBadge: {
    fontSize: 8,
    fontFamily: 'Helvetica',
    color: '#64748b',
  },

  /* ---------------- QUESTION LAYOUT ---------------- */
  questionGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  /* Clean Subtle Question Card */
  questionCard: {
    borderWidth: 0.75,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    padding: 8,
    marginBottom: 10,
    backgroundColor: '#ffffff',
  },
  cardWidthFull: {
    width: '100%',
  },
  cardWidthHalf: {
    width: '49%',
  },

  questionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  questionNumberText: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginRight: 4,
    width: 16,
  },
  questionPromptText: {
    fontSize: 9.5,
    fontFamily: 'Helvetica',
    color: '#1e293b',
    flex: 1,
    lineHeight: 1.4,
  },

  /* Sub-questions List */
  cardSubQuestionList: {
    marginTop: 4,
    marginBottom: 4,
    paddingLeft: 20,
  },
  cardSubQuestionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 3,
  },
  cardSubQuestionLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    width: 16,
    color: '#334155',
  },
  cardSubQuestionText: {
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#334155',
    flex: 1,
  },

  /* Diagram Area Container */
  diagramWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    paddingVertical: 2,
    backgroundColor: '#ffffff',
  },

  /* Answer Line Box at Bottom Right of Card */
  answerLineBlock: {
    marginTop: 6,
    paddingTop: 4,
    alignSelf: 'flex-end',
    width: '100%',
  },
  answerLineRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 2,
  },
  answerLineLabel: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#334155',
    marginRight: 4,
  },
  answerBlankLine: {
    width: 110,
    borderBottomWidth: 0.75,
    borderBottomColor: '#475569',
    height: 10,
  },

  /* ---------------- ANSWER KEY & SOLUTIONS ---------------- */
  solutionCard: {
    borderWidth: 0.75,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    padding: 8,
    marginBottom: 10,
    backgroundColor: '#ffffff',
  },
  solutionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  solutionQuestionBadge: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginRight: 4,
    width: 22,
  },
  solutionQuestionText: {
    fontSize: 9.5,
    fontFamily: 'Helvetica',
    color: '#1e293b',
    flex: 1,
  },

  /* Main Solution Box */
  mainSolutionBox: {
    backgroundColor: '#f8fafc',
    borderLeftWidth: 2.5,
    borderLeftColor: '#475569',
    padding: 6,
    borderRadius: 2,
    marginTop: 4,
    marginBottom: 6,
  },
  solutionBoxTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#475569',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  solutionBoxText: {
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#334155',
    lineHeight: 1.35,
  },

  /* Sub-Question Solutions Block - CLEAN COLUMN FLOW */
  subSolutionListBlock: {
    marginTop: 4,
    paddingLeft: 4,
  },
  subSolutionItemContainer: {
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f5f9',
  },
  subSolutionPromptRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  subSolutionLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#334155',
    marginRight: 4,
    width: 16,
  },
  subSolutionPromptText: {
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#334155',
    flex: 1,
  },
  subAnswerPill: {
    backgroundColor: '#f1f5f9',
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginLeft: 20,
    marginTop: 2,
  },
  subAnswerPillTitle: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: '#475569',
  },
  subAnswerPillText: {
    fontSize: 8.5,
    fontFamily: 'Helvetica',
    color: '#0f172a',
    marginTop: 1,
  },

  /* ---------------- FOOTER ---------------- */
  footer: {
    position: 'absolute',
    bottom: 14,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 8,
    color: '#94a3b8',
    borderTopWidth: 0.5,
    borderTopColor: '#e2e8f0',
    paddingTop: 4,
  },
  footerBrand: {
    fontFamily: 'Helvetica',
    color: '#64748b',
  },
});

interface ExamPdfDocumentProps {
  exam: Exam;
}

export const ExamPdfDocument: React.FC<ExamPdfDocumentProps> = ({ exam }) => {
  const isFullWidthQuestion = (q: ExamQuestion) => {
    if (q.sub_questions && q.sub_questions.length > 2) return true;
    if (q.question_text && q.question_text.length > 120) return true;
    return false;
  };

  return (
    <Document>
      {/* ---------------- QUESTION PAPER PAGE(S) ---------------- */}
      <Page size="A4" style={styles.page}>
        {/* Minimalist Worksheet Header */}
        <View style={styles.headerContainer}>
          <View style={styles.headerTopRow}>
            {/* Left Column: Student Name & Meta */}
            <View style={styles.headerFieldCol}>
              <Text style={styles.headerLabelText}>Name: _______________________________</Text>
              <Text style={styles.headerLabelText}>Date: ______________  Per: ________</Text>
            </View>

            {/* Center Column: Subject & Title */}
            <View style={styles.headerTitleCol}>
              <Text style={styles.institutionTitle}>
                {exam.subject ? `${exam.subject}` : 'Academic Assessment'}
              </Text>
              <Text style={styles.examSubHeader}>
                {exam.prompt ? (exam.prompt.length > 40 ? `${exam.prompt.slice(0, 40)}...` : exam.prompt) : 'Worksheet'}
              </Text>
            </View>

            {/* Right Column: Score Box */}
            <View style={styles.headerScoreCol}>
              <View style={styles.scoreBox}>
                <Text style={styles.scoreTitle}>Score / Grade</Text>
                <Text style={styles.scoreBlank}>_____ / _____</Text>
              </View>
            </View>
          </View>

          {/* Directions Banner */}
          <View style={styles.directionsBanner}>
            <Text style={styles.directionsText}>
              Directions: Show all work clearly. Write final answers in the designated answer spaces.
            </Text>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Part I: Examination Problems</Text>
          <Text style={styles.sectionBadge}>{exam.number_of_questions} Questions</Text>
        </View>

        {/* Question Grid */}
        <View style={styles.questionGridContainer}>
          {exam.questions.map((q, index) => {
            const fullWidth = isFullWidthQuestion(q);

            return (
              <View
                key={q.id || `q-${index}`}
                style={[
                  styles.questionCard,
                  fullWidth ? styles.cardWidthFull : styles.cardWidthHalf,
                ]}
                wrap={false}
              >
                {/* Question Header */}
                <View style={styles.questionHeaderRow}>
                  <Text style={styles.questionNumberText}>{index + 1}.</Text>
                  <Text style={styles.questionPromptText}>
                    {TextFormattingService.formatForDisplay(q.question_text)}
                  </Text>
                </View>

                {/* Sub-questions List */}
                {q.sub_questions && q.sub_questions.length > 0 && (
                  <View style={styles.cardSubQuestionList}>
                    {q.sub_questions.map((sq, sqIdx) => (
                      <View key={sqIdx} style={styles.cardSubQuestionRow}>
                        <Text style={styles.cardSubQuestionLabel}>
                          {String.fromCharCode(97 + sqIdx)})
                        </Text>
                        <Text style={styles.cardSubQuestionText}>
                          {TextFormattingService.formatForDisplay(sq.text)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Render Dynamic Web Visual or SVG Diagram if present */}
                {q.diagram?.image_url || q.diagram?.raw_svg ? (
                  <View style={styles.diagramWrapper}>
                    <GeometryDiagram question={q} />
                  </View>
                ) : null}

                {/* Fillable Answer Lines at Bottom Right */}
                <View style={styles.answerLineBlock}>
                  {q.sub_questions && q.sub_questions.length > 0 ? (
                    q.sub_questions.map((_, sqIdx) => (
                      <View key={sqIdx} style={styles.answerLineRow}>
                        <Text style={styles.answerLineLabel}>
                          {String.fromCharCode(97 + sqIdx)}):
                        </Text>
                        <View style={styles.answerBlankLine} />
                      </View>
                    ))
                  ) : (
                    <View style={styles.answerLineRow}>
                      <Text style={styles.answerLineLabel}>Answer:</Text>
                      <View style={styles.answerBlankLine} />
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerBrand}>Learny Labs Academic Evaluation System</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>

      {/* ---------------- ANSWER KEY & DETAILED SOLUTIONS PAGE ---------------- */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerFieldCol}>
              <Text style={styles.headerLabelText}>OFFICIAL SOLUTION GUIDE</Text>
              <Text style={styles.headerLabelText}>Date Generated: {new Date().toLocaleDateString()}</Text>
            </View>
            <View style={styles.headerTitleCol}>
              <Text style={styles.institutionTitle}>ANSWER KEY & SOLUTIONS</Text>
              <Text style={styles.examSubHeader}>
                {exam.subject ? `${exam.subject} — Teacher Solutions` : 'Teacher Solutions Guide'}
              </Text>
            </View>
            <View style={styles.headerScoreCol}>
              <View style={styles.scoreBox}>
                <Text style={styles.scoreTitle}>Answer Key</Text>
                <Text style={styles.scoreBlank}>Confidential</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Part II: Solutions & Marking Scheme</Text>
          <Text style={styles.sectionBadge}>Step-by-Step</Text>
        </View>

        {/* Solutions List */}
        {exam.questions.map((q, index) => (
          <View key={`sol-${q.id || index}`} style={styles.solutionCard} wrap={false}>
            {/* Header */}
            <View style={styles.solutionHeaderRow}>
              <Text style={styles.solutionQuestionBadge}>Q{index + 1}.</Text>
              <Text style={styles.solutionQuestionText}>
                {TextFormattingService.formatForDisplay(q.question_text)}
              </Text>
            </View>

            {/* Main Solution Box */}
            {q.answer_key && (
              <View style={styles.mainSolutionBox}>
                <Text style={styles.solutionBoxTitle}>Main Solution & Explanation:</Text>
                <Text style={styles.solutionBoxText}>
                  {TextFormattingService.formatForDisplay(q.answer_key)}
                </Text>
              </View>
            )}

            {/* Sub-Questions Solution List */}
            {q.sub_questions && q.sub_questions.length > 0 && (
              <View style={styles.subSolutionListBlock}>
                {q.sub_questions.map((sq, sqIdx) => (
                  <View key={`sub-sol-${sqIdx}`} style={styles.subSolutionItemContainer}>
                    <View style={styles.subSolutionPromptRow}>
                      <Text style={styles.subSolutionLabel}>
                        {String.fromCharCode(97 + sqIdx)})
                      </Text>
                      <Text style={styles.subSolutionPromptText}>
                        {TextFormattingService.formatForDisplay(sq.text)}
                      </Text>
                    </View>
                    <View style={styles.subAnswerPill}>
                      <Text style={styles.subAnswerPillTitle}>
                        Solution ({String.fromCharCode(97 + sqIdx)}):
                      </Text>
                      <Text style={styles.subAnswerPillText}>
                        {TextFormattingService.formatForDisplay(sq.answer)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerBrand}>Learny Labs Teacher Solution Guide</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};
