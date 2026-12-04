# Inventory Hub — OSS Edition

**Count better. Work smarter. Own your data.**

情シスがいない中小企業・工房・倉庫のための、**棚卸し**に特化した無料のオープンソース Web アプリです。
棚卸しの準備、iPad・スマホでの数量入力、確認、締め、出力までを行えます。在庫管理や会計の ERP ではなく、
棚卸しを確実に終わらせるための道具です。

**[公開デモを開く](https://syouya0618.github.io/inventory-hub-oss/demo/)**：架空のデータで、ブラウザの中だけで動きます。
入力した内容はこのブラウザにだけ保存され、サーバーには送られません。「最初からやり直す」でサンプルデータに戻せます。
表示言語（日本語・英語）はブラウザの設定に従い、「設定・導入」で切り替えられます。

[English README](README.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/demo-flow-ja-static.svg">
  <img src="docs/images/demo-flow-ja.svg" width="720" alt="架空のデータによる操作デモのアニメーション：品目の CSV を取り込み、バーコードをスキャンして数量を入力し、差分と重複を確認してから、棚卸し回を締めて確定の CSV をダウンロードする。">
</picture>

_流れを文章で：(1) 品目の CSV をプレビューで確認してから取り込む、(2) スキャンか品番で明細を開いて数量を入れる
（「未入力」と「0」は別もの）、(3) まだ数えていない明細と重複を確認する、(4) 棚卸し回を締め、確定出力を作って CSV を
ダウンロードする。_

## デモを自分で操作する（約5分）

デモは、本物のアプリが **ブラウザの中だけ** で架空のデータを使って動くものです。アカウントもデータベースも不要で、
サーバーには何も送りません。ダッシュボードの案内に沿って **スキャン → 数量 → 重複確認 → 締めて確定・CSV 出力** を
最後まで試せます。「最初からやり直す」でいつでもサンプルデータに戻せます。

このページ上部のリンクからそのまま開けます。自分のパソコンで動かす場合の
必要なもの：[Node.js](https://nodejs.org/) 22.18 以上（LTS 版で可）と、ターミナル（Mac は「ターミナル」、
Windows は「PowerShell」）。

1. このリポジトリをダウンロード（緑の **Code** ボタン → **Download ZIP**、または `git clone`）し、そのフォルダでターミナルを開く。
2. 準備：`corepack enable` のあと `pnpm install`（`corepack` が見つからないときは `npm install -g pnpm`）
3. 起動：`pnpm build` のあと `pnpm start` を実行し、<http://localhost:3000/demo> を開く

デモにないもの：サーバーが必要な機能（初回セットアップとログイン、利用者・招待、自分の表示名とパスワードの変更、
監査ログの改ざん検証、バックアップ）は、デモでは一覧に名前だけ出し、実際の導入環境でだけ使えます。公開デモは
同じデモを静的なファイルにして GitHub Pages に置いたもので、CI が通った `main` から公開されます。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-dark.png">
  <img src="docs/images/dashboard-light.png" width="720" alt="架空のデータによるダッシュボード：入力率 9/12、集計、最近の明細、締了前のチェック。">
</picture>
<p>
  <img src="docs/images/dashboard-phone.png" width="200" alt="スマートフォンのダッシュボード">
  <img src="docs/images/entry-phone.png" width="200" alt="スマートフォンでの数量入力">
</p>

> **状態：バージョン 0.1.0。公開しているのはブラウザだけで動くデモ（GitHub Pages）だけで、アプリ本体はどこにも
> 配備していません。** push のたびに CI で、型検査・lint・単体と DB のテスト・
> 実際の PostgreSQL 17 サーバーでの業務フロー・Docker Compose の起動・Chromium での E2E テストを実行しています。
> 確認済みのことと未確認のこと（実機の Safari など）は [docs/verification](docs/verification/README.md) にまとめています。

**1台の PC をサーバーにしてチームで使う（約15分）**：`env.example` を `.env.local` という名前でコピーし
（`DATABASE_URL=pglite:./data/inventory-hub` が設定済み）、`pnpm build` と `pnpm start` を実行します。
<http://localhost:3000> を開き、ターミナルに表示されたセットアップコードを入力して管理者を作ります。
画面付きの詳しい手順：[docs/quickstart](docs/quickstart/README.md)

## できること

- **棚卸し回**：入力受付中 → 締了済み → 出力済み（確定・読み取り専用）。出力前なら再開でき、削除しても復元できます。
- **速い入力**（iPad・スマホ）：品目の候補表示、± ボタン、連続入力。「未入力」と「0」を取り違えません。
- **バーコード**：カメラまたは写真から読み取り。いつでも手入力に切り替えられます。外部の OCR サービスは使いません。
- **複数人で同時に**：他の端末の入力が数秒で反映。同時に直したときは衝突を表示し、黙って上書きしません。連打しても二重登録になりません。
- **品目・区分・場所・単位** を画面で編集。**CSV 取り込み** は取り込む前に内容を確認できます（UTF-8 / Shift_JIS）。
- **出力**：確定時点の内容から CSV（Excel 向け）または JSON。何度ダウンロードしても同じ内容です。
- **権限**：管理者・作業者・閲覧者。サーバーとデータベースの両方で守ります。改ざんを検知できる **監査ログ**、**バックアップ**。
- 日本語／英語、ダーク／ライト、ホーム画面に追加（PWA）、アクセシビリティ（WCAG AA を自動確認）。

## 費用

ソフトウェアは無料です。かかるのは動かす場所の費用だけです。

| 動かす場所                                  | 月額の目安（2026-12-02 確認）                          |
| ------------------------------------------- | ------------------------------------------------------ |
| 手元の PC・NAS（組込みデータベース）        | 0 円（電気代のみ）                                     |
| 自社サーバーで Docker（PostgreSQL 込み）    | 0 円（機器・電気代）                                   |
| データベースの無料枠 + Node.js が動くホスト | 0 円〜。無料枠には休止・容量・商用利用の制限があります |

各サービスの条件と注意点：[docs/deployment](docs/deployment/README.md)、[cloud.md](docs/deployment/cloud.md)。
組込みデータベースは1台のサーバー・小規模チーム向けです。人数が多い場合や重要なデータは PostgreSQL を使ってください。
数量は整数で、1つの導入につき1つの組織です。

## 配備のしかた（手順のみ）

このリポジトリには配備ボタンがありません。公開デモはデータを各自のブラウザに置くもので、共有の導入環境ではありません。
自動で配備されることはないので、選んだ方法の手順に沿って進めてください。

**自社サーバーで Docker Compose**（[詳しく](docs/deployment/self-hosting.md)）

1. サーバーに Docker（Compose 付き）を入れる。
2. `env.example` を `.env` という名前でコピーし、`POSTGRES_PASSWORD` と `RUNTIME_DB_PASSWORD` を設定する（長く、英字と数字だけ）。
3. `docker compose up -d --build` を実行する。
4. `docker compose logs app` でセットアップコードを確認し、`http://<サーバー>:3000` を開いて管理者を作る。
5. スマホ・iPad のカメラを使うなら、前段に HTTPS のリバースプロキシ（例：Caddy）を置く。

**クラウドのホスト**（[詳しく](docs/deployment/cloud.md)）

1. PostgreSQL のデータベースを作り、直接接続用の接続文字列を控える。
2. Node.js 22.18 以上が動くホストに `DATABASE_URL`、`PUBLIC_ORIGIN`、（ホストのプロキシ経由なら）`TRUST_PROXY=true` を設定する。
3. `pnpm install` と `pnpm build` でビルドし、`pnpm start` で起動する（`Dockerfile` も使えます）。
4. ホストのログに出るセットアップコードで管理者を作る。
5. 定期的なバックアップを設定する（[backup-restore.md](docs/deployment/backup-restore.md)）。

## データの管理

データは **あなたの** データベース（PC のフォルダ、またはあなたの PostgreSQL）にだけ保存されます。利用状況の送信や、
ブラウザから外部サービスへの通信はありません。バックアップは自分で保管するファイルです。

## ドキュメント

| 内容                                       |                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------------- |
| クイックスタート                           | [docs/quickstart](docs/quickstart/README.md)                                           |
| 使い方（画面付き）                         | [docs/user-guide](docs/user-guide/README.md)                                           |
| 導入・設定・費用                           | [docs/deployment](docs/deployment/README.md)、[設定](docs/deployment/configuration.md) |
| カスタマイズ（項目・配色・言語）           | [docs/customization](docs/customization/README.md)                                     |
| AI と一緒に改造する                        | [docs/ai-guide](docs/ai-guide/README.md)                                               |
| 構成・データベース・セキュリティ・設計判断 | [docs/architecture](docs/architecture/README.md)                                       |
| 困ったとき                                 | [docs/troubleshooting](docs/troubleshooting/README.md)                                 |
| 検証結果                                   | [docs/verification](docs/verification/README.md)                                       |

## 開発

```bash
pnpm typecheck && pnpm lint && pnpm test   # 単体テスト＋実際の PostgreSQL エンジン（PGlite）での DB テスト
pnpm test:e2e                              # Playwright の E2E テスト（ビルド込み）
pnpm verify                                # 全チェックをまとめて実行
```

[CONTRIBUTING.md](CONTRIBUTING.md) と [AGENTS.md](AGENTS.md) を参照してください。

## サポート・セキュリティ・ライセンス

- 質問・不具合：リポジトリの Issue。脆弱性の報告：[SECURITY.md](SECURITY.md)。
- ライセンス：**MIT**（[LICENSE](LICENSE)）。
  第三者コンポーネント：[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
