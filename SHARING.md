# リズムパターン共有機能の検討

## 概要

カスタムエディタで作成したリズムパターンを他のユーザーと共有するための方法を検討します。

---

## 共有方法の比較

| 方式 | 実装難易度 | サーバー要否 | URL長 | 推奨度 |
|------|-----------|-------------|-------|--------|
| URLパラメータ | 低 | 不要 | 中 | ★★★ |
| Base64エンコード | 低 | 不要 | 短 | ★★★ |
| ハッシュフラグメント | 低 | 不要 | 中 | ★★ |
| 短縮URL/DB | 高 | 必要 | 最短 | ★ |
| QRコード | 中 | 不要 | - | ★★ |

---

## 方式1: URLパラメータ方式（推奨）

### 概要
パターン情報をURLのクエリストリングに埋め込む方式。

### URL例
```
https://example.com/?beats=2&bpm=120&pattern=1010001100000000
```

### パラメータ
| パラメータ | 説明 | 例 |
|-----------|------|-----|
| `beats` | 拍数（1〜8） | `2` |
| `bpm` | テンポ（40〜200） | `120` |
| `pattern` | グリッド状態（0/1の文字列） | `10100011` |

### 実装例

```javascript
// パターンをURLに変換
function generateShareURL() {
    const params = new URLSearchParams();
    params.set('beats', ui.beats);
    params.set('bpm', ui.bpm);
    params.set('pattern', ui.gridState.map(v => v ? '1' : '0').join(''));

    return `${window.location.origin}${window.location.pathname}?${params}`;
}

// URLからパターンを読み込み
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);

    if (params.has('pattern')) {
        const beats = parseInt(params.get('beats')) || 1;
        const bpm = parseInt(params.get('bpm')) || 120;
        const pattern = params.get('pattern').split('').map(c => c === '1');

        // UIに反映
        ui.beats = beats;
        ui.bpm = bpm;
        ui.gridState = pattern;
        ui.renderGrid();
        ui.updateBPM(bpm);
    }
}
```

### メリット
- サーバー不要（静的ホスティングのみで動作）
- 実装がシンプル
- URLをコピーするだけで共有可能
- ブックマーク可能

### デメリット
- URLがやや長くなる（8拍で約80文字）
- SNSでシェアする際に見栄えが悪い可能性

---

## 方式2: Base64エンコード方式

### 概要
パターン情報をJSON化してBase64でエンコードし、URLに埋め込む方式。

### URL例
```
https://example.com/?p=eyJiIjoyLCJ0IjoxMjAsInAiOiIxMDEwMDAxMSJ9
```

### 実装例

```javascript
// エンコード
function generateShareURL() {
    const data = {
        b: ui.beats,      // beats
        t: ui.bpm,        // tempo
        p: ui.gridState.map(v => v ? '1' : '0').join('')  // pattern
    };
    const encoded = btoa(JSON.stringify(data));
    return `${window.location.origin}${window.location.pathname}?p=${encoded}`;
}

// デコード
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);

    if (params.has('p')) {
        try {
            const data = JSON.parse(atob(params.get('p')));
            ui.beats = data.b;
            ui.bpm = data.t;
            ui.gridState = data.p.split('').map(c => c === '1');
            ui.renderGrid();
            ui.updateBPM(data.t);
        } catch (e) {
            console.error('Invalid share URL');
        }
    }
}
```

### メリット
- URLがやや短くなる
- データ構造を柔軟に拡張可能

### デメリット
- URLが人間に読めない
- Base64は完全な暗号化ではない

---

## 方式3: ハッシュフラグメント方式

### 概要
URLの `#` 以降にパターン情報を埋め込む方式。

### URL例
```
https://example.com/#b=2&t=120&p=10100011
```

### 特徴
- `#`以降はサーバーに送信されない
- ページ遷移なしで状態を変更可能
- `hashchange`イベントで検知可能

### 実装例

```javascript
// URLハッシュを生成
function generateShareURL() {
    const hash = `b=${ui.beats}&t=${ui.bpm}&p=${ui.gridState.map(v => v ? '1' : '0').join('')}`;
    return `${window.location.origin}${window.location.pathname}#${hash}`;
}

// ハッシュから読み込み
function loadFromHash() {
    if (window.location.hash) {
        const params = new URLSearchParams(window.location.hash.slice(1));
        // ... パラメータを解析
    }
}

// ハッシュ変更を監視
window.addEventListener('hashchange', loadFromHash);
```

---

## 方式4: 短縮URL/データベース方式

### 概要
パターンをバックエンドサーバーに保存し、短いIDを発行する方式。

### URL例
```
https://example.com/s/abc123
```

### 必要なインフラ
- バックエンドサーバー（Node.js, Python等）
- データベース（Firebase, Supabase, PostgreSQL等）
- API実装

### Firebaseを使用する場合の例

```javascript
import { getFirestore, collection, addDoc, getDoc } from 'firebase/firestore';

// 保存
async function savePattern() {
    const db = getFirestore();
    const docRef = await addDoc(collection(db, 'patterns'), {
        beats: ui.beats,
        bpm: ui.bpm,
        pattern: ui.gridState,
        createdAt: new Date()
    });
    return `${window.location.origin}/s/${docRef.id}`;
}

// 読み込み
async function loadPattern(id) {
    const db = getFirestore();
    const docSnap = await getDoc(doc(db, 'patterns', id));
    if (docSnap.exists()) {
        const data = docSnap.data();
        // UIに反映
    }
}
```

### メリット
- URLが最も短い
- アクセス統計を取得可能
- パターンの編集・削除が可能

### デメリット
- バックエンド構築が必要
- 運用コストがかかる
- サービス依存

---

## 方式5: QRコード方式

### 概要
パターン情報をQRコードとして生成し、画像として共有する方式。

### 必要なライブラリ
- qrcode.js
- qr-code-styling

### 実装例

```html
<script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"></script>
```

```javascript
async function generateQRCode() {
    const url = generateShareURL(); // 方式1または2のURL
    const canvas = document.createElement('canvas');
    await QRCode.toCanvas(canvas, url, { width: 200 });

    // canvasを画像としてダウンロード
    const link = document.createElement('a');
    link.download = 'rhythm-pattern.png';
    link.href = canvas.toDataURL();
    link.click();
}
```

### メリット
- モバイルで簡単にスキャン
- 印刷物でも共有可能

### デメリット
- URLと併用が必要
- 画像の保存・送信が必要

---

## 推奨実装

### 本アプリへの推奨

**URLパラメータ方式（方式1）** を推奨します。

理由:
1. サーバー不要で静的ホスティングのみで動作
2. 実装がシンプル
3. ユーザーがURLをコピーするだけで共有可能
4. デバッグが容易（URLを見れば状態がわかる）

### 実装時の追加UI

```html
<!-- 共有ボタン -->
<button class="btn btn-secondary" onclick="ui.sharePattern()">
    🔗 共有URLを生成
</button>
```

### 必要な実装作業

1. `ui.js` に `sharePattern()` メソッドを追加
2. `ui.js` の `initialize()` でURL読み込み処理を追加
3. HTMLに共有ボタンを追加
4. クリップボードへのコピー機能を追加

---

## まとめ

| 要件 | 推奨方式 |
|------|---------|
| 最小限の実装で共有したい | URLパラメータ |
| URLを短くしたい | Base64エンコード |
| 本格的なサービスにしたい | 短縮URL/DB |
| 印刷物でも共有したい | QRコード併用 |

本アプリは静的Webアプリであるため、**URLパラメータ方式**が最も適しています。
