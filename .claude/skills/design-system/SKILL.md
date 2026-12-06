---
name: design-system
description: MayMay サイトのデザインシステム（色・タイポグラフィ・余白・角丸・影・動き・アイコン）。public/ の HTML や style.css を書く・直すとき、ページや部品を追加するとき、色やフォントを変えるときに使う。
---

# MayMay デザインシステム

実装は `public/assets/css/style.css`。値の正本はこのフォルダの JSON。

| ファイル | 中身 | style.css での対応 |
| --- | --- | --- |
| `tokens.json` | 色と用途、タイポグラフィ、余白、角丸、影、サイズ | `:root` の CSS 変数（`--pink-ink` など） |
| `motion.json` | アニメーションと速度・イージング | `/* Motion */` の節（`cd-fadeUp` など） |

## 使い方

- 色・余白・角丸・影は値を直書きせず、`var(--トークン名)` を使う。どの色をどこに使うかは `tokens.json` の `usage` に従う。
- 動きは `motion.json` のクラス（`.cd-reveal`・`.cd-blur`・`.cd-float`・`.cd-sway`）と速度を使い、新しい動きを増やさない。
- 新しい部品は既存の `cd-` クラスを組み合わせて作る。ページ専用のレイアウトだけ `tp-`（トップ）・`pg-`（下層）で足す。
- 値を変えるときは、JSON と `style.css` の `:root`（または Motion の節）を両方そろえて直す。

## 色の要点

- 文字・ボタンになるピンクは `pink-ink`、採用まわりは `green-ink`。
- `pink`・`green` は装飾専用。白文字を載せない。
- 面は `cream`（背景）・`surface`（カード）・`pink-50` / `green-50`（淡い面）。

## アイコン

- 線のアイコンを使う。`viewBox="0 0 24 24"`、`fill="none"`、`stroke="currentColor"`、`stroke-width="2"`、線端・角は丸（`round`）。
- 色は持たせず、置いた場所の文字色（`currentColor`）に従う。
- 例外：トップの入口（`.cd-door__svg`）と採用ページの福利厚生（`.cd-benefit__icon`）は、元のイラストをトレースした塗りの SVG（`fill="currentColor"`、`viewBox="0 0 512 512"`）。色は CSS で付ける。
- 文字に添えるときは `aria-hidden="true"` を付け、意味は隣の文字で伝える。
- SVG はファイルにせず HTML に直接書く（共通部分は `src/partials/`）。
- 外部リンク（`http` で始まる href）と PDF には、style.css が自動で外部リンクのアイコンを付ける（`--icon-external`）。HTML 側で矢印やアイコンを足さない。
- セクションの区切りは波形（`.cd-wave`）を使い、直線の罫線で区切らない。
