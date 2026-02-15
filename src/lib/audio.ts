'use client';

import { Howl } from 'howler';

type SoundName =
    | 'bgm_lobby'
    | 'question_reveal'
    | 'correct_answer'
    | 'wrong_answer'
    | 'haki_burst'
    | 'poster_flip'
    | 'click_select'
    | 'drums_of_liberation';

const soundPaths: Record<SoundName, string> = {
    bgm_lobby: '/sounds/bgm_lobby.mp3',
    question_reveal: '/sounds/question_reveal.mp3',
    correct_answer: '/sounds/correct_answer.mp3',
    wrong_answer: '/sounds/wrong_answer.mp3',
    haki_burst: '/sounds/haki_burst.mp3',
    poster_flip: '/sounds/poster_flip.mp3',
    click_select: '/sounds/click_select.mp3',
    drums_of_liberation: '/sounds/drums_of_liberation.mp3',
};

class AudioManager {
    private sounds: Partial<Record<SoundName, Howl>> = {};
    private bgm: Howl | null = null;
    private muted: boolean = false;

    loadSound(name: SoundName): Howl | null {
        if (this.sounds[name]) return this.sounds[name]!;

        try {
            const howl = new Howl({
                src: [soundPaths[name]],
                preload: true,
                volume: name === 'bgm_lobby' ? 0.3 : 0.6,
                loop: name === 'bgm_lobby',
                onloaderror: () => {
                    console.warn(`[Audio] Could not load: ${name}`);
                },
            });
            this.sounds[name] = howl;
            return howl;
        } catch {
            console.warn(`[Audio] Failed to create: ${name}`);
            return null;
        }
    }

    play(name: SoundName) {
        if (this.muted) return;
        const sound = this.loadSound(name);
        if (sound) {
            sound.play();
        }
    }

    playBGM() {
        if (this.muted) return;
        if (this.bgm) {
            this.bgm.play();
            return;
        }
        const sound = this.loadSound('bgm_lobby');
        if (sound) {
            this.bgm = sound;
            sound.play();
        }
    }

    stopBGM() {
        if (this.bgm) {
            this.bgm.fade(this.bgm.volume(), 0, 500);
            setTimeout(() => this.bgm?.stop(), 500);
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            Howler.mute(true);
        } else {
            Howler.mute(false);
        }
        return this.muted;
    }

    isMuted() {
        return this.muted;
    }
}

// Singleton
export const audioManager = typeof window !== 'undefined' ? new AudioManager() : null;
