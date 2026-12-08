import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
} from 'react';

export const HelperAvatarContext = createContext(null);

export function useHelperAvatar() {
  const ctx = useContext(HelperAvatarContext);
  if (!ctx) {
    throw new Error('useHelperAvatar must be used inside HelperAvatarProvider');
  }
  return ctx;
}

// Herhangi bir ekranın veya test modülünün yardımcı avatarı tek satırda yapılandırması için kanca
export function useHelperAvatarSession(config) {
  const { registerSession, clearSession } = useHelperAvatar();
  const sessionId = useId();
  const onRepeatRef = useRef(config?.onRepeat || null);

  useEffect(() => {
    onRepeatRef.current = config?.onRepeat || null;
  }, [config?.onRepeat]);

  const stableOnRepeat = useCallback(() => {
    if (typeof onRepeatRef.current === 'function') {
      onRepeatRef.current();
    }
  }, []);

  const visible = Boolean(config?.visible);
  const mode = config?.mode || 'hidden';
  const questionKey = config?.questionKey || '';
  const questionText = config?.questionText || '';
  const hintText = config?.hintText || '';
  const category = config?.category || '';
  const audioKey = config?.audioKey || '';
  const isAnswered = Boolean(config?.isAnswered);
  const autoSpeak = config?.autoSpeak !== false;
  const hasCustomRepeat = typeof config?.onRepeat === 'function';

  useEffect(() => {
    registerSession(sessionId, {
      visible,
      mode,
      questionKey,
      questionText,
      hintText,
      category,
      audioKey,
      isAnswered,
      autoSpeak,
      onRepeat: hasCustomRepeat ? stableOnRepeat : null,
    });
  }, [
    sessionId,
    registerSession,
    visible,
    mode,
    questionKey,
    questionText,
    hintText,
    category,
    audioKey,
    isAnswered,
    autoSpeak,
    hasCustomRepeat,
    stableOnRepeat,
  ]);

  useEffect(() => {
    return () => {
      clearSession(sessionId);
    };
  }, [sessionId, clearSession]);
}
