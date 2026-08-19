import React from 'react';
import { Volume2, Globe, Brain } from 'lucide-react';
import { useProjectDetailsStore } from '../../../store/projectDetailsStore';
import { TokenManagementLevel } from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { Checkbox } from '@/core/shared/components/Checkbox/Checkbox';
import styles from '../../ProjectViews.module.css';

interface PersonalizationSectionProps {
  editingField: string | null;
  handleStartEdit: (field: string) => void;
  handleSaveOverview: () => Promise<void>;
  cancelEdit: () => void;
}

export const PersonalizationSection: React.FC<PersonalizationSectionProps> = ({
  editingField,
  handleSaveOverview,
}) => {
  const project = useProjectDetailsStore((s) => s.project);
  const isSaving = useProjectDetailsStore((s) => s.isSaving);
  const availableVoices = useProjectDetailsStore((s) => s.availableVoices);

  const editedTutorVoice = useProjectDetailsStore((s) => s.editedTutorVoice);
  const setEditedTutorVoice = useProjectDetailsStore((s) => s.setEditedTutorVoice);

  const editedMaxTokens = useProjectDetailsStore((s) => s.editedMaxTokens);
  const setEditedMaxTokens = useProjectDetailsStore((s) => s.setEditedMaxTokens);

  const editedPingTimeout = useProjectDetailsStore((s) => s.editedPingTimeout);
  const setEditedPingTimeout = useProjectDetailsStore((s) => s.setEditedPingTimeout);

  const editedSessionTimeout = useProjectDetailsStore((s) => s.editedSessionTimeout);
  const setEditedSessionTimeout = useProjectDetailsStore((s) => s.setEditedSessionTimeout);

  const editedVadInterruption = useProjectDetailsStore((s) => s.editedVadInterruption);
  const setEditedVadInterruption = useProjectDetailsStore((s) => s.setEditedVadInterruption);

  if (!project) return null;

  const getVoiceOptionsForLanguage = (language: string) => {
    const langMap: Record<string, string> = {
      ENGLISH: 'EN',
      SPANISH: 'ES',
      FRENCH: 'FR',
      GERMAN: 'DE',
      ARABIC: 'AR',
    };
    const langUpper = (language || '').toUpperCase();
    const langCode = langMap[langUpper] || langUpper;
    const filtered = availableVoices.filter((v) => v.language === langCode);
    return filtered;
  };

  const voiceOptions = getVoiceOptionsForLanguage(project.language);
  const selectedVoiceValue = voiceOptions.some((o) => o.value === editedTutorVoice)
    ? editedTutorVoice
    : voiceOptions[0]?.value || '';

  const maxTokensOptions = [
    { value: TokenManagementLevel.SHORT, label: 'Short' },
    { value: TokenManagementLevel.MEDIUM, label: 'Medium' },
    { value: TokenManagementLevel.LONG, label: 'Long' },
  ];

  const PING_MIN = 30;
  const PING_MAX = 300;
  const SESSION_MIN = 100;
  const SESSION_MAX = 900;

  const numPing =
    editedPingTimeout === '' || editedPingTimeout === null || editedPingTimeout === undefined
      ? NaN
      : Number(editedPingTimeout);
  const numSession =
    editedSessionTimeout === '' || editedSessionTimeout === null || editedSessionTimeout === undefined
      ? NaN
      : Number(editedSessionTimeout);

  const pingError =
    Number.isNaN(numPing) || numPing < PING_MIN || numPing > PING_MAX
      ? `Must be ${PING_MIN}–${PING_MAX}s`
      : !Number.isNaN(numSession) && numPing >= numSession
      ? `Must be less than session timeout (< ${numSession}s)`
      : null;

  const sessionError =
    Number.isNaN(numSession) || numSession < SESSION_MIN || numSession > SESSION_MAX
      ? `Must be ${SESSION_MIN}–${SESSION_MAX}s`
      : !Number.isNaN(numPing) && numSession <= numPing
      ? `Must be greater than ping timeout (> ${numPing}s)`
      : null;

  const handleSaveInternal = async () => {
    if (editingField === 'ping_timeout' && pingError) return;
    if (editingField === 'session_timeout' && sessionError) return;
    await handleSaveOverview();
  };

  return (
    <div className={`${styles.sidebarCard} ${styles.personalizationSectionCard}`}>
      <div className={styles.sidebarCardHeader}>
        <div className={styles.sidebarCardHeaderTitleGroup}>
          <Volume2 size={16} />
          <h3>Personalization</h3>
        </div>
      </div>
      <div className={styles.sidebarCardBody}>
        <div className={styles.metadataList}>
          {/* Tutor Voice */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Volume2 size={16} /> <span>Tutor Voice</span>
              <InfoTooltip content="Select the voice used by the AI tutor." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={voiceOptions}
                    value={selectedVoiceValue}
                    onChange={(e) => {
                      setEditedTutorVoice(e.target.value);
                      setTimeout(() => handleSaveInternal(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Token Management (Response Length) */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Brain size={16} /> <span>Response Length</span>
              <InfoTooltip content="Controls maximum generated tokens per AI answer: Short (Up to 100 tokens max), Medium (Up to 300 tokens max), or Long (Up to 600 tokens max)." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={maxTokensOptions}
                    value={editedMaxTokens}
                    onChange={(e) => {
                      setEditedMaxTokens(e.target.value as TokenManagementLevel);
                      setTimeout(() => handleSaveInternal(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Ping Timeout */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Globe size={16} /> <span>Inactivity Ping Timeout (s)</span>
              <InfoTooltip
                content={`Seconds of inactivity before the AI checks in. Range: ${PING_MIN}–${PING_MAX}s.`}
              />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <input
                    type="number"
                    value={editedPingTimeout}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditedPingTimeout(val === '' ? '' : parseInt(val, 10));
                    }}
                    onBlur={() => {
                      if (!pingError && Number(editedPingTimeout) !== project.ping_timeout_seconds) {
                        handleSaveInternal();
                      }
                    }}
                    className={`${styles.inputField} ${pingError ? styles.inputFieldError : ''}`}
                    min={PING_MIN}
                    max={PING_MAX}
                    disabled={isSaving}
                  />
                  {pingError && <span className={styles.fieldErrorText}>{pingError}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Session Auto-close Timeout */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Globe size={16} /> <span>Session Auto-close Timeout (s)</span>
              <InfoTooltip
                content={`Total idle seconds before session closes. Range: ${SESSION_MIN}–${SESSION_MAX}s (must be at least 3× ping timeout).`}
              />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <input
                    type="number"
                    value={editedSessionTimeout}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditedSessionTimeout(val === '' ? '' : parseInt(val, 10));
                    }}
                    onBlur={() => {
                      if (!sessionError && Number(editedSessionTimeout) !== project.session_timeout_seconds) {
                        handleSaveInternal();
                      }
                    }}
                    className={`${styles.inputField} ${sessionError ? styles.inputFieldError : ''}`}
                    min={SESSION_MIN}
                    max={SESSION_MAX}
                    disabled={isSaving}
                  />
                  {sessionError && <span className={styles.fieldErrorText}>{sessionError}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* VAD Interruption (Stop AI on Speech) */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Volume2 size={16} /> <span>Auto-Stop AI (VAD Interruption)</span>
              <InfoTooltip content="If enabled, the AI will instantly stop talking when you start speaking." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <Checkbox
                  checked={editedVadInterruption}
                  onChange={(checked) => {
                    setEditedVadInterruption(checked);
                    setTimeout(() => handleSaveInternal(), 0);
                  }}
                  disabled={isSaving}
                  label={editedVadInterruption ? 'Enabled' : 'Disabled'}
                  size="md"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
