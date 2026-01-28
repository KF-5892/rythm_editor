# 🎵 Rhythm Pattern Editor - Phase 2

リズムパターンを練習・確認するための Web アプリケーション

## 📁 ファイル構成

```
rhythm-app/
├── index.html              # メイン（構造のみ）
├── css/
│   └── style.css           # すべてのスタイル定義
└── js/
    ├── app.js              # アプリケーション初期化
    ├── audio.js            # 音声処理（Tone.js）
    └── ui.js               # UI制御とイベント管理
```

## 📦 ファイル説明

### `index.html`
- **役割**: HTML 構造のみ（64行）
- **構成**: タブ、グリッドコンテナ、ボタン、ステータスバー
- **特徴**: JSとCSSは外部ファイルで管理

### `css/style.css`
- **役割**: すべてのスタイル定義
- **機能**:
  - CSS変数（カラースキーム、スペーシング）
  - ダークモード対応
  - レスポンシブデザイン
  - グリッドセルのスタイリング

### `js/audio.js`
- **クラス**: `AudioController`
- **責務**: 音声制御、パターン生成
- **主要メソッド**:
  - `initialize()` - Tone.js初期化
  - `generatePatternFromGrid()` - グリッドから音声パターン生成
  - `play()` - 再生開始
  - `stop()` - 再生停止
  - `setBPM()` - テンポ設定

### `js/ui.js`
- **クラス**: `UIController`
- **責務**: UI管理、ユーザー入力処理
- **主要メソッド**:
  - `renderGrid()` - グリッド描画
  - `toggleCell()` - セル状態切り替え
  - `loadPreset()` - プリセット読み込み
  - `switchTab()` - タブ切り替え
  - `saveCustomPattern()` - パターン保存
  - `loadCustomPattern()` - パターン読み込み

### `js/app.js`
- **役割**: モジュール統合、初期化
- **内容**: DOMContentLoaded イベントハンドラ

## 🚀 使用開始

### 1. GitHub にプッシュ
```bash
cd rhythm-app
git add .
git commit -m "Phase 2: Module-based architecture"
git push origin main
```

### 2. Netlify にデプロイ
1. https://app.netlify.com にアクセス
2. 「New site from Git」をクリック
3. GitHub リポジトリを選択
4. デプロイ設定:
   - **Build command**: （空白）
   - **Publish directory**: `.`

### 3. ローカルで テスト
```bash
# Python の簡易サーバー
python -m http.server 8000

# Node.js の場合
npx http-server
```

ブラウザで `http://localhost:8000` にアクセス

## 🎯 主な機能

### プリセットタブ
- 4つの定義済みパターン
- ワンクリックで読み込み

### カスタムエディタタブ
- 4拍 × 4細分化の16ステップグリッド
- クリックでセル ON/OFF
- リアルタイムプレビュー
- localStorage への自動保存

### 共通機能
- BPM調整（40〜200）
- 再生/停止制御
- ステータス表示

## 🔧 技術スタック

- **フロントエンド**: HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
- **音声**: Tone.js v14.8.49 (Web Audio API ラッパー)
- **CDN**: jsDelivr (Tone.js 配信)
- **ストレージ**: localStorage（ブラウザ)
- **ホスティング**: Netlify (CI/CD 自動デプロイ)

## 📊 アーキテクチャの利点

### 分割による改善
| 項目 | 単一ファイル | モジュール分割 |
|------|-----------|------------|
| 可読性 | ✗ (約400行) | ✓ (各50〜150行) |
| メンテナンス | ✗ (複雑) | ✓ (単一責務) |
| 再利用性 | ✗ (結合) | ✓ (独立) |
| キャッシュ効率 | ✗ | ✓ |
| テスト可能性 | ✗ | ✓ |

## 🔄 次のフェーズ（Phase 3）

- [ ] ビジュアルプレイヘッド（再生中の現在位置表示）
- [ ] ドラッグ編集（複数セルの同時選択）
- [ ] パターン比較（2つのパターン並べ表示）
- [ ] エクスポート（JSON形式でダウンロード）
- [ ] インポート（JSON形式でアップロード）
- [ ] 周波数アナライザー表示
- [ ] ユニットテスト (Jest)
- [ ] TypeScript 対応

## 📝 ライセンス

MIT License - 自由に使用・改変可能

## 🤝 貢献

改善提案やバグ報告は Issue または Pull Request でお願いします

---

**最終更新**: 2026年1月21日
**バージョン**: Phase 2
