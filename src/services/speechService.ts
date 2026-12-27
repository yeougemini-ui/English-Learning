export interface SpeechCapabilities {
  ttsSupported: boolean;
  recognitionSupported: boolean;
  recorderSupported: boolean;
}

export interface EnglishVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionEvent {
  readonly results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent {
  readonly error: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function detectSpeechCapabilities(): SpeechCapabilities {
  const ttsSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const recognitionSupported = getSpeechRecognitionCtor() !== null;

  const recorderSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof window.MediaRecorder !== 'undefined';

  return {
    ttsSupported,
    recognitionSupported,
    recorderSupported,
  };
}

export function getEnglishVoices(): EnglishVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
    }))
    .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
}

export function subscribeVoicesChanged(callback: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return () => undefined;
  }
  const synth = window.speechSynthesis;
  const handler = () => callback();
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', handler);
    return () => synth.removeEventListener('voiceschanged', handler);
  }
  return () => undefined;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function resolveVoice(
  targetLang: 'en-US' | 'en-GB',
  voiceUri?: string
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voiceUri) {
    const selected = voices.find((v) => v.voiceURI === voiceUri);
    if (selected) return selected;
  }
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  if (exact) return exact;
  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
}

export interface SpeakOptions {
  lang?: 'en-US' | 'en-GB';
  rate?: number;
  voiceUri?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}

export function speakEnglishText(text: string, options: SpeakOptions = {}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onError?.('Ваш браузер не поддерживает Web Speech Synthesis API.');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = options.lang ?? 'en-US';
    utterance.lang = targetLang;
    utterance.rate = options.rate ?? 1.0;

    const voice = resolveVoice(targetLang, options.voiceUri);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') {
        options.onEnd?.();
        return;
      }
      options.onError?.(`Ошибка озвучивания речи (${event.error}).`);
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    options.onError?.('Не удалось запустить синтез речи в браузере.');
  }
}

export function speakEnglishSequence(
  lines: Array<{ text: string; rate?: number; pitch?: number }>,
  options: {
    lang?: 'en-US' | 'en-GB';
    rate?: number;
    voiceUri?: string;
    onLineChange?: (index: number) => void;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  } = {}
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onError?.('Ваш браузер не поддерживает Web Speech Synthesis API.');
    return;
  }
  if (lines.length === 0) {
    options.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const targetLang = options.lang ?? 'en-US';
    const voice = resolveVoice(targetLang, options.voiceUri);

    const playAt = (idx: number) => {
      if (idx >= lines.length) {
        options.onLineChange?.(-1);
        options.onEnd?.();
        return;
      }
      const line = lines[idx];
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.lang = targetLang;
      utterance.rate = line.rate ?? options.rate ?? 1.0;
      if (typeof line.pitch === 'number') {
        utterance.pitch = line.pitch;
      }
      if (voice) {
        utterance.voice = voice;
      }
      utterance.onstart = () => options.onLineChange?.(idx);
      utterance.onend = () => {
        window.setTimeout(() => playAt(idx + 1), 260);
      };
      utterance.onerror = (event) => {
        if (event.error === 'interrupted' || event.error === 'canceled') {
          options.onLineChange?.(-1);
          options.onEnd?.();
          return;
        }
        options.onLineChange?.(-1);
        options.onError?.(`Ошибка озвучивания речи (${event.error}).`);
      };
      window.speechSynthesis.speak(utterance);
    };

    playAt(0);
  } catch {
    options.onError?.('Не удалось воспроизвести последовательность реплик.');
  }
}

export function mapRecognitionErrorToRu(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Доступ к микрофону запрещён. Разрешите использование микрофона в настройках браузера.';
    case 'no-speech':
      return 'Речь не распознана. Попробуйте говорить чуть громче и ближе к микрофону.';
    case 'audio-capture':
      return 'Микрофон не найден. Подключите микрофон и попробуйте снова.';
    case 'network':
      return 'Ошибка сети при распознавании речи. SpeechRecognition в некоторых браузерах требует интернет-соединение.';
    case 'aborted':
      return 'Распознавание речи было остановлено.';
    default:
      return `Не удалось распознать речь (${code}). Воспользуйтесь альтернативным упражнением ниже.`;
  }
}

export function createSpeechRecognitionSession(options: {
  lang: 'en-US' | 'en-GB';
  onTranscript: (transcript: string, isFinal: boolean) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): BrowserSpeechRecognition | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = options.lang;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let combined = '';
    let isFinal = false;
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result && result[0]) {
        combined += result[0].transcript;
        if (result.isFinal) isFinal = true;
      }
    }
    options.onTranscript(combined.trim(), isFinal);
  };

  recognition.onerror = (event) => {
    options.onError(mapRecognitionErrorToRu(event.error));
  };

  recognition.onend = () => {
    options.onEnd();
  };

  return recognition;
}
