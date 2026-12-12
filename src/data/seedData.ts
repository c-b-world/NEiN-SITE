import type { PortalDataset } from '../types/portal';

export interface FeatureSpec {
  id: string;
  name: string;
  category: 'observation' | 'delivery' | 'visual' | 'accessibility';
  implementationStatus: 'available' | 'verifying' | 'planned';
  summary: string;
  detail: string;
}

export const NEIN_FEATURES: FeatureSpec[] = [
  {
    id: 'earthquake',
    name: '地震情報',
    category: 'observation',
    implementationStatus: 'available',
    summary: '震源・最大震度・各地の震度情報を一覧性と視認性を重視して表示します。',
    detail: '震度階級の色分けに加え、数値・テキストを併記することで色覚特性に左右されない判読性を確保しています。',
  },
  {
    id: 'eew',
    name: '緊急地震速報',
    category: 'observation',
    implementationStatus: 'available',
    summary: '発表報を迅速に視認できるよう、優先度の高いレイアウトで提示します。',
    detail: '公的機関の配信遅延や通信環境に左右されるため、防災行政無線や緊急速報メールとの併用を推奨しています。',
  },
  {
    id: 'weather-obs',
    name: '気象観測情報',
    category: 'observation',
    implementationStatus: 'verifying',
    summary: 'アメダス等の気象観測値（気温・降水量・風速など）の参照機能です。',
    detail: 'NEiN本体での対象項目・更新間隔については本体最新ビルドと照合しながらドキュメントを更新しています。',
  },
  {
    id: 'weather-forecast',
    name: '気象予報',
    category: 'observation',
    implementationStatus: 'verifying',
    summary: '地域ごとの天気予報・注意報・警報へのアクセスを支援します。',
    detail: '気象庁発表の公式情報への確認導線を重視した構成としています。',
  },
  {
    id: 'disaster-info',
    name: '災害情報',
    category: 'observation',
    implementationStatus: 'available',
    summary: '津波情報や気象特別警報などの重要災害情報を整理して確認できます。',
    detail: '情報の重要度に応じて視覚的コントラストを調整し、緊急時の誤読を防ぎます。',
  },
  {
    id: 'volcano-info',
    name: '火山情報',
    category: 'observation',
    implementationStatus: 'verifying',
    summary: '噴火警戒レベルや降灰予報などの火山関連情報を確認する機能です。',
    detail: '本体側の提供範囲を確認したうえで、詳細ガイドを順次ヘルプセンターへ掲載します。',
  },
  {
    id: 'map-image',
    name: '地図画像生成',
    category: 'delivery',
    implementationStatus: 'verifying',
    summary: '観測情報や震度分布を共有・記録用の静止画として書き出す機能です。',
    detail: '出力解像度やクレジット表記ルールはヘルプセンターの地図生成ガイドをご確認ください。',
  },
  {
    id: 'notifications',
    name: '通知機能',
    category: 'delivery',
    implementationStatus: 'available',
    summary: 'ブラウザ通知や視覚・音声アラートによる新着情報の伝達を行います。',
    detail: 'OSおよびブラウザの省電力制限によりバックグラウンド通知が遅延・停止する場合があります。',
  },
  {
    id: 'tts',
    name: '音声読み上げ',
    category: 'delivery',
    implementationStatus: 'available',
    summary: 'Web Speech API等を活用し、発表された情報を音声で読み上げます。',
    detail: '画面を注視できない状況や視覚支援が必要な利用者でも重要情報を把握できるよう配慮しています。',
  },
  {
    id: 'multilingual',
    name: '多言語対応',
    category: 'delivery',
    implementationStatus: 'available',
    summary: '日本語・英語・中国語（簡体字）・韓国語の4言語インターフェースに対応。',
    detail: '公式サイトでは未翻訳の正式文書を自動機械翻訳で補完せず、翻訳済みデータがある場合のみ切り替えます。',
  },
  {
    id: 'classic-ui',
    name: 'Classic UI',
    category: 'visual',
    implementationStatus: 'available',
    summary: '低性能端末や視認性重視の環境でも軽快に動作するフラット・高コントラストUI。',
    detail: '透過・ぼかし処理を排し、長時間の情報監視や省電力運用に適しています。',
  },
  {
    id: 'liquid-glass-ui',
    name: 'Liquid Glass UI',
    category: 'visual',
    implementationStatus: 'available',
    summary: 'AURORA NEXT世代の透明感と奥行きを両立した次世代ガラス調UI。',
    detail: '背景とのコントラスト比を維持しつつ、視線誘導と情報の階層構造を直感的に表現します。',
  },
  {
    id: 'color-vision',
    name: '色覚特性に配慮した配色',
    category: 'accessibility',
    implementationStatus: 'available',
    summary: '色のみに依存しない情報設計と、色覚多様性（CUD）に配慮した配色モード。',
    detail: '標準配色に加え、識別しやすいカラーユニバーサル配色・高コントラストモードを切り替え可能です。',
  },
  {
    id: 'seasonal-bg',
    name: '季節別背景',
    category: 'visual',
    implementationStatus: 'available',
    summary: '春夏秋冬それぞれの空気感を反映した控えめな背景演出を選択できます。',
    detail: '防災情報の可読性を損なわないよう、低彩度・低輝度差の背景トーンに抑えています。',
  },
  {
    id: 'bgm',
    name: 'BGM機能',
    category: 'visual',
    implementationStatus: 'verifying',
    summary: '平時の常時表示時に環境音・BGMを再生するオプション機能です。',
    detail: '緊急情報受信時には読み上げ・アラート音を優先し、ブラウザの自動再生ポリシーに準拠します。',
  },
  {
    id: 'a11y-assist',
    name: 'アクセシビリティ補助機能',
    category: 'accessibility',
    implementationStatus: 'available',
    summary: '文字サイズ100〜200%、モノクロ表示、アニメーション軽減、キーボード完全操作に対応。',
    detail: 'WCAG 2.2 AAを目標に継続改善を行っています（第三者認証取得前のため準拠宣言は行いません）。',
  },
];

export const HERO_IMAGE_PATH = '/src/assets/images/hero_aurora_horizon_1797044495075.jpg';
export const BLOG_AURORA_IMAGE = '/src/assets/images/blog_aurora_design_1797044496011.jpg';
export const BLOG_ARCH_IMAGE = '/src/assets/images/blog_resilience_arch_1797044497139.jpg';
export const BLOG_A11Y_IMAGE = '/src/assets/images/blog_accessibility_color_1797044496485.jpg';

export const SEED_PORTAL_DATA: PortalDataset = {
  schemaVersion: '1.0.0',
  exportedAt: '2026-12-11T00:00:00.000Z',
  siteSettings: {
    siteName: 'NEiN Official Portal',
    organizationName: 'IDIO',
    catchphrase: '防災情報に、静かな精度と透明な信頼を。',
    serviceDescription:
      'NEiN防災の公式情報ポータル（AURORA NEXT）。アプリ本体から独立した静的ファースト構成で、サービス概要・お知らせ・開発者ブログ・稼働状況・各種ポリシーを完全無料で提供します。',
    logoText: 'NEiN',
    logoImageUrl: '',
    appLaunchUrl: 'https://c-b-world.github.io/NEiN/',
    footerCopyright: '© 2026 IDIO — NEiN Official Portal. Released under the MIT License.',
    footerDisclaimer:
      '本ポータルおよびNEiNアプリは公的機関による警報・避難指示の代替ではありません。災害時は必ず気象庁・自治体等の公式発表を優先してください。',
    contact: {
      generalUrl: '',
      generalEmail: '',
      bugReportUrl: '',
      securityReportUrl: '',
      securityEmail: '',
      note: '既存の正式問い合わせ窓口URL・メールアドレスは未移行のため現在「未設定」としています。管理画面「サイト設定」から公式窓口を設定してください。',
    },
    relatedLinks: [
      {
        id: 'nein-app',
        label: 'NEiN アプリ本体',
        url: 'https://c-b-world.github.io/NEiN/',
        description: 'ブラウザから直接起動できるNEiN防災アプリ本体（GitHub Pages配信）。',
        category: 'service',
      },
      {
        id: 'jma-official',
        label: '気象庁（公式）',
        url: 'https://www.jma.go.jp/',
        description: '地震・津波・気象警報・火山情報などの公的機関による一次発表元。',
        category: 'official-agency',
      },
      {
        id: 'fdma-official',
        label: '総務省消防庁（公式）',
        url: 'https://www.fdma.go.jp/',
        description: '全国瞬時警報システム（J-ALERT）や防災マニュアルなどの公的情報。',
        category: 'official-agency',
      },
    ],
    maintenanceNotice: {
      enabled: false,
      message: '',
      scheduledAt: '',
      severity: 'info',
    },
  },
  articles: [
    {
      id: 'news-aurora-next-launch',
      slug: 'aurora-next-portal-launch',
      type: 'news',
      title: 'NEiN公式サイトを刷新し「AURORA NEXT」ポータルを公開しました',
      summary:
        'NEiNアプリ本体から独立した公式情報ポータルを構築。お知らせ、開発者ブログ、稼働状況、ヘルプ、管理システムを完全無料構成で統合しました。',
      content: `## 公式情報ポータル刷新の目的

IDIOが運営するNEiN防災では、これまでアプリ本体と同一領域にあった案内情報を分離し、独立した公式情報ポータル **NEiN Official Portal（デザインシステム：AURORA NEXT）** として全面刷新しました。

アプリ本体（[https://c-b-world.github.io/NEiN/](https://c-b-world.github.io/NEiN/)）の既存コードには変更を加えず、案内・障害情報・開発記録・各種ポリシーを安全かつ安定して閲覧できる基盤を目指しています。

## 主な変更点

- **完全無料（ZERO COST）の静的ファースト構成**：GitHub Pagesのみで動作し、外部DB停止時も基本閲覧を維持します。
- **AURORA NEXT デザインシステム**：高い可読性と透明感を両立し、Classic UI / Liquid Glass UI の体験機能を搭載しました。
- **アクセシビリティ強化**：文字サイズ100〜200%、高コントラスト、モノクロ、アニメーション軽減、ガラス効果軽減に対応しています。
- **4言語UI対応**：日本語・英語・中国語（簡体字）・韓国語のインターフェース切り替えに対応しました。

## 今後の予定

既存サイトで公開されている正式ポリシー原文および公式問い合わせ窓口の移行を順次進めてまいります。移行が完了するまでは、該当ページに「未移行・未設定」である旨を明記して運用します。`,
      category: 'important',
      tags: ['AURORA NEXT', '公式サイト', '重要'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO 運営チーム',
      publishedAt: '2026-12-11',
      updatedAt: '2026-12-11',
      pinned: true,
      status: 'published',
      translations: {
        en: {
          title: 'Introducing the New NEiN Official Portal — AURORA NEXT',
          summary:
            'We have launched an independent official information portal for NEiN built on a strict zero-cost static-first architecture.',
          content: `## Why We Built an Independent Portal

IDIO has rebuilt the official website for NEiN as an independent portal — **NEiN Official Portal (AURORA NEXT)** — completely separated from the core NEiN application codebase.

### Key Highlights

- **Zero-Cost Static-First Architecture**: Hosted on GitHub Pages with full offline/fallback resilience even if optional external services are unavailable.
- **Interactive UI Preview**: Experience Classic UI, Liquid Glass UI, seasonal backdrops, and color-universal palettes safely inside the portal.
- **Accessibility Controls**: 100%–200% text scaling, high contrast, monochrome mode, reduced motion, and reduced glass blur.`,
        },
      },
    },
    {
      id: 'news-official-disclaimer',
      slug: 'disaster-information-official-priority',
      type: 'news',
      title: '【重要】防災情報のご利用にあたって：公的機関の情報を最優先してください',
      summary:
        'NEiNおよび公式サイトは公的機関による警報・避難指示の代替ではありません。災害時の行動判断に関する重要なご案内です。',
      content: `## 防災情報サービスとしての位置づけ

NEiNおよびNEiN Official Portalは、災害関連情報の確認を補助する目的で提供されており、**気象庁・都道府県・市区町村などの公的機関が発表する警報・避難指示の代替となるものではありません**。

## ご利用時の留意事項

1. 通信回線の混雑、配信元APIの仕様変更、端末やブラウザの省電力機能等により、情報の到達が遅延または停止する場合があります。
2. 公式サイト内の製品プレビューおよびデザイン体験機能に表示される災害データは、**すべて架空のデモ・訓練用データ**です。
3. 地震・津波・豪雨・噴火などの緊急時は、テレビ・ラジオ・防災行政無線・緊急速報メールおよび公的機関の公式ウェブサイトを最優先で確認し、避難行動をとってください。`,
      category: 'important',
      tags: ['防災', '免責事項', '公的機関優先'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO 防災情報管理',
      publishedAt: '2026-12-10',
      updatedAt: '2026-12-10',
      pinned: true,
      status: 'published',
    },
    {
      id: 'news-status-policy',
      slug: 'service-status-transparency-policy',
      type: 'news',
      title: 'サービス稼働状況ページにおける「手動設定」と「自動確認」の明確化について',
      summary:
        '確認できない外部サービスを「正常」と表示しない方針を採用し、手動設定ステータスとブラウザからの到達確認結果を分離表示します。',
      content: `## 透明性を重視した稼働状況表示

防災関連ポータルにおいて、実態を確認できていない外部APIを「正常稼働中」と表示することは、利用者の誤解を招くおそれがあります。

本ポータルの稼働状況ページでは、以下の原則を徹底しています。

- 運営者が確認・入力したステータスは **「手動設定」** として明示します。
- ブラウザからCORS制約なく到達性を確認できる項目のみ **「自動到達確認」** を実行できます。
- 確認不能な外部連携先については、推測で正常扱いとせず **「状態不明」** として表示します。`,
      category: 'service',
      tags: ['稼働状況', '運用方針'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO インフラ担当',
      publishedAt: '2026-12-08',
      updatedAt: '2026-12-08',
      pinned: false,
      status: 'published',
    },
    {
      id: 'news-cms-v1',
      slug: 'nein-content-manager-release',
      type: 'news',
      title: '管理システム「NEiN Content Manager」と静的JSON運用ワークフローを公開',
      summary:
        'Supabase未接続でも記事作成・Markdownプレビュー・公開用JSONエクスポートが可能な完全無料CMSを実装しました。',
      content: `## データベースなしでも運用できるCMS

NEiN Content Managerは、Supabase Free（認証・RLS対応）との連携に加え、データベースを一切設定しない **ローカル静的編集モード** に対応しています。

- Markdownツールバーと安全なリアルタイムプレビュー（XSS対策済み）
- 自動下書き保存と未保存離脱警告
- スキーマバージョン管理付きのJSONエクスポート／インポート
- ポリシー改定時の公開前確認フロー

書き出した公開用JSONをGitHubリポジトリへコミットするだけで、維持費0円のまま公式サイトを更新できます。`,
      category: 'update',
      tags: ['CMS', 'アップデート', 'ゼロコスト'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO 開発チーム',
      publishedAt: '2026-12-05',
      updatedAt: '2026-12-05',
      pinned: false,
      status: 'published',
    },
    {
      id: 'news-maintenance-guide',
      slug: 'scheduled-maintenance-protocol',
      type: 'news',
      title: 'メンテナンス告知および障害発生時の情報発信手順を整備しました',
      summary:
        '計画メンテナンス時のサイト上部告知バナー表示および障害報告の分類ルールを制定しました。',
      content: `## メンテナンス・障害時の告知ルール

メンテナンスや障害が発生した際、利用者が状況を即座に把握できるよう、以下の仕組みを整備しました。

1. 計画メンテナンスは管理画面のサイト設定から全ページ共通バナーとして掲出します。
2. 障害発生時は「お知らせ（障害情報カテゴリ）」と「サービス稼働状況」の双方を更新します。
3. 外部データベースが停止した場合でも、GitHub Pages上の静的JSONフォールバックによりサイト自体の閲覧は維持されます。`,
      category: 'maintenance',
      tags: ['メンテナンス', '障害対応'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO 運営チーム',
      publishedAt: '2026-11-28',
      updatedAt: '2026-11-28',
      pinned: false,
      status: 'published',
    },
    {
      id: 'news-draft-sample',
      slug: 'internal-draft-checklist',
      type: 'news',
      title: '【下書き】次期ドキュメント整備計画メモ',
      summary: '管理者画面での下書き管理テスト用の非公開記事です（公開一覧には表示されません）。',
      content: `## 内部作業メモ

この記事はステータスが **draft** のため、一般公開ページおよび公開用JSONバンドルには含まれません。`,
      category: 'other',
      tags: ['内部メモ'],
      thumbnailUrl: '',
      thumbnailAlt: '',
      author: 'IDIO 運営チーム',
      publishedAt: '2026-12-11',
      updatedAt: '2026-12-11',
      pinned: false,
      status: 'draft',
    },
    {
      id: 'blog-aurora-next-design',
      slug: 'designing-aurora-next-for-public-trust',
      type: 'blog',
      title: 'AURORA NEXT 設計記：透明感と公共インフラの信頼感をどう両立するか',
      summary:
        'Liquid Glassの美しさを追求しながら、緊急時でも迷わず読めるタイポグラフィ、余白、コントラスト設計の裏側を解説します。',
      content: `## 防災ポータルに求められる視覚言語

防災情報のインターフェースには、二つの相反しやすい要件が存在します。平時に開きたくなる洗練された心地よさと、有事に一瞬で要点へ辿り着ける厳格な視認性です。

**AURORA NEXT** では、過剰な発光や装飾的なバッジを徹底的に排し、静かなニュートラルキャンバス（60%）、建築的な構造サーフェス（30%）、明確なアクション導線（10%）の配分を基準としました。

## Liquid Glass と「ガラス効果軽減」の共存

半透明のガラス表現は階層の奥行きを伝えるうえで有効ですが、弱視の利用者や低スペック端末では可読性・描画負荷の課題になり得ます。

### 設計上の3つの制約

1. ガラス面の背景コントラストは常に本文4.5:1以上を確保する。
2. 1クリックで透過・ぼかしを完全に無効化できる **「ガラス効果軽減」** を全ページに提供する。
3. カードの中にカードを入れ子にせず、余白と1pxのヘアライン境界で情報を区切る。

## Classic UI と Liquid Glass UI の体験機能

公式サイト内のデザイン体験セクションでは、NEiN本体のソースコードに影響を与えず、軽量な独立デモとしてClassic UIとLiquid Glass UI、季節背景、色覚配慮配色を比較できます。

> 美しさは情報の理解を妨げてはならない。静かな余白こそが、緊急時の判断速度を支える。

今後も利用者のフィードバックをもとに、視認性と操作性の改善を続けていきます。`,
      category: 'design',
      tags: ['AURORA NEXT', 'Liquid Glass', 'UI設計'],
      thumbnailUrl: BLOG_AURORA_IMAGE,
      thumbnailAlt: '柔らかな光を透過する積層フロストガラスの建築的マクロ写真',
      author: 'IDIO デザインチーム',
      publishedAt: '2026-12-10',
      updatedAt: '2026-12-11',
      pinned: true,
      status: 'published',
      translations: {
        en: {
          title: 'Designing AURORA NEXT: Balancing Glass Clarity with Public Trust',
          summary:
            'How we combined translucent architectural surfaces with disciplined contrast, whitespace, and accessibility controls for a disaster-prevention portal.',
          content: `## A Calm Visual Language for Disaster Portals

Public information portals require two qualities at once: an inviting calm aesthetic during ordinary days, and uncompromising clarity during emergencies.

### Three Core Constraints

1. Maintain at least 4.5:1 text contrast on every frosted glass surface.
2. Provide a one-click **Reduce Glass Blur** mode for low-vision users and low-power devices.
3. Separate hierarchy with generous whitespace and subtle 1px hairlines instead of nested card boxes.`,
        },
      },
    },
    {
      id: 'blog-zero-cost-architecture',
      slug: 'zero-cost-resilient-architecture',
      type: 'blog',
      title: '予算0円で止めない公式サイト：静的ファーストと任意Supabase連携の設計',
      summary:
        '有料サーバー・従量課金に一切依存せず、GitHub Pages + 静的JSON + 任意Supabase Freeで高可用な情報ポータルを維持する技術選定。',
      content: `## なぜ「完全無料（ZERO COST）」を最優先条件にしたのか

防災関連の個人・コミュニティプロジェクトにおいて、最も深刻な継続リスクは「ランニングコストの増加や無料枠超過による意図しない課金・サービス停止」です。

NEiN Official Portalでは、設計段階から以下の制約を最優先ルールとして定めました。

| 層 | 採用技術 | 外部サービス停止時の挙動 |
| --- | --- | --- |
| ホスティング | GitHub Pages（無料） | 静的HTML/JS/CSSとして単独配信 |
| ルーティング | HashRouter | サブディレクトリ配下でのリロード404を完全防止 |
| コンテンツ配信 | 静的JSON + 任意Supabase Free | Supabase停止時は静的JSONへ自動フォールバック |
| 記事描画 | 自作AST Markdownパーサー | \`innerHTML\`不使用による構造的なXSS防止 |

## 認証とRow Level Security（RLS）の分離

フロントエンドにパスワード照合を埋め込む簡易認証は、静的サイトでは意味を持ちません。

### 二つの正直な運用モード

- **Supabase接続時**：Supabase Auth（一般登録無効）とPostgreSQLのRLS（\`is_admin()\`関数）によってデータベース側で厳格に書き込みを制限します。
- **Supabase未接続時**：管理画面は「ローカル静的編集モード」として動作し、ブラウザ内で編集した結果を公開用JSONとしてエクスポートし、GitHubリポジトリへのコミット権限（GitHub側の認証）によって公開を管理します。

この設計により、セキュリティと0円運用を妥協なく両立できます。`,
      category: 'engineering',
      tags: ['GitHub Pages', 'Supabase Free', 'アーキテクチャ'],
      thumbnailUrl: BLOG_ARCH_IMAGE,
      thumbnailAlt: '夜明けの静かな海岸沿いに建つ日本の気象観測所の建築写真',
      author: 'IDIO エンジニアリング',
      publishedAt: '2026-12-07',
      updatedAt: '2026-12-07',
      pinned: false,
      status: 'published',
    },
    {
      id: 'blog-color-universal-a11y',
      slug: 'color-universal-accessibility-approach',
      type: 'blog',
      title: '色だけに頼らない防災UI：色覚多様性・文字200%拡大・キーボード操作の実装',
      summary:
        'WCAG 2.2 AAを目標としたコントラスト設計、CUD配慮配色、フォーカス管理、スクリーンリーダー対応の取り組みを紹介します。',
      content: `## 状態伝達で「色だけ」に依存しない原則

地震の震度やサービスの稼働状況は、緑・黄・赤といった色で表現されがちですが、色覚特性を持つ利用者やモノクロ表示環境では区別が困難になります。

本ポータルでは、すべての状態表示において **「色＋明示的なテキストラベル＋意味アイコン」** の3要素を組み合わせています。

## 文字サイズ200%でも崩れないレイアウト

右下の「表示・言語」パネルから文字サイズを100%〜200%まで段階的に変更できます。

### 実装上の工夫

- ルートフォントサイズ（\`rem\`）を基準に余白と文字を比例スケーリング。
- ナビゲーションの単一行維持とモバイルドロワーへの適切なフォールバック。
- 高コントラスト・モノクロ・アニメーション軽減・ガラス効果軽減をLocalStorageに保存し、再訪問時も維持。

なお、外部の専門機関による公式なWCAG準拠監査は未実施であるため、「準拠済み」とは宣言せず、目標基準として継続的に検証と改善を行います。`,
      category: 'accessibility',
      tags: ['アクセシビリティ', '色覚多様性', 'WCAG'],
      thumbnailUrl: BLOG_A11Y_IMAGE,
      thumbnailAlt: 'コバルトブルー・アンバー・スレート・エメラルドの色見本と光学プリズム',
      author: 'IDIO アクセシビリティWG',
      publishedAt: '2026-12-02',
      updatedAt: '2026-12-04',
      pinned: false,
      status: 'published',
    },
  ],
  releases: [
    {
      id: 'rel-2-0-0',
      version: 'Portal v2.0.0 (AURORA NEXT)',
      releaseDate: '2026-12-11',
      title: 'NEiN Official Portal 全面刷新',
      summary: 'NEiNアプリ本体から独立した公式情報ポータルおよびNEiN Content Managerの初回リリース。',
      added: [
        '12ページ構成の公式ポータル（ホーム、概要、機能紹介、お知らせ、ブログ、更新履歴、稼働状況、ヘルプ、ポリシー、お問い合わせ、運営情報、管理画面）',
        'Classic UI / Liquid Glass UI / 季節別背景 / 色覚配慮配色を切り替えられるインタラクティブデザイン体験機能',
        '専用管理システム「NEiN Content Manager」（Markdownエディター、リアルタイムプレビュー、自動下書き保存、JSONバックアップ）',
        '日本語・英語・中国語（簡体字）・韓国語の4言語UIおよびアクセシビリティ設定パネル',
        'Supabase Free向けSQLスキーマ・RLSポリシーおよびGitHub Pages自動デプロイ設定',
      ],
      improved: [
        'HashRouter採用によりGitHub Pagesサブディレクトリ配下でのリロード404を解消',
        'XSS対策済みの独自AST Markdownパーサーにより、外部HTMLサニタイザー依存を削減',
      ],
      fixed: [
        '外部データベース未接続時でも静的JSONフォールバックで閲覧可能になるよう初期化フローを修正',
      ],
      knownIssues: [
        'HashRouter構成のため、SNSクローラー向けの記事別動的OGPカード生成には制約があります（詳細はポリシー・READMEに記載）。',
        '既存サイトの正式ポリシー原文および正式問い合わせ窓口はソース未提供のため未移行状態です。',
      ],
      importantNotes: [
        'NEiNアプリ本体（https://c-b-world.github.io/NEiN/）のソースコードには一切変更を加えていません。',
      ],
      status: 'published',
    },
    {
      id: 'rel-1-4-0',
      version: 'Portal Concept v1.4.0',
      releaseDate: '2026-10-20',
      title: '稼働状況表示とアクセシビリティ要件の策定',
      summary: '防災情報ポータルとしての透明性基準・手動／自動確認の分離設計を定義しました。',
      added: [
        '稼働状況における5段階ステータス（正常・一部障害・障害発生中・メンテナンス中・状態不明）の定義',
        '文字サイズ100〜200%・高コントラスト・モノクロ・ガラス効果軽減の設計仕様',
      ],
      improved: [
        '防災サービスとしての公的機関優先ガイドラインを全ページ共通フッターへ統合',
      ],
      fixed: [],
      knownIssues: [],
      importantNotes: [
        '本バージョンは設計マイルストーンの記録であり、NEiNアプリ本体のバージョン番号とは独立しています。',
      ],
      status: 'published',
    },
  ],
  serviceStatuses: [
    {
      id: 'nein-app-core',
      name: 'NEiN アプリ本体',
      description: 'GitHub Pages上で配信されるNEiN防災Webアプリケーション本体（https://c-b-world.github.io/NEiN/）。',
      manualStatus: 'unknown',
      manualMessage: '運営者による最新の手動確認がまだ記録されていません。下の「到達確認」または本体URLから直接ご確認ください。',
      updatedAt: '2026-12-11T00:00:00Z',
      probeUrl: 'https://c-b-world.github.io/NEiN/',
      supportsAutoProbe: true,
    },
    {
      id: 'nein-official-portal',
      name: 'NEiN 公式サイト（AURORA NEXT）',
      description: '現在閲覧中の公式情報ポータル（静的ホスティング配信）。',
      manualStatus: 'operational',
      manualMessage: '静的配信構成により稼働中（運営者手動設定）。',
      updatedAt: '2026-12-11T00:00:00Z',
      probeUrl: './data/portal-data.json',
      supportsAutoProbe: true,
    },
    {
      id: 'article-delivery',
      name: '記事配信システム（静的JSON / Supabase）',
      description: 'お知らせ・ブログ・ポリシーの配信基盤。Supabase未接続時は静的JSONモードで動作します。',
      manualStatus: 'operational',
      manualMessage: '静的JSONデータソースが利用可能です。Supabase Free接続は任意設定となっています。',
      updatedAt: '2026-12-11T00:00:00Z',
      probeUrl: './data/portal-data.json',
      supportsAutoProbe: true,
    },
    {
      id: 'external-disaster-apis',
      name: '外部防災データ連携API',
      description: 'NEiNアプリ本体が参照する外部の地震・気象データ提供元。',
      manualStatus: 'unknown',
      manualMessage: '外部APIの稼働状態は公式サイトから直接自動監視していないため「状態不明」としています。実データは公的機関の公式サイトをご確認ください。',
      updatedAt: '2026-12-11T00:00:00Z',
      probeUrl: null,
      supportsAutoProbe: false,
    },
  ],
  faqs: [
    {
      id: 'faq-zero-cost',
      category: 'faq',
      question: 'NEiNおよび公式サイトの利用に料金やアカウント登録は必要ですか？',
      answer:
        'いいえ、一般利用者の方は完全無料かつアカウント登録不要ですべての公開情報を閲覧できます。有料プランへの自動移行や課金機能も一切ありません。',
      order: 1,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-official-warning',
      category: 'faq',
      question: 'NEiNだけで緊急地震速報や避難指示を確認しても大丈夫ですか？',
      answer:
        'いいえ。NEiNは公的機関の警報を代替するものではありません。通信障害やブラウザ制限により通知が遅れる場合があるため、必ず気象庁・自治体・緊急速報メール・テレビ・ラジオ等の公的手段を最優先で併用してください。',
      order: 2,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-setup-browser',
      category: 'setup',
      question: '初期設定：推奨ブラウザと画面表示の調整方法は？',
      answer:
        '最新版のChrome、Edge、Safari、Firefoxでの閲覧を推奨します。画面右下の「表示・言語」ボタンから、ライト／ダーク切替、文字サイズ（100〜200%）、高コントラスト、ガラス効果軽減をお使いの環境に合わせて調整できます。',
      order: 3,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-setup-offline',
      category: 'setup',
      question: 'Supabaseを設定しなくても公式サイトを自分の環境で起動できますか？',
      answer:
        'はい。Supabaseの環境変数が未設定の場合、自動的にリポジトリ内の静的JSONデータを読み込んで起動します。管理者画面もローカル静的編集モードとして利用でき、編集結果をJSONエクスポートしてGitHubへ反映できます。',
      order: 4,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-notifications-delay',
      category: 'notifications',
      question: '通知設定ガイド：通知が届かない・遅延する場合の確認ポイント',
      answer:
        'ブラウザの通知権限が「許可」になっているか、OSの集中モード／おやすみモードが有効になっていないかをご確認ください。また、スマートフォンやノートPCの省電力設定により、バックグラウンドタブの動作が一時停止される場合があります。',
      order: 5,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-map-generation',
      category: 'map-generation',
      question: '地図生成ガイド：生成した画像をSNS等へ共有する際の注意点は？',
      answer:
        '実際の災害情報と訓練・テスト用デモ画面を混同させないよう、デモ画像には必ずサンプルである旨を明記してください。また、公的機関の一次情報源や発表時刻を併記することを推奨します。',
      order: 6,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-trouble-reload',
      category: 'troubleshooting',
      question: 'トラブルシューティング：ページを再読み込みしたら表示が崩れる・古い情報が出る',
      answer:
        '本サイトはHashRouterを採用しているため再読み込みによる404は発生しません。古い内容が残る場合はブラウザのキャッシュをリロードし、ローカル編集モードで保存したデータを初期化したい場合は管理画面の「データ管理」から静的データへリセットしてください。',
      order: 7,
      updatedAt: '2026-12-11',
    },
    {
      id: 'faq-trouble-slow',
      category: 'troubleshooting',
      question: 'トラブルシューティング：古い端末で動作が重いと感じる場合',
      answer:
        '右下の「表示・言語」パネルから「ガラス効果軽減」および「アニメーション軽減」を有効にしてください。透過ぼかしとトランジションを停止し、軽量な表示に切り替わります。',
      order: 8,
      updatedAt: '2026-12-11',
    },
  ],
  policies: [
    {
      id: 'policy-terms',
      slug: 'terms',
      title: 'サービス利用規約',
      enactedAt: '未移行（暫定）',
      effectiveAt: '未移行（暫定）',
      revisedAt: '2026-12-11',
      version: '0.1-template',
      migrationStatus: 'pending-migration',
      content: `> **移行ステータス：既存正式原文の反映待ち**  
> 本ページは既存サイトの正式な利用規約ソースが未提供のため、暫定テンプレートとして構成を保持しています。管理画面の「ポリシー管理」から正式な原文へ差し替えて公開してください。

## 第1条（適用）

本規約は、IDIOが提供する「NEiN Official Portal」および関連案内ページの利用条件を定めるものです。

## 第2条（無料提供と無保証）

本ポータルは完全無料で提供されます。情報の正確性・即時性・完全性・継続性について無条件の保証は行いません。

## 第3条（禁止事項）

- 本サイトおよび外部配信基盤へ過度な負荷をかける行為
- 架空のデモ・訓練データを実際の災害警報であるかのように流布する行為
- 法令または公序良俗に反する行為`,
    },
    {
      id: 'policy-privacy',
      slug: 'privacy',
      title: 'プライバシーポリシー',
      enactedAt: '未移行（暫定）',
      effectiveAt: '未移行（暫定）',
      revisedAt: '2026-12-11',
      version: '0.1-template',
      migrationStatus: 'pending-migration',
      content: `> **移行ステータス：既存正式原文の反映待ち**  
> 既存の正式なプライバシーポリシー原文が提供され次第、原文を維持したまま管理画面より反映してください。

## 1. 取得する情報

- 一般閲覧者の個人情報を本ポータルが自動的に収集・販売することはありません。
- 言語設定・テーマ・文字サイズ等のアクセシビリティ設定は、お使いのブラウザの \`localStorage\` にのみ保存され、外部サーバーへ送信されません。
- ホスティング基盤（GitHub Pages）や任意接続時のSupabase Freeにおいては、各事業者のプライバシーポリシーに基づくアクセスログ処理が行われる場合があります。

## 2. 広告・トラッキング

本ポータルでは有料広告ネットワークや行動追跡トラッカーを使用しません。`,
    },
    {
      id: 'policy-security',
      slug: 'security',
      title: 'セキュリティポリシー',
      enactedAt: '2026-12-11',
      effectiveAt: '2026-12-11',
      revisedAt: '2026-12-11',
      version: '1.0.0',
      migrationStatus: 'verified',
      content: `## 1. セキュリティ設計方針

NEiN Official Portalは、以下の技術的対策を実装しています。

- **XSS対策**：記事・ポリシーのMarkdown描画に \`innerHTML\` や \`dangerouslySetInnerHTML\` を使用せず、ASTベースで安全にReact要素へ変換します。\`javascript:\` / \`data:\` スキームのURLは拒否します。
- **秘密情報の非公開**：管理者パスワード、\`service_role\` キー、GitHubトークン等の秘密情報をフロントエンドや公開JSONに含めません。
- **アクセス制御**：Supabase接続時はデータベース側のRow Level Security（RLS）により、公開記事のみ一般閲覧可とし、すべての書き込みを検証済み \`admin_users\` のみに制限します。
- **安全な外部リンク**：外部サイトへのリンクには \`rel="noopener noreferrer"\` を付与します。

## 2. GitHub Pages 配信におけるHTTPヘッダーの制約

GitHub Pagesの無料静的ホスティング仕様上、サーバー側から任意のHTTPレスポンスヘッダー（\`Content-Security-Policy\`、\`Strict-Transport-Security\` のカスタム指定、\`X-Frame-Options\`、\`Permissions-Policy\` 等）を独自設定することはできません。

本ポータルでは、アプリケーションコード側での厳格な入力検証・安全なDOM生成・HTTPS配信の徹底によってこの制約を補完しています。`,
    },
    {
      id: 'policy-disclaimer',
      slug: 'disclaimer',
      title: '免責事項（防災情報サービス）',
      enactedAt: '2026-12-11',
      effectiveAt: '2026-12-11',
      revisedAt: '2026-12-11',
      version: '1.0.0',
      migrationStatus: 'verified',
      content: `## 1. 公的機関の警報を代替しません

NEiN Official PortalおよびNEiNアプリは、気象庁・国土交通省・都道府県・市区町村などの公的機関による警報・特別警報・避難指示等を代替するものではありません。災害発生時またはそのおそれがある場合は、必ず公的機関の発表を最優先してください。

## 2. 正確性・即時性・可用性

本サービスの情報内容、配信の即時性、および24時間365日の可用性について、運営者（IDIO）は無条件の保証を行いません。本サービスの利用または利用不能によって生じたいかなる損害についても、法令上免責が認められない場合を除き責任を負いません。

## 3. デモ・訓練データの明示

公式サイト内の製品プレビューやデザイン体験機能に表示される地震・気象・警報データは、操作確認用の架空のサンプルデータです。`,
    },
    {
      id: 'policy-license',
      slug: 'license',
      title: 'ライセンス・第三者クレジット',
      enactedAt: '2026-12-11',
      effectiveAt: '2026-12-11',
      revisedAt: '2026-12-11',
      version: '1.0.0',
      migrationStatus: 'verified',
      content: `## プロジェクトライセンス

NEiN Official Portal（AURORA NEXT）のソースコードは、原則として **MIT License** の下で公開・運用できる構成としています（リポジトリ直下の \`LICENSE\` ファイルをご確認ください）。

## 第三者オープンソースライブラリ

本ポータルは、以下の無料・オープンソースソフトウェアを使用しています。

| ライブラリ / 素材 | ライセンス | 用途 |
| --- | --- | --- |
| React / React DOM | MIT | UIコンポーネント構築 |
| TypeScript | Apache-2.0 | 静的型検査 |
| Vite | MIT | ビルドツール・開発サーバー |
| Tailwind CSS | MIT | スタイリング |
| Lucide Icons | ISC | インターフェースアイコン |
| Plus Jakarta Sans / Noto Sans JP / JetBrains Mono | SIL OFL 1.1 | Webフォント（Google Fonts） |`,
    },
    {
      id: 'policy-external-services',
      slug: 'external-services',
      title: '外部サービスに関する情報',
      enactedAt: '2026-12-11',
      effectiveAt: '2026-12-11',
      revisedAt: '2026-12-11',
      version: '1.0.0',
      migrationStatus: 'verified',
      content: `## 利用する無料外部サービスと制約

本ポータルは「ZERO COST POLICY」に基づき、有料課金が自動発生しない無料サービスのみを任意または静的構成で採用しています。

### 1. GitHub Pages / GitHub Actions
- 公開リポジトリ向けの無料枠を使用してビルドおよび静的ホスティングを行います。
- HashRouterを使用しているため、個別記事URL（\`#/news/...\` や \`#/blog/...\`）に対するSNSクローラー向け動的OGPタグの差し替えには制約があります。記事別OGPが必要な場合は、ビルド時に静的HTMLを生成する方式への拡張が必要です。

### 2. Supabase Free（任意接続）
- 環境変数が設定された場合のみ接続します。未設定時またはSupabase停止時は、GitHub Pages上の静的JSONデータへ自動的にフォールバックし、閲覧を継続できます。

### 3. Google Fonts
- 読み込みに失敗した場合でも、OS標準のシステムフォントへフォールバックし、閲覧への支障を防ぎます。`,
    },
  ],
};
