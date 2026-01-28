/**
 * app.js - アプリケーションメインモジュール
 * 責務: モジュール統合、依存関係管理
 */

import { UIController } from './ui.js';

// DOMContentLoadedイベントで初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎵 Rhythm Pattern Editor が起動しました');
    // UIController の initialize() は ui.js 内で自動実行される
});
