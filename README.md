# NEiN Official Portal — AURORA NEXT

**運営:** IDIO  
**デザインシステム:** AURORA NEXT  
**ホスティング:** GitHub Pages（完全無料 / ZERO COST POLICY）  
**NEiN アプリ本体:** https://c-b-world.github.io/NEiN/ （本体ソースコードには一切変更を加えません）

---

## 特徴とゼロコスト方針

- **完全無料構成（JPY 0）**: 有料API・有料サーバー・従量課金・生成AI実行時API・クレジットカード必須サービスを一切使用しません。
- **静的ファースト＆障害耐性**: Supabaseを設定しなくても `public/data/portal-data.json` と同梱シードデータだけで完全に動作します。Supabase Free接続時に外部DBが停止しても静的データへ自動フォールバックします。
- **12ページ統合構成**: ホーム、サービス概要、機能紹介（UI・デザイン体験含む）、お知らせ、開発者ブログ、アップデート履歴、サービス稼働状況、ヘルプセンター、各種ポリシー、お問い合わせ、運営情報、管理者ページ（NEiN Content Manager）。
- **4言語UI & アクセシビリティ**: 日本語・英語・中国語（簡体字）・韓国語、文字サイズ100〜200%、ライト/ダーク/OS連動、高コントラスト、モノクロ、アニメーション軽減、ガラス効果軽減に対応（WCAG 2.2 AA目標）。

---

## ディレクトリ構成

```text
.
├── .github/workflows/deploy-pages.yml   # GitHub Pages 無料自動デプロイ
├── public/
│   ├── data/portal-data.json            # 静的公開データソース（下書き除外）
│   ├── favicon.svg                      # 独自SVGファビコン
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   └── schema.sql                       # テーブル定義・インデックス・RLSポリシー
├── src/
│   ├── admin/                           # NEiN Content Manager（管理専用UI）
│   ├── assets/images/                   # ローカル画像アセット
│   ├── components/                      # PortalLayout, DesignExperienceLab, MarkdownRenderer 等
│   ├── context/                         # AccessibilityContext, PortalContext
│   ├── data/seedData.ts                 # 初期シードデータ・16機能定義
│   ├── lib/                             # router, markdown(XSS安全), backup, filter, i18n, supabaseClient + テスト
│   └── pages/                           # 公開11ページ
├── .env.example
├── LICENSE
├── index.html
└── vite.config.ts
```

---

## ローカル起動・ビルド・テスト

```bash
# 1. 依存関係のインストール
npm install

# 2. ローカル開発サーバー起動 (http://localhost:3000)
npm run dev

# 3. 型チェック & ユニットテスト
npm run lint
npx --yes tsx --test src/lib/markdown.test.ts src/lib/backup.test.ts src/lib/filter.test.ts

# 4. 本番ビルド
npm run build
```

---

## GitHub Pages 公開手順（無料）

1. 本リポジトリをGitHubの**公開リポジトリ**にプッシュします。
2. GitHubリポジトリの **Settings → Pages → Build and deployment** で Source を **GitHub Actions** に設定します。
3. `main` ブランチへプッシュすると `.github/workflows/deploy-pages.yml` が自動実行され、`VITE_BASE_PATH="/<repo-name>/"` でビルド・公開されます。
4. ルーティングに **HashRouter** を使用しているため、サブディレクトリ配信およびブラウザ再読み込み時の404エラーを防ぎます。

---

## データベースなし（静的JSONモード）での記事投稿方法

1. ブラウザで `#/admin`（NEiN Content Manager）を開きます。
2. 「お知らせ管理」または「ブログ管理」からMarkdownエディターで記事を作成・公開保存します（ブラウザのLocalStorageに保存）。
3. 「データ管理・バックアップ」から **「公開用 portal-data.json を書き出す」** をクリックします（下書き・非公開記事・秘密情報は自動除外されます）。
4. 書き出した `portal-data.json` をリポジトリの `public/data/portal-data.json` に上書きし、GitHubへコミット＆プッシュすると公開サイトへ反映されます。

---

## Supabase Free 接続・管理者登録手順（任意）

1. Supabase（Freeプラン）でプロジェクトを作成します。
2. **SQL Editor** で `supabase/schema.sql` を実行し、全テーブルとRow Level Security（RLS）を作成します。
3. **Authentication → Providers → Email** で **Allow new users to sign up を無効化**します（一般登録禁止）。
4. **Authentication → Users** から管理者アカウントを手動作成し、作成された UUID を `public.admin_users` テーブルへ登録します：
   ```sql
   INSERT INTO public.admin_users (user_id, email, role)
   VALUES ('<USER_UUID>', 'admin@example.com', 'super_admin');
   ```
5. GitHubリポジトリの **Settings → Secrets and variables → Actions → Variables** に以下を設定します（`service_role` キーは絶対に登録しないでください）：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

## 制約事項の明記

1. **記事別OGPの制約（HashRouter）**: 静的GitHub Pages + HashRouter構成のため、`#/news/<slug>` 等のフラグメントURLに対してSNSクローラー向け動的OGPタグを個別生成できません。記事別OGPが必要な場合は、ビルド時に記事別静的HTMLを生成するプリレンダリング工程の追加が必要です。
2. **HTTPセキュリティヘッダーの制約（GitHub Pages）**: GitHub Pagesではサーバー側で任意の `Content-Security-Policy` や `X-Frame-Options` ヘッダーを設定できません。本ポータルではASTベースの安全なMarkdownレンダリング（`innerHTML` 不使用）、URLスキーム検証、厳格なRLSによってアプリケーション層で保護しています。
3. **既存サイトからの移行状況**: 既存サイトの正式ポリシー原文および正式問い合わせ窓口ソースは未提供のため、該当箇所は「未移行・未設定」として明示しています。

---

## 防災サービスとしての注意事項

- 本サイトおよびNEiNは公的機関（気象庁・自治体等）による警報・避難指示の代替ではありません。
- 災害時は公的機関の公式発表を最優先してください。
- 公式サイト内のUIプレビューに表示される災害情報はすべて架空のデモ・訓練用データです。

---

## 第三者ライブラリのクレジット

- React / React DOM (MIT)
- TypeScript (Apache-2.0)
- Vite (MIT)
- Tailwind CSS (MIT)
- Lucide Icons (ISC)
- Plus Jakarta Sans / Noto Sans JP / JetBrains Mono (SIL OFL 1.1)
