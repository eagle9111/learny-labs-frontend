'use client';

import React from 'react';
import {
  X,
  Flame,
  Clock,
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  ArrowLeft,
  AlertCircle,
  Clock3,
  Maximize2,
  Minimize2,
  Award,
} from 'lucide-react';
import { useHardcoreQuizPlayer } from '../../hooks/useHardcoreQuizPlayer';
import { QuizMathRenderer } from '../../components/QuizMathRenderer/QuizMathRenderer';
import styles from './HardcoreQuizPlayerView.module.css';

export interface HardcoreQuizPlayerViewProps {
  projectId: string;
  quizIds?: string[];
  sessionIds?: string[];
  maxQuestions?: number;
}

export const HardcoreQuizPlayerView: React.FC<HardcoreQuizPlayerViewProps> = ({
  projectId,
  quizIds,
  sessionIds,
  maxQuestions = 50,
}) => {
  const {
    containerRef,
    isLoading,
    error,
    currentQuestion,
    currentIndex,
    totalQuestions,
    selectedAnswers,
    timeRemaining,
    timeProgressPercentage,
    progressPercentage,
    isTimeExpiring,
    isSubmitting,
    isCompleted,
    result,
    isFullscreen,
    toggleFullscreen,
    handleSelectOption,
    handleExit,
    handleRestart,
  } = useHardcoreQuizPlayer({
    projectId,
    quizIds,
    sessionIds,
    maxQuestions,
  });

  const formatTotalTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={styles.fullscreenOverlay}>
        <div className={styles.studioLayout}>
          <div className={styles.stateContainer}>
            <Loader2 size={32} className={styles.spinningLoader} />
            <p className={styles.stateMessage}>Assembling your hardcore challenge...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || (!currentQuestion && !isCompleted)) {
    return (
      <div className={styles.fullscreenOverlay}>
        <div className={styles.studioLayout}>
          <div className={styles.stateContainer}>
            <div className={styles.errorIconWrapper}>
              <AlertCircle size={28} />
            </div>
            <h3 className={styles.errorTitle}>Unable to Load Challenge</h3>
            <p className={styles.stateMessage}>{error || 'No questions available.'}</p>
            <button type="button" className={styles.returnBtn} onClick={handleExit}>
              <ArrowLeft size={15} />
              <span>Return to Quizzes</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Submitting state
  if (isSubmitting) {
    return (
      <div className={styles.fullscreenOverlay}>
        <div className={styles.studioLayout}>
          <div className={styles.stateContainer}>
            <Loader2 size={32} className={styles.spinningLoader} />
            <p className={styles.stateMessage}>Evaluating performance...</p>
          </div>
        </div>
      </div>
    );
  }

  // ============ RESULTS ============
  if (isCompleted && result) {
    const isMastery = result.percentage >= 70;
    return (
      <div ref={containerRef} className={styles.fullscreenOverlay}>
        <div className={styles.studioLayout}>
          {/* Top Bar */}
          <header className={styles.topAppBar}>
            <div className={styles.appBarLeft}>
              <button type="button" className={styles.exitBtn} onClick={handleExit} title="Exit">
                <X size={18} />
              </button>
              <div className={styles.hardcoreBadge}>
                <Flame size={13} />
                <span>Hardcore Results</span>
              </div>
            </div>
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

          {/* Results Content */}
          <main className={styles.mainStage}>
            <div className={styles.resultsCanvas}>
              {/* Hero Card */}
              <div className={styles.resultsHeroCard}>
                <div className={styles.resultsIconCircle}>
                  {isMastery ? <Trophy size={28} /> : <Award size={28} />}
                </div>

                <div className={styles.heroScoreCol}>
                  <h2 className={styles.heroScore}>
                    {result.score}
                    <span className={styles.heroDenom}>/ {result.total_questions}</span>
                  </h2>
                  <span className={styles.heroPctBadge}>{result.percentage}% Accuracy</span>
                </div>

                {/* Stats Row */}
                <div className={styles.statsGrid}>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Total Time</span>
                    <span className={styles.statValue}>{formatTotalTime(result.seconds_elapsed)}</span>
                  </div>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Timed Out</span>
                    <span className={styles.statValue}>{result.timed_out_count} Qs</span>
                  </div>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Avg Speed</span>
                    <span className={styles.statValue}>
                      {result.total_questions > 0
                        ? `${Math.round(result.seconds_elapsed / result.total_questions)}s / Q`
                        : '—'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className={styles.heroActions}>
                  <button type="button" className={styles.primaryBtn} onClick={handleRestart}>
                    <RotateCcw size={15} />
                    <span>Try Again</span>
                  </button>
                  <button type="button" className={styles.ghostBtn} onClick={handleExit}>
                    <ArrowLeft size={15} />
                    <span>Back to Quizzes</span>
                  </button>
                </div>
              </div>

              {/* Review List */}
              <div className={styles.reviewSection}>
                <h3 className={styles.reviewHeading}>Question Breakdown</h3>

                {result.results.map((item, idx) => {
                  const isTimedOut = item.selected_option_id === null;
                  const isCorrect = item.is_correct;

                  return (
                    <div
                      key={item.question_id || idx}
                      className={`${styles.reviewCard} ${
                        isCorrect
                          ? styles.reviewCorrect
                          : isTimedOut
                          ? styles.reviewTimeout
                          : styles.reviewWrong
                      }`}
                    >
                      <div className={styles.reviewTopRow}>
                        <span className={styles.reviewNum}>Q{idx + 1}</span>
                        {isCorrect ? (
                          <span className={styles.tagCorrect}>
                            <CheckCircle2 size={12} />
                            Correct
                          </span>
                        ) : isTimedOut ? (
                          <span className={styles.tagTimeout}>
                            <Clock3 size={12} />
                            Timed Out
                          </span>
                        ) : (
                          <span className={styles.tagWrong}>
                            <XCircle size={12} />
                            Incorrect ({item.selected_option_id})
                          </span>
                        )}
                      </div>

                      <div className={styles.reviewQuestionText}>
                        <QuizMathRenderer text={item.question_text} />
                      </div>

                      {/* Options */}
                      <div className={styles.reviewOptions}>
                        {item.options.map((opt) => {
                          const isChosen = item.selected_option_id === opt.id;
                          const isExpected = item.correct_option_id === opt.id;

                          let optClass = styles.reviewOptDefault;
                          if (isExpected) optClass = styles.reviewOptCorrect;
                          else if (isChosen && !isExpected) optClass = styles.reviewOptWrong;

                          return (
                            <div key={opt.id} className={`${styles.reviewOpt} ${optClass}`}>
                              <span className={styles.reviewOptLetter}>{opt.id}</span>
                              <span className={styles.reviewOptText}>
                                <QuizMathRenderer text={opt.text} inline />
                              </span>
                              {isExpected && <span className={styles.correctLabel}>✓</span>}
                            </div>
                          );
                        })}
                      </div>

                      {item.explanation && (
                        <div className={styles.explanationBox}>
                          <QuizMathRenderer text={item.explanation} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============ ACTIVE TEST ============
  const currentAnswer = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;

  const progressClass = styles[`p_${progressPercentage}`] || styles.p_0;
  const timerClass = styles[`t_${timeProgressPercentage}`] || styles.t_100;

  return (
    <div ref={containerRef} className={styles.fullscreenOverlay}>
      <div className={styles.studioLayout}>
        {/* Top App Bar */}
        <header className={styles.topAppBar}>
          <div className={styles.appBarLeft}>
            <button type="button" className={styles.exitBtn} onClick={handleExit} title="Exit (Esc)">
              <X size={18} />
            </button>
            <div className={styles.hardcoreBadge}>
              <Flame size={13} />
              <span>Hardcore</span>
            </div>
          </div>

          {/* Center Progress */}
          <div className={styles.appBarCenter}>
            <span className={styles.progressCounterText}>
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <div className={styles.progressTrack}>
              <div className={`${styles.progressFill} ${progressClass}`} />
            </div>
          </div>

          {/* Right: Timer + Fullscreen */}
          <div className={styles.appBarRight}>
            <div
              className={`${styles.countdownBadge} ${
                isTimeExpiring ? styles.countdownExpiring : ''
              }`}
            >
              <Clock size={14} />
              <span>{timeRemaining}s</span>
            </div>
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

        {/* Timer Progress Bar */}
        <div className={styles.timerBarWrapper}>
          <div
            className={`${styles.timerBarFill} ${timerClass} ${
              isTimeExpiring ? styles.timerBarExpiring : ''
            }`}
          />
        </div>

        {/* Main Question Stage */}
        <main className={styles.mainStage}>
          {currentQuestion && (
            <div className={styles.questionCanvas} key={currentQuestion.id}>
              {/* Meta Row */}
              <div className={styles.questionMetaRow}>
                <div className={styles.questionMetaLeft}>
                  <span className={styles.questionIndexLabel}>Question {currentIndex + 1}</span>
                  {currentQuestion.topic && (
                    <>
                      <span className={styles.metaDot}>·</span>
                      <span className={styles.questionTopicLabel}>{currentQuestion.topic}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Question Card */}
              <div className={styles.questionCard}>
                <div className={styles.questionText}>
                  <QuizMathRenderer text={currentQuestion.question_text} />
                </div>
              </div>

              {/* Options List */}
              <div className={styles.optionsList}>
                {currentQuestion.options.map((opt) => {
                  const isSelected = currentAnswer === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.optionCard} ${
                        isSelected ? styles.optionCardSelected : ''
                      }`}
                      onClick={() => handleSelectOption(opt.id)}
                      disabled={currentAnswer !== undefined}
                    >
                      <div className={styles.optionLeft}>
                        <span className={styles.keycap}>{opt.id}</span>
                        <span className={styles.optionText}>
                          <QuizMathRenderer text={opt.text} inline />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
