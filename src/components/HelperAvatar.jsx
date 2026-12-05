import { useEffect, useState } from 'react';
import { AlertTriangle, AudioLines, Lightbulb, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { AnimatedAvatar } from './AnimatedAvatar';
import { useHelperAvatar } from '../context/HelperAvatarContext';
import { voiceService } from '../services/voiceService';

const MOOD_RING_CLASSES = {
  idle: 'border-indigo-200 bg-white',
  talking: 'border-indigo-400 bg-indigo-50/70 shadow-indigo-100',
  thinking: 'border-amber-300 bg-amber-50/70 shadow-amber-100',
  celebrating: 'border-emerald-400 bg-emerald-50/80 shadow-emerald-100',
  encouraging: 'border-rose-300 bg-rose-50/70 shadow-rose-100',
};

const BUBBLE_TONE_CLASSES = {
  idle: 'bg-white border-indigo-200 text-slate-800',
  talking: 'bg-white border-indigo-300 text-slate-800',
  thinking: 'bg-amber-50 border-amber-300 text-amber-950',
  celebrating: 'bg-emerald-50 border-emerald-300 text-emerald-950',
  encouraging: 'bg-rose-50 border-rose-200 text-slate-800',
};

function SoundWaves({ active = false, compact = false }) {
  if (!active) return null;
  const barHeights = compact ? ['h-2.5', 'h-4', 'h-3'] : ['h-3', 'h-5', 'h-3.5'];
  return (
    <span
      className="inline-flex items-end gap-0.5 px-1"
      aria-hidden="true"
    >
      {barHeights.map((hClass, idx) => (
        <span
          key={idx}
          className={`voice-bar w-1 rounded-full bg-indigo-500 ${hClass}`}
          style={{ animationDelay: `${idx * 0.14}s` }}
        />
      ))}
    </span>
  );
}

export function HelperAvatar({
  emoji = '🦉',
  mood = 'idle',
  speaking = false,
  nudge = false,
  size = 'md',
  bubbleText = '',
  bubbleVisible = false,
  onDismissBubble = null,
  onRepeat = null,
  onHint = null,
  showHint = false,
  muted = false,
  onToggleMute = null,
  showControls = true,
  compact = false,
  bubblePlacement = 'top', // 'top' | 'right'
  avatarLabel = 'Soruyu tekrar dinle',
}) {
  const ringClass = MOOD_RING_CLASSES[mood] || MOOD_RING_CLASSES.idle;
  const bubbleTone = BUBBLE_TONE_CLASSES[mood] || BUBBLE_TONE_CLASSES.idle;
  const canRepeat = typeof onRepeat === 'function';

  const bubbleNode = bubbleVisible && bubbleText ? (
    <div
      role="status"
      aria-live="polite"
      className={`helper-bubble-in relative rounded-2xl border-2 px-3.5 py-2.5 shadow-lg shadow-slate-900/10 ${bubbleTone} ${
        compact ? 'max-w-[240px] sm:max-w-[290px]' : 'max-w-md'
      }`}
    >
      <div className="flex items-start gap-2">
        <p className="text-xs sm:text-sm font-semibold leading-snug line-clamp-2 flex-1">
          {bubbleText}
        </p>
        {onDismissBubble && (
          <button
            type="button"
            onClick={onDismissBubble}
            aria-label="Konuşma balonunu kapat"
            className="shrink-0 -mr-1 -mt-0.5 inline-flex items-center justify-center w-6 h-6 min-h-0 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div
      className={`inline-flex ${
        bubblePlacement === 'right'
          ? 'flex-col sm:flex-row sm:items-center gap-3'
          : 'flex-col items-end gap-2'
      }`}
    >
      {bubblePlacement === 'top' && bubbleNode}

      <div className="inline-flex items-center gap-2">
        {/* 3 kompakt, anlaşılır kontrol butonu */}
        {showControls && (
          <div className="inline-flex items-center gap-1.5 rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-200/90 p-1.5 shadow-md shadow-slate-900/8">
            {canRepeat && (
              <button
                type="button"
                onClick={onRepeat}
                title="Soruyu tekrar oku"
                aria-label="Soruyu tekrar oku"
                className="inline-flex items-center justify-center w-9 h-9 min-h-[36px] sm:w-9 sm:h-9 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:scale-95 transition-all cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}

            {showHint && typeof onHint === 'function' && (
              <button
                type="button"
                onClick={onHint}
                title="Küçük ipucu al"
                aria-label="Küçük ipucu al"
                className="inline-flex items-center justify-center w-9 h-9 min-h-[36px] sm:w-9 sm:h-9 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
            )}

            {typeof onToggleMute === 'function' && (
              <button
                type="button"
                onClick={onToggleMute}
                title={muted ? 'Sesi aç' : 'Sesi kapat'}
                aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
                aria-pressed={muted}
                className={`inline-flex items-center justify-center w-9 h-9 min-h-[36px] sm:w-9 sm:h-9 rounded-xl active:scale-95 transition-all cursor-pointer ${
                  muted
                    ? 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <AudioLines className="w-4 h-4" />}
              </button>
            )}
          </div>
        )}

        {/* Etkileşimli Maskot + Yumuşak Ses Dalgası */}
        <button
          type="button"
          onClick={canRepeat ? onRepeat : undefined}
          title={canRepeat ? avatarLabel : undefined}
          aria-label={canRepeat ? avatarLabel : 'Yardımcı maskot'}
          className={`relative inline-flex items-center justify-center rounded-2xl border-2 p-1 shadow-lg transition-transform active:scale-95 ${ringClass} ${
            canRepeat ? 'cursor-pointer hover:scale-[1.03]' : 'cursor-default'
          }`}
        >
          <AnimatedAvatar
            emoji={emoji}
            mood={mood}
            speaking={speaking}
            nudge={nudge}
            size={size}
          />
          {speaking && (
            <span className="absolute -left-2 -top-2 inline-flex items-center rounded-xl bg-white border border-indigo-200 px-1.5 py-1 shadow-xs">
              <SoundWaves active compact={compact} />
            </span>
          )}
        </button>
      </div>

      {bubblePlacement === 'right' && bubbleNode}
    </div>
  );
}

// Tüm test, etkinlik, sınav ve sonuç ekranlarında soruyu ve şıkları kapatmadan köşede duran merkezi yardımcı avatar
// Ayrıca uygulama genelinde Gemini TTS hatalarını görünür bildirimle gösterir.
export function HelperAvatarDock() {
  const {
    avatarEmoji,
    mood,
    isSpeaking,
    bubbleText,
    bubbleVisible,
    muted,
    nudging,
    session,
    dismissBubble,
    toggleMute,
    repeatQuestion,
    requestHint,
  } = useHelperAvatar();

  const [voiceState, setVoiceState] = useState(() => voiceService.getState());

  useEffect(() => voiceService.subscribeState(setVoiceState), []);

  const errorBanner = voiceState.lastError ? (
    <div
      role="alert"
      className="fixed top-4 right-4 z-50 max-w-sm rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2.5 text-rose-900 shadow-lg flex items-start gap-2.5"
    >
      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="text-xs font-extrabold text-rose-900">Seslendirme Hatası</div>
        <p className="text-[11px] font-medium text-rose-800 leading-snug mt-0.5 break-words">
          {voiceState.lastError}
        </p>
      </div>
      <button
        type="button"
        onClick={() => voiceService.clearError()}
        aria-label="Hata bildirimini kapat"
        className="p-1 rounded-lg text-rose-500 hover:text-rose-800 hover:bg-rose-100 transition cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  ) : null;

  if (!session.visible || session.mode === 'hidden') {
    return errorBanner;
  }

  const isPractice = session.mode === 'practice';
  const showRepeat = session.mode === 'practice' || session.mode === 'exam';
  const lifted = session.isAnswered;
  const showAiVoiceTag = voiceState.isSpeaking || voiceState.isLoading;

  return (
    <>
      {errorBanner}
      <aside
        aria-label="Yardımcı avatar"
        className={`fixed right-3 sm:right-5 z-40 pointer-events-none transition-all duration-200 ${
          lifted ? 'bottom-24 sm:bottom-24' : 'bottom-3 sm:bottom-5'
        }`}
      >
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          {showAiVoiceTag && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-2.5 py-1 text-[11px] font-bold shadow-md">
              <Sparkles className="w-3 h-3" />
              <span>
                Yapay Zeka Sesi: {voiceState.activeVoiceName}
                {voiceState.isLoading ? '…' : ''}
              </span>
            </div>
          )}
          <HelperAvatar
            emoji={avatarEmoji}
            mood={mood}
            speaking={isSpeaking}
            nudge={nudging}
            size="sm"
            compact
            bubblePlacement="top"
            bubbleText={bubbleText}
            bubbleVisible={bubbleVisible}
            onDismissBubble={dismissBubble}
            onRepeat={showRepeat ? repeatQuestion : null}
            onHint={isPractice ? requestHint : null}
            showHint={isPractice}
            muted={muted}
            onToggleMute={toggleMute}
            showControls
            avatarLabel="Soruyu tekrar oku"
          />
        </div>
      </aside>
    </>
  );
}
