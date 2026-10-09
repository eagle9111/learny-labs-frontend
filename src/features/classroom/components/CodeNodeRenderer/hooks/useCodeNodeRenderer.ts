import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  CodeNodePayload,
  CodeViewMode,
  CodeContainerMode,
} from '../types/code-node.types';
import { CodeSandboxService } from '../services/code-sandbox.service';

export const useCodeNodeRenderer = (content: string, mode: 'compact' | 'preview' | 'full' = 'preview', preferPreview = false) => {
  const lineNumbersRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // 1. Safely Parse Payload with robust language auto-detection
  const payload: CodeNodePayload = useMemo(() => {
    try {
      const parsed = JSON.parse(content);
      if (typeof parsed === 'object' && parsed !== null) {
        const lang = (parsed.language || '').toLowerCase().trim();
        return {
          title: parsed.title || 'Interactive Code',
          language: lang || 'html',
          code: parsed.code || '',
          css: parsed.css || '',
          js: parsed.js || '',
          description: parsed.description || '',
          editable: parsed.editable !== false,
        };
      }
    } catch {
      // Content is raw text/code
    }

    // Auto-detect language from raw text or markdown fences
    const raw = (content || '').trim();
    let detectedLang = 'html';
    let rawCode = raw;

    const fenceMatch = raw.match(/^```([a-zA-Z0-9_-]*)\s*([\s\S]*?)\s*```$/);
    if (fenceMatch) {
      if (fenceMatch[1]) {
        detectedLang = fenceMatch[1].toLowerCase().trim();
      }
      rawCode = fenceMatch[2].trim();
    } else if (/\b(def|import|print|class|elif)\b/.test(raw)) {
      detectedLang = 'python';
    } else if (/\b(function|const|let|console\.)\b/.test(raw)) {
      detectedLang = 'javascript';
    } else if (/<(!doctype|html|div|p|h1|button)/i.test(raw)) {
      detectedLang = 'html';
    }

    return {
      title: 'Interactive Code',
      language: detectedLang,
      code: rawCode,
      css: '',
      js: '',
      description: '',
      editable: true,
    };
  }, [content]);

  const isWebLang = useMemo(() => {
    return CodeSandboxService.isWebLanguage(payload.language);
  }, [payload.language]);

  const isExecutable = useMemo(() => {
    return CodeSandboxService.isExecutableLanguage(payload.language);
  }, [payload.language]);

  // Default to Preview for web languages, Code for Python/backend
  const [activeTab, setActiveTab] = useState<CodeViewMode>(() => {
    if (mode === CodeContainerMode.FULL && isExecutable && !preferPreview) {
      return CodeViewMode.SPLIT;
    }
    return isWebLang ? CodeViewMode.PREVIEW : CodeViewMode.CODE;
  });

  const [currentCode, setCurrentCode] = useState<string>(payload.code);
  const [currentCss, setCurrentCss] = useState<string>(payload.css || '');
  const [currentJs, setCurrentJs] = useState<string>(payload.js || '');
  const [renderedSrcDoc, setRenderedSrcDoc] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Sync state when incoming payload changes
  useEffect(() => {
    setCurrentCode(payload.code);
    setCurrentCss(payload.css || '');
    setCurrentJs(payload.js || '');
  }, [payload]);

  // Debounced iframe live update to eliminate typing flickering
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const doc = CodeSandboxService.compileSrcDoc(currentCode, currentCss, currentJs, payload.language);
        setRenderedSrcDoc(doc);
      } catch (e) {
        console.warn('[CodeNodeRenderer] Compile safe catch:', e);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [currentCode, currentCss, currentJs, payload.language]);

  // Check if code has been edited
  const isModified = useMemo(() => {
    return (
      currentCode !== payload.code ||
      currentCss !== (payload.css || '') ||
      currentJs !== (payload.js || '')
    );
  }, [currentCode, currentCss, currentJs, payload]);

  // Immediate manual run trigger with auto-switch to preview tab and zero frontend crashes
  const handleRun = useCallback(() => {
    try {
      setIsRunning(true);
      // If student is on the code editor tab, switch to preview so they actually see the executed output!
      if (activeTab === CodeViewMode.CODE) {
        setActiveTab(CodeViewMode.PREVIEW);
      }
      const doc = CodeSandboxService.compileSrcDoc(currentCode, currentCss, currentJs, payload.language);
      setRenderedSrcDoc('');
      setTimeout(() => {
        setRenderedSrcDoc(doc);
        setIsRunning(false);
      }, 60);
    } catch (e) {
      console.warn('[CodeNodeRenderer] Safe catch on run:', e);
      setIsRunning(false);
    }
  }, [currentCode, currentCss, currentJs, payload.language, activeTab]);

  // Reset to original payload
  const handleReset = useCallback(() => {
    setCurrentCode(payload.code);
    setCurrentCss(payload.css || '');
    setCurrentJs(payload.js || '');
  }, [payload]);

  // Copy code to clipboard
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }, [currentCode]);

  // Smooth Tab key indentation support without losing focus
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const updated = currentCode.substring(0, start) + '  ' + currentCode.substring(end);
      setCurrentCode(updated);

      // Restore cursor position after state change
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  }, [currentCode]);

  // Synchronize vertical scroll between line numbers gutter and textarea
  const handleScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  }, []);

  // Compute line numbers
  const lineNumbers = useMemo(() => {
    const count = Math.max(1, currentCode.split('\n').length);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [currentCode]);

  return {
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
  };
};
