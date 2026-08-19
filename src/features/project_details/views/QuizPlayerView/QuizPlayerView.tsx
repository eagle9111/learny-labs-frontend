'use client';

import React from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Check,
  ArrowRight,
  Trophy,
  Sparkles,
  BookOpen,
  RotateCw,
} from 'lucide-react';
import { useQuizPlayer } from '../../hooks/useQuizPlayer';
import styles from './QuizPlayerView.module.css';

export interface QuizPlayerViewProps {
  projectId: string;
  quizId: string;
  onClose?: () => void;
}

export const QuizPlayerView: React.FC<QuizPlayerViewProps> = ({
  projectId,
  quizId,
  onClose,
}) => {
  const {
    containerRef,
    quizData,
    isLoading,
    error,
    currentQuestion,
    currentIndex,
    totalQuestions,
    selectedAnswers,
    answeredCount,
    progressPercentage,
    isSubmitting,
    submissionResult,
    resultsFilter,
    setResultsFilter,
    filteredResults,
    isFullscreen,
    toggleFullscreen,
    isExitConfirmOpen,
    requestExit,
    confirmExit,
    cancelExit,
    selectOption,
    clearCurrentAnswer,
    resetAllAnswers,
    goToNext,
    goToPrev,
    submitQuiz,
    handleRetake,
  } = useQuizPlayer({ projectId, quizId, onClose });

  const isLastQuestion = currentIndex === totalQuestions - 1;
  const currentAnswer = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;

  const scorePercentage = submissionResult ? Math.round(submissionResult.percentage) : 0;
  const correctCount = submissionResult ? submissionResult.score : 0;
  const totalCount = submissionResult ? submissionResult.total_questions : 0;
  const incorrectCount = totalCount - correctCount;

  return (
    <div ref={containerRef} className={styles.fullscreenOverlay}>
      <div className={styles.studioLayout}>
        {/* ================= TOP APP BAR ================= */}
        <header className={styles.topAppBar}>
          {/* Left: Quiet Exit & Title */}
          <div className={styles.appBarLeft}>
            <button
              type="button"
              className={styles.exitBtn}
              onClick={requestExit}
              title="Exit Practice Studio (Esc)"
            >
              <X size={18} />
            </button>
            <span className={styles.quizTitle} title={quizData?.title || 'Practice Quiz'}>
              {quizData?.title || 'Practice Quiz'}
            </span>
          </div>

          {/* Center: Thin Calm Progress Bar */}
          {!submissionResult && !isLoading && totalQuestions > 0 && (
            <div className={styles.appBarCenter}>
              <div className={styles.progressCounterText}>
                Question {currentIndex + 1} of {totalQuestions}
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={`${styles.progressFill} ${
                    styles[
                      `p_${Math.min(
                        100,
                        Math.max(0, Math.round(progressPercentage / 5) * 5)
                      )}`
                    ] || styles.p_0
                  }`}
                />
              </div>
            </div>
          )}

          {/* Right: Fullscreen utility */}
          <div className={styles.appBarRight}>
            <button
              type="button"
              className={styles.utilityBtn}
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </header>

        {/* ================= MAIN CONTENT STAGE ================= */}
        <main className={styles.mainStage}>
          {/* Loading State */}
          {isLoading && (
            <div className={styles.stateContainer}>
              <Loader2 size={32} className={styles.spinningLoader} />
              <p className={styles.stateMessage}>Loading questions...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className={styles.stateContainer}>
              <div className={styles.errorIconWrapper}>
                <AlertTriangle size={28} />
              </div>
              <p className={styles.errorMessage}>{error}</p>
              <button
                type="button"
                className={styles.errorRetryBtn}
                onClick={requestExit}
              >
                Return to Dashboard
              </button>
            </div>
          )}

          {/* ================= TEST TAKING VIEW ================= */}
          {!isLoading && !error && !submissionResult && currentQuestion && (
            <div key={currentQuestion.id} className={styles.questionCanvas}>
              {/* All Answered Notice Banner */}
              {answeredCount === totalQuestions && totalQuestions > 0 && (
                <div className={styles.allAnsweredBanner}>
                  <div className={styles.allAnsweredBannerLeft}>
                    <CheckCircle2 size={18} className={styles.allAnsweredIcon} />
                    <div className={styles.allAnsweredTextGroup}>
                      <span className={styles.allAnsweredHeading}>
                        All {totalQuestions} questions completed!
                      </span>
                      <span className={styles.allAnsweredSubheading}>
                        You can review your answers or click Submit to grade and view your full breakdown.
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.bannerSubmitBtn}
                    onClick={submitQuiz}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={14} className={styles.spinningLoader} />
                        <span>Grading...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit & View Results</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Question Index & Topic Header */}
              <div className={styles.questionMetaRow}>
                <div className={styles.questionMetaLeft}>
                  <span className={styles.questionIndexLabel}>
                    Question {currentIndex + 1} of {totalQuestions}
                  </span>
                  {currentQuestion.topic && (
                    <>
                      <span className={styles.metaDot}>•</span>
                      <span className={styles.questionTopicLabel}>{currentQuestion.topic}</span>
                    </>
                  )}
                </div>

                {/* Option to clear selection for this question */}
                {currentAnswer && (
                  <button
                    type="button"
                    className={styles.clearChoiceBtn}
                    onClick={() => clearCurrentAnswer(currentQuestion.id)}
                    title="Clear selected choice for this question"
                  >
                    <RotateCcw size={13} />
                    <span>Clear selection</span>
                  </button>
                )}
              </div>

              {/* Question Stem */}
              <div className={styles.questionCard}>
                <h3 className={styles.questionText}>
                  {currentQuestion.question_text}
                </h3>
              </div>

              {/* Options List */}
              <div className={styles.optionsList}>
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected =
                    (selectedAnswers[currentQuestion.id] || '').toUpperCase() ===
                    opt.id.toUpperCase();
                  const optionCardClass = [
                    styles.optionCard,
                    isSelected ? styles.optionCardSelected : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  const keyLabel = ['A', 'B', 'C', 'D'][idx] || opt.id;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={optionCardClass}
                      onClick={() => selectOption(currentQuestion.id, opt.id)}
                    >
                      <div className={styles.keycap}>
                        <span>{keyLabel}</span>
                      </div>

                      <span className={styles.optionText}>{opt.text}</span>

                      <div className={styles.radioIndicator}>
                        {isSelected && <Check size={13} className={styles.checkIcon} />}
                      </div>
                    </button>
                  );
                })}
              </div>            
            </div>
          )}

          {/* ================= RESULTS / SUBMISSION VIEW ================= */}
          {!isLoading && !error && submissionResult && (
            <div className={styles.resultsCanvas}>
              {/* Grand Hero Score Banner */}
              <div
                className={`${styles.resultsHero} ${
                  scorePercentage >= 80
                    ? styles.resultsHeroMastery
                    : scorePercentage >= 60
                    ? styles.resultsHeroPassing
                    : styles.resultsHeroPractice
                }`}
              >
                <div className={styles.trophyIconWrapper}>
                  {scorePercentage >= 80 ? (
                    <Trophy size={36} className={styles.heroTrophyIcon} />
                  ) : scorePercentage >= 60 ? (
                    <Sparkles size={36} className={styles.heroSparklesIcon} />
                  ) : (
                    <BookOpen size={36} className={styles.heroBookIcon} />
                  )}
                </div>

                <div className={styles.resultsHeroInfo}>
                  <div className={styles.heroBadgeRow}>
                    <span className={styles.heroStatusPill}>Assessment Completed</span>
                    {quizData?.difficulty && (
                      <span className={styles.heroDifficultyPill}>
                        {quizData.difficulty}
                      </span>
                    )}
                  </div>

                  <h3 className={styles.resultsHeroTitle}>
                    {scorePercentage >= 80
                      ? 'Mastery Achieved! 🎉'
                      : scorePercentage >= 60
                      ? 'Great Effort! 🎯'
                      : 'Practice Complete 📚'}
                  </h3>

                  <p className={styles.resultsHeroSubtitle}>
                    {scorePercentage >= 80
                      ? `Outstanding work! You scored ${correctCount} out of ${totalCount} questions correctly.`
                      : scorePercentage >= 60
                      ? `Solid understanding! You scored ${correctCount} out of ${totalCount} questions correctly. Review missed areas below.`
                      : `Keep practicing! You scored ${correctCount} out of ${totalCount} questions correctly. Study the detailed explanations below.`}
                  </p>
                </div>
              </div>

              {/* Stats 3-Grid */}
              <div className={styles.statsCardsGrid}>
                <div className={styles.statMetricCard}>
                  <div className={styles.statMetricHeader}>
                    <span className={styles.statMetricLabel}>Overall Score</span>
                    <span className={styles.statMetricPill}>{scorePercentage >= 60 ? 'Passed' : 'Needs Review'}</span>
                  </div>
                  <div className={styles.statMetricValue}>{scorePercentage}%</div>
                  <div className={styles.statMetricBar}>
                    <div
                      className={styles.statMetricBarFill}
                      style={{ width: `${Math.min(100, Math.max(0, scorePercentage))}%` }}
                    />
                  </div>
                </div>

                <div className={styles.statMetricCard}>
                  <div className={styles.statMetricHeader}>
                    <span className={styles.statMetricLabel}>Correct Answers</span>
                    <CheckCircle2 size={16} className={styles.statIconCorrect} />
                  </div>
                  <div className={`${styles.statMetricValue} ${styles.statValueCorrect}`}>
                    {correctCount} <span className={styles.statMetricTotal}>/ {totalCount}</span>
                  </div>
                  <div className={styles.statMetricDesc}>Questions mastered</div>
                </div>

                <div className={styles.statMetricCard}>
                  <div className={styles.statMetricHeader}>
                    <span className={styles.statMetricLabel}>Incorrect Answers</span>
                    <XCircle size={16} className={styles.statIconIncorrect} />
                  </div>
                  <div className={`${styles.statMetricValue} ${styles.statValueIncorrect}`}>
                    {incorrectCount} <span className={styles.statMetricTotal}>/ {totalCount}</span>
                  </div>
                  <div className={styles.statMetricDesc}>Questions for review</div>
                </div>
              </div>

              {/* Filter Tabs & Review Explorer Header */}
              <div className={styles.reviewFilterRow}>
                <div className={styles.reviewHeadingBlock}>
                  <h4 className={styles.reviewHeading}>Question Breakdown</h4>
                  <p className={styles.reviewSubheading}>
                    Review your answers, correct solutions, and pedagogical explanations.
                  </p>
                </div>

                <div className={styles.filterPillGroup}>
                  <button
                    type="button"
                    className={`${styles.filterBtn} ${
                      resultsFilter === 'all' ? styles.filterBtnActive : ''
                    }`}
                    onClick={() => setResultsFilter('all')}
                  >
                    All ({totalCount})
                  </button>
                  <button
                    type="button"
                    className={`${styles.filterBtn} ${
                      resultsFilter === 'incorrect' ? styles.filterBtnActive : ''
                    }`}
                    onClick={() => setResultsFilter('incorrect')}
                  >
                    Incorrect ({incorrectCount})
                  </button>
                  <button
                    type="button"
                    className={`${styles.filterBtn} ${
                      resultsFilter === 'correct' ? styles.filterBtnActive : ''
                    }`}
                    onClick={() => setResultsFilter('correct')}
                  >
                    Correct ({correctCount})
                  </button>
                </div>
              </div>

              {/* Question Review Cards */}
              <div className={styles.reviewList}>
                {filteredResults.map((res) => {
                  const isCorrect = res.is_correct;
                  const reviewItemClass = [
                    styles.reviewItem,
                    isCorrect ? styles.reviewItemCorrect : styles.reviewItemIncorrect,
                  ].join(' ');

                  return (
                    <div key={res.question_id} className={reviewItemClass}>
                      <div className={styles.reviewItemHeader}>
                        <div className={styles.reviewItemMeta}>
                          <span className={styles.reviewItemIndex}>Question {res.question_order}</span>
                        </div>

                        <div
                          className={`${styles.resultTag} ${
                            isCorrect ? styles.resultTagCorrect : styles.resultTagIncorrect
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 size={14} />
                              <span>Correct</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={14} />
                              <span>Incorrect</span>
                            </>
                          )}
                        </div>
                      </div>

                      <h4 className={styles.reviewItemQuestionText}>{res.question_text}</h4>

                      {/* Options Breakdown */}
                      <div className={styles.reviewOptionsList}>
                        {res.options.map((opt) => {
                          const isUserSelected =
                            (res.selected_option_id || '').toUpperCase() === opt.id.toUpperCase();
                          const isCorrectOption =
                            (res.correct_option_id || '').toUpperCase() === opt.id.toUpperCase();

                          let optionStyle = styles.reviewOptionNormal;
                          if (isCorrectOption) {
                            optionStyle = styles.reviewOptionCorrect;
                          } else if (isUserSelected && !isCorrectOption) {
                            optionStyle = styles.reviewOptionWrong;
                          }

                          return (
                            <div key={opt.id} className={`${styles.reviewOptionCard} ${optionStyle}`}>
                              <span className={styles.reviewKeycap}>{opt.id}</span>
                              <span className={styles.reviewOptionText}>{opt.text}</span>
                              {isCorrectOption && (
                                <span className={styles.correctBadge}>✓ Correct Answer</span>
                              )}
                              {isUserSelected && !isCorrectOption && (
                                <span className={styles.userWrongBadge}>✕ Your Choice</span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Pedagogical Explanation Box */}
                      {res.explanation && (
                        <div className={styles.explanationBox}>
                          <div className={styles.explanationHeaderRow}>
                            <Sparkles size={14} className={styles.explanationIcon} />
                            <span className={styles.explanationLabel}>Concept & Solution Explanation</span>
                          </div>
                          <p className={styles.explanationText}>{res.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* ================= BOTTOM COMMAND DOCK ================= */}
        <footer className={styles.bottomDock}>
          {!submissionResult ? (
            <div className={styles.dockInner}>
              <div className={styles.dockLeft}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={goToPrev}
                  disabled={currentIndex === 0 || isSubmitting}
                  title="Previous Question (←)"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                {answeredCount > 0 && (
                  <button
                    type="button"
                    className={styles.resetAllBtn}
                    onClick={resetAllAnswers}
                    title="Clear all answered questions and start fresh"
                  >
                    <RotateCw size={13} />
                    <span>Reset All</span>
                  </button>
                )}
              </div>

              <div className={styles.dockCenter}>
                <span className={styles.dockAnsweredCount}>
                  {answeredCount} of {totalQuestions} answered
                </span>
              </div>

              <div className={styles.dockRight}>
                {!isLastQuestion && (
                  <button
                    type="button"
                    className={styles.nextBtn}
                    onClick={goToNext}
                    disabled={isSubmitting}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                )}

                {(isLastQuestion || (answeredCount === totalQuestions && totalQuestions > 0)) && (
                  <button
                    type="button"
                    className={styles.submitBtn}
                    onClick={submitQuiz}
                    disabled={isSubmitting || answeredCount === 0}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className={styles.spinningLoader} />
                        <span>Grading...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Assignment</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.dockResultsInner}>
              <button
                type="button"
                className={styles.retakeBtn}
                onClick={handleRetake}
              >
                <RotateCcw size={15} />
                <span>Retake Quiz (Remake)</span>
              </button>

              <button
                type="button"
                className={styles.doneBtn}
                onClick={confirmExit}
              >
                <span>Return to Hub</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </footer>
      </div>

      {/* ================= EXIT CONFIRMATION DIALOG ================= */}
      {isExitConfirmOpen && (
        <div className={styles.confirmOverlay} onClick={cancelExit}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <h4 className={styles.confirmHeading}>Leave Assessment?</h4>
            <p className={styles.confirmSubtext}>
              You have answered {answeredCount} of {totalQuestions} questions. Your progress is saved, but leaving now will exit your active session.
            </p>
            <div className={styles.confirmButtons}>
              <button
                type="button"
                className={styles.confirmCancelButton}
                onClick={cancelExit}
              >
                Continue Quiz
              </button>
              <button
                type="button"
                className={styles.confirmExitButton}
                onClick={confirmExit}
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
