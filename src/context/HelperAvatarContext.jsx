import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { voiceService } from '../services/voiceService';
import {
  IDLE_NUDGE_MESSAGE,
  buildGuidingHint,
  buildSummaryClosing,
  pickCorrectPraise,
  pickEncouragingWrong,
} from '../config/pedagogicalHelper';

const MUTE_STORAGE_KEY = 'bilsem_helper_muted_v1';
const IDLE_NUDGE_DELAY_MS = 20000;
const BUBBLE_AUTOHIDE_AFTER_SPEECH_MS = 3500;
const BUBBLE_AUTOHIDE_MUTED_MS = 4500;

const HelperAvatarContext = createContext(null);

function readStoredMuted() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MUTE_STORAGE_KEY);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // localStorage erişilemiyorsa varsayılanı kullan
  }
  return null;
}

function writeStoredMuted(muted) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // yoksay
  }
}

function formatBubbleText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
}

const EMPTY_SESSION = {
  id: null,
  visible: false,
  mode: 'hidden', // 'practice' | 'exam' | 'summary' | 'hidden'
  questionKey: '',
  questionText: '',
  hintText: '',
  category: '',
  audioKey: '',
  isAnswered: false,
  autoSpeak: true,
  onRepeat: null,
};

export function HelperAvatarProvider({
  activeProfile = null,
  onSetSpeechEnabled = null,
  children,
}) {
  const [muted, setMuted] = useState(() => {
    const stored = readStoredMuted();
    if (stored !== null) return stored;
    return activeProfile ? activeProfile.speechEnabled === false : false;
  });

  const [isSpeaking, setIsSpeaking] = useState(() => voiceService.isSpeaking);
  const [mood, setMood] = useState('idle');
  const [bubbleText, setBubbleText] = useState('');
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [nudging, setNudging] = useState(false);
  const [session, setSession] = useState(EMPTY_SESSION);

  const sessionRef = useRef(session);
  const mutedRef = useRef(muted);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const bubbleTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const nudgeAnimTimerRef = useRef(null);
  const lastSpokenQuestionKeyRef = useRef('');
  const wasSpeakingRef = useRef(false);
  const lastProfileIdRef = useRef(activeProfile?.id || null);

  const profileId = activeProfile?.id || null;
  const profileSpeechEnabled = activeProfile?.speechEnabled;

  // Profil değiştiğinde veya ses ayarı dışarıdan güncellendiğinde eşitle
  useEffect(() => {
    if (!profileId) return;
    const profileChanged = lastProfileIdRef.current !== profileId;
    lastProfileIdRef.current = profileId;
    const stored = readStoredMuted();
    if (stored !== null && profileChanged) {
      mutedRef.current = stored;
      voiceService.configure({ enabled: !stored });
      if (profileSpeechEnabled === stored && onSetSpeechEnabled) {
        onSetSpeechEnabled(!stored);
      }
      queueMicrotask(() => setMuted(stored));
      return;
    }
    if (typeof profileSpeechEnabled === 'boolean') {
      const nextMuted = !profileSpeechEnabled;
      mutedRef.current = nextMuted;
      writeStoredMuted(nextMuted);
      voiceService.configure({ enabled: !nextMuted });
      queueMicrotask(() => setMuted(nextMuted));
    }
  }, [profileId, profileSpeechEnabled, onSetSpeechEnabled]);

  // voiceService konuşma durumunu dinle
  useEffect(() => {
    return voiceService.subscribe((speakingNow) => {
      setIsSpeaking(speakingNow);
    });
  }, []);

  const clearBubbleTimer = useCallback(() => {
    if (bubbleTimerRef.current && typeof window !== 'undefined') {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
  }, []);

  const scheduleBubbleAutoHide = useCallback(
    (delayMs) => {
      clearBubbleTimer();
      if (typeof window === 'undefined') return;
      bubbleTimerRef.current = window.setTimeout(() => {
        setBubbleVisible(false);
        setMood('idle');
        bubbleTimerRef.current = null;
      }, delayMs);
    },
    [clearBubbleTimer]
  );

  // Konuşma bittiğinde avatarı anında idle durumuna döndür, balonu birkaç saniye sonra kapat
  useEffect(() => {
    if (wasSpeakingRef.current && !isSpeaking) {
      queueMicrotask(() => {
        setMood((prev) => (prev === 'talking' ? 'idle' : prev));
      });
      if (bubbleVisible) {
        scheduleBubbleAutoHide(BUBBLE_AUTOHIDE_AFTER_SPEECH_MS);
      }
    }
    wasSpeakingRef.current = isSpeaking;
  }, [isSpeaking, bubbleVisible, scheduleBubbleAutoHide]);

  useEffect(() => {
    return () => {
      clearBubbleTimer();
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (nudgeAnimTimerRef.current) window.clearTimeout(nudgeAnimTimerRef.current);
    };
  }, [clearBubbleTimer]);

  const dismissBubble = useCallback(() => {
    clearBubbleTimer();
    setBubbleVisible(false);
    if (!voiceService.isSpeaking) {
      setMood('idle');
    }
  }, [clearBubbleTimer]);

  const say = useCallback(
    (
      text,
      {
        mood: nextMood = 'talking',
        tone = null,
        speak = true,
        force = false,
        bubble = null,
        showBubble = false,
        audioKey = '',
        category = '',
      } = {}
    ) => {
      const speechText = String(text || '').trim();
      if (!speechText) return;

      clearBubbleTimer();
      setMood(nextMood === 'talking' ? 'idle' : nextMood);

      if (showBubble) {
        const displayBubble = formatBubbleText(bubble ?? speechText);
        setBubbleText(displayBubble);
        setBubbleVisible(true);
      }

      const resolvedTone =
        tone ||
        (nextMood === 'celebrating'
          ? 'celebration'
          : nextMood === 'encouraging'
            ? 'encouraging'
            : nextMood === 'thinking'
              ? 'hint'
              : 'question');

      const canSpeak = speak && (!mutedRef.current || force);
      if (canSpeak) {
        voiceService.speak(speechText, {
          force,
          tone: resolvedTone,
          audioKey,
          category: category || sessionRef.current.category || '',
        });
      } else if (showBubble) {
        scheduleBubbleAutoHide(BUBBLE_AUTOHIDE_MUTED_MS);
      }
    },
    [clearBubbleTimer, scheduleBubbleAutoHide]
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    writeStoredMuted(next);
    voiceService.configure({ enabled: !next });
    if (next) {
      voiceService.stop();
    }
    setMuted(next);
    if (onSetSpeechEnabled) {
      onSetSpeechEnabled(!next);
    }
  }, [onSetSpeechEnabled]);

  const repeatQuestion = useCallback(() => {
    const current = sessionRef.current;
    voiceService.stop();
    if (typeof current.onRepeat === 'function') {
      current.onRepeat();
      if (current.questionText) {
        clearBubbleTimer();
        setMood('idle');
        setBubbleText(formatBubbleText(current.questionText));
        setBubbleVisible(true);
        if (mutedRef.current) {
          scheduleBubbleAutoHide(BUBBLE_AUTOHIDE_MUTED_MS);
        }
      }
      return;
    }
    if (current.questionText) {
      say(current.questionText, {
        mood: 'talking',
        tone: 'question',
        audioKey: current.audioKey || '',
        speak: !mutedRef.current,
        bubble: current.questionText,
        showBubble: true,
      });
    }
  }, [clearBubbleTimer, say, scheduleBubbleAutoHide]);

  const requestHint = useCallback(() => {
    const current = sessionRef.current;
    if (current.mode !== 'practice') return;
    const hint =
      current.hintText ||
      buildGuidingHint({
        category: current.category,
      });
    say(hint, {
      mood: 'thinking',
      tone: 'hint',
      speak: !mutedRef.current,
      bubble: hint,
      showBubble: true,
    });
  }, [say]);

  const celebrateCorrect = useCallback(
    (streak = 1, customText = '') => {
      const line = customText || pickCorrectPraise(streak);
      say(line, {
        mood: 'celebrating',
        tone: 'celebration',
        speak: !mutedRef.current,
        bubble: line,
      });
      return line;
    },
    [say]
  );

  const encourageWrong = useCallback(
    (category = '', customText = '') => {
      const line = customText || pickEncouragingWrong(category || sessionRef.current.category);
      say(line, {
        mood: 'encouraging',
        tone: 'encouraging',
        speak: !mutedRef.current,
        bubble: line,
      });
      return line;
    },
    [say]
  );

  const announceSummary = useCallback(
    ({ areaTitle, category, correct, total, nextSuggestion, studentName } = {}) => {
      const closing = buildSummaryClosing({
        areaTitle,
        category: category || sessionRef.current.category,
        correct,
        total,
        nextSuggestion,
        studentName: studentName || activeProfile?.name || '',
      });
      const ratio = total > 0 ? correct / total : 1;
      say(closing, {
        mood: ratio >= 0.45 ? 'celebrating' : 'encouraging',
        tone: 'finish',
        audioKey: 'finish_great',
        speak: !mutedRef.current,
        bubble: closing,
      });
      return closing;
    },
    [activeProfile?.name, say]
  );

  // Aktif soru/ekran değiştiğinde eski konuşmayı anında iptal et ve yeni soruyu oku
  useEffect(() => {
    if (!session.visible || session.mode === 'hidden') {
      lastSpokenQuestionKeyRef.current = '';
      clearBubbleTimer();
      const resetTimer = window.setTimeout(() => {
        setBubbleVisible(false);
        setMood('idle');
        setNudging(false);
      }, 0);
      return () => window.clearTimeout(resetTimer);
    }

    const qKey = session.questionKey;
    if (!qKey || qKey === lastSpokenQuestionKeyRef.current) return undefined;

    lastSpokenQuestionKeyRef.current = qKey;
    voiceService.stop();
    clearBubbleTimer();

    const timer = window.setTimeout(() => {
      if (sessionRef.current.questionKey !== qKey) return;
      setNudging(false);
      setBubbleVisible(false);
      if (session.autoSpeak !== false && session.questionText && !mutedRef.current) {
        say(session.questionText, {
          mood: 'talking',
          tone: 'question',
          audioKey: session.audioKey || '',
          speak: true,
          showBubble: false,
        });
      } else {
        setMood('idle');
      }
    }, 160);
    return () => window.clearTimeout(timer);
  }, [
    session.visible,
    session.mode,
    session.questionKey,
    session.questionText,
    session.audioKey,
    session.autoSpeak,
    clearBubbleTimer,
    say,
  ]);

  // Soru cevaplandığında (sonuç kutusu açıldığında) açık konuşma balonunu anında kapat
  useEffect(() => {
    if (!session.isAnswered) return;
    clearBubbleTimer();
    const t = window.setTimeout(() => {
      setBubbleVisible(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [session.isAnswered, clearBubbleTimer]);

  // 20 saniye boyunca hiçbir şıkka dokunulmazsa (sadece Alıştırma modunda) nazik hatırlatma
  useEffect(() => {
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (
      !session.visible ||
      session.mode !== 'practice' ||
      session.isAnswered ||
      !session.questionKey
    ) {
      return undefined;
    }

    const activeKey = session.questionKey;
    idleTimerRef.current = window.setTimeout(() => {
      const cur = sessionRef.current;
      if (
        !cur.visible ||
        cur.mode !== 'practice' ||
        cur.isAnswered ||
        cur.questionKey !== activeKey
      ) {
        return;
      }
      setNudging(true);
      if (nudgeAnimTimerRef.current) {
        window.clearTimeout(nudgeAnimTimerRef.current);
      }
      nudgeAnimTimerRef.current = window.setTimeout(() => {
        setNudging(false);
      }, 1900);

      say(IDLE_NUDGE_MESSAGE, {
        mood: 'thinking',
        tone: 'hint',
        speak: !mutedRef.current,
        bubble: IDLE_NUDGE_MESSAGE,
      });
    }, IDLE_NUDGE_DELAY_MS);

    return () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [session.visible, session.mode, session.isAnswered, session.questionKey, say]);

  const registerSession = useCallback((id, config) => {
    setSession((prev) => {
      const next = {
        ...EMPTY_SESSION,
        ...config,
        id,
      };
      if (
        prev.id === next.id &&
        prev.visible === next.visible &&
        prev.mode === next.mode &&
        prev.questionKey === next.questionKey &&
        prev.questionText === next.questionText &&
        prev.hintText === next.hintText &&
        prev.category === next.category &&
        prev.audioKey === next.audioKey &&
        prev.isAnswered === next.isAnswered &&
        prev.autoSpeak === next.autoSpeak &&
        prev.onRepeat === next.onRepeat
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const clearSession = useCallback((id) => {
    voiceService.stop();
    setSession((prev) => {
      if (prev.id && prev.id !== id) return prev;
      return EMPTY_SESSION;
    });
  }, []);

  const resolvedMood = useMemo(() => {
    if (mood !== 'idle') return mood;
    if (isSpeaking) return 'talking';
    return 'idle';
  }, [mood, isSpeaking]);

  const value = useMemo(
    () => ({
      avatarEmoji: activeProfile?.avatar || '🦉',
      studentName: activeProfile?.name || '',
      mood: resolvedMood,
      isSpeaking,
      bubbleText,
      bubbleVisible,
      muted,
      nudging,
      session,
      say,
      dismissBubble,
      toggleMute,
      repeatQuestion,
      requestHint,
      celebrateCorrect,
      encourageWrong,
      announceSummary,
      registerSession,
      clearSession,
    }),
    [
      activeProfile?.avatar,
      activeProfile?.name,
      resolvedMood,
      isSpeaking,
      bubbleText,
      bubbleVisible,
      muted,
      nudging,
      session,
      say,
      dismissBubble,
      toggleMute,
      repeatQuestion,
      requestHint,
      celebrateCorrect,
      encourageWrong,
      announceSummary,
      registerSession,
      clearSession,
    ]
  );

  return (
    <HelperAvatarContext.Provider value={value}>
      {children}
    </HelperAvatarContext.Provider>
  );
}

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
