import { Howl, Howler } from 'howler';
import { music } from '../data/siteContent';

export type Track = (typeof music.tracks)[number];

export type TrackId = string;

const GESTURES = ['touchend', 'click', 'pointerup', 'keydown'] as const;


interface SoundInternals {
  _node?: HTMLAudioElement;
}

class MusicManager {
  private howls = new Map<TrackId, Howl>();
  private current: TrackId | null = null;
  private level: number = music.volume;
  private _playing = false;
  private pendingFade: number | null = null;
  private _wanted = false;
  private onChange: (() => void) | null = null;
  private armed = false;
  private armTeardown: (() => void) | null = null;

  constructor() {
    Howler.autoUnlock = true;

    for (const track of music.tracks) {
      const howl = new Howl({
        src: [track.src],
        loop: true,
        html5: true,
        volume: 0,
        preload: true,
      });
      howl.on('loaderror', () => console.warn(`[music] failed to load "${track.id}"`));
      howl.on('unlock', () => {
        if (this._wanted) this.play();
      });
      howl.on('play', () => {
        this._playing = true;
        this.applyPendingFade(howl);
        this.emit();
      });
      howl.on('pause', () => {
        this._playing = false;
        this.emit();
      });
      howl.on('playerror', (_id, err) => {
        console.warn(`[music] playback blocked for "${track.id}" — waiting for a gesture.`, err);
        this._playing = false;
        this.emit();
      });
      this.howls.set(track.id, howl);
    }
  }

  subscribe(fn: () => void) {
    this.onChange = fn;
    return () => {
      this.onChange = null;
    };
  }

  private emit() {
    this.onChange?.();
  }

  get playing() {
    return this._playing;
  }

  get trackId() {
    return this.current;
  }

  get volume() {
    return this.level;
  }

  armAutoplay() {
    if (this.armed) return;
    this.armed = true;
    this._wanted = true;

    const attempt = () => {
      this.resumeContext();
      if (!this._wanted) return;
      this.play();
      window.setTimeout(() => {
        if (this._playing) this.disarm();
      }, 0);
    };

    GESTURES.forEach((evt) => window.addEventListener(evt, attempt, { passive: true }));
    this.armTeardown = () => GESTURES.forEach((evt) => window.removeEventListener(evt, attempt));
  }

  private disarm() {
    this.armed = false;
    this.armTeardown?.();
    this.armTeardown = null;
  }

  resumeContext() {
    const ctx = Howler.ctx;
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  private isAudible(howl: Howl): boolean {
    if (!howl.playing()) return false;
    const sounds = (howl as unknown as { _sounds?: SoundInternals[] })._sounds ?? [];
    return sounds.every((s) => {
      const node = s._node;
      // Only HTML5 nodes can be suspended out from under us.
      if (!node || typeof node.paused !== 'boolean') return true;
      return !node.paused;
    });
  }

  revive() {
    this.resumeContext();
    if (!this._wanted) return;
    const howl = this.current ? this.howls.get(this.current) : null;
    if (howl && !this.isAudible(howl)) {
      // The node was suspended behind Howler's back, so its internal flag still
      // says "playing" and a plain play() is a no-op. Pause first to reset that
      // flag, then start again from where we left off.
      howl.pause();
      this.play(0.4);
    }
  }

  play(fade = 0.8) {
    if (!this.current) this.current = music.tracks[0]?.id ?? null;
    const howl = this.current ? this.howls.get(this.current) : null;
    if (!howl) return;

    this.resumeContext();

    const alreadyRunning = howl.playing() && this.isAudible(howl);
    if (!alreadyRunning) {

      if (howl.playing()) howl.pause();
      howl.play();

      this.pendingFade = fade;
    }

    this._wanted = true;
    this._playing = true;
    this.emit();
  }

  private applyPendingFade(howl: Howl) {
    const fade = this.pendingFade;
    if (fade === null) return;
    this.pendingFade = null;
    howl.fade(0, this.level, fade * 1000);
  }

  pause(fade = 0.45) {
    this._wanted = false;
    this.disarm();
    const howl = this.current ? this.howls.get(this.current) : null;
    if (!howl || !howl.playing()) {
      this._playing = false;
      this.emit();
      return;
    }
    // Any fade-in still waiting to be applied is now moot.
    this.pendingFade = null;
    howl.fade(howl.volume(), 0, fade * 1000);
    // let the fade finish before tearing the node down
    window.setTimeout(() => {
      // A play() may have landed during the fade-out — don't stomp it.
      if (this._wanted) return;
      howl.pause();
      this._playing = false;
      this.emit();
    }, fade * 1000);
  }

  toggle() {
    if (this._playing) this.pause();
    else this.play();
  }

  /** Cross-fade to another track in the playlist. */
  select(id: TrackId) {
    if (id === this.current) {
      this.toggle();
      return;
    }
    const wasPlaying = this._playing;
    if (this.current) {
      const prev = this.howls.get(this.current);
      if (prev?.playing()) {
        prev.fade(prev.volume(), 0, 350);
        window.setTimeout(() => prev.pause(), 380);
      }
    }
    this.current = id;
    if (wasPlaying) this.play();
    this.emit();
  }

  step(delta: number) {
    const ids: TrackId[] = music.tracks.map((t) => t.id);
    if (!ids.length) return;
    const i = this.current ? ids.indexOf(this.current) : 0;
    this.select(ids[(i + delta + ids.length) % ids.length]);
  }

  next() {
    this.step(1);
  }

  prev() {
    this.step(-1);
  }

  setVolume(v: number) {
    this.level = Math.max(0, Math.min(1, v));
    const howl = this.current ? this.howls.get(this.current) : null;
    howl?.volume(this.level);
    this.emit();
  }

  dispose() {
    this.disarm();
    this.howls.forEach((h) => h.unload());
    this.howls.clear();
  }
}

export const musicManager = new MusicManager();
