# CLAUDE.md

特定非営利活動法人「ちゃいるどりいむ MayMay」の公式サイトプロジェクト
CLAUDE.mdはミニマムに記載し、新たな章は作成しないこと

## 技術スタック

- **静的サイト**: HTML / CSS / JavaScript
- **ホスティング**：Cloudflare Workers

## ディレクトリ構成

```
public/                 配信されるファイル一式（Workers の静的アセット）
  index.html            トップページ
  users/                ご利用をお考えの方へ
  survey/               アンケート結果
  blog/                 お知らせ・ブログ一覧（記事は blog/<slug>/index.html）
  recruit/              採用情報（エントリーフォーム含む。職種ページは recruit/<slug>/index.html）
  about/                法人概要・アクセス
  contact/              お問い合わせ
  privacy/              プライバシーポリシー
  assets/css/style.css  共通スタイル
  assets/js/main.js     共通スクリプト
  images/               画像
src/index.js            Worker（Basic 認証 → 静的アセットを返す → 共通部分を差し込む）
src/partials/           共通部分の HTML（header.html＝ヘッダーとスマホメニュー、footer.html＝フッター・TOP ボタン）
wrangler.jsonc          Cloudflare Workers の設定
.claude/skills/design-system/  デザインシステムの Skill（色・文字・余白・角丸・影・動き・アイコンの指針）
```

## 機密情報の扱い

- パスワード、APIトークン、認証情報、`.dev.vars` の中身はコミットしない
