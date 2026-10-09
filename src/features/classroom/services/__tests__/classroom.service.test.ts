/**
 * Comprehensive unit tests for the ClassroomService SSE event handling.
 * Covers: pipeline log mapping, AIState transitions, transcript filtering,
 * board events, intent extraction, cleanup, and error handling.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ─── Mock Dependencies ──────────────────────────────────────────
vi.mock('@/core/apis/api_helpers', () => ({
  postStreamRequest: vi.fn(),
}));

vi.mock('../audio_player.service', () => ({
  audioPlayerService: {
    playBase64Audio: vi.fn(),
    stopAndClear: vi.fn(),
    cleanup: vi.fn(),
  },
}));

vi.mock('@/core/shared/alert', () => ({
  showAlert: vi.fn(),
}));

// ─── Import After Mocks ─────────────────────────────────────────
import { classroomService, PipelineLogData } from '../classroom.service';
import { AIState } from '../../interfaces/classroom.interface';


// ─── Helper: Access handleServerEvent via public-facing listeners ─
function simulateServerEvent(data: Record<string, unknown>) {
  // Access the private handleServerEvent indirectly by calling it through
  // the internal method. We cast to any to access private methods in tests.
  (classroomService as any).handleServerEvent(data);
}

// ═══════════════════════════════════════════════════════════════════
// 1. Pipeline Log Event Mapping
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Pipeline Log Events', () => {
  let logData: PipelineLogData | null;
  let unsubLog: () => void;

  beforeEach(() => {
    logData = null;
    unsubLog = classroomService.subscribePipelineLog((data) => {
      logData = data;
    });
  });

  afterEach(() => {
    unsubLog();
  });

  it('maps pipeline_start to context icon and analyzing label', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'pipeline_start', session_id: '123', prompt: 'hi' });
    expect(logData).not.toBeNull();
    expect(logData!.step).toBe('pipeline_start');
    expect(logData!.iconType).toBe('context');
    expect(logData!.label).toContain('context');
  });

  it('maps thinking step to thinking icon', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'thinking' });
    expect(logData!.step).toBe('thinking');
    expect(logData!.iconType).toBe('thinking');
    expect(logData!.label).toMatch(/next (?:step|response)/i);
  });

  it('maps analyzing_intent step to intent icon', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'analyzing_intent', intent: { u: 'confused' } });
    expect(logData!.step).toBe('analyzing_intent');
    expect(logData!.iconType).toBe('intent');
    expect(logData!.label).toMatch(/question|comprehension/i);
  });

  it('maps tool_exec for manage_board_grid clear to clearing label', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'manage_board_grid', args: { action: 'clear' } });
    expect(logData!.iconType).toBe('tool');
    expect(logData!.label).toMatch(/clearing/i);
  });

  it('maps tool_exec for manage_board_grid add to updating label', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'manage_board_grid', args: { action: 'add' } });
    expect(logData!.label).toMatch(/adding|updating/i);
  });

  it('renders backend simulation-generation progress before execution begins', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_generation', tool_name: 'render_simulation', label: 'Writing the simulation model and controls...' });
    expect(logData!.step).toBe('tool_generation');
    expect(logData!.iconType).toBe('tool');
    expect(logData!.tool_name).toBe('render_simulation');
    expect(logData!.label).toBe('Writing the simulation model and controls...');
  });

  it('maps tool_exec for render_simulation', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'render_simulation', args: {} });
    expect(logData!.label).toContain('simulation');
  });

  it('maps tool_exec for search_web', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'search_web', args: {} });
    expect(logData!.label).toContain('web');
  });

  it('maps tool_exec for search_image', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'search_image', args: {} });
    expect(logData!.label).toContain('visual');
  });

  it('maps tool_exec for read_project_document', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'read_project_document', args: {} });
    expect(logData!.label).toContain('document');
  });

  it('maps tool_exec for read_board_item', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'read_board_item', args: {} });
    expect(logData!.label).toContain('board');
  });

  it('maps pipeline_end to complete icon', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'pipeline_end' });
    expect(logData!.iconType).toBe('complete');
    expect(logData!.label).toContain('complete');
  });

  it('maps unknown tool to generic label', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'some_future_tool', args: {} });
    expect(logData!.label).toContain('some_future_tool');
  });
});


// ═══════════════════════════════════════════════════════════════════
// 2. AIState Transition Tests
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — AIState Transitions', () => {
  let currentState: AIState | null;
  let unsubState: () => void;

  beforeEach(() => {
    currentState = null;
    unsubState = classroomService.subscribeState((state) => {
      currentState = state;
    });
  });

  afterEach(() => {
    unsubState();
  });

  it('pipeline_start sets THINKING state', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'pipeline_start', session_id: 'x', prompt: 'y' });
    expect(currentState).toBe(AIState.THINKING);
  });

  it('thinking step sets THINKING state', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'thinking' });
    expect(currentState).toBe(AIState.THINKING);
  });

  it('tool_exec sets THINKING state', () => {
    simulateServerEvent({ type: 'agent_pipeline_log', step: 'tool_exec', tool_name: 'render_simulation', args: {} });
    expect(currentState).toBe(AIState.THINKING);
  });

  it('turn_complete sets LISTENING state', () => {
    simulateServerEvent({ type: 'turn_complete' });
    expect(currentState).toBe(AIState.LISTENING);
  });

  it('transcript event sets SPEAKING state', () => {
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: 'Hello student!' });
    expect(currentState).toBe(AIState.SPEAKING);
  });

  it('explicit ai_state event sets state directly', () => {
    simulateServerEvent({ type: 'ai_state', state: 'listening' });
    expect(currentState).toBe('listening');
  });
});


// ═══════════════════════════════════════════════════════════════════
// 3. Transcript Filtering Tests
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Transcript Filtering', () => {
  let lastMessage: { sender: string; text: string } | null;
  let messageCount: number;
  let unsubTranscript: () => void;

  beforeEach(() => {
    lastMessage = null;
    messageCount = 0;
    unsubTranscript = classroomService.subscribeTranscript((msg) => {
      lastMessage = { sender: msg.sender, text: msg.text };
      messageCount++;
    });
  });

  afterEach(() => {
    unsubTranscript();
  });

  it('delivers normal AI transcript', () => {
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: 'Let me explain photosynthesis.' });
    expect(lastMessage).not.toBeNull();
    expect(lastMessage!.text).toContain('photosynthesis');
    expect(lastMessage!.sender).toBe('ai');
  });

  it('preserves leading whitespace on streaming token chunks', () => {
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: ' photosynthesis' });
    expect(lastMessage).not.toBeNull();
    expect(lastMessage!.text).toBe(' photosynthesis');
  });

  it('strips <intent> tags from transcript text', () => {
    simulateServerEvent({
      type: 'transcript',
      sender: 'ai',
      text: 'Good question! <intent>{"u":"confused"}</intent> Let me clarify.',
    });
    expect(lastMessage!.text).not.toContain('<intent>');
    expect(lastMessage!.text).toContain('clarify');
  });

  it('filters out [SESSION_ messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[SESSION_RESUME: Reconnected]' });
    expect(messageCount).toBe(0);
  });

  it('filters out [SYSTEM EVENT messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[SYSTEM EVENT: idle ping]' });
    expect(messageCount).toBe(0);
  });

  it('filters out [SIMULATION CREATED] messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[SIMULATION CREATED] Launched: Concept Simulation [/SIMULATION CREATED]' });
    expect(messageCount).toBe(0);
  });

  it('filters out [BOARD ADD] messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[BOARD ADD] content [/BOARD ADD]' });
    expect(messageCount).toBe(0);
  });

  it('filters out [BOARD RESTORE] messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[BOARD RESTORE] Restored item [/BOARD RESTORE]' });
    expect(messageCount).toBe(0);
  });

  it('filters out [Visual Rendered: messages', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '[Visual Rendered: image_123]' });
    expect(messageCount).toBe(0);
  });

  it('does not emit when text becomes empty after stripping intent', () => {
    messageCount = 0;
    simulateServerEvent({ type: 'transcript', sender: 'ai', text: '<intent>{"u":"confident"}</intent>' });
    expect(messageCount).toBe(0);
  });
});


// ═══════════════════════════════════════════════════════════════════
// 4. Board Grid Events
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Board Grid Events', () => {
  it('notifies board grid listeners on board_grid_update', () => {
    let boardData: Record<string, unknown> | null = null;
    const unsub = classroomService.subscribeBoardGrid((data) => {
      boardData = data;
    });

    simulateServerEvent({ type: 'board_grid_update', action: 'add', content: 'Hello', content_type: 'text' });
    expect(boardData).not.toBeNull();
    expect(boardData!.action).toBe('add');
    expect(boardData!.content).toBe('Hello');

    unsub();
  });

  it('notifies board grid listeners on clear action', () => {
    let boardData: Record<string, unknown> | null = null;
    const unsub = classroomService.subscribeBoardGrid((data) => {
      boardData = data;
    });

    simulateServerEvent({ type: 'board_grid_update', action: 'clear' });
    expect(boardData!.action).toBe('clear');

    unsub();
  });
});


// ═══════════════════════════════════════════════════════════════════
// 5. Student Intent Events
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Student Intent Events', () => {
  it('notifies student intent listeners', () => {
    let intentData: Record<string, unknown> | null = null;
    const unsub = classroomService.subscribeStudentIntent((data) => {
      intentData = data;
    });

    simulateServerEvent({
      type: 'student_intent_update',
      understanding: 'confused',
      state: 'hesitant',
      insight: 'Thinks gravity is constant',
    });
    expect(intentData).not.toBeNull();
    expect(intentData!.understanding).toBe('confused');

    unsub();
  });
});


// ═══════════════════════════════════════════════════════════════════
// 6. Audio Fallback Events
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Audio Fallback', () => {
  it('notifies audio fallback listeners', () => {
    let fallbackText: string | null = null;
    const unsub = classroomService.subscribeAudioFallback((text) => {
      fallbackText = text;
    });

    simulateServerEvent({ type: 'audio_fallback', text: 'Use browser TTS for this' });
    expect(fallbackText).toBe('Use browser TTS for this');

    unsub();
  });
});


// ═══════════════════════════════════════════════════════════════════
// 7. Error Event Handling
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Error Events', () => {
  it('emits transcript with error message on error event', () => {
    let lastMessage: { text: string } | null = null;
    const unsub = classroomService.subscribeTranscript((msg) => {
      lastMessage = { text: msg.text };
    });

    simulateServerEvent({ type: 'error', message: 'Rate limit exceeded' });
    expect(lastMessage).not.toBeNull();
    expect(lastMessage!.text).toContain('Rate limit exceeded');

    unsub();
  });

  it('handles error event with no message gracefully', () => {
    let lastMessage: { text: string } | null = null;
    const unsub = classroomService.subscribeTranscript((msg) => {
      lastMessage = { text: msg.text };
    });

    simulateServerEvent({ type: 'error' });
    expect(lastMessage).not.toBeNull();
    expect(lastMessage!.text).toContain('temporarily resting');

    unsub();
  });
});


// ═══════════════════════════════════════════════════════════════════
// 8. Cleanup and Lifecycle
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Cleanup', () => {
  it('cleanup sets status to disconnected', () => {
    let lastStatus: string | null = null;
    const unsub = classroomService.subscribeStatus((status) => {
      lastStatus = status;
    });

    classroomService.initializeLiveSession('test-session');
    expect(lastStatus).toBe('connected');

    classroomService.cleanup();
    expect(lastStatus).toBe('disconnected');

    unsub();
  });

  it('initializeLiveSession sets state to LISTENING', () => {
    let lastState: AIState | null = null;
    const unsub = classroomService.subscribeState((state) => {
      lastState = state;
    });

    classroomService.initializeLiveSession('test-session');
    expect(lastState).toBe(AIState.LISTENING);

    classroomService.cleanup();
    unsub();
  });
});


// ═══════════════════════════════════════════════════════════════════
// 9. Subscription Management
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Subscription Unsubscribe', () => {
  it('unsubscribed listener does not receive events', () => {
    let count = 0;
    const unsub = classroomService.subscribePipelineLog(() => {
      count++;
    });

    simulateServerEvent({ type: 'agent_pipeline_log', step: 'thinking' });
    expect(count).toBe(1);

    unsub();

    simulateServerEvent({ type: 'agent_pipeline_log', step: 'thinking' });
    expect(count).toBe(1); // Should NOT increase
  });

  it('unsubscribed transcript listener stops receiving', () => {
    let count = 0;
    const unsub = classroomService.subscribeTranscript(() => {
      count++;
    });

    simulateServerEvent({ type: 'transcript', sender: 'ai', text: 'First message.' });
    expect(count).toBe(1);

    unsub();

    simulateServerEvent({ type: 'transcript', sender: 'ai', text: 'Second message.' });
    expect(count).toBe(1);
  });
});


// ═══════════════════════════════════════════════════════════════════
// 10. Null/Malformed Event Handling
// ═══════════════════════════════════════════════════════════════════
describe('ClassroomService — Null/Malformed Events', () => {
  it('handles null data gracefully', () => {
    expect(() => simulateServerEvent(null as any)).not.toThrow();
  });

  it('handles data without type gracefully', () => {
    expect(() => simulateServerEvent({ foo: 'bar' })).not.toThrow();
  });

  it('handles empty object gracefully', () => {
    expect(() => simulateServerEvent({})).not.toThrow();
  });
});
