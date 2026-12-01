# CLAUDE.md

特定非営利活動法人「ちゃいるどりいむ」の公式サイト（児童発達支援・放課後等デイサービス **MayMay**）のリポジトリ。プロボノで制作している。

## 目的

- これまで別々だった 2 つのサイトを 1 つに統合してリニューアルする。
  - 利用者向け（旧）：https://childream-maymay.amebaownd.com （Ameba Ownd）
  - 求職者向け（旧）：https://maymay-recruit.com （WordPress）
- デザインは求職者向けサイトをベースに、柔らかい印象（丸ゴシック・大きな角丸・淡い面・ふわっと出る動き）へ調整した。参考サイト：https://kidsdoor.net
- 必ず載せるもの
  - 施設への電話番号 **06-6390-3715** を全ページのヘッダーに常時表示（スマホは画面下の固定バーも）
  - 事業所評価・保護者アンケート結果の公表（児童福祉法に基づく公表資料）
  - お知らせ・ブログ
  - Facebook（https://www.facebook.com/MayMay.childream/ ）・Instagram（https://www.instagram.com/npo_childream/ ）
  - 求職者向け情報（旧採用サイトの内容をおおむね維持）
- 読み手は医療的ケアが必要なお子さまのご家族と求職者。わかりやすさ・読みやすさ（文字のコントラスト、スマホでの電話のしやすさ）を最優先にする。

## 技術スタック

- **静的サイト**：素の HTML / CSS / JavaScript。ビルド工程・フレームワーク・npm 依存はない。
- **CSS**：`public/assets/css/style.css` の 1 ファイル。
  1. デザイントークン（`:root` の CSS 変数：色・余白・角丸・影・フォント）
  2. 部品のスタイル（`cd-` で始まるクラス：`cd-btn`、`cd-card`、`cd-header` など）
  3. ページのレイアウトとレスポンシブ（`tp-` はトップ、`pg-` は下層ページ、`m-menu` はスマホメニュー）
  - ブレークポイント：1080px（ナビ→メニューボタン）、900px（2 列→1 列）、640px（スマホ表示・固定通話バー）
- **JavaScript**：`public/assets/js/main.js`（依存なし）。スクロールで出す表示（`.cd-reveal` → `.is-in`）、スマホメニュー、タブ（`[role=tablist][data-tabs]`）、カテゴリ絞り込み（`[data-filter-group]`）、TOP ボタン、仮フォーム（`form[data-placeholder-form]`）。
- **フォント**：Google Fonts から読み込み（Zen Maru Gothic＝見出し、Zen Kaku Gothic New＝本文、Quicksand＝英字・数字）。
- **画像**：`public/images/` に配置。

## ディレクトリ構成

```
public/                 配信されるファイル一式（Workers の静的アセット）
  index.html            トップページ
  users/                ご利用の方へ
  survey/               アンケート結果
  blog/                 お知らせ・ブログ一覧（記事は blog/<slug>/index.html）
  recruit/              採用情報（エントリーフォーム含む）
  about/                法人概要・アクセス
  contact/              お問い合わせ
  assets/css/style.css  共通スタイル
  assets/js/main.js     共通スクリプト
  images/               画像
src/index.js            Worker（Basic 認証 → 静的アセットを返す → 共通部分を差し込む）
src/partials/           共通部分の HTML（header.html＝ヘッダーとスマホメニュー、footer.html＝フッター・TOP ボタン・固定通話バー）
wrangler.jsonc          Cloudflare Workers の設定
```

ページは `<ページ名>/index.html` の形で置く（`/recruit/` のように末尾スラッシュの URL で配信される）。ヘッダー・メニュー・フッターは各ページに書かず、`src/partials/` の 1 か所で管理する。各ページの `<body>` 直後と `</main>` 直後には目印だけを置き、配信時に Worker（HTMLRewriter）が中身に置き換える。

```html
<div data-include="header" data-current="/blog/"></div>   <!-- data-current：ナビで「表示中」にするリンクの href（トップ・お問い合わせは省略） -->
<div data-include="footer"></div>
```

- 採用ページだけは `data-variant="recruit"` を付け、ヘッダーのボタンと固定通話バーを「応募する」にする。
- partials 内の `{{action}}`・`{{callbar_sub}}` は `src/index.js` の `VARIANTS` で埋める。
- 電話番号・メニュー項目・フッターのリンクを変えるときは partials だけを直す（ページ側は触らない）。
- 新しいページを作るときは、既存ページをコピーして目印 2 つを残す。
- `*.workers.dev`（プレビュー URL を含む）と `localhost` で配信するときは、Worker が `<body>` の先頭に「開発中」の帯（`.cd-devbar`）を差し込む。帯の更新日時と版は `version_metadata`（`CF_VERSION_METADATA`）から取る。独自ドメインの本番には出ない。

## インフラ

- **ホスティング**：Cloudflare Workers（静的アセット配信）。Worker 名は `childream`（`wrangler.jsonc`）。以前は Cloudflare Pages だったが Workers に移行済み。
- `assets.directory` が `./public`、`run_worker_first: true` で、すべてのリクエストが先に `src/index.js` を通る。
- `preview_urls` は有効（`wrangler.jsonc` で `true`）。プレビュー URL でも Basic 認証は同じようにかかる。
- **Basic 認証**：公開前の確認用。環境変数 `BASIC_AUTH_USER` と `BASIC_AUTH_PASSWORD` が両方設定されているときだけ有効になり、未設定なら認証なしで公開される。
  - 本番の値は Cloudflare の Secrets に登録する（`npx wrangler secret put BASIC_AUTH_USER` など）。
  - ローカルの値は `.dev.vars` に書く（`.gitignore` 済み）。
- **ローカル確認**：`npx wrangler dev` を使う。共通部分は Worker が差し込むため、`public/` を静的サーバー（`python3 -m http.server` など）で直接配信するとヘッダーとフッターが表示されない。
- **デプロイ**：`npx wrangler deploy`（Cloudflare アカウントへのログインが必要）。

## 機密情報の扱い

- パスワード、API トークン、認証情報、`.dev.vars` の中身はコミットしない。値はこのファイルにも書かない。
- `.gitignore` 対象：`.dev.vars`、`.wrangler/`、`node_modules/`、`.DS_Store`。
- お子さまの顔が分かる写真は、保護者の同意があるものだけを使う。

## デザインシステム

- デザインの正本は claude.ai の Design System アーティファクト「ちゃいるどりいむ MayMay」（非公開。リンクはメンバー間で共有する）。
- 色やフォントを変えるときは、デザインシステムのトークンと `style.css` 冒頭の `:root` をそろえる。
- 主な色の使い分け：文字やボタンになるピンクは `--pink-ink`、採用まわりは `--green-ink`、`--pink`・`--green` は装飾専用（白文字を載せない）。
