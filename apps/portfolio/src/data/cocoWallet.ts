import type { PortfolioProject } from './types'

export const cocoWalletProject = {
  slug: 'coco-wallet',
  order: 10,
  tier: 'archive',
  provenance: 'production',
  provenanceDisplay: { label: '创业团队', description: '兼职技术顾问，参与产品研发和团队招聘' },
  title: 'Coco Wallet 的 DApp WebView 壳层',
  shortTitle: 'Coco Wallet',
  eyebrow: 'DAPP WALLET / TECHNICAL ADVISOR',
  summary: 'DApp 热潮期间，我担任创业团队的技术顾问，负责 DApp 的 WebView 壳层，参与 H5、后端和区块链的设计与开发，也帮团队招人。',
  thesis:
    '2018 年正值 DApp 热潮，我给朋友的创业团队做技术顾问，负责钱包里的 WebView 壳层。用户可以在 DApp 页面发起交易，在钱包里确认，再回到原页面查看结果。',
  period: '2018 · 兼职技术顾问',
  role: '技术顾问 · DApp WebView 壳层开发 · 技术方案设计与招聘',
  status: 'React Native 多链钱包 · iOS / Android',
  technologies: ['React Native 0.55', 'Redux', 'WebView', 'BIP39', 'Ethereum', 'BCH', 'ERC-721'],
  impact: [
    '负责 DApp WebView 壳层，处理 iOS 和 Android 上的脚本注入、页面导航和消息回传。',
    '把转账、消息签名和 DApp 交易接入同一套钱包授权流程。',
    '参与 Ghost 的 H5 开发，和团队一起设计后端服务与链上交互方案，协助招聘技术成员。',
  ],
  scope: [
    'WebView Provider 注入和网页与钱包之间的消息传递',
    '助记词钱包创建与导入、ETH / BCH 资产收发、WHC 相关功能',
    'PIN 或指纹确认、扫码、截图与分享',
    'Ghost 市场、资产、繁育与交易页面',
    '后端接口、合约调用与链上事件同步的设计和联调',
  ],
  facts: [
    { label: '角色', value: '兼职技术顾问 · 研发与招聘' },
    { label: '主要负责', value: 'DApp WebView 壳层与钱包授权' },
    { label: '共同参与', value: 'H5 · 后端服务 · 区块链' },
    { label: '平台', value: 'iOS / Android' },
  ],
  chapters: [
    {
      id: 'project-shape',
      title: '边做产品，边组团队',
      paragraphs: [
        '朋友创业做钱包时，研发团队还没组齐。我们边开发边招人。我直接写客户端和 H5，也参与技术招聘，和团队一起确定后端接口、合约调用和链上数据同步方案。',
      ],
      phase: '技术顾问',
    },
    {
      id: 'dapp-bridge',
      title: '让网页调用钱包',
      paragraphs: [
        '我负责 DApp 的 WebView 壳层。打开网页时，壳层会注入 Provider，让 H5 能请求账户信息、发起签名或交易。壳层把请求交给钱包，再把结果送回发起请求的页面。',
        'iOS 的 WKWebView 和 Android 的 WebView 在脚本注入时机、加载状态和返回导航上有差异。我在两端分别处理这些细节，让同一个 DApp 能复用一套调用方式。',
      ],
      phase: 'WebView · React Native',
    },
    {
      id: 'authorization-flow',
      title: '交易由用户在钱包里确认',
      paragraphs: [
        '钱包转账、DApp 合约调用和消息签名共用一个授权弹层。用户查看操作内容，用 PIN 或指纹确认，也可以拒绝。发起请求的页面会收到成功、拒绝或失败的结果。',
      ],
    },
    {
      id: 'ghost-dapp',
      title: '从 Ghost 的交易页到链上记录',
      paragraphs: [
        'Ghost 是一个基于 ERC-721 的 DApp。我参与了市场筛选、个人资产、赠送、繁育和交易等 H5 页面的开发，也和团队一起设计、联调钱包签名登录、合约调用和后端事件同步。',
      ],
      phase: 'H5 · 后端 · 区块链',
    },
    {
      id: 'wallet-flows',
      title: '多链钱包的资产收发',
      paragraphs: [
        '我负责助记词钱包创建和导入、ETH / BCH 资产页、转账收款与交易记录。不同币种共用输入、确认和进度组件，各自处理交易数据。我也参与了 WHC 燃烧、Token 创建和众筹界面的开发。',
      ],
    },
    {
      id: 'native-capabilities',
      title: '扫码、截图与分享',
      paragraphs: [
        '我为客户端补上了从相册识别二维码、截取 DApp 页面和分享到微信、朋友圈、QQ 的功能，也处理了 Android 状态栏、WebView 卡顿和 iOS 回调问题。',
      ],
      phase: 'iOS / Android',
    },
    {
      id: 'public-boundary',
      title: '项目归档',
      paragraphs: [
        '原版钱包会发起真实签名和交易。公开页面仅保留结构示意，不连接旧服务，也不展示真实账户和交易数据。',
      ],
    },
  ],
  provenanceNote:
    '钱包、DApp、合约和后端服务是团队成果。我主要负责 WebView 壳层和钱包客户端，也参与了其他模块的方案设计和开发。',
} satisfies PortfolioProject
