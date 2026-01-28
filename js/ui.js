/**
 * ui.js - ユーザーインターフェース制御モジュール
 * 責務: グリッド描画、タブ切り替え、イベントリスナー
 */

import { AudioController } from './audio.js';

export class UIController {
    constructor() {
        this.audio = new AudioController();
        this.beats = 4;  // デフォルト4拍（1〜8で可変）
        this.SUBS = 4;
        this.SUB_LABELS = ['a', '&', 'a'];

        // デフォルト: 各拍の拍頭のみ選択状態
        this.gridState = Array(this.beats * this.SUBS).fill(false);
        for (let i = 0; i < this.beats; i++) {
            this.gridState[i * this.SUBS] = true;  // 各拍の拍頭を選択
        }
        this.bpm = 120;
        this.playingCellTimeout = null;

        // 音が鳴ったときのコールバックを設定
        this.audio.setOnNotePlay((index) => this.highlightCell(index));
    }

    /**
     * 再生中のセルをハイライト
     */
    highlightCell(index) {
        // 前のハイライトをクリア
        const cells = document.querySelectorAll('.grid-cell.playing');
        cells.forEach(cell => cell.classList.remove('playing'));

        // 該当セルをハイライト
        const cell = document.querySelector(`.grid-cell[data-index="${index}"]`);
        if (cell) {
            cell.classList.add('playing');

            // 一定時間後にハイライトを消す
            if (this.playingCellTimeout) {
                clearTimeout(this.playingCellTimeout);
            }
            this.playingCellTimeout = setTimeout(() => {
                cell.classList.remove('playing');
            }, 150);
        }
    }

    /**
     * グリッドを描画
     */
    renderGrid() {
        const container = document.getElementById('gridEditor');
        container.innerHTML = '';

        for (let b = 0; b < this.beats; b++) {
            const beatGroup = document.createElement('div');
            beatGroup.className = 'beat-group';

            const label = document.createElement('div');
            label.className = 'beat-label';
            label.innerText = `拍 ${b + 1}`;
            beatGroup.appendChild(label);

            for (let s = 0; s < this.SUBS; s++) {
                const idx = b * this.SUBS + s;
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.index = idx;
                // 拍頭（最初のステップ）はカウント名、それ以外は細分化ラベル
                cell.innerText = s === 0 ? (b + 1).toString() : this.SUB_LABELS[s - 1];

                if (this.gridState[idx]) {
                    cell.classList.add('active');
                }

                cell.onclick = () => this.toggleCell(idx);
                beatGroup.appendChild(cell);
            }
            container.appendChild(beatGroup);
        }
    }

    /**
     * セルの状態を切り替え
     */
    toggleCell(index) {
        this.gridState[index] = !this.gridState[index];
        this.updateGridUI();
        this.updateSequenceFromGrid();
    }

    /**
     * グリッド表示を更新
     */
    updateGridUI() {
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach((cell, idx) => {
            if (this.gridState[idx]) {
                cell.classList.add('active');
            } else {
                cell.classList.remove('active');
            }
        });
    }

    /**
     * グリッド状態から音声パターンを更新
     */
    updateSequenceFromGrid() {
        this.audio.generatePatternFromGrid(this.gridState, this.beats, this.SUBS);
        
        // 再生中なら再起動
        if (this.audio.getIsPlaying()) {
            this.audio.stop();
            this.audio.play();
        }
    }







    /**
     * 再生/停止の切り替え
     */
    async togglePlay() {
        if (this.audio.getIsPlaying()) {
            this.audio.stop();
            
            // ハイライトをクリア
            const cells = document.querySelectorAll('.grid-cell.playing');
            cells.forEach(cell => cell.classList.remove('playing'));
            if (this.playingCellTimeout) {
                clearTimeout(this.playingCellTimeout);
            }
        } else {
            await this.audio.play();
        }
        this.updatePlayUI();
    }

    /**
     * 再生UI を更新
     */
    updatePlayUI() {
        const btn = document.getElementById('playPauseBtn');
        const isPlaying = this.audio.getIsPlaying();

        if (isPlaying) {
            btn.innerHTML = '⏹ 停止';
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        } else {
            btn.innerHTML = '▶ 再生';
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-primary');
        }


    }

    /**
     * BPM を更新
     */
    updateBPM(bpm) {
        this.bpm = bpm;
        document.getElementById('bpmDisplay').innerText = bpm;
        this.audio.setBPM(bpm);
        this.updateSequenceFromGrid();
    }

    /**
     * 拍数を更新
     */
    setBeats(newBeats) {
        const oldBeats = this.beats;
        this.beats = newBeats;

        // グリッド状態をリサイズ
        const newSize = this.beats * this.SUBS;
        const oldState = this.gridState;
        this.gridState = Array(newSize).fill(false);

        // 既存のデータを保持（縮小時は切り捨て、拡大時は既存部分を維持）
        for (let i = 0; i < Math.min(oldState.length, newSize); i++) {
            this.gridState[i] = oldState[i];
        }

        // 新しく追加された拍のオンカウントをデフォルトで選択状態にする
        for (let i = oldBeats; i < newBeats; i++) {
            // 新しい拍のオンカウントのインデックス
            const onCountIndex = i * this.SUBS;
            // 範囲内であればtrueに設定
            if (onCountIndex < newSize) {
                this.gridState[onCountIndex] = true;
            }
        }

        document.getElementById('beatsDisplay').innerText = newBeats;
        this.renderGrid();
        this.updateSequenceFromGrid();
    }

    /**
     * グリッドをリセット（拍数を4に戻し、選択状態もデフォルトに戻す）
     */
    resetGrid() {
        this.beats = 4;
        this.gridState = Array(this.beats * this.SUBS).fill(false);
        for (let i = 0; i < this.beats; i++) {
            this.gridState[i * this.SUBS] = true;  // 各拍の拍頭を選択
        }
        
        document.getElementById('beatsDisplay').innerText = this.beats;
        this.renderGrid();
        this.updateSequenceFromGrid();
    }

    /**
     * 初期化
     */
    initialize() {
        // グリッド描画
        this.renderGrid();

        // イベントリスナー
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('bpmSlider').addEventListener('input', (e) => {
            this.updateBPM(parseInt(e.target.value));
        });
        document.getElementById('beatsMinusBtn').addEventListener('click', () => {
            if (this.beats > 1) {
                this.setBeats(this.beats - 1);
            }
        });
        document.getElementById('beatsPlusBtn').addEventListener('click', () => {
            if (this.beats < 128) {
                this.setBeats(this.beats + 1);
            }
        });
        document.getElementById('beatsResetBtn').addEventListener('click', () => {
            this.resetGrid();
        });


        // 初期UI更新
        this.updatePlayUI();

        // 初期状態の音声パターンを生成
        this.updateSequenceFromGrid();
    }
}

// グローバルに UIController インスタンスを公開
window.ui = new UIController();

// ページ読み込み完了後に初期化
document.addEventListener('DOMContentLoaded', () => {
    window.ui.initialize();
});
