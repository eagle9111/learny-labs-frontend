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
  Sparkles,
  BookOpen,
  RotateCw,
  Compass,
  Zap,
} from 'lucide-react';
import { useQuizPlayer } from '../../hooks/useQuizPlayer';
import { QuizMathRenderer } from '../../components/QuizMathRenderer/QuizMathRenderer';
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
    isCompletionModalOpen,
    isResetConfirmOpen,
    isFastTravelOpen,
    unsolvedCount,
    openFastTravel,
    closeFastTravel,
    goToNextUnsolved,
    fastTravelFilter,
    setFastTravelFilter,
    filteredFastTravelQuestions,
    jumpToQuestionAndCloseFastTravel,
    jumpToNextUnsolvedAndCloseFastTravel,
    requestReset,
    cancelReset,
    confirmReset,
    closeCompletionModal,
    confirmSubmitFromModal,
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
        <main
          className={`${styles.mainStage} ${
            !submissionResult ? styles.mainStagePlayer : styles.mainStageResults
          }`}
        >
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
                <div className={styles.questionText}>
                  <QuizMathRenderer text={currentQuestion.question_text} />
                </div>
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

                      <div className={styles.optionText}>
                        <QuizMathRenderer text={opt.text} inline />
                      </div>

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
              {/* Executive Score Hero Card */}
              <div className={styles.resultsHeroCard}>
                <div className={styles.resultsHeroHeaderRow}>
                  <div className={styles.resultsHeroMeta}>
                    <span className={styles.resultsEyebrow}>Assessment Summary</span>
                    <h2 className={styles.resultsTitle}>
                      {quizData?.title || 'MCQ Practice Quiz'}
                    </h2>
                  </div>
                  <div className={styles.resultsScoreDisplay}>
                    <span className={styles.heroScoreValue}>{correctCount}</span>
                    <span className={styles.heroScoreDenom}> / {totalCount}</span>
                  </div>
                </div>

                {/* 3-Column Metrics Grid */}
                <div className={styles.heroStatsGrid}>
                  <div className={styles.heroStatBox}>
                    <span className={styles.heroStatLabel}>Score</span>
                    <span className={styles.heroStatValue}>{scorePercentage}%</span>
                  </div>
                  <div className={styles.heroStatBox}>
                    <span className={styles.heroStatLabel}>Correct</span>
                    <span className={`${styles.heroStatValue} ${styles.statValueGreen}`}>
                      {correctCount} <span className={styles.statSubTotal}>/ {totalCount}</span>
                    </span>
                  </div>
                  <div className={styles.heroStatBox}>
                    <span className={styles.heroStatLabel}>Incorrect</span>
                    <span className={`${styles.heroStatValue} ${styles.statValueRed}`}>
                      {incorrectCount} <span className={styles.statSubTotal}>/ {totalCount}</span>
                    </span>
                  </div>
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

                  return (
                    <div
                      key={res.question_id}
                      className={`${styles.reviewItem} ${
                        isCorrect ? styles.reviewItemCorrect : styles.reviewItemIncorrect
                      }`}
                    >
                      <div className={styles.reviewItemHeader}>
                        <div className={styles.reviewItemMeta}>
                          <span className={styles.reviewItemIndex}>Question {res.question_order}</span>
                          {res.topic && (
                            <>
                              <span className={styles.metaDot}>•</span>
                              <span className={styles.reviewItemTopic}>{res.topic}</span>
                            </>
                          )}
                        </div>

                        <div
                          className={`${styles.resultTag} ${
                            isCorrect ? styles.resultTagCorrect : styles.resultTagIncorrect
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 size={13} />
                              <span>Correct</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={13} />
                              <span>Incorrect</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className={styles.reviewItemQuestionText}>
                        <QuizMathRenderer text={res.question_text} />
                      </div>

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
                              <div className={styles.reviewOptionText}>
                                <QuizMathRenderer text={opt.text} inline />
                              </div>
                              {isCorrectOption && (
                                <span className={styles.correctBadge}>✓ Correct Solution</span>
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
                            <Sparkles size={13} className={styles.explanationIcon} />
                            <span className={styles.explanationLabel}>Solution & Concept Explanation</span>
                          </div>
                          <div className={styles.explanationText}>
                            <QuizMathRenderer text={res.explanation} />
                          </div>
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
                  aria-label="Previous Question"
                >
                  <ChevronLeft size={18} />
                  <span className={styles.btnLabelDesktop}>Previous</span>
                </button>

                {answeredCount > 0 && (
                  <button
                    type="button"
                    className={styles.resetAllBtn}
                    onClick={requestReset}
                    title="Clear all answered questions and start fresh"
                    aria-label="Reset All Answers"
                  >
                    <RotateCw size={15} />
                    <span className={styles.btnLabelDesktop}>Reset All</span>
                  </button>
                )}
              </div>

              <div className={styles.dockCenter}>
                <button
                  type="button"
                  className={`${styles.dockFastTravelTriggerBtn} ${
                    answeredCount === totalQuestions && totalQuestions > 0
                      ? styles.dockAnsweredComplete
                      : ''
                  }`}
                  onClick={openFastTravel}
                  title="Open Question Fast Travel Navigator"
                  aria-label="Open Question Fast Travel Navigator"
                >
                  <Compass size={14} className={styles.fastTravelCompassIcon} />
                  {answeredCount === totalQuestions && totalQuestions > 0 ? (
                    <>
                      <CheckCircle2 size={13} className={styles.dockCompleteCheck} />
                      <span className={styles.answeredCountDesktop}>All {totalQuestions} answered</span>
                      <span className={styles.answeredCountMobile}>{totalQuestions}/{totalQuestions}</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.answeredCountDesktop}>{answeredCount} of {totalQuestions} answered</span>
                      <span className={styles.answeredCountMobile}>{answeredCount}/{totalQuestions}</span>
                    </>
                  )}
                </button>
              </div>

              <div className={styles.dockRight}>
                {!isLastQuestion && (
                  <button
                    type="button"
                    className={styles.nextBtn}
                    onClick={goToNext}
                    disabled={isSubmitting}
                    title="Next Question (→)"
                    aria-label="Next Question"
                  >
                    <span className={styles.btnLabelDesktop}>Next</span>
                    <ChevronRight size={18} />
                  </button>
                )}

                {(isLastQuestion || (answeredCount === totalQuestions && totalQuestions > 0)) && (
                  <button
                    type="button"
                    className={styles.submitBtn}
                    onClick={submitQuiz}
                    disabled={isSubmitting || answeredCount === 0}
                    title="Submit Quiz"
                    aria-label="Submit Quiz"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className={styles.spinningLoader} />
                        <span>Grading...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit</span>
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
                <span>Practice Again</span>
              </button>

              <button
                type="button"
                className={styles.doneBtn}
                onClick={confirmExit}
              >
                <span>Return to Quizzes</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </footer>
      </div>

      {/* ================= RESET CONFIRMATION DIALOG ================= */}
      {isResetConfirmOpen && (
        <div className={styles.confirmOverlay} onClick={cancelReset}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeaderRow}>
              <h4 className={styles.confirmHeading}>Reset All Answers?</h4>
              <button
                type="button"
                className={styles.modalCloseIconBtn}
                onClick={cancelReset}
                aria-label="Close dialog"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p className={styles.confirmSubtext}>
              Are you sure you want to reset? All your selected choices will be cleared and you will start back from Question 1.
            </p>
            <div className={styles.confirmButtons}>
              <button
                type="button"
                className={styles.confirmCancelButton}
                onClick={cancelReset}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.confirmResetDangerBtn}
                onClick={confirmReset}
              >
                <RotateCw size={13} />
                <span>Reset Answers</span>
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* ================= QUIZ COMPLETION POPUP MODAL ================= */}
      {isCompletionModalOpen && (
        <div className={styles.confirmOverlay} onClick={closeCompletionModal}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeaderRow}>
              <h4 className={styles.confirmHeading}>All Questions Answered</h4>
              <button
                type="button"
                className={styles.modalCloseIconBtn}
                onClick={closeCompletionModal}
                aria-label="Close dialog"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p className={styles.confirmSubtext}>
              You have answered all {totalQuestions} questions. Ready to submit and review your score breakdown?
            </p>
            <div className={styles.confirmButtons}>
              <button
                type="button"
                className={styles.confirmCancelButton}
                onClick={closeCompletionModal}
              >
                Review Answers
              </button>
              <button
                type="button"
                className={styles.confirmSubmitButton}
                onClick={confirmSubmitFromModal}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className={styles.spinningLoader} />
                    <span>Grading...</span>
                  </>
                ) : (
                  <>
                    <span>View Results</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= FAST TRAVEL NAVIGATOR MODAL / BOTTOM SHEET ================= */}
      {isFastTravelOpen && (
        <div
          className={`${styles.confirmOverlay} ${styles.sheetOverlay}`}
          onClick={closeFastTravel}
        >
          <div className={styles.fastTravelModalBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetHandle} />
            <div className={styles.modalHeaderRow}>
              <div className={styles.fastTravelTitleGroup}>
                <div className={styles.fastTravelHeadingRow}>
                  <Compass size={18} className={styles.fastTravelHeaderIcon} />
                  <h4 className={styles.confirmHeading}>Fast Travel Navigator</h4>
                </div>
                <p className={styles.fastTravelSubtitle}>
                  {answeredCount} answered • {unsolvedCount} unsolved of {totalQuestions} total
                </p>
              </div>
              <button
                type="button"
                className={styles.modalCloseIconBtn}
                onClick={closeFastTravel}
                aria-label="Close fast travel navigator"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Filter pills and quick action */}
            <div className={styles.fastTravelControlsRow}>
              <div className={styles.filterPillGroup}>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${
                    fastTravelFilter === 'all' ? styles.filterBtnActive : ''
                  }`}
                  onClick={() => setFastTravelFilter('all')}
                >
                  All ({totalQuestions})
                </button>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${
                    fastTravelFilter === 'unsolved' ? styles.filterBtnActive : ''
                  }`}
                  onClick={() => setFastTravelFilter('unsolved')}
                >
                  Unsolved ({unsolvedCount})
                </button>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${
                    fastTravelFilter === 'answered' ? styles.filterBtnActive : ''
                  }`}
                  onClick={() => setFastTravelFilter('answered')}
                >
                  Answered ({answeredCount})
                </button>
              </div>
            </div>

            {/* Questions Grid */}
            <div className={styles.fastTravelGridContainer}>
              <div className={styles.fastTravelGrid}>
                {filteredFastTravelQuestions.map((item) => {
                  const chipClass = [
                    styles.fastTravelChip,
                    item.isAnswered ? styles.chipSolved : styles.chipUnsolved,
                    item.isCurrent ? styles.chipCurrent : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      key={item.question.id}
                      type="button"
                      className={chipClass}
                      onClick={() => jumpToQuestionAndCloseFastTravel(item.index)}
                      title={`Question ${item.questionNumber}: ${
                        item.isAnswered ? 'Answered' : 'Unsolved'
                      }${item.isCurrent ? ' (Current)' : ''}`}
                    >
                      <span className={styles.chipNumber}>{item.questionNumber}</span>
                      {item.isAnswered && (
                        <Check size={11} className={styles.chipCheckIcon} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className={styles.fastTravelLegendRow}>
              <div className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.legendDotCurrent}`} />
                <span>Current</span>
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.legendDotSolved}`} />
                <span>Answered</span>
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.legendDotUnsolved}`} />
                <span>Unsolved</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
