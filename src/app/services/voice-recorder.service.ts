import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

// Extend Window interface for SpeechRecognition
interface IWindow extends Window {
  SpeechRecognition: any;
  webkitSpeechRecognition: any;
}

@Injectable({
  providedIn: 'root',
})
export class VoiceRecorderService {
  private recognition: any;
  private isListeningSubject = new BehaviorSubject<boolean>(false);
  private transcriptSubject = new BehaviorSubject<string>('');
  private errorSubject = new BehaviorSubject<string>('');
  private supportedSubject = new BehaviorSubject<boolean>(false);

  /** Emits the final transcript when recognition stops or gets a final result */
  private fieldResultSubject = new Subject<string>();

  /** Which field is currently being voice-filled (null = prescription mode) */
  private activeFieldSubject = new BehaviorSubject<string | null>(null);

  isListening$: Observable<boolean> = this.isListeningSubject.asObservable();
  transcript$: Observable<string> = this.transcriptSubject.asObservable();
  error$: Observable<string> = this.errorSubject.asObservable();
  isSupported$: Observable<boolean> = this.supportedSubject.asObservable();
  fieldResult$: Observable<string> = this.fieldResultSubject.asObservable();
  activeField$: Observable<string | null> = this.activeFieldSubject.asObservable();

  private accumulatedTranscript = '';

  constructor(private ngZone: NgZone) {
    this.initRecognition();
  }

  private initRecognition(): void {
    const windowRef = window as unknown as IWindow;
    const SpeechRecognition =
      windowRef.SpeechRecognition || windowRef.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.supportedSubject.next(false);
      this.errorSubject.next(
        'Speech recognition is not supported in this browser. Please use Chrome or Edge.'
      );
      return;
    }

    this.supportedSubject.next(true);
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-IN';

    this.recognition.onresult = (event: any) => {
      this.ngZone.run(() => {
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          }
        }

        if (finalTranscript) {
          this.accumulatedTranscript += finalTranscript;
          this.transcriptSubject.next(this.accumulatedTranscript);
        }
      });
    };

    this.recognition.onerror = (event: any) => {
      this.ngZone.run(() => {
        let errorMessage = '';
        switch (event.error) {
          case 'not-allowed':
            errorMessage =
              'Microphone access denied. Please allow microphone permission.';
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage =
              'No microphone found. Please connect a microphone.';
            break;
          case 'network':
            errorMessage =
              'Network error. Please check your internet connection.';
            break;
          default:
            errorMessage = `Error: ${event.error}`;
        }
        this.errorSubject.next(errorMessage);
        this.isListeningSubject.next(false);
      });
    };

    this.recognition.onend = () => {
      this.ngZone.run(() => {
        // Emit field result when stopping
        if (this.activeFieldSubject.value && this.accumulatedTranscript.trim()) {
          this.fieldResultSubject.next(this.accumulatedTranscript.trim());
        }
        this.isListeningSubject.next(false);
        this.activeFieldSubject.next(null);
      });
    };
  }

  /** Start listening for a specific field (short utterance) */
  startFieldListening(fieldName: string): void {
    if (!this.recognition) {
      this.errorSubject.next('Speech recognition is not available.');
      return;
    }

    this.errorSubject.next('');
    this.accumulatedTranscript = '';
    this.transcriptSubject.next('');
    this.activeFieldSubject.next(fieldName);

    try {
      this.recognition.start();
      this.isListeningSubject.next(true);
    } catch (e) {
      this.errorSubject.next('Failed to start speech recognition.');
    }
  }

  /** Start listening for prescription (continuous) */
  startListening(): void {
    if (!this.recognition) {
      this.errorSubject.next('Speech recognition is not available.');
      return;
    }

    this.errorSubject.next('');
    this.accumulatedTranscript = '';
    this.transcriptSubject.next('');
    this.activeFieldSubject.next(null);

    try {
      this.recognition.start();
      this.isListeningSubject.next(true);
    } catch (e) {
      this.errorSubject.next('Failed to start speech recognition.');
    }
  }

  stopListening(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.isListeningSubject.next(false);
    }
  }

  clearTranscript(): void {
    this.accumulatedTranscript = '';
    this.transcriptSubject.next('');
  }

  get isSupported(): boolean {
    return this.supportedSubject.value;
  }

  get activeField(): string | null {
    return this.activeFieldSubject.value;
  }
}
