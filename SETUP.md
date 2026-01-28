# 📋 ファイル分割リファクタリング完了ガイド

## ✅ リファクタリング完了

**元の状態**: 単一 `index.html` (約400行のコード混在)
**新しい状態**: モジュール分割（責務明確化）

---

## 📂 プロジェクト構成

```
rhythm-app/
│
├── index.html              ← HTML構造のみ（64行）
│
├── css/
│   └── style.css           ← すべてのスタイル（240行）
│
├── js/
│   ├── app.js              ← メイン初期化（10行）
│   ├── audio.js            ← 音声処理クラス（110行）
│   └── ui.js               ← UI管理クラス（200行）
│
├── README.md               ← プロジェクトドキュメント
└── SETUP.md                ← このファイル
```

---

## 🎯 各ファイルの責務

| ファイル | 行数 | 責務 | 依存関係 |
|---------|------|------|--------|
| index.html | 64 | HTML構造定義 | なし |
| css/style.css | 240 | UI/UXスタイル | なし |
| js/app.js | 10 | モジュール統合 | ui.js |
| js/audio.js | 110 | 音声制御（Tone.js） | なし |
| js/ui.js | 200 | UI/イベント管理 | audio.js |

**合計**: 624行（元: 400行の密集コード → モジュール化で保守性向上）

---

## 🚀 セットアップ手順

### Step 1: ローカルで テスト

#### 要件
- Node.js 12+ または Python 3
- Git
- テキストエディタ (VSCode推奨)

#### テスト方法

**方法A: Python**
```bash
cd rhythm-app
python -m http.server 8000
# http://localhost:8000 でアクセス
```

**方法B: Node.js**
```bash
cd rhythm-app
npx http-server
# http://localhost:8080 でアクセス
```

**方法C: VSCode Live Server**
1. VSCode で `index.html` を開く
2. 右クリック → 「Open with Live Server」

---

### Step 2: GitHub にプッシュ

```bash
# リポジトリの初期化（初回のみ）
git init

# ファイルをステージング
git add .

# コミット
git commit -m "Refactor: Module-based architecture (Phase 2)

- Separate HTML structure into index.html
- Extract CSS into css/style.css
- Create modular JavaScript files:
  - js/audio.js: AudioController class
  - js/ui.js: UIController class
  - js/app.js: Main initialization
- Add comprehensive documentation
- Improve maintainability and code organization"

# リモートリポジトリにプッシュ
git push -u origin main
```

---

### Step 3: Netlify にデプロイ

#### 方法A: GitHubから自動デプロイ（推奨）

1. **Netlify にサインアップ**
   - https://app.netlify.com
   - GitHub アカウントで認証

2. **「New site from Git」をクリック**
   - GitHub を選択
   - rhythm-app リポジトリを選択

3. **デプロイ設定**
   ```
   Build command:  (空白のままでOK)
   Publish directory: .
   ```

4. **「Deploy site」をクリック**
   - 自動デプロイ開始
   - 完了後、URL が割り当たります

#### 方法B: Netlify CLI（手動デプロイ）

```bash
# Netlify CLI をインストール
npm install -g netlify-cli

# ログイン
netlify login

# デプロイ
netlify deploy --prod --dir .
```

---

## 📊 改善効果の比較

### 管理運用性

| 項目 | 単一ファイル | モジュール分割 |
|------|-----------|------------|
| **可読性** | ✗ 長いファイル | ✓ 各ファイル <250行 |
| **デバッグ** | ✗ 関連コード散在 | ✓ 機能別に整理 |
| **機能追加** | ✗ 影響範囲大 | ✓ 独立して追加可能 |
| **再利用性** | ✗ 全体コピー必要 | ✓ AudioController を再利用可能 |
| **テスト** | ✗ 難しい | ✓ 各モジュール単体テスト可能 |
| **パフォーマンス** | - | ✓ キャッシュ効率 ↑ |

---

## 🔄 パフォーマンス改善

### ブラウザキャッシング

```
初回アクセス:
- index.html (1.2 KB) - キャッシュなし
- css/style.css (8.5 KB) - キャッシュ
- js/app.js (0.5 KB) - キャッシュ
- js/audio.js (4.2 KB) - キャッシュ
- js/ui.js (7.8 KB) - キャッシュ
- Tone.js CDN (180 KB) - CDNキャッシュ

2回目以降のアクセス:
→ キャッシュから読み込み（高速化）

ページ更新時:
→ index.html のみ再ダウンロード
→ 他のファイルはキャッシュ利用
```

---

## 🛠️ 今後の拡張

### 短期（Phase 3）

```javascript
// audio.js に追加
- recordPattern()         // パターン録音
- playbackWithMetronome() // メトロノーム同期

// ui.js に追加
- visualizePlayhead()     // プレイヘッド表示
- comparePatterns()       // パターン比較
- exportPattern()         // JSON エクスポート
```

### 中期（Phase 4）

```
- TypeScript 対応
  └─ 型安全性向上

- ユニットテスト追加
  ├─ audio.js テスト
  └─ ui.js テスト

- React への移行（オプション）
  └─ コンポーネント化
```

---

## 📚 モジュール間の依存関係

```
    ┌─────────────────┐
    │  index.html     │ (HTML 構造)
    └────────┬────────┘
             │
    ┌────────────────────────┐
    │   js/app.js (初期化)    │
    └────────┬───────────────┘
             │
         imports
             │
    ┌────────▼──────────────┐
    │  js/ui.js (UI制御)     │◄─ imports
    │  - renderGrid()        │   
    │  - toggleCell()        │
    │  - switchTab()         │
    │  - etc...              │
    └────────┬───────────────┘
             │
             │ creates
             ▼
    ┌───────────────────────┐
    │ AudioController       │
    │ (js/audio.js)         │
    ├───────────────────────┤
    │ - play()              │
    │ - stop()              │
    │ - generatePattern()    │
    │ - setBPM()            │
    └───────────────────────┘
             │
             │ uses
             ▼
    ┌───────────────────────┐
    │   Tone.js (CDN)       │
    │  Web Audio API        │
    └───────────────────────┘
```

---

## ✨ ベストプラクティス

### コード品質
- ✓ 単一責務の原則 (SRP)
- ✓ 依存関係の明確化
- ✓ JSDoc コメント完備
- ✓ 名前の一貫性

### メンテナンス
- ✓ README で構成を文書化
- ✓ 各ファイルの責務を明記
- ✓ Git コミットで履歴を記録
- ✓ Netlify の自動デプロイ

### 拡張性
- ✓ モジュール化で容易に機能追加
- ✓ AudioController の再利用可能
- ✓ CSS変数で一元管理

---

## 🐛 トラブルシューティング

### ブラウザコンソールにエラー

**CORS エラー**
```
ERR: Failed to load module script
```
→ `http://` で起動しているか確認
→ `file://` ではモジュール読み込み不可

**Tone.js が読み込めない**
```
ERR: Tone is not defined
```
→ CDN リンク再確認
→ ネットワーク接続確認

### デプロイ後に404

**Netlify の場合**
- Publish directory が `.` になっているか確認
- ファイルパスの大文字小文字確認（Linux では区別）

---

## 📞 サポート

| 質問 | 対応 |
|------|------|
| 構造について | README.md を参照 |
| デプロイについて | このファイルの Step 3 参照 |
| コード修正 | js/audio.js または js/ui.js を修正 |
| スタイル変更 | css/style.css を修正 |

---

**最終更新**: 2026年1月21日
**バージョン**: Phase 2 (Module-based)
