/**
 * audio.js - Tone.js を使用した音声処理モジュール
 * 責務: リズムパターンの生成と再生、オーディオ制御
 */

export class AudioController {
    constructor() {
        this.synth = null;
        this.part = null;
        this.isPlaying = false;
        this.bpm = 120;
        this.beats = 1;
        this.currentPattern = [];
        this.onNotePlay = null;  // コールバック: 音が鳴ったときに呼ばれる
    }

    /**
     * 音が鳴ったときのコールバックを設定
     * @param {Function} callback - (index: number) => void
     */
    setOnNotePlay(callback) {
        this.onNotePlay = callback;
    }

    /**
     * Tone.js の初期化
     */
    async initialize() {
        await Tone.start();
        
        if (!this.synth) {
            this.synth = new Tone.Synth({
                oscillator: { type: 'sine' },
                envelope: {
                    attack: 0.005,
                    decay: 0.05,
                    sustain: 0,
                    release: 0.05
                }
            }).toDestination();
        }
    }

    /**
     * BPM を設定
     */
    setBPM(bpm) {
        this.bpm = bpm;
        if (Tone.Transport.state === 'started') {
            Tone.Transport.bpm.value = bpm;
        }
    }

    /**
     * グリッドから音声パターンを生成
     * @param {Array<boolean>} gridState - boolean配列
     * @param {number} beats - 拍数
     * @param {number} subs - 細分化数（通常4）
     */
    generatePatternFromGrid(gridState, beats = 1, subs = 4) {
        this.currentPattern = [];
        this.beats = beats;
        const beatDuration = 60 / this.bpm; // 1拍の秒数

        gridState.forEach((active, idx) => {
            const beatIndex = Math.floor(idx / subs);
            const subIndex = idx % subs; // 0, 1, 2, 3

            // タイミング計算: subIndex * (1/4)
            // 0=0, 1=0.25, 2=0.5, 3=0.75
            const subTime = subIndex * 0.25;
            const time = (beatIndex + subTime) * beatDuration;

            // 音程: 拍頭は高く、裏は低く
            const note = (subIndex === 0) ? "C5" : "G4";

            this.currentPattern.push({
                time: time,
                note: note,
                velocity: 1,
                index: idx,  // セルのインデックスを保存
                active: active // 音が鳴るかどうか
            });
        });
    }

    /**
     * 再生開始
     */
    async play() {
        if (this.isPlaying) return;

        await this.initialize();

        if (this.part) {
            this.part.dispose();
        }

        // 拍数分のループ時間
        const loopDuration = (60 / this.bpm) * this.beats;

        // Part作成
        this.part = new Tone.Part((time, value) => {
            if (value.active) {
                this.synth.triggerAttackRelease(value.note, "32n", time);
            }
            // コールバックを呼ぶ（UIスレッドで実行）
            if (this.onNotePlay) {
                Tone.Draw.schedule(() => {
                    this.onNotePlay(value.index);
                }, time);
            }
        }, this.currentPattern);

        this.part.loop = true;
        this.part.loopEnd = loopDuration;

        Tone.Transport.bpm.value = this.bpm;
        this.part.start(0);
        Tone.Transport.start();

        this.isPlaying = true;
    }

    /**
     * 再生停止
     */
    stop() {
        if (!this.isPlaying) return;

        Tone.Transport.stop();
        if (this.part) {
            this.part.stop();
            this.part.dispose();
            this.part = null;
        }
        this.isPlaying = false;
    }

    /**
     * 再生状態の取得
     */
    getIsPlaying() {
        return this.isPlaying;
    }
}
