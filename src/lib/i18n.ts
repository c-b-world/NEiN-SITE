import type {
  BlogCategory,
  FaqCategory,
  NewsCategory,
  ServiceHealth,
  SupportedLocale,
} from '../types/portal';

export interface TranslationDictionary {
  localeName: string;
  nav: {
    service: string;
    overview: string;
    features: string;
    designLab: string;
    news: string;
    releases: string;
    status: string;
    blog: string;
    support: string;
    help: string;
    policies: string;
    contact: string;
    about: string;
    admin: string;
    launchApp: string;
    menu: string;
    closeMenu: string;
    skipToContent: string;
  };
  a11y: {
    triggerLabel: string;
    panelTitle: string;
    language: string;
    theme: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    highContrast: string;
    monochrome: string;
    fontSize: string;
    reduceMotion: string;
    reduceGlass: string;
    reset: string;
    wcagNote: string;
  };
  common: {
    searchPlaceholder: string;
    all: string;
    newest: string;
    oldest: string;
    pinned: string;
    readMore: string;
    backToList: string;
    share: string;
    copied: string;
    relatedArticles: string;
    tableOfContents: string;
    readTimeUnit: string;
    updatedOn: string;
    publishedOn: string;
    author: string;
    noResults: string;
    clearFilters: string;
    sampleNotice: string;
    officialDisclaimerShort: string;
    untranslatedNotice: string;
    notConfigured: string;
    manualStatusBadge: string;
    autoProbeBadge: string;
  };
  newsCategories: Record<NewsCategory, string>;
  blogCategories: Record<BlogCategory, string>;
  faqCategories: Record<FaqCategory, string>;
  healthLabels: Record<ServiceHealth, string>;
  home: {
    heroSecondaryCta: string;
    previewSectionTitle: string;
    importantNoticesTitle: string;
    latestNewsTitle: string;
    viewAllNews: string;
    capabilitiesTitle: string;
    capabilitiesLead: string;
    viewAllFeatures: string;
    designLabTitle: string;
    designLabLead: string;
    latestBlogTitle: string;
    viewAllBlog: string;
    latestReleasesTitle: string;
    viewAllReleases: string;
    accessibilityTitle: string;
    accessibilityLead: string;
    openAccessibility: string;
    relatedServicesTitle: string;
  };
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationDictionary> = {
  ja: {
    localeName: '日本語',
    nav: {
      service: 'サービス',
      overview: 'サービス概要',
      features: '機能紹介',
      designLab: 'UI・デザイン体験',
      news: 'お知らせ',
      releases: 'アップデート履歴',
      status: '稼働状況',
      blog: 'ブログ',
      support: 'サポート',
      help: 'ヘルプセンター',
      policies: '各種ポリシー',
      contact: 'お問い合わせ',
      about: '運営情報',
      admin: '管理',
      launchApp: 'NEiNを起動',
      menu: 'メニューを開く',
      closeMenu: 'メニューを閉じる',
      skipToContent: '本文へスキップ',
    },
    a11y: {
      triggerLabel: '表示・言語',
      panelTitle: '表示と言語の設定',
      language: '表示言語',
      theme: 'カラーテーマ',
      themeSystem: 'OS連動',
      themeLight: 'ライト',
      themeDark: 'ダーク',
      highContrast: '高コントラスト',
      monochrome: 'モノクロ表示',
      fontSize: '文字サイズ',
      reduceMotion: 'アニメーション軽減',
      reduceGlass: 'ガラス効果軽減',
      reset: '初期設定に戻す',
      wcagNote: 'WCAG 2.2 AAを目標として設計しています（第三者監査による準拠証明は未実施）。',
    },
    common: {
      searchPlaceholder: 'キーワードで検索...',
      all: 'すべて',
      newest: '新しい順',
      oldest: '古い順',
      pinned: '固定表示',
      readMore: '記事を読む',
      backToList: '一覧へ戻る',
      share: '記事を共有',
      copied: 'URLをコピーしました',
      relatedArticles: '関連記事',
      tableOfContents: '目次',
      readTimeUnit: '分で読了',
      updatedOn: '更新',
      publishedOn: '公開',
      author: '執筆',
      noResults: '条件に一致する項目が見つかりませんでした。',
      clearFilters: '条件をリセット',
      sampleNotice: 'デモ・訓練用サンプル表示（架空の災害データであり、実際の警報ではありません）',
      officialDisclaimerShort:
        '本サイトおよびNEiNは公的機関の警報を代替するものではありません。災害時は気象庁・自治体の公式発表を最優先してください。',
      untranslatedNotice:
        'この記事・文書の選択言語版はまだ翻訳データが存在しないため、日本語原文を表示しています。',
      notConfigured: '未設定',
      manualStatusBadge: '手動設定',
      autoProbeBadge: '自動到達確認',
    },
    newsCategories: {
      important: '重要',
      update: 'アップデート',
      maintenance: 'メンテナンス',
      incident: '障害情報',
      service: 'サービス情報',
      other: 'その他',
    },
    blogCategories: {
      engineering: 'エンジニアリング',
      design: 'デザイン',
      accessibility: 'アクセシビリティ',
      operations: '運用・防災',
      'release-note': '開発記録',
    },
    faqCategories: {
      faq: 'よくある質問',
      setup: '初期設定ガイド',
      notifications: '通知設定ガイド',
      'map-generation': '地図生成ガイド',
      troubleshooting: 'トラブルシューティング',
    },
    healthLabels: {
      operational: '正常',
      degraded: '一部障害',
      outage: '障害発生中',
      maintenance: 'メンテナンス中',
      unknown: '状態不明',
    },
    home: {
      heroSecondaryCta: 'UI・デザインを体験',
      previewSectionTitle: 'NEiN インターフェース・プレビュー',
      importantNoticesTitle: '重要なお知らせ',
      latestNewsTitle: '最新のお知らせ',
      viewAllNews: 'すべてのお知らせを見る',
      capabilitiesTitle: '防災情報を見やすく、迷わず届ける設計',
      capabilitiesLead:
        '地震・気象・災害の各種情報から、色覚多様性や多言語・音声読み上げまで。実装状況を明示したうえで主要機能を紹介します。',
      viewAllFeatures: '全16機能と実装状況を見る',
      designLabTitle: 'AURORA NEXT & NEiN デザイン体験',
      designLabLead:
        'Classic UIとLiquid Glass UI、明暗テーマ、季節背景、色覚配慮配色を公式サイト内で軽量に切り替え体験できます。',
      latestBlogTitle: '開発者ブログ',
      viewAllBlog: 'すべてのブログ記事を見る',
      latestReleasesTitle: '最新のアップデート',
      viewAllReleases: 'アップデート履歴を見る',
      accessibilityTitle: 'すべての人が安心して読めるアクセシビリティ',
      accessibilityLead:
        '文字サイズ最大200%、高コントラスト、モノクロ表示、アニメーション・ガラス効果軽減、キーボード操作に対応しています。',
      openAccessibility: '表示・言語設定を開く',
      relatedServicesTitle: '関連サービス・公的機関リンク',
    },
  },
  en: {
    localeName: 'English',
    nav: {
      service: 'Service',
      overview: 'Overview',
      features: 'Features',
      designLab: 'UI Experience',
      news: 'News',
      releases: 'Releases',
      status: 'Status',
      blog: 'Blog',
      support: 'Support',
      help: 'Help Center',
      policies: 'Policies',
      contact: 'Contact',
      about: 'About IDIO',
      admin: 'Admin',
      launchApp: 'Launch NEiN',
      menu: 'Open menu',
      closeMenu: 'Close menu',
      skipToContent: 'Skip to main content',
    },
    a11y: {
      triggerLabel: 'Display & Lang',
      panelTitle: 'Display & Language',
      language: 'Interface Language',
      theme: 'Color Theme',
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
      highContrast: 'High Contrast',
      monochrome: 'Monochrome',
      fontSize: 'Text Size',
      reduceMotion: 'Reduce Motion',
      reduceGlass: 'Reduce Glass Blur',
      reset: 'Reset Defaults',
      wcagNote: 'Designed targeting WCAG 2.2 AA (formal third-party conformance audit not yet completed).',
    },
    common: {
      searchPlaceholder: 'Search keywords...',
      all: 'All',
      newest: 'Newest',
      oldest: 'Oldest',
      pinned: 'Pinned',
      readMore: 'Read article',
      backToList: 'Back to list',
      share: 'Share',
      copied: 'Link copied',
      relatedArticles: 'Related Articles',
      tableOfContents: 'Table of Contents',
      readTimeUnit: 'min read',
      updatedOn: 'Updated',
      publishedOn: 'Published',
      author: 'Author',
      noResults: 'No matching entries found.',
      clearFilters: 'Clear filters',
      sampleNotice: 'Demo & Drill Sample View (Fictional disaster data — not a real emergency alert)',
      officialDisclaimerShort:
        'NEiN and this portal do not replace official government warnings. Always prioritize official announcements from JMA and local authorities.',
      untranslatedNotice:
        'No verified translation exists for this document in the selected language. Showing the original Japanese text.',
      notConfigured: 'Not configured',
      manualStatusBadge: 'Manual Status',
      autoProbeBadge: 'Auto Reachability',
    },
    newsCategories: {
      important: 'Important',
      update: 'Update',
      maintenance: 'Maintenance',
      incident: 'Incident',
      service: 'Service Info',
      other: 'Other',
    },
    blogCategories: {
      engineering: 'Engineering',
      design: 'Design',
      accessibility: 'Accessibility',
      operations: 'Operations',
      'release-note': 'Dev Log',
    },
    faqCategories: {
      faq: 'FAQ',
      setup: 'Initial Setup',
      notifications: 'Notifications',
      'map-generation': 'Map Generation',
      troubleshooting: 'Troubleshooting',
    },
    healthLabels: {
      operational: 'Operational',
      degraded: 'Partial Outage',
      outage: 'Major Outage',
      maintenance: 'Maintenance',
      unknown: 'Unknown',
    },
    home: {
      heroSecondaryCta: 'Try UI Preview',
      previewSectionTitle: 'NEiN Interface Preview',
      importantNoticesTitle: 'Important Notices',
      latestNewsTitle: 'Latest Announcements',
      viewAllNews: 'View all announcements',
      capabilitiesTitle: 'Built for Clarity Under Pressure',
      capabilitiesLead:
        'From earthquake and weather bulletins to color-universal palettes, voice readout, and accessibility tools — with transparent implementation status.',
      viewAllFeatures: 'Explore all 16 features',
      designLabTitle: 'Interactive UI & Theme Preview',
      designLabLead:
        'Test Classic UI vs Liquid Glass UI, light/dark themes, seasonal backdrops, and color-vision friendly palettes right inside the portal.',
      latestBlogTitle: 'Developer Blog',
      viewAllBlog: 'View all blog posts',
      latestReleasesTitle: 'Latest Releases',
      viewAllReleases: 'View release timeline',
      accessibilityTitle: 'Accessible by Architecture',
      accessibilityLead:
        'Up to 200% text scaling, high contrast, monochrome view, reduced motion & glass effects, and full keyboard navigation.',
      openAccessibility: 'Open display settings',
      relatedServicesTitle: 'Related Services & Public Agencies',
    },
  },
  zh: {
    localeName: '简体中文',
    nav: {
      service: '服务',
      overview: '服务概览',
      features: '功能介绍',
      designLab: '界面体验',
      news: '公告',
      releases: '更新记录',
      status: '运行状态',
      blog: '博客',
      support: '支持',
      help: '帮助中心',
      policies: '政策条款',
      contact: '联系我们',
      about: '运营信息',
      admin: '管理',
      launchApp: '启动 NEiN',
      menu: '打开菜单',
      closeMenu: '关闭菜单',
      skipToContent: '跳至正文',
    },
    a11y: {
      triggerLabel: '显示与语言',
      panelTitle: '显示与语言设置',
      language: '界面语言',
      theme: '配色主题',
      themeSystem: '跟随系统',
      themeLight: '浅色',
      themeDark: '深色',
      highContrast: '高对比度',
      monochrome: '黑白模式',
      fontSize: '字体大小',
      reduceMotion: '减弱动画',
      reduceGlass: '减弱毛玻璃效果',
      reset: '恢复默认',
      wcagNote: '以 WCAG 2.2 AA 为设计目标（尚未完成第三方正式合规认证）。',
    },
    common: {
      searchPlaceholder: '搜索关键词...',
      all: '全部',
      newest: '最新优先',
      oldest: '最早优先',
      pinned: '置顶',
      readMore: '阅读全文',
      backToList: '返回列表',
      share: '分享',
      copied: '链接已复制',
      relatedArticles: '相关文章',
      tableOfContents: '目录',
      readTimeUnit: '分钟阅读',
      updatedOn: '更新',
      publishedOn: '发布',
      author: '作者',
      noResults: '未找到符合条件的内容。',
      clearFilters: '重置筛选',
      sampleNotice: '演示与演练示例（虚构灾害数据，非真实警报）',
      officialDisclaimerShort:
        '本网站及 NEiN 不能替代官方机构的警报。灾害发生时请优先参考气象厅及地方政府的官方发布。',
      untranslatedNotice: '该文档暂无所选语言的正式翻译版本，当前显示日语原文。',
      notConfigured: '未配置',
      manualStatusBadge: '手动设置',
      autoProbeBadge: '自动连通检测',
    },
    newsCategories: {
      important: '重要',
      update: '更新',
      maintenance: '维护',
      incident: '故障信息',
      service: '服务信息',
      other: '其他',
    },
    blogCategories: {
      engineering: '工程技术',
      design: '设计系统',
      accessibility: '无障碍',
      operations: '运营与防灾',
      'release-note': '开发笔记',
    },
    faqCategories: {
      faq: '常见问题',
      setup: '初始设置指南',
      notifications: '通知设置指南',
      'map-generation': '地图生成指南',
      troubleshooting: '故障排查',
    },
    healthLabels: {
      operational: '正常',
      degraded: '部分异常',
      outage: '服务中断',
      maintenance: '维护中',
      unknown: '状态未知',
    },
    home: {
      heroSecondaryCta: '体验界面设计',
      previewSectionTitle: 'NEiN 界面预览',
      importantNoticesTitle: '重要公告',
      latestNewsTitle: '最新公告',
      viewAllNews: '查看全部公告',
      capabilitiesTitle: '清晰直观的防灾信息架构',
      capabilitiesLead: '涵盖地震、气象、灾害速报、色觉友好配色与多语言支持，并明确标注当前实现状态。',
      viewAllFeatures: '查看全部 16 项功能',
      designLabTitle: '交互式界面与配色体验',
      designLabLead: '在官方网站内即时切换 Classic UI、Liquid Glass UI、浅色/深色、季节背景与色觉友好配色。',
      latestBlogTitle: '开发者博客',
      viewAllBlog: '查看全部博客',
      latestReleasesTitle: '最新更新',
      viewAllReleases: '查看更新历史',
      accessibilityTitle: '人人可读的无障碍体验',
      accessibilityLead: '支持 100%–200% 字体缩放、高对比度、单色模式、减弱动画与完整键盘操作。',
      openAccessibility: '打开显示设置',
      relatedServicesTitle: '相关服务与官方机构',
    },
  },
  ko: {
    localeName: '한국어',
    nav: {
      service: '서비스',
      overview: '서비스 개요',
      features: '기능 소개',
      designLab: 'UI 체험',
      news: '공지사항',
      releases: '업데이트 내역',
      status: '운영 상태',
      blog: '블로그',
      support: '지원',
      help: '도움말 센터',
      policies: '정책 및 약관',
      contact: '문의하기',
      about: '운영 정보',
      admin: '관리',
      launchApp: 'NEiN 실행',
      menu: '메뉴 열기',
      closeMenu: '메뉴 닫기',
      skipToContent: '본문으로 건너뛰기',
    },
    a11y: {
      triggerLabel: '표시·언어',
      panelTitle: '표시 및 언어 설정',
      language: '인터페이스 언어',
      theme: '컬러 테마',
      themeSystem: '시스템 연동',
      themeLight: '라이트',
      themeDark: '다크',
      highContrast: '고대비',
      monochrome: '흑백 모드',
      fontSize: '글자 크기',
      reduceMotion: '애니메이션 줄이기',
      reduceGlass: '유리 효과 줄이기',
      reset: '기본값 복원',
      wcagNote: 'WCAG 2.2 AA를 목표로 설계되었습니다 (외부 공식 인증은 미실시).',
    },
    common: {
      searchPlaceholder: '키워드 검색...',
      all: '전체',
      newest: '최신순',
      oldest: '오래된순',
      pinned: '고정됨',
      readMore: '자세히 보기',
      backToList: '목록으로',
      share: '공유',
      copied: '링크가 복사되었습니다',
      relatedArticles: '관련 글',
      tableOfContents: '목차',
      readTimeUnit: '분 소요',
      updatedOn: '수정',
      publishedOn: '게시',
      author: '작성',
      noResults: '조건에 맞는 항목이 없습니다.',
      clearFilters: '필터 초기화',
      sampleNotice: '데모·훈련용 샘플 화면 (가상의 재난 데이터이며 실제 경보가 아닙니다)',
      officialDisclaimerShort:
        '본 사이트와 NEiN은 공공기관의 공식 경보를 대체하지 않습니다. 재난 시 기상청 및 지자체의 공식 발표를 최우선으로 확인하세요.',
      untranslatedNotice:
        '선택한 언어의 공식 번역 데이터가 아직 없으므로 일본어 원문을 표시합니다.',
      notConfigured: '미설정',
      manualStatusBadge: '수동 설정',
      autoProbeBadge: '자동 연결 확인',
    },
    newsCategories: {
      important: '중요',
      update: '업데이트',
      maintenance: '점검',
      incident: '장애 정보',
      service: '서비스 안내',
      other: '기타',
    },
    blogCategories: {
      engineering: '엔지니어링',
      design: '디자인',
      accessibility: '접근성',
      operations: '운영·방재',
      'release-note': '개발 기록',
    },
    faqCategories: {
      faq: '자주 묻는 질문',
      setup: '초기 설정 가이드',
      notifications: '알림 설정 가이드',
      'map-generation': '지도 생성 가이드',
      troubleshooting: '문제 해결',
    },
    healthLabels: {
      operational: '정상',
      degraded: '일부 장애',
      outage: '장애 발생',
      maintenance: '점검 중',
      unknown: '상태 불명',
    },
    home: {
      heroSecondaryCta: 'UI·디자인 체험',
      previewSectionTitle: 'NEiN 인터페이스 미리보기',
      importantNoticesTitle: '중요 공지',
      latestNewsTitle: '최신 공지사항',
      viewAllNews: '전체 공지 보기',
      capabilitiesTitle: '재난 정보를 명확하게 전달하는 설계',
      capabilitiesLead:
        '지진·기상·재난 정보부터 색각 다양성 배려配色, 음성 안내, 다국어 지원까지 구현 상태를 투명하게 안내합니다.',
      viewAllFeatures: '전체 16개 기능 보기',
      designLabTitle: '인터랙티브 UI·테마 체험',
      designLabLead:
        'Classic UI와 Liquid Glass UI, 라이트/다크, 계절 배경, 색각 배려 팔레트를 포털 내에서 바로 체험할 수 있습니다.',
      latestBlogTitle: '개발자 블로그',
      viewAllBlog: '전체 블로그 보기',
      latestReleasesTitle: '최신 업데이트',
      viewAllReleases: '업데이트 내역 보기',
      accessibilityTitle: '모두를 위한 접근성 설계',
      accessibilityLead:
        '최대 200% 글자 확대, 고대비, 흑백 모드, 애니메이션·유리 효과 경감 및 키보드 탐색을 지원합니다.',
      openAccessibility: '표시 설정 열기',
      relatedServicesTitle: '관련 서비스 및 공공기관',
    },
  },
};
