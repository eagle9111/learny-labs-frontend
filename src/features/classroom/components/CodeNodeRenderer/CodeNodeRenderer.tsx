'use client';

import React, { useEffect, useEffectEvent, useRef } from 'react';
import { Code2, Play, Copy, Check, Eye, Columns, RotateCcw } from 'lucide-react';
import {
  CodeNodePayload,
  CodeNodeRendererProps,
  CodeViewMode,
  CodeContainerMode,
} from './types/code-node.types';
export type { CodeNodePayload, CodeNodeRendererProps };
import { useCodeNodeRenderer } from './hooks/useCodeNodeRenderer';
import styles from './CodeNodeRenderer.module.css';

export const CodeNodeRenderer: React.FC<CodeNodeRendererProps> = ({
  content,
  onRuntimeStatus,
  preferPreview = false,
  simulationView = false,
  mode = CodeContainerMode.PREVIEW,
}) => {
  const {
    payload,
    isWebLang,
    isExecutable,
    activeTab,
    setActiveTab,
    currentCode,
    setCurrentCode,
    renderedSrcDoc,
    copied,
    isRunning,
    isModified,
    lineNumbers,
    lineNumbersRef,
    textareaRef,
    handleRun,
    handleReset,
    handleCopy,
    handleKeyDown,
    handleScroll,
  } = useCodeNodeRenderer(content, mode, preferPreview);

  const previewRef = useRef<HTMLIFrameElement>(null);
  const reportStatus = useEffectEvent((status: 'loading' | 'running' | 'error') => onRuntimeStatus?.(status));
  useEffect(() => { reportStatus('loading'); }, [renderedSrcDoc]);
  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.source !== previewRef.current?.contentWindow) return;
      if (event.data?.type === 'HTML_PREVIEW_READY') reportStatus('running');
      if (event.data?.type === 'HTML_PREVIEW_ERROR') reportStatus('error');
    };
    window.addEventListener('message',listener);
    return () => window.removeEventListener('message',listener);
  }, []);

  const containerModeClass =
    mode === CodeContainerMode.COMPACT
      ? styles.containerCompact
      : mode === CodeContainerMode.FULL
      ? styles.containerFull
      : styles.containerPreview;

  return (
    <div className={`${styles.container} ${containerModeClass} ${simulationView ? styles.simulationView : ''}`}>
      {/* Sleek Minimalist Header */}
      {simulationView ? <div data-simulation-header className={styles.header}><h3 className={styles.title}>{payload.title}</h3></div> : <div className={styles.header}>
        <div className={styles.titleSection}>
          <Code2 size={15} className={styles.titleIcon} />
          <h3 className={styles.title}>{payload.title}</h3>
          <span className={styles.langPill}>{payload.language.toUpperCase()}</span>
        </div>

        {/* View Switcher Tabs (Preview/Console / Code / Split) for executable languages */}
        {isExecutable && (
          <div className={styles.viewSwitcher}>
            <button
              className={`${styles.viewTabBtn} ${activeTab === CodeViewMode.PREVIEW ? styles.viewTabBtnActive : ''}`}
              onClick={() => setActiveTab(CodeViewMode.PREVIEW)}
              title={isWebLang ? 'Live Browser Preview' : 'Console Output'}
            >
              <Eye size={12} />
              <span>{isWebLang ? 'Preview' : 'Console'}</span>
            </button>
            <button
              className={`${styles.viewTabBtn} ${activeTab === CodeViewMode.CODE ? styles.viewTabBtnActive : ''}`}
              onClick={() => setActiveTab(CodeViewMode.CODE)}
              title="Code Editor"
            >
              <Code2 size={12} />
              <span>Code</span>
            </button>
            {mode !== CodeContainerMode.COMPACT && (
              <button
                className={`${styles.viewTabBtn} ${activeTab === CodeViewMode.SPLIT ? styles.viewTabBtnActive : ''}`}
                onClick={() => setActiveTab(CodeViewMode.SPLIT)}
                title="Split View"
              >
                <Columns size={12} />
                <span>Split</span>
              </button>
            )}
          </div>
        )}

        {/* Essential Actions: Run (only if executable), Reset, Copy */}
        <div className={styles.actions}>
          {isExecutable && (
            <button
              className={`${styles.actionBtn} ${styles.runBtn} ${isRunning ? styles.runningPulse : ''}`}
              onClick={handleRun}
              title="Run / Execute"
            >
              <Play size={12} />
              <span>Run</span>
            </button>
          )}

          {isModified && (
            <button
              className={styles.actionBtn}
              onClick={handleReset}
              title="Reset changes"
            >
              <RotateCcw size={12} />
            </button>
          )}

          <button
            className={`${styles.actionBtn} ${copied ? styles.successBtn : ''}`}
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy code'}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
        </div>
      </div>}

      {/* Main Workspace */}
      <div className={styles.workspace}>
        {activeTab === CodeViewMode.SPLIT && isExecutable ? (
          /* Split View Layout */
          <div className={styles.splitLayout}>
            <div className={styles.splitPane}>
              <div className={styles.editorPane}>
                <div ref={lineNumbersRef} className={styles.lineNumbersGutter}>
                  {lineNumbers.map((n) => (
                    <div key={n} className={styles.lineNumberItem}>
                      {n}
                    </div>
                  ))}
                </div>
                <textarea
                  ref={textareaRef}
                  value={currentCode}
                  onChange={(e) => setCurrentCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onScroll={handleScroll}
                  className={styles.codeTextarea}
                  spellCheck={false}
                  disabled={!payload.editable}
                  placeholder="Type code here..."
                />
              </div>
            </div>
            <div className={styles.splitPane}>
              <div className={`${styles.previewPane} ${!isWebLang ? styles.consolePane : ''}`}>
                <iframe
                  ref={previewRef}
                  srcDoc={renderedSrcDoc}
                  sandbox="allow-scripts allow-modals"
                  className={`${styles.previewIframe} ${!isWebLang ? styles.consoleIframe : ''}`}
                  title={isWebLang ? 'Live Preview' : 'Console Output'}
                />
              </div>
            </div>
          </div>
        ) : activeTab === CodeViewMode.CODE || !isExecutable ? (
          /* Full Code Editor View */
          <div className={styles.editorPane}>
            <div ref={lineNumbersRef} className={styles.lineNumbersGutter}>
              {lineNumbers.map((n) => (
                <div key={n} className={styles.lineNumberItem}>
                  {n}
                </div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={currentCode}
              onChange={(e) => setCurrentCode(e.target.value)}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              className={styles.codeTextarea}
              spellCheck={false}
              disabled={!payload.editable}
              placeholder="Type code here..."
            />
          </div>
        ) : (
          /* Full Live Preview View */
          <div className={`${styles.previewPane} ${!isWebLang ? styles.consolePane : ''}`}>
            <iframe
              ref={previewRef}
              srcDoc={renderedSrcDoc}
              sandbox="allow-scripts allow-modals"
              className={`${styles.previewIframe} ${!isWebLang ? styles.consoleIframe : ''}`}
              title={isWebLang ? 'Live Preview' : 'Console Output'}
            />
          </div>
        )}
      </div>
    </div>
  );
};
export default CodeNodeRenderer;
