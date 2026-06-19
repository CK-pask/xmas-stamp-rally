# ひかりの綿毛 — クリスマスマーケット Webスタンプラリー（DEMO）

仕様書「クリスマスマーケットWebスタンプラリー仕様書」を、**Wixを使わず独立したWebアプリ**として実装したデモです。
最終デザインは後工程（claude design）で調整する前提で、まず「仕様どおりに動く」ことをゴールにしています。

世界観は仕様の想定（クリスマスマーケット / ぽぽたん / **光の綿毛** / 冬のあかりテラス）に合わせ、
スタンプ = **ひとつずつ灯る綿毛** として表現しています。

---

## 動かす

```bash
cd apps/xmas-stamp-rally
npm install
npm run dev      # 開発サーバ
npm run build    # 本番ビルド（dist/）
npm run preview  # ビルド結果を確認
```

スマホ優先。対応想定：iPhone Safari / iPhone Chrome / Android Chrome。

---

## 画面（ルーティング）

ルーティングは **HashRouter**。静的ホスティングでもサーバ設定なしで深いURLを開けるため、QR配布のデモに強い。
（本番でクリーンな `/stamp/:id` にしたい場合は BrowserRouter + SPAフォールバックへ。`src/App.tsx` のコメント参照）

| 役割 | ルート | 仕様 |
|---|---|---|
| トップ | `#/stamprally` | 4-1 |
| スタンプカード | `#/stamprally/card` | 4-2 |
| スポット別QR取得 | `#/stamp/:id` | 4-3 |
| 達成画面・景品交換案内 | `#/stamprally/complete` | 4-4 |
| QRコード用URL一覧（納品物） | `#/stamprally/qr` | 11・13 |

---

## スポット設定（QRコード用URL一覧）

スポットは `src/config/event.ts` の `SPOTS` 配列だけで管理。`REQUIRED_STAMP_COUNT` で達成条件を変更。
**保存するのはスポットIDのみ**。名称・広告主名はコードから解決するので、後から自由に変えられる。

| 種別 | スポット | 取得URL（ハッシュ） |
|---|---|---|
| A社広告 | A社広告スポット | `#/stamp/ad-a` |
| B社広告 | B社広告スポット | `#/stamp/ad-b` |
| アトラクション | ツリーハウス | `#/stamp/treehouse` |
| アトラクション | 絵本シアター | `#/stamp/theater` |
| エリア | 飲食エリア | `#/stamp/food` |
| エリア | ハンドメイドエリア | `#/stamp/handmade` |
| エリア | ステージ付近 | `#/stamp/stage` |
| エリア | 景品交換所付近 | `#/stamp/prize` |

実際のQR画像は `#/stamprally/qr` で確認・URLコピーできます。

---

## データ保存（個人情報なし）

- 保存先：ブラウザの **LocalStorage のみ**（外部DB・サーバー・ログインなし）。
- 保存キー：`asaka_xmas_stamp_rally_2026`
- 保存する内容は **イベントID / 取得済みスポットID / 初回アクセス日時 / 最終更新日時** だけ。氏名・連絡先などの個人情報は一切保存しません。

```json
{
  "version": "1.0",
  "eventId": "asaka_xmas_2026",
  "stamps": ["ad-a", "treehouse", "food"],
  "firstAccessAt": "2026-12-12T10:15:00+09:00",
  "lastUpdatedAt": "2026-12-12T12:30:00+09:00"
}
```

- **保存不可フォールバック**：Safariプライベートモード等で LocalStorage が使えない場合は、メモリ上だけで動作し、画面上部に「保存できません」と明示します。
- 別イベントID・壊れたJSONは新規あつかい（混ざらない）。

---

## 計測（GA4 / Google Tag Manager）

`src/lib/track.ts` の `track()` が **dataLayer（GTM）と gtag（GA4）の両方**へ送信。
どちらも未接続でも例外を投げません。本番は `index.html` にGTM/gtagを接続。

| イベント | 発火 | パラメータ |
|---|---|---|
| `stamp_page_view` | スポットQRページ表示 | spot_id, spot_name, spot_type, sponsor_name |
| `stamp_acquired` | 新規スタンプ取得 | spot_id, spot_name, spot_type, sponsor_name |
| `stamp_duplicate` | 取得済みQRを再度開いた | spot_id, spot_name |
| `stamp_card_view` | スタンプカード表示 | stamp_count, required_count |
| `stamp_complete` | 達成した瞬間（初回のみ） | stamp_count, required_count |
| `prize_screen_view` | 達成画面表示 | stamp_count |

> デモでは画面右下「デモ操作 / 計測ログ」に発火イベントがそのまま流れます（`DEMO_MODE=false` で本番非表示）。

### 広告主向けレポートに使う数値
QRページ表示数・新規スタンプ取得数・全体QR表示数・全体内シェア・達成画面表示数。
**人数ではなくページ表示数／イベント数**として扱います（同一端末の複数回・端末/ブラウザ変更・通信不良のため、厳密な来場人数とは一致しません）。

---

## 当日スタッフ向けメモ

- 各スポットのQRを掲示（`#/stamprally/qr` のURLでQRを作成）。「QRを読み取ってスタンプをゲット」「最初に使ったブラウザで続けて」を併記。
- 景品交換は、参加者の **達成画面** を提示してもらい、スタッフが目視確認して景品を渡す。
- 景品交換済みの管理はシステムでは行いません（二重交換は紙チェック・カウンター・スタンプ等で運用）。
  - 任意機能として、達成画面の「スタッフ用：交換済みにする」でローカルに交換済み表示を付けられます（サーバー保存なし）。

---

## 制約（仕様どおり）

- QRのURLが共有されると、現地にいなくても取得できる可能性があります（クライアント完結のため防止しません）。
- 端末・ブラウザを変えると別参加あつかい。保存データを消すとスタンプも消えます。
- 計測値は厳密な人数ではありません。

---

## テスト観点（仕様12）

基本動作（初回表示・QR取得・重複カウントなし・取得数表示・達成判定・達成画面・再読込後も残る）、
端末（iPhone Safari / iPhone Chrome / Android Chrome）、計測（各イベント発火）、
例外（存在しないID・LocalStorage不可・通信遅延・遷移途中離脱）。

---

## 構成

```
src/
  config/event.ts      設定の単一ソース（SPOTS / 達成条件 / フラグ）
  lib/storage.ts       LocalStorage + メモリフォールバック
  lib/useStampRally.ts 状態ストア（全ページ共有）+ 達成判定
  lib/track.ts         GA4/GTM 送信 + デモ用ログ
  components/          綿毛SVG・背景・レイアウト・デモドック
  pages/               トップ / カード / スポット / 達成 / QR一覧
```
