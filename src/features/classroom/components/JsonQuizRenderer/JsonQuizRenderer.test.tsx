import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { JsonQuizRenderer } from './JsonQuizRenderer';
import { classroomService } from '../../services/classroom.service';
import { audioPlayerService } from '../../services/audio_player.service';

vi.mock('../../services/classroom.service', () => ({
  classroomService: {
    interruptCurrentResponse: vi.fn(),
    sendUserText: vi.fn(),
  },
}));

vi.mock('../../services/audio_player.service', () => ({
  audioPlayerService: {
    stopAndClear: vi.fn(),
  },
}));

describe('JsonQuizRenderer', () => {
  const sampleQuiz = {
    question: 'What is the capital of France?',
    options: ['Berlin', 'Madrid', 'Paris', 'Rome'],
    correct_index: 2,
    explanation: 'Paris is the capital of France.',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders question and options when unsolved', () => {
    render(<JsonQuizRenderer jsonString={JSON.stringify(sampleQuiz)} />);

    expect(screen.getByText('What is the capital of France?')).toBeTruthy();
    expect(screen.getByText('Berlin')).toBeTruthy();
    expect(screen.getByText('Paris')).toBeTruthy();
    expect(screen.queryByText(/Correct Answer/i)).toBeNull();
  });

  it('preserves solved state from JSON payload on mount (simulating page reload)', () => {
    const solvedQuiz = {
      ...sampleQuiz,
      selected_index: 2,
      solved: true,
    };

    render(<JsonQuizRenderer jsonString={JSON.stringify(solvedQuiz)} />);

    // Should already display the solved state
    expect(screen.getByText('Correct Answer')).toBeTruthy();
    expect(screen.getByText('Paris is the capital of France.')).toBeTruthy();

    // All options should be disabled so user cannot re-answer
    const buttons = screen.getAllByRole('button');
    const optionButtons = buttons.filter((btn) => btn.textContent?.includes('Paris') || btn.textContent?.includes('Berlin'));
    optionButtons.forEach((btn) => {
      expect(btn.hasAttribute('disabled')).toBe(true);
    });
  });

  it('restores solved state from localStorage on mount (simulating page reload fallback)', () => {
    const sessionId = 'session-123';
    const itemId = 'item-456';
    const storageKey = `learny_quiz_solved_${sessionId}_${itemId}`;
    localStorage.setItem(storageKey, JSON.stringify({ selectedIndex: 2, solved: true }));

    render(
      <JsonQuizRenderer
        jsonString={JSON.stringify(sampleQuiz)}
        sessionId={sessionId}
        itemId={itemId}
      />
    );

    expect(screen.getByText('Correct Answer')).toBeTruthy();
    expect(screen.getByText('Paris is the capital of France.')).toBeTruthy();
  });

  it('calls onSolve with updated JSON when option is selected', () => {
    const onSolveMock = vi.fn();
    render(
      <JsonQuizRenderer
        jsonString={JSON.stringify(sampleQuiz)}
        sessionId="session-123"
        itemId="item-456"
        onSolve={onSolveMock}
      />
    );

    const parisBtn = screen.getByText('Paris').closest('button');
    expect(parisBtn).toBeTruthy();
    fireEvent.click(parisBtn!);

    expect(onSolveMock).toHaveBeenCalledTimes(1);
    const updatedPayload = JSON.parse(onSolveMock.mock.calls[0][1]);
    expect(updatedPayload.selected_index).toBe(2);
    expect(updatedPayload.solved).toBe(true);

    expect(classroomService.interruptCurrentResponse).toHaveBeenCalled();
    expect(classroomService.sendUserText).toHaveBeenCalled();
  });

  it('renders remove from board button and calls onRemove when clicked', () => {
    const onRemoveMock = vi.fn();
    const solvedQuiz = {
      ...sampleQuiz,
      selected_index: 2,
      solved: true,
    };

    render(
      <JsonQuizRenderer
        jsonString={JSON.stringify(solvedQuiz)}
        sessionId="session-123"
        itemId="item-456"
        onRemove={onRemoveMock}
      />
    );

    const removeBtn = screen.getByRole('button', { name: /Remove question from board/i });
    expect(removeBtn).toBeTruthy();
    fireEvent.click(removeBtn);

    expect(onRemoveMock).toHaveBeenCalledTimes(1);
  });
});
