const BASE_ASSET_URL = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
export const publicAssetUrl = (path) => `${BASE_ASSET_URL}${String(path || '').replace(/^\//, '')}`

export const languageOptions = [
  { code: 'zh', label: '简体中文', shortLabel: '简中', htmlLang: 'zh-CN' },
  { code: 'zhHant', label: '繁體中文', shortLabel: '繁中', htmlLang: 'zh-Hant' },
  { code: 'en', label: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', htmlLang: 'fr' },
]

export const nengwanGamesAssets = [
  { id: 'pack', image: publicAssetUrl('projects/nengwan/card-pack.webp') },
  { id: 'board', image: publicAssetUrl('projects/nengwan/card-board.webp') },
  { id: 'farm', image: publicAssetUrl('projects/nengwan/card-farm.webp') },
]

export const certificateAssetsById = {
  'euclid-top25': {
    id: 'euclid-top25',
    group: 'math',
    thumb: publicAssetUrl('certificates/euclid-top25-thumb.jpg'),
    image: publicAssetUrl('certificates/euclid-top25.jpg'),
    href: publicAssetUrl('certificates/euclid-top25.jpg'),
    issuer: 'University of Waterloo · CEMC',
  },
  'hypatia-top25': {
    id: 'hypatia-top25',
    group: 'math',
    thumb: publicAssetUrl('certificates/hypatia-top25-thumb.jpg'),
    image: publicAssetUrl('certificates/hypatia-top25.jpg'),
    href: publicAssetUrl('certificates/hypatia-top25.jpg'),
    issuer: 'University of Waterloo · CEMC',
  },
  'arml-top100': {
    id: 'arml-top100',
    group: 'math',
    thumb: publicAssetUrl('certificates/arml-top100-thumb.jpg'),
    image: publicAssetUrl('certificates/arml-top100.jpg'),
    href: publicAssetUrl('certificates/arml-top100.jpg'),
    issuer: 'American Regions Mathematics League',
  },
  'removing-barriers': {
    id: 'removing-barriers',
    group: 'econ',
    thumb: publicAssetUrl('certificates/removing-barriers-thumb.jpg'),
    image: publicAssetUrl('certificates/removing-barriers.jpg'),
    href: publicAssetUrl('certificates/removing-barriers.pdf'),
    issuer: 'University of Pennsylvania · Wharton',
  },
  negotiation: {
    id: 'negotiation',
    group: 'econ',
    thumb: publicAssetUrl('certificates/negotiation-thumb.jpg'),
    image: publicAssetUrl('certificates/negotiation.jpg'),
    href: publicAssetUrl('certificates/negotiation.pdf'),
    issuer: 'Yale University · Barry Nalebuff',
  },
  'ieo-regional': {
    id: 'ieo-regional',
    group: 'econ',
    thumb: publicAssetUrl('certificates/ieo-regional-gold-thumb.jpg'),
    image: publicAssetUrl('certificates/ieo-regional-gold.jpg'),
    href: publicAssetUrl('certificates/ieo-regional-gold.jpg'),
    issuer: 'International Economics Olympiad (IEOC)',
  },
  'python-everybody': {
    id: 'python-everybody',
    group: 'coding',
    thumb: publicAssetUrl('certificates/python-everybody-thumb.jpg'),
    image: publicAssetUrl('certificates/python-everybody.jpg'),
    href: publicAssetUrl('certificates/python-everybody.pdf'),
    issuer: 'University of Michigan · Charles Severance',
  },
  'nus-belt-road': {
    id: 'nus-belt-road',
    group: 'econ',
    thumb: publicAssetUrl('certificates/nus-belt-road-thumb.jpg'),
    image: publicAssetUrl('certificates/nus-belt-road.jpg'),
    href: publicAssetUrl('certificates/nus-belt-road.jpg'),
    issuer: 'Belt & Road Youth Creativity Challenge',
  },
  'machine-learning': {
    id: 'machine-learning',
    group: 'coding',
    thumb: publicAssetUrl('certificates/machine-learning-thumb.jpg'),
    image: publicAssetUrl('certificates/machine-learning.jpg'),
    href: publicAssetUrl('certificates/machine-learning.pdf'),
    issuer: 'DeepLearning.AI & Stanford University',
  },
}

export const certificateAssets = Object.values(certificateAssetsById)

export const paperPreviewCopyByLanguage = {
  zh: {
    dissertation: {
      id: 'action-bias-dissertation',
      eyebrow: 'UCL · 2025 · HALL OF FAME',
      title: '行动偏差（Action Bias）',
      subtitle: '股票决策中，行动冲动与理性预期效用之间的张力。',
      ariaLabel: '行动偏差毕业论文阅读器',
      closeLabel: '关闭阅读器',
      documentTitle: '行动偏差 UCL 本科毕业论文原篇',
      meta: ['行为经济学', '49 页原稿', '71.9 一等荣誉'],
      summary:
        '用十年上证综指日度数据构建行为效用模型，研究交易中的“行动偏差”：上一次是否交易，比上一次交易是否获利更能解释下一次会不会出手。',
      details: [
        {
          label: '研究问题',
          value: '当投资者决定交易时，预期收益和“想做点什么”的冲动，哪个更能解释他们的选择？',
        },
        { label: '指导学者', value: 'Dunli Li 博士（伦敦大学学院 UCL 经济系）。' },
        { label: '学术荣誉', value: '获一等荣誉（71.9 分），永久收录于 UCL 经济系 Hall of Fame。' },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_ActionBias_BScDissertation_UCL_2025.pdf'),
    },
    published: {
      id: 'epidemic-policy-paper',
      eyebrow: 'AEMPS · VOL. 54 · 2023',
      title: '医药行业指数 ARIMA 时间序列研究',
      subtitle: '防疫政策调整前后日度短期波动与月度中长期走势分析。',
      ariaLabel: '已发表论文阅读器',
      closeLabel: '关闭阅读器',
      documentTitle: '医药行业指数论文 PDF',
      meta: ['计量经济学', 'ARIMA 时间序列', '独立发表'],
      summary:
        '基于 ARIMA 时间序列模型分析中国防疫政策调整前后的医药行业指数，通过日度和月度数据分别考察短期波动与较长期走势。',
      details: [
        { label: '数据样本', value: '上证医药卫生行业指数日度与月度时间序列。' },
        { label: '计量工具', value: 'ADF 平稳性检验、差分建模与 ARIMA 反事实预测。' },
        {
          label: '发表期刊',
          value: 'Advances in Economics, Management and Political Sciences, Vol. 54, pp. 296–305。',
        },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_Epidemic_Opening_Policy_Pharmaceutical_Index_2023.pdf'),
    },
  },
  zhHant: {
    dissertation: {
      id: 'action-bias-dissertation',
      eyebrow: 'UCL · 2025 · HALL OF FAME',
      title: '行動偏差（Action Bias）',
      subtitle: '股票決策中，行動衝動與理性預期效用之間的張力。',
      ariaLabel: '行動偏差畢業論文閱讀器',
      closeLabel: '關閉閱讀器',
      documentTitle: '行動偏差 UCL 本科畢業論文原篇',
      meta: ['行為經濟學', '49 頁原稿', '71.9 一等榮譽'],
      summary:
        '以十年上證綜指日度資料研究「行動偏差」：模型中，上一次是否交易，比上一次交易是否獲利更能解釋下一次會不會出手。',
      details: [
        {
          label: '研究問題',
          value: '當投資者決定交易時，預期收益與「想做點什麼」的衝動，哪個更能解釋他們的選擇？',
        },
        { label: '指導學者', value: 'Dunli Li 博士（倫敦大學學院 UCL 經濟系）。' },
        { label: '學術榮譽', value: '獲一等榮譽（71.9 分），永久收錄於 UCL 經濟系 Hall of Fame。' },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_ActionBias_BScDissertation_UCL_2025.pdf'),
    },
    published: {
      id: 'epidemic-policy-paper',
      eyebrow: 'AEMPS · VOL. 54 · 2023',
      title: '醫藥行業指數 ARIMA 時間序列研究',
      subtitle: '防疫政策調整前後日度短期波動與月度中長期走勢分析。',
      ariaLabel: '已發表論文閱讀器',
      closeLabel: '關閉閱讀器',
      documentTitle: '醫藥行業指數論文 PDF',
      meta: ['計量經濟學', 'ARIMA 時間序列', '獨立發表'],
      summary:
        '以 ARIMA 時間序列模型分析中國防疫政策調整前後的醫藥行業指數，透過日度與月度資料分別考察短期波動與較長期走勢。',
      details: [
        { label: '資料樣本', value: '上證醫藥衛生行業指數日度與月度時間序列。' },
        { label: '計量工具', value: 'ADF 平穩性檢驗、差分建模與 ARIMA 反事實預測。' },
        {
          label: '發表期刊',
          value: 'Advances in Economics, Management and Political Sciences, Vol. 54, pp. 296–305。',
        },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_Epidemic_Opening_Policy_Pharmaceutical_Index_2023.pdf'),
    },
  },
  en: {
    dissertation: {
      id: 'action-bias-dissertation',
      eyebrow: 'UCL · 2025 · HALL OF FAME',
      title: 'Action Bias in Equity Trading',
      subtitle: 'Expected return vs. the impulse to do something.',
      ariaLabel: 'Action Bias dissertation reader',
      closeLabel: 'Close reader',
      documentTitle: 'UCL BSc Dissertation on Action Bias',
      meta: ['Behavioural Economics', '49 Pages', '71.9 First Class'],
      summary:
        'Supervised by Dr Dunli Li using ten years of daily SSE Composite data: whether an investor traded last time explains the next trade better than whether the last trade profited.',
      details: [
        {
          label: 'Question',
          value: 'When investors trade, what matters more: expected return or the urge to act?',
        },
        { label: 'Supervisor', value: 'Dr Dunli Li, Department of Economics, UCL.' },
        { label: 'Honour', value: 'First-Class Honours (71.9), UCL Economics Hall of Fame.' },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_ActionBias_BScDissertation_UCL_2025.pdf'),
    },
    published: {
      id: 'epidemic-policy-paper',
      eyebrow: 'AEMPS · VOL. 54 · 2023',
      title: 'Pharmaceutical Sector Index Dynamics via ARIMA',
      subtitle: 'Short-run daily volatility and longer-run monthly trends around policy shifts.',
      ariaLabel: 'Published paper reader',
      closeLabel: 'Close reader',
      documentTitle: 'Pharmaceutical Index ARIMA Paper PDF',
      meta: ['Econometrics', 'ARIMA Time Series', 'Solo-Authored'],
      summary:
        'Applies ARIMA time-series models to daily and monthly pharmaceutical sector indices before and after China’s pandemic policy transition.',
      details: [
        { label: 'Dataset', value: 'Daily and monthly SSE Pharmaceutical & Healthcare Index series.' },
        { label: 'Method', value: 'ADF stationarity tests and counterfactual ARIMA forecasting.' },
        {
          label: 'Journal',
          value: 'Advances in Economics, Management and Political Sciences, Vol. 54, pp. 296–305.',
        },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_Epidemic_Opening_Policy_Pharmaceutical_Index_2023.pdf'),
    },
  },
  fr: {
    dissertation: {
      id: 'action-bias-dissertation',
      eyebrow: 'UCL · 2025 · HALL OF FAME',
      title: 'Le Biais d’Action Boursier',
      subtitle: 'Rendement espéré face à l’impulsion d’agir.',
      ariaLabel: 'Lecteur du mémoire sur le biais d’action',
      closeLabel: 'Fermer le lecteur',
      documentTitle: 'Mémoire UCL BSc sur le Biais d’Action',
      meta: ['Économie Comportementale', '49 Pages', '71,9 First Class'],
      summary:
        'Sous la direction du Dr Dunli Li sur dix ans de données quotidiennes SSE : avoir agi précédemment prédit mieux la transaction suivante que le gain passé.',
      details: [
        {
          label: 'Question',
          value: 'Qu’est-ce qui explique le mieux la décision de négocier : le gain attendu ou l’envie d’agir ?',
        },
        { label: 'Directeur', value: 'Dr Dunli Li, Département d’Économie, UCL.' },
        { label: 'Distinction', value: 'First-Class Honours (71,9), Hall of Fame UCL Economics.' },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_ActionBias_BScDissertation_UCL_2025.pdf'),
    },
    published: {
      id: 'epidemic-policy-paper',
      eyebrow: 'AEMPS · VOL. 54 · 2023',
      title: 'Indice Pharmaceutique & Modélisation ARIMA',
      subtitle: 'Volatilité quotidienne à court terme et trajectoire mensuelle.',
      ariaLabel: 'Lecteur de l’article publié',
      closeLabel: 'Fermer le lecteur',
      documentTitle: 'Article Indice Pharmaceutique PDF',
      meta: ['Économétrie', 'Séries Temporelles ARIMA', 'Auteur Unique'],
      summary:
        'Analyse par modèles ARIMA des fluctuations quotidiennes et mensuelles de l’indice pharmaceutique autour du changement de politique sanitaire.',
      details: [
        { label: 'Données', value: 'Séries quotidiennes et mensuelles de l’indice pharmaceutique SSE.' },
        { label: 'Méthode', value: 'Tests ADF et prévisions contrefactuelles ARIMA.' },
        {
          label: 'Revue',
          value: 'Advances in Economics, Management and Political Sciences, Vol. 54, pp. 296–305.',
        },
      ],
      pdf: publicAssetUrl('papers/QuanZhong_Epidemic_Opening_Policy_Pharmaceutical_Index_2023.pdf'),
    },
  },
}

export const copyByLanguage = {
  zh: {
    nav: [
      { label: '序章', href: '#top' },
      { label: '自我介绍', href: '#about' },
      { label: '我的时间线', href: '#direction' },
      { label: 'AI 造物', href: '#research' },
      { label: '冥王星', href: '#builds' },
      { label: '我的愿景', href: '#ending' },
    ],
    planetTelemetry: {
      '#top': 'ORBIT 00 · 近地轨道 · LIFTOFF',
      '#about': 'ORBIT 01 · 火星 MARS · 1.52 AU',
      '#direction': 'ORBIT 02 · 木星航道 JUPITER · 5.20 AU',
      '#research': 'ORBIT 03 · 土星环带 SATURN · 9.58 AU',
      '#builds': 'ORBIT 04 · 冥王星 PLUTO · 39.48 AU',
      '#ending': 'ORBIT 05 · 深空边界 DEEP COSMOS',
    },
    soundOnLabel: '音乐',
    soundOffLabel: '静音',
    languageAria: '切换语言',
    menuOpen: '打开菜单',
    menuClose: '关闭菜单',
    wordmarkAria: '钟全 SketchySaturn92',
    galaxyHud: {
      navHome: '星际航线',
      startCruiseBtn: '出发',
      originLabel: '地球',
      starChartToggle: '太阳系平面图',
      consoleReverse: '后退',
      consoleThrust: '推进',
      consoleRoll: '侧滚',
      gearSlow: '慢速',
      gearCruise: '标准',
      gearBoost: '加速',
      enterBtn: '进入',
      landOnPrefix: '进入',
      enterPortalBtn: '驶入愿景',
      backToGalaxy: '返回航线',
      plutoSlotApp: '《没网也能玩》',
      plutoSlotGithub: 'GitHub 开源项目',
      plutoSlotAgent: 'Multi-Agent 系统',
      plutoSlotRag: 'Spatial Vector RAG',
      copyEmail: '复制邮箱',
      copiedEmail: '已复制',
    },
    blackHoleHud: {
      eyebrow: '黑洞观测器',
      inclination: '盘面仰角',
      magnification: '视图倍率',
      hintDesktop: '拖动环视 · 滚轮缩放',
      pause: '暂停',
      play: '播放',
      zoomOut: '缩小',
      zoomIn: '放大',
      reset: '复位视角',
      reopenGuide: '逆转时空引导',
      freeObserve: '自由观测',
      replayGuide: '重头体验',
      properClock: '你的腕表 τ',
      cosmosClock: '宇宙时间 Δt',
      loopUnit: '逆行绕环',
      holdRewind: '按住加速逆转时空 ↺',
      rewindingNow: '正在加速倒流宇宙时间…',
      act0Step: 'PROLOGUE',
      act0Title: '如果能够逆转时空的话……',
      act0Body:
        '眼前是一颗静止的史瓦西黑洞——在这里，时间只会停滞并坠向终点。但在广义相对论中，旋转黑洞留下了一道逆转时间的数学缝隙。',
      act0Cta: '探寻逆转时间的公式 →',
      act1Step: '01 / 03 · 唤醒克尔自旋',
      act1Title: '第一步：让黑洞高速旋转',
      act1Body:
        '只有当黑洞自旋 a → M 时，参考系拖拽才会压扁视界阴影，将中心毁灭一切的「点奇点」撑开成一道可穿行的中空「环奇点」。',
      act1Cta: '下一步：跃入双视界 →',
      act2Step: '02 / 03 · 跨越内外视界',
      act2Title: '第二步：时间与空间互换角色',
      act2Body:
        '跨越外视界 r₊ 与柯西内视界 r₋ 之间，度规项 Δ(r) 翻转为负——空间变成时间，外部宇宙的未来在眼前瞬间浓缩为蓝移光环。',
      act2Cta: '穿入环奇点 · 启动逆流 ↺',
      act3Step: '03 / 03 · 卡特闭时曲线 (Carter CTC)',
      act3Title: '第三步：绕环逆行，让宇宙时间倒流',
      act3Body:
        '穿过环奇点进入负空间叶 r < 0，角度度规 g_φφ 翻转为负。沿着环奇点逆向盘旋：你的腕表仍在向前走，宇宙的时间却在向过去倒流。',
    },
    destinations: {
      mars: {
        planetName: '火星',
        navTitle: '自我介绍',
        shortLabel: '自我介绍',
      },
      jupiter: {
        planetName: '木星',
        navTitle: '我的时间线',
        shortLabel: '我的时间线',
      },
      saturn: {
        planetName: '土星',
        navTitle: 'AI 与独立作品',
        shortLabel: 'AI 与独立作品',
      },
      pluto: {
        planetName: '冥王星',
        navTitle: '冥王星 · 待定',
        shortLabel: '待定',
      },
      newworld: {
        planetName: '新世界',
        navTitle: '我的愿景',
        shortLabel: '我的愿景',
      },
    },
    hero: {
      nameEn: 'SKETCHYSATURN92',
      nameLocal: '钟全 · Quan Zhong',
      headlineLead: 'UCL 经济学 · 机器学习与 AI 独立开发',
    },
    opening: {
      skipLabel: '跳过',
    },
    about: {
      headline: '关于我',
      card: {
        monogram: '92',
        nameLocal: '钟全',
        nameEn: 'Quan Zhong',
        handle: 'SketchySaturn92',
        metaLines: ['2004 年生 · ENTJ', '伦敦大学学院（UCL）· 经济学本硕'],
      },
      interestsTitle: '我关注的事',
      interests: [
        {
          term: 'AI',
          desc: '多智能体如何分工协作，以及如何用向量检索为 AI 应用提供相关资料。',
        },
        {
          term: '学术（经济学）',
          desc: '行为经济学、因果推断，以及机器学习在计量分析中的应用。',
        },
        {
          term: '音乐',
          desc: '最常听 R&B，最喜欢的歌手是方大同。',
        },
        {
          term: '电影',
          desc: '最喜欢《奥本海默》，其次是《重庆森林》。',
        },
        {
          term: '运动',
          desc: '最喜欢无氧训练和羽毛球。',
        },
        {
          term: '读书',
          desc: '喜欢文学、武侠、科幻，也爱读东野圭吾式的悬疑推理。最推荐《恍然录》。',
        },
      ],
      noteTitle: '自述',
      noteParagraphs: [
        '我常有新点子，也擅长把点子拆成计划，一步步做出来。遇到现成的做法，我总想试试还有没有更高效的路。前提是效果不打折扣，最好还能比原来做得更好。',
        '我可以稳稳兜底。我觉得原因很简单：有事的时候我是真上。',
        '我想活到老，学到老。希望自己一直能从工作和学习中有所长进，走得再远，也记得当初为什么出发，保持一个好心态。',
      ],
    },
    timeline: {
      headline: '成长时间线',
      intro: '点击年份，展开这一年的记录。',
      years: [
        {
          year: '2019',
          anchor: '6.25%',
          left: false,
          items: [
            {
              title: '高一选了商务',
              body: '学校只允许选一门课，我选了商务，开始认真考虑经济与商业方向。',
            },
            {
              title: '第一次自学 Python',
              body: '课余从头啃完了一本 Python 入门书。',
            },
          ],
        },
        {
          year: '2020',
          anchor: '18.75%',
          left: false,
          items: [
            {
              title: '从商务转向数学与经济',
              body: '高二分班后开始读经济学。那时想往量化方向走，也在这一学年参加了数学和经济学竞赛，包括滑铁卢数学竞赛和国际经济学奥赛。',
            },
            {
              title: '合作写下第一篇行为经济学论文',
              body: '高二时，我和组员在剑桥大学 Queens’ College 一位导师的指导下，研究怎样将行为经济学的助推（nudge）用于疫情期间的疫苗分发。',
            },
            {
              title: '雅思总分 7.0',
              body: '单项最低 6.5。',
            },
          ],
        },
        {
          year: '2021',
          anchor: '31.25%',
          left: false,
          items: [
            {
              title: '4 月参加滑铁卢大学两项数学竞赛',
              body: '在 Euclid 和 Hypatia 两项竞赛中均进入参赛者前 25%，分别获滑铁卢大学数学与计算教育中心颁发的 Distinction 证书。',
              proofs: [
                { certId: 'euclid-top25', label: 'Euclid', title: 'Euclid 数学竞赛 · 全球前 25% Distinction' },
                { certId: 'hypatia-top25', label: 'Hypatia', title: 'Hypatia 数学竞赛 · 全球前 25% Distinction' },
              ],
            },
            {
              title: '4 月 24 日进入 ARML 区域个人前 100',
              body: '代表武汉英中高级中学参加美国区域数学联赛地方赛（ARML Local），获得 Regional Individual Top 100。',
              proofs: [
                { certId: 'arml-top100', label: 'ARML', title: 'ARML 区域个人前 100' },
              ],
            },
            {
              title: '5 月 4 日完成宾夕法尼亚大学行为科学课程',
              body: '在沃顿商学院 Jonah Berger 的《Removing Barriers to Change》课程中，学习辨认阻碍人们改变决定的因素。',
              proofs: [
                { certId: 'removing-barriers', label: '行为科学课程', title: '宾夕法尼亚大学沃顿商学院 · 行为科学课程' },
              ],
            },
            {
              title: '5 月 6 日完成耶鲁大学《谈判概论》',
              body: '跟随耶鲁管理学院 Barry Nalebuff 学习怎样在谈判中坚持原则，同时提出有说服力的方案。',
              proofs: [
                { certId: 'negotiation', label: '谈判课程', title: '耶鲁大学 ·《谈判概论》' },
              ],
            },
            {
              title: 'IEOC 经济学竞赛个人一等奖',
              body: '参加 2021 年 IEOC Open Round，在高级组（Senior Level）获得个人一等奖。',
              proofs: [
                { certId: 'ieo-regional', label: 'IEOC', title: 'IEOC 经济学竞赛高级组个人一等奖' },
              ],
            },
            {
              title: '第一次在线教课',
              body: '开始在线辅导学生，教数学、商务和经济学。之后几年也断断续续地教了下来。',
            },
            {
              title: '进入 A-Level 备考阶段',
              body: '升入高三后，把主要精力放在最后一年的 A-Level 备考上。',
            },
          ],
        },
        {
          year: '2022',
          anchor: '43.75%',
          left: false,
          items: [
            {
              title: '共同主持新校区首届毕业典礼',
              body: '完成 A-Level 考试后，我和一位女同学搭档，面向全校师生、区级领导及其他受邀领导主持典礼。',
            },
            {
              title: '6 月 22 日完成密歇根大学 Python 课程',
              body: '高中自学 Python 之后，完成 Charles Severance 主讲的 Programming for Everybody（Getting Started with Python）。',
              proofs: [
                { certId: 'python-everybody', label: 'Python 课程', title: '密歇根大学 · Programming for Everybody' },
              ],
            },
            {
              title: '9 月进入 UCL 读经济学',
              body: '在伦敦大学学院开始三年本科学习，系统学习数学、微观经济学、宏观经济学和计量经济学。',
            },
            {
              title: '大一自学网络爬虫',
              body: '在原有的 Python 基础上，开始学习怎样用程序采集网页数据。',
            },
          ],
        },
        {
          year: '2023',
          anchor: '56.25%',
          left: true,
          items: [
            {
              title: '暑假第一次做大数据处理',
              body: '大一暑假进入大数据事业部，把平时练习的数据处理方法用在实习工作中。',
            },
            {
              title: '担任 UCL 环球中国研究社主席',
              body: '大二接任第二任主席，带领 16 人团队举办 12 场跨校学术活动与论坛（吸引 UCL、LSE、KCL 2000 余名学生参与）；从零创建社团小红书账号并邀请百万粉丝留学博主来校演讲，重组部门分工并引入数据驱动运营机制，实现会员数量增长 120%。',
            },
            {
              title: '“一带一路”青年创意国际挑战赛二等奖',
              body: '大二学年与队友从数百支队伍中进入前 100 名，并在 2023 年“一带一路”青年创意国际挑战赛获得二等奖。',
              proofs: [
                { certId: 'nus-belt-road', label: '挑战赛', title: '“一带一路”青年创意国际挑战赛二等奖' },
              ],
            },
            {
              title: '12 月独立发表医药行业指数研究',
              body: '我用 ARIMA 时间序列模型分析中国防疫政策调整前后的医药行业指数，通过日度和月度数据分别考察短期波动和较长期走势。',
              links: [
                { label: '页内阅读 PDF', paperKey: 'published' },
                { label: '发表原文 ↗', href: 'https://doi.org/10.54254/2754-1169/54/20230941' },
              ],
            },
          ],
        },
        {
          year: '2024',
          anchor: '68.75%',
          left: true,
          items: [
            {
              title: '6–9 月在宝信软件云事业部实习',
              body: '用 SQL 和 Python 整理十万余条原材料运营记录，参与搭建云报表，让管理层能从月度汇总追查到具体异常批次。',
            },
            {
              title: '大三把研究问题转向股票交易',
              body: '回到 UCL 后，在本科论文里追问：当投资者决定交易时，预期收益和“想做点什么”的冲动，哪个更能解释他们的选择？',
            },
            {
              title: '11 月 14 日完成监督机器学习课程',
              body: '在 DeepLearning.AI 与斯坦福大学授权、吴恩达主讲的课程中学习回归和分类。',
              proofs: [
                { certId: 'machine-learning', label: '机器学习课程', title: 'DeepLearning.AI & Stanford · 监督机器学习' },
              ],
            },
          ],
        },
        {
          year: '2025',
          anchor: '81.25%',
          left: true,
          items: [
            {
              title: '4 月完成本科论文，成绩 71.9 分',
              body: '在 Dunli Li 博士指导下，我用十年上证综指日度数据研究“行动偏差”。模型中，上一次是否交易，比上一次交易是否获利更能解释下一次会不会出手。6 月获得经济学学士一等荣誉学位，论文入选 UCL 经济系 Hall of Fame。',
              links: [
                { label: '页内阅读原稿', paperKey: 'dissertation' },
                { label: '本科论文仓库 ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025' },
              ],
            },
            {
              title: '6–9 月在伦敦 AI 初创公司 CHXWealth 实习',
              body: '从约 800 位申请者中成为 8 位入选者之一，与牛津、LSE 的学生共事。用向量检索搭建房源库，让团队能查找相似房源、比较租金方案。',
            },
            {
              title: '暑期担任 UCL 大一计量课程研究助理',
              body: '我是 Dunli Li 博士两名助研中的一员。我把课程的整套 Stata 工作流迁移到 Python，并编写教材、课件、课后练习和参考答案，供后续各届学生使用。',
            },
            {
              title: '暑期带中国学生到英国研学',
              body: '带学生走进伦敦本地小学上课，也到伦敦以外参访，周末一起看伦敦的地标。',
            },
            {
              title: '9 月开始 UCL 经济学硕士学习',
              body: '继续学习行为经济学、高级计量经济学和机器学习，也开始把更多课余时间投入 AI 开发。',
            },
          ],
        },
        {
          year: '2026',
          anchor: '93.75%',
          left: true,
          items: [
            {
              title: '研究生期间开发第一款 App《爪记 follow》',
              body: '养了宠物以后，我想把在英国的每一天记下来，于是用 AI 做了一款带点趣味的日记应用。目前仍在测试和完善中。',
            },
            {
              title: '8 月起负责 Agent 商业化',
              body: '结课回国后加入广州高斯记忆，从零组建增长团队。一边学习 Agent 开发和 AI 基础设施，一边推进企业客户共创，3 家客户中已有 2 家上线。',
            },
            {
              title: '9 月完成行为经济学硕士论文，获 80 分',
              body: '在 Philippe Jehiel 教授指导下，我研究只能预想几步的交易者如何在关键阈值附近形成买卖压力，以及知情交易者如何通过反向交易获利，同时缓和这种压力。',
              links: [
                { label: '硕士论文 ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026' },
              ],
            },
            {
              title: '发布第一款手机游戏《没网也能玩》',
              body: '做了一套可以离线玩的小游戏。安卓版本可直接下载安装，iOS 版本已上架 App Store。',
              links: [
                { label: '游戏下载页 ↗', href: 'https://nengwan.apps.air.build/' },
                { label: 'App Store ↗', href: 'https://apps.apple.com/app/id6831492302' },
              ],
            },
            {
              title: '完成 UCL 经济学硕士全部学业',
              body: '目前已完成全部课程和论文，待领取学位证书及取得教育部留学服务中心的学历学位认证。',
            },
          ],
        },
      ],
    },
    plutoPlaceholder: {
      eyebrow: 'PLUTO · 39.48 AU',
      title: '冥王星',
      note: '这一站的内容正在重新规划，暂时留空。',
    },
    builds: {
      headline: 'AI 与独立作品',
      profileLabel: 'GitHub 主页',
      profileHref: 'https://github.com/SketchySaturn92-Tyq',
      categories: {
        games: '个人游戏',
        tools: '开发工具',
        research: '科研成果',
      },
      appBadge: 'INDIE MOBILE GAME · iOS & ANDROID',
      appTitle: '没网也能玩',
      appEnTitle: 'Plays Offline',
      appLead:
        '独立研发并上架 iOS App Store 与 Android 的离线小游戏合集（轻量包体、零联网依赖、本地持久化存档）。',
      app: {
        primaryCta: '游戏下载页',
        primaryHref: 'https://nengwan.apps.air.build/',
        secondaryCta: 'App Store',
        secondaryHref: 'https://apps.apple.com/app/id6831492302',
        testflightCta: 'TestFlight',
        testflightHref: 'https://testflight.apple.com/join/UrQ5GuZ8',
        games: [
          { title: '雷霆背包大作战', caption: '背包空间网格最优配置博弈与自动演算对战。' },
          { title: '三连成器', caption: '概率合成路径规划与梯度装备锻造系统。' },
          { title: '浣熊回收农场', caption: '轻量资源循环与边际收益递增模拟经营。' },
        ],
      },
      projects: [
        {
          id: 'mini-codex',
          navLabel: 'mini-codex',
          badge: 'LOCAL CODING AGENT · ZERO-DEPENDENCY NODE.JS',
          title: 'mini-codex · 零依赖本地编码助手',
          body: '仅使用 Node.js 原生内置模块实现的最小可用本地编码 Agent——“给只会说话的大模型配一双手”。模型负责规划下一步，本地程序负责读文件、改文件、跑命令并回传结果，循环推进直至任务完成。',
          highlights: [
            '自带网页界面（127.0.0.1:3333），右侧实时展示每一步工具调用链路',
            '细粒度权限档位与安全拦截：改动文件或执行命令前弹出确认卡片，允许后才执行',
            '模型密钥仅保存在本机 config.json（600 权限），零第三方包依赖',
          ],
          tags: ['Node.js Built-ins', 'Coding Agent', 'Permission Guardrails', 'Web UI'],
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/mini-codex',
        },
        {
          id: 'antigravity-proxy-macos',
          navLabel: 'antigravity-proxy',
          badge: 'MACOS PROXY · ZERO-DEPENDENCY NODE.JS',
          title: 'antigravity-proxy-macos · Antigravity 代理守护工具',
          body: '让 Antigravity 在 macOS 上稳定走本地代理，装一次长期生效，无需 TUN 模式、无需 root、不破坏应用签名。通过本地 SOCKS5/HTTP 混合代理、Aqua 会话级环境变量注入（launchctl setenv）与 Chromium 启动开关协同，彻底解决 Go 侧车（language_server）不走代理的问题。',
          highlights: [
            '单端口（127.0.0.1:7917）同时支持 SOCKS5 与 HTTP 协议分流，零第三方依赖',
            'LaunchAgent 常驻守护 + Aqua 会话注入，应用自动更新或重启后依然生效',
            '内置 IDE 扩展与 agp verify / doctor / risk 体检，从源头拦截 QUIC 与 IPv6 旁路',
          ],
          tags: ['Node.js Built-ins', 'macOS LaunchAgent', 'SOCKS5 / HTTP', 'IDE Extension'],
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/antigravity-proxy-macos',
        },
        {
          id: 'qboard',
          navLabel: 'QBoard 画布',
          badge: 'AI INFINITE CANVAS · ZERO-DEPENDENCY',
          title: 'QBoard · AI 单元素定向改写画布',
          body: '一块真正保留动态特性的自由画布：GIF 动画、SVG 动效、视频、带脚本与 hover 逻辑的 HTML 片段丢进来均原样运行。支持像 Figma 一样拖拽、缩放、旋转与调层级；选中任意单个元素对 AI 说一句话，即可只改写该元素，最后导出自包含 HTML。',
          highlights: [
            '公网版模型 Key 仅存于用户本地浏览器随请求单次透传，服务端不落盘',
            'HTML 片段通过独立同源地址承载，保留完整交互脚本与 hover 状态',
            '零第三方依赖，仅靠 Node 内置模块驱动，支持一键导出单文件 HTML',
          ],
          tags: ['Infinite Canvas', 'Per-Element AI Edit', 'Zero-Dependency', 'HTML Export'],
          liveLabel: '在线体验',
          liveHref: 'https://artifact.catsco.cc/qboard/',
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/qboard',
        },
        {
          id: 'seven-day-directive',
          navLabel: '七日指令',
          badge: 'CYBERPUNK CARD SURVIVAL · PURE FRONTEND',
          title: '七日指令 · The Seven-Day Directive',
          body: '赛博朋克权谋题材单人卡牌生存游戏，纯前端无依赖。玩家扮演穹顶集团中层，面对董事会下发的 12 张指令卡，每 7 天必须折掉至少一张——折完全部 12 张存活通关，期限归零即被回收。',
          highlights: [
            '操控、资本、扩张、清洗四条路径 × 四品级；指令卡既可作任务线也可烧牌换取判定加值',
            '十个城区与十六名角色按折牌进度分五段解锁，先获人物“认可”才能解锁对应卡牌',
            '12 种音效全部由 Web Audio 实时合成，支持自动写档续局与命运商店跨局强化',
          ],
          tags: ['JavaScript', 'Card Survival', 'Web Audio Synth', 'Zero-Dependency'],
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/seven-day-directive',
        },
        {
          id: 'backpack-battles',
          navLabel: '背包乱斗 · 复刻版',
          badge: 'INVENTORY PVP AUTO-BATTLER · WEB GAME',
          title: '背包乱斗 · 浏览器 PvP 自走棋复刻版',
          body: '浏览器直接可玩的背包空间管理 PvP 自走棋。把背包拆为固定的 9×7 透明舞台与可自由挪动、水平翻转、顺时针旋转的「背包布」两层——怎么塞、谁先出手、谁和谁相邻触发联动全由玩家决策。',
          highlights: [
            '支持按上下左右单方向购买格子向外扩容，绝不打乱已摆好的装备阵型',
            '商店卡片按住拖拽实时高亮落点，变换后超界道具自动折算金币退回',
            '内置不占战斗格的无限容量储物箱，锁定 64px 格距保障拖拽手感',
          ],
          tags: ['JavaScript', 'Spatial Grid Strategy', 'PvP Auto-Battler', 'Drag & Drop'],
          liveLabel: '在线试玩',
          liveHref: 'http://218.13.157.146:19991',
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/backpack-battles-clone',
        },
        {
          id: 'pompompurin-shop',
          navLabel: '布丁狗当铺 Mod',
          badge: 'GAME ART MOD · 65 SPRITE TEXTURES',
          title: '布丁狗当铺 · 固定设施美化 Mod',
          body: '为当铺模拟游戏《Probably Stolen》制作的界面装修模组，将店里全部固定设施替换为奶油布丁配色与布丁狗主题形象。',
          highlights: [
            '重绘 65 张与原版精灵像素尺寸严格一致的 PNG 贴图，直接替换不改变几何碰撞',
            '覆盖墙面、柜台、三款展示柜、收音机、市集电脑、谈判平板等全套店内设施',
            '内置亮度与饱和度调节滑块，零侵入商品数据、背包属性与本地存档',
          ],
          tags: ['Game Modding', '65 Sprite Assets', 'Probably Stolen', 'UI Reskin'],
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/pompompurin-fixed-shop',
        },
        {
          id: 'ucl-msc-2026',
          navLabel: '有限前瞻与亮线博弈',
          badge: 'UCL MSc DISSERTATION · 80 DISTINCTION',
          title: '有限前瞻与亮线博弈（UCL 硕士论文与代码）',
          body: 'Philippe Jehiel 教授指导的 UCL 经济学硕士论文（获 80 分）。研究有限前瞻视界 h 的个体在边际成本跃变的“亮线”阈值附近如何产生过度行动，并通过粗糙类比类聚合成群体“磁吸输入”，最终接入含策略性知情交易者的市场微观结构模型。',
          highlights: [
            '打通个体滚动窗口最优化、群体类比均衡与市场订单流三个理论层级',
            '证明知情交易者与可预测散户压力反向交易时，“稳定市场”与“从中获利”是同一动作',
            '文中所有数值与图表均在单一共享校准下由 Python / NumPy / SciPy / Matplotlib 编程生成',
          ],
          tags: ['Behavioural Game Theory', 'Market Microstructure', 'Python · SciPy', 'UCL MSc'],
          repoLabel: 'GitHub 论文与代码',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026',
        },
        {
          id: 'ucl-bsc-2025',
          navLabel: '行动偏差与效用理论',
          badge: 'UCL BSc DISSERTATION · 71.9 HALL OF FAME',
          title: '股票交易中的行动偏差与效用理论（UCL 本科论文）',
          body: 'Dunli Li 博士指导的 UCL 经济学本科毕业论文（71.9 分一等荣誉，入选系史 Hall of Fame）。基于 2014–2024 年上证综指十年日度交易数据与 Probit 回归，检验心理亮线阈值、交易经验与滞后行动惯性相较于边际利润代理变量的解释力。',
          highlights: [
            '实证表明“上一次是否出手”的惯性显著强于“上一次是否获利”的边际收益激励',
            '涵盖对数变换、中心化、滞后项构造以及多重共线性与残差自相关稳健性检验',
            '提供完整论文 PDF 页内阅读与计量复现仓库',
          ],
          tags: ['Behavioural Economics', 'Probit Econometrics', '10-Year SSEC Data', 'Hall of Fame'],
          paperKey: 'dissertation',
          paperLabel: '页内阅读 PDF',
          repoLabel: 'GitHub 仓库',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025',
        },
      ],
    },
    quickLook: {
      ariaLabel: '证书原件预览',
      closeLabel: '关闭预览',
      openOriginal: '打开高清原件',
    },
    vision: {
      eyebrow: 'BEYOND THE HORIZON · 我的愿景',
      headline: '把严谨的思考，做成真正好用的东西。',
      lead: '站在经济学与人工智能的交汇处，我希望未来走出的每一步，都兼顾推演的克制与造物的温度。',
      pillars: [
        {
          title: '用可靠的智能解决真问题',
          body: '把经济学里对人的理解、因果推断的克制，与多智能体协作结合起来——不追逐热闹的概念，专注打磨在真实场景里站得住脚的系统。',
        },
        {
          title: '找更高效的路，把复杂留给底层',
          body: '技术越强大，越值得把工具做得轻巧、顺手。无论是企业里的智能体工作流，还是几兆大小、断网也能玩的口袋小游戏，都让体验回归简单。',
        },
        {
          title: '终身学习，心怀善意地向前走',
          body: '保持对未知的好奇，有事真上、稳稳兜底；走得再远也记得最初为什么出发，少耗一点燃料，护好身边的人与小动物，让世界温柔地变好一点。',
        },
      ],
    },
    epilogue: {
      quote: '“永远在热爱的星域里探索模型、构建智能。”',
      availability: 'SS-92 DEEP SPACE · UCL ECONOMICS × AI',
      backToTop: '返回近地轨道 ↑',
      closingEcoLine: '少耗一点燃料，护好身边的小动物，让这个世界温柔地变好。',
      crawlEpisode: 'EPISODE IX · BEYOND THE HELIOSPHERE',
      crawlHeadline: 'This is the start of a new world.',
      crawlParagraphs: [
        'This is the start of an uncharted horizon — where equations step off the page and autonomous intelligence takes the helm.',
        '穿过太阳系最后一颗冰封行星，数理经济学的严谨秩序与 AI 智能体的创造力在此交汇。',
        '旧地图的终点，恰是下一场探索与造物的开篇……',
      ],
    },
    ending: {
      number: '05 · DEEP COSMOS',
      label: '尾声 / TRANSMISSION SIGN-OFF',
      aria: '亲笔手迹尾声',
      videoLabel: '钟全亲笔手写动态签名',
      fallback: '你的浏览器暂不支持手迹视频播放。',
      footer: {
        aria: '星际航线导览与联络',
        tagline: '欢迎围绕行为经济、机器学习、多智能体与 AI 产品交流合作。',
        note: 'UCL Economics (First-Class BSc & MSc) · AI Systems & Creative Software.',
        explore: '星轨站点',
        links: [
          { label: '近地轨道 · 序章', href: '#top' },
          { label: '火星站 · 自我介绍', href: '#about' },
          { label: '木星站 · 我的时间线', href: '#direction' },
          { label: '土星环 · 待定', href: '#research' },
          { label: '冥王星 · AI 造物', href: '#builds' },
        ],
        direct: '通讯频段',
        contacts: [
          { label: '17762583565@163.com', href: 'mailto:17762583565@163.com' },
          { label: 'Plays Offline · 没网也能玩', href: 'https://nengwan.apps.air.build/' },
          { label: 'GitHub · SketchySaturn92', href: 'https://github.com/SketchySaturn92-Tyq' },
          { label: 'LinkedIn · Quan Zhong', href: 'https://www.linkedin.com/in/quan-zhong-ss92' },
        ],
        copyright: '© 2026 SketchySaturn92 · 钟全 Quan Zhong',
      },
    },
  },

  zhHant: {
    nav: [
      { label: '序章', href: '#top' },
      { label: '自我介紹', href: '#about' },
      { label: '我的時間線', href: '#direction' },
      { label: 'AI 造物', href: '#research' },
      { label: '冥王星', href: '#builds' },
      { label: '我的願景', href: '#ending' },
    ],
    planetTelemetry: {
      '#top': 'ORBIT 00 · 近地軌道 · LIFTOFF',
      '#about': 'ORBIT 01 · 火星 MARS · 1.52 AU',
      '#direction': 'ORBIT 02 · 木星航道 JUPITER · 5.20 AU',
      '#research': 'ORBIT 03 · 土星環帶 SATURN · 9.58 AU',
      '#builds': 'ORBIT 04 · 冥王星 PLUTO · 39.48 AU',
      '#ending': 'ORBIT 05 · 深空邊界 DEEP COSMOS',
    },
    soundOnLabel: '音樂',
    soundOffLabel: '靜音',
    languageAria: '切換語言',
    menuOpen: '打開選單',
    menuClose: '關閉選單',
    wordmarkAria: '鍾全 SketchySaturn92',
    galaxyHud: {
      navHome: '星際航線',
      startCruiseBtn: '出發',
      originLabel: '地球',
      starChartToggle: '太陽系平面圖',
      consoleReverse: '後退',
      consoleThrust: '推進',
      consoleRoll: '側滾',
      gearSlow: '慢速',
      gearCruise: '標準',
      gearBoost: '加速',
      enterBtn: '進入',
      landOnPrefix: '進入',
      enterPortalBtn: '駛入願景',
      backToGalaxy: '返回航線',
      plutoSlotApp: '《沒網也能玩》',
      plutoSlotGithub: 'GitHub 開源項目',
      plutoSlotAgent: 'Multi-Agent 系統',
      plutoSlotRag: 'Spatial Vector RAG',
      copyEmail: '複製信箱',
      copiedEmail: '已複製',
    },
    blackHoleHud: {
      eyebrow: '黑洞觀測器',
      inclination: '盤面仰角',
      magnification: '視圖倍率',
      hintDesktop: '拖曳環視 · 滾輪縮放',
      pause: '暫停',
      play: '播放',
      zoomOut: '縮小',
      zoomIn: '放大',
      reset: '復位視角',
      reopenGuide: '逆轉時空引導',
      freeObserve: '自由觀測',
      replayGuide: '重頭體驗',
      properClock: '你的腕錶 τ',
      cosmosClock: '宇宙時間 Δt',
      loopUnit: '逆行繞環',
      holdRewind: '按住加速逆轉時空 ↺',
      rewindingNow: '正在加速倒流宇宙時間…',
      act0Step: 'PROLOGUE',
      act0Title: '如果能夠逆轉時空的話……',
      act0Body:
        '眼前是一顆靜止的史瓦西黑洞——在這裡，時間只會停滯並墜向終點。但在廣義相對論中，旋轉黑洞留下了一道逆轉時間的數學縫隙。',
      act0Cta: '探尋逆轉時間的公式 →',
      act1Step: '01 / 03 · 喚醒克爾自旋',
      act1Title: '第一步：讓黑洞高速旋轉',
      act1Body:
        '只有當黑洞自旋 a → M 時，參考系拖拽才會壓扁視界陰影，將中心毀滅一切的「點奇點」撐開成一道可穿行的中空「環奇點」。',
      act1Cta: '下一步：躍入雙視界 →',
      act2Step: '02 / 03 · 跨越內外視界',
      act2Title: '第二步：時間與空間互換角色',
      act2Body:
        '跨越外視界 r₊ 與柯西內視界 r₋ 之間，度規項 Δ(r) 翻轉為負——空間變成時間，外部宇宙的未來在眼前瞬間濃縮為藍移光環。',
      act2Cta: '穿入環奇點 · 啟動逆流 ↺',
      act3Step: '03 / 03 · 卡特閉時曲線 (Carter CTC)',
      act3Title: '第三步：繞環逆行，讓宇宙時間倒流',
      act3Body:
        '穿過環奇點進入負空間葉 r < 0，角度度規 g_φφ 翻轉為負。沿著環奇點逆向盤旋：你的腕錶仍在向前走，宇宙的時間卻在向過去倒流。',
    },
    destinations: {
      mars: {
        planetName: '火星',
        navTitle: '自我介紹',
        shortLabel: '自我介紹',
      },
      jupiter: {
        planetName: '木星',
        navTitle: '我的時間線',
        shortLabel: '我的時間線',
      },
      saturn: {
        planetName: '土星',
        navTitle: 'AI 與獨立作品',
        shortLabel: 'AI 與獨立作品',
      },
      pluto: {
        planetName: '冥王星',
        navTitle: '冥王星 · 待定',
        shortLabel: '待定',
      },
      newworld: {
        planetName: '新世界',
        navTitle: '我的願景',
        shortLabel: '我的願景',
      },
    },
    hero: {
      nameEn: 'SKETCHYSATURN92',
      nameLocal: '鍾全 · Quan Zhong',
      headlineLead: 'UCL 經濟學 · 機器學習與 AI 獨立開發',
    },
    opening: {
      skipLabel: '跳過',
    },
    about: {
      headline: '關於我',
      card: {
        monogram: '92',
        nameLocal: '鍾全',
        nameEn: 'Quan Zhong',
        handle: 'SketchySaturn92',
        metaLines: ['2004 年生 · ENTJ', '倫敦大學學院（UCL）· 經濟學本碩'],
      },
      interestsTitle: '我關注的事',
      interests: [
        {
          term: 'AI',
          desc: '多智慧體如何分工協作，以及如何用向量檢索為 AI 應用提供相關資料。',
        },
        {
          term: '學術（經濟學）',
          desc: '行為經濟學、因果推斷，以及機器學習在計量分析中的應用。',
        },
        {
          term: '音樂',
          desc: '最常聽 R&B，最喜歡的歌手是方大同。',
        },
        {
          term: '電影',
          desc: '最喜歡《奧本海默》，其次是《重慶森林》。',
        },
        {
          term: '運動',
          desc: '最喜歡無氧訓練與羽毛球。',
        },
        {
          term: '讀書',
          desc: '喜歡文學、武俠、科幻，也愛讀東野圭吾式的懸疑推理。最推薦《恍然錄》。',
        },
      ],
      noteTitle: '自述',
      noteParagraphs: [
        '我常有新點子，也擅長把點子拆成計劃，一步步做出來。遇到現成的做法，我總想試試還有沒有更高效的路。前提是效果不打折扣，最好還能比原來做得更好。',
        '我可以穩穩兜底。我覺得原因很簡單：有事的時候我是真上。',
        '我想活到老，學到老。希望自己一直能從工作和學習中有所長進，走得再遠，也記得當初為什麼出發，保持一個好心態。',
      ],
    },
    timeline: {
      headline: '成長時間線',
      intro: '點擊年份，展開這一年的紀錄。',
      years: [
        {
          year: '2019',
          anchor: '6.25%',
          left: false,
          items: [
            {
              title: '高一選了商務',
              body: '學校只允許選一門課，我選了商務，開始認真考慮經濟與商業方向。',
            },
            {
              title: '第一次自學 Python',
              body: '課餘從頭啃完了一本 Python 入門書。',
            },
          ],
        },
        {
          year: '2020',
          anchor: '18.75%',
          left: false,
          items: [
            {
              title: '從商務轉向數學與經濟',
              body: '高二分班後開始讀經濟學。那時想往量化方向走，也在這一學年參加了數學與經濟學競賽，包括滑鐵盧數學競賽和國際經濟學奧賽。',
            },
            {
              title: '合作寫下第一篇行為經濟學論文',
              body: '高二時，我和組員在劍橋大學 Queens’ College 一位導師的指導下，研究怎樣將行為經濟學的助推（nudge）用於疫情期間的疫苗分發。',
            },
            {
              title: '雅思總分 7.0',
              body: '單項最低 6.5。',
            },
          ],
        },
        {
          year: '2021',
          anchor: '31.25%',
          left: false,
          items: [
            {
              title: '4 月參加滑鐵盧大學兩項數學競賽',
              body: '在 Euclid 與 Hypatia 兩項競賽中均進入參賽者前 25%，分別獲滑鐵盧大學數學與計算教育中心頒發的 Distinction 證書。',
              proofs: [
                { certId: 'euclid-top25', label: 'Euclid', title: 'Euclid 數學競賽 · 全球前 25% Distinction' },
                { certId: 'hypatia-top25', label: 'Hypatia', title: 'Hypatia 數學競賽 · 全球前 25% Distinction' },
              ],
            },
            {
              title: '4 月 24 日進入 ARML 區域個人前 100',
              body: '代表武漢英中高級中學參加美國區域數學聯賽地方賽（ARML Local），獲得 Regional Individual Top 100。',
              proofs: [{ certId: 'arml-top100', label: 'ARML', title: 'ARML 區域個人前 100' }],
            },
            {
              title: '5 月 4 日完成賓夕法尼亞大學行為科學課程',
              body: '在華頓商學院 Jonah Berger 的《Removing Barriers to Change》課程中，學習辨認阻礙人們改變決定的因素。',
              proofs: [
                { certId: 'removing-barriers', label: '行為科學課程', title: '賓夕法尼亞大學華頓商學院 · 行為科學課程' },
              ],
            },
            {
              title: '5 月 6 日完成耶魯大學《談判概論》',
              body: '跟隨耶魯管理學院 Barry Nalebuff 學習怎樣在談判中堅持原則，同時提出有說服力的方案。',
              proofs: [{ certId: 'negotiation', label: '談判課程', title: '耶魯大學 ·《談判概論》' }],
            },
            {
              title: 'IEOC 經濟學競賽個人一等獎',
              body: '參加 2021 年 IEOC Open Round，在高級組（Senior Level）獲得個人一等獎。',
              proofs: [{ certId: 'ieo-regional', label: 'IEOC', title: 'IEOC 經濟學競賽高級組個人一等獎' }],
            },
            {
              title: '第一次線上教課',
              body: '開始線上輔導學生，教數學、商務和經濟學。之後幾年也斷斷續續地教了下來。',
            },
            {
              title: '進入 A-Level 備考階段',
              body: '升入高三後，把主要精力放在最後一年的 A-Level 備考上。',
            },
          ],
        },
        {
          year: '2022',
          anchor: '43.75%',
          left: false,
          items: [
            {
              title: '共同主持新校區首屆畢業典禮',
              body: '完成 A-Level 考試後，我和一位女同學搭檔，面向全校師生、區級領導及其他受邀領導主持典禮。',
            },
            {
              title: '6 月 22 日完成密西根大學 Python 課程',
              body: '高中自學 Python 之後，完成 Charles Severance 主講的 Programming for Everybody（Getting Started with Python）。',
              proofs: [{ certId: 'python-everybody', label: 'Python 課程', title: '密西根大學 · Programming for Everybody' }],
            },
            {
              title: '9 月進入 UCL 讀經濟學',
              body: '在倫敦大學學院開始三年本科學習，系統學習數學、微觀經濟學、宏觀經濟學和計量經濟學。',
            },
            {
              title: '大一自學網路爬蟲',
              body: '在原有的 Python 基礎上，開始學習怎樣用程式採集網頁資料。',
            },
          ],
        },
        {
          year: '2023',
          anchor: '56.25%',
          left: true,
          items: [
            {
              title: '暑假第一次做大數據處理',
              body: '大一暑假進入大數據事業部，把平時練習的資料處理方法用在實習工作中。',
            },
            {
              title: '擔任 UCL 環球中國研究社主席',
              body: '大二接任第二任主席，帶領 16 人團隊舉辦 12 場跨校學術活動與論壇（吸引 UCL、LSE、KCL 2000 餘名學生參與）；從零建立社團小紅書帳號並邀請百萬粉絲留學博主來校演講，重組部門分工並引入數據驅動營運機制，實現會員數量增長 120%。',
            },
            {
              title: '「一帶一路」青年創意國際挑戰賽二等獎',
              body: '大二學年與隊友從數百支隊伍中進入前 100 名，並在 2023 年「一帶一路」青年創意國際挑戰賽獲得二等獎。',
              proofs: [{ certId: 'nus-belt-road', label: '挑戰賽', title: '「一帶一路」青年創意國際挑戰賽二等獎' }],
            },
            {
              title: '12 月獨立發表醫藥行業指數研究',
              body: '我用 ARIMA 時間序列模型分析中國防疫政策調整前後的醫藥行業指數，透過日度和月度資料分別考察短期波動與較長期走勢。',
              links: [
                { label: '頁內閱讀 PDF', paperKey: 'published' },
                { label: '發表原文 ↗', href: 'https://doi.org/10.54254/2754-1169/54/20230941' },
              ],
            },
          ],
        },
        {
          year: '2024',
          anchor: '68.75%',
          left: true,
          items: [
            {
              title: '6–9 月在寶信軟體雲事業部實習',
              body: '用 SQL 和 Python 整理十萬餘條原材料營運紀錄，參與搭建雲報表，讓管理層能從月度匯總追查到具體異常批次。',
            },
            {
              title: '大三把研究問題轉向股票交易',
              body: '回到 UCL 後，在本科論文裡追問：當投資者決定交易時，預期收益和「想做點什麼」的衝動，哪個更能解釋他們的選擇？',
            },
            {
              title: '11 月 14 日完成監督機器學習課程',
              body: '在 DeepLearning.AI 與史丹佛大學授權、吳恩達主講的課程中學習回歸與分類。',
              proofs: [{ certId: 'machine-learning', label: '機器學習課程', title: 'DeepLearning.AI & Stanford · 監督機器學習' }],
            },
          ],
        },
        {
          year: '2025',
          anchor: '81.25%',
          left: true,
          items: [
            {
              title: '4 月完成本科論文，成績 71.9 分',
              body: '在 Dunli Li 博士指導下，我用十年上證綜指日度資料研究「行動偏差」。模型中，上一次是否交易，比上一次交易是否獲利更能解釋下一次會不會出手。6 月獲得經濟學學士一等榮譽學位，論文入選 UCL 經濟系 Hall of Fame。',
              links: [
                { label: '頁內閱讀原稿', paperKey: 'dissertation' },
                { label: '本科論文倉庫 ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025' },
              ],
            },
            {
              title: '6–9 月在倫敦 AI 新創公司 CHXWealth 實習',
              body: '從約 800 位申請者中成為 8 位入選者之一，與牛津、LSE 的學生共事。用向量檢索搭建房源庫，讓團隊能查找相似房源、比較租金方案。',
            },
            {
              title: '暑期擔任 UCL 大一計量課程研究助理',
              body: '我是 Dunli Li 博士兩名助研中的一員。我把課程的整套 Stata 工作流遷移到 Python，並編寫教材、課件、課後練習與參考答案，供後續各屆學生使用。',
            },
            {
              title: '暑期帶中國學生到英國研學',
              body: '帶學生走進倫敦本地小學上課，也到倫敦以外參訪，週末一起看倫敦的地標。',
            },
            {
              title: '9 月開始 UCL 經濟學碩士學習',
              body: '繼續學習行為經濟學、高級計量經濟學與機器學習，也開始把更多課餘時間投入 AI 開發。',
            },
          ],
        },
        {
          year: '2026',
          anchor: '93.75%',
          left: true,
          items: [
            {
              title: '研究生期間開發第一款 App《爪記 follow》',
              body: '養了寵物以後，我想把在英國的每一天記下來，於是用 AI 做了一款帶點趣味的日記應用。目前仍在測試與完善中。',
            },
            {
              title: '8 月起負責 Agent 商業化',
              body: '結課回國後加入廣州高斯記憶，從零組建增長團隊。一邊學習 Agent 開發與 AI 基礎設施，一邊推進企業客戶共創，3 家客戶中已有 2 家上線。',
            },
            {
              title: '9 月完成行為經濟學碩士論文，獲 80 分',
              body: '在 Philippe Jehiel 教授指導下，我研究只能預想幾步的交易者如何在關鍵閾值附近形成買賣壓力，以及知情交易者如何透過反向交易獲利，同時緩和這種壓力。',
              links: [
                { label: '碩士論文 ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026' },
              ],
            },
            {
              title: '發佈第一款手機遊戲《沒網也能玩》',
              body: '做了一套可以離線玩的小遊戲。安卓版本可直接下載安裝，iOS 版本已上架 App Store。',
              links: [
                { label: '遊戲下載頁 ↗', href: 'https://nengwan.apps.air.build/' },
                { label: 'App Store ↗', href: 'https://apps.apple.com/app/id6831492302' },
              ],
            },
            {
              title: '完成 UCL 經濟學碩士全部學業',
              body: '目前已完成全部課程與論文，待領取學位證書及取得教育部留學服務中心的學歷學位認證。',
            },
          ],
        },
      ],
    },
    plutoPlaceholder: {
      eyebrow: 'PLUTO · 39.48 AU',
      title: '冥王星',
      note: '這一站的內容正在重新規劃，暫時留空。',
    },
    builds: {
      headline: 'AI 與獨立作品',
      profileLabel: 'GitHub 主頁',
      profileHref: 'https://github.com/SketchySaturn92-Tyq',
      categories: {
        games: '個人遊戲',
        tools: '開發工具',
        research: '科研成果',
      },
      appBadge: 'INDIE MOBILE GAME · iOS & ANDROID',
      appTitle: '沒網也能玩',
      appEnTitle: 'Plays Offline',
      appLead:
        '獨立研發並上架 iOS App Store 與 Android 的離線小遊戲合集（輕量包體、零聯網依賴、本地持久化存檔）。',
      app: {
        primaryCta: '遊戲下載頁',
        primaryHref: 'https://nengwan.apps.air.build/',
        secondaryCta: 'App Store',
        secondaryHref: 'https://apps.apple.com/app/id6831492302',
        testflightCta: 'TestFlight',
        testflightHref: 'https://testflight.apple.com/join/UrQ5GuZ8',
        games: [
          { title: '雷霆背包大作戰', caption: '背包空間網格最優配置博弈與自動演算對戰。' },
          { title: '三連成器', caption: '機率合成路徑規劃與梯度裝備鍛造系統。' },
          { title: '浣熊回收農場', caption: '輕量資源循環與邊際收益遞增模擬經營。' },
        ],
      },
      projects: [
        {
          id: 'mini-codex',
          navLabel: 'mini-codex',
          badge: 'LOCAL CODING AGENT · ZERO-DEPENDENCY NODE.JS',
          title: 'mini-codex · 零依賴本地編碼助手',
          body: '僅使用 Node.js 原生內建模組實現的最小可用本地編碼 Agent——「給只會說話的大模型配一雙手」。模型負責規劃下一步，本地程式負責讀檔、改檔、跑指令並回傳結果，循環推進直至任務完成。',
          highlights: [
            '自帶網頁介面（127.0.0.1:3333），右側即時展示每一步工具調用鏈路',
            '細粒度權限檔位與安全攔截：改動檔案或執行指令前彈出確認卡片，允許後才執行',
            '模型金鑰僅儲存在本機 config.json（600 權限），零第三方套件依賴',
          ],
          tags: ['Node.js Built-ins', 'Coding Agent', 'Permission Guardrails', 'Web UI'],
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/mini-codex',
        },
        {
          id: 'antigravity-proxy-macos',
          navLabel: 'antigravity-proxy',
          badge: 'MACOS PROXY · ZERO-DEPENDENCY NODE.JS',
          title: 'antigravity-proxy-macos · Antigravity 代理守護工具',
          body: '讓 Antigravity 在 macOS 上穩定走本地代理，裝一次長期生效，無需 TUN 模式、無需 root、不破壞應用簽章。透過本機 SOCKS5/HTTP 混合代理、Aqua 工作階段環境變數注入（launchctl setenv）與 Chromium 開關協同，徹底解決 Go 側車不走代理的問題。',
          highlights: [
            '單埠（127.0.0.1:7917）同時支援 SOCKS5 與 HTTP 協議分流，零第三方依賴',
            'LaunchAgent 常駐守護 + Aqua 工作階段注入，應用自動更新或重啟後依然生效',
            '內建 IDE 擴充套件與 agp verify / doctor / risk 健檢，從源頭攔截 QUIC 與 IPv6 旁路',
          ],
          tags: ['Node.js Built-ins', 'macOS LaunchAgent', 'SOCKS5 / HTTP', 'IDE Extension'],
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/antigravity-proxy-macos',
        },
        {
          id: 'qboard',
          navLabel: 'QBoard 畫布',
          badge: 'AI INFINITE CANVAS · ZERO-DEPENDENCY',
          title: 'QBoard · AI 單元素定向改寫畫布',
          body: '一塊真正保留動態特性的自由畫布：GIF 動畫、SVG 動效、影片、帶腳本與 hover 邏輯的 HTML 片段丟進來均原樣運行。支援像 Figma 一樣拖曳、縮放、旋轉與調層級；選中任意單個元素對 AI 說一句話即可只改寫該元素，最後匯出自包含 HTML。',
          highlights: [
            '公網版模型 Key 僅存於瀏覽器本地並隨請求單次透傳，伺服器不寫盤',
            'HTML 片段透過獨立同源位址承載，完整保留互動腳本與 hover 狀態',
            '零第三方依賴，僅靠 Node 內建模組驅動，支援一鍵匯出單檔 HTML',
          ],
          tags: ['Infinite Canvas', 'Per-Element AI Edit', 'Zero-Dependency', 'HTML Export'],
          liveLabel: '線上體驗',
          liveHref: 'https://artifact.catsco.cc/qboard/',
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/qboard',
        },
        {
          id: 'seven-day-directive',
          navLabel: '七日指令',
          badge: 'CYBERPUNK CARD SURVIVAL · PURE FRONTEND',
          title: '七日指令 · The Seven-Day Directive',
          body: '賽博龐克權謀題材單人卡牌生存遊戲，純前端無依賴。玩家扮演穹頂集團中層，面對董事會下發的 12 張指令卡，每 7 天必須折掉至少一張——折完全部 12 張存活通關，期限歸零即被回收。',
          highlights: [
            '操控、資本、擴張、清洗四條路徑 × 四品級；指令卡既可作任務線也可燒牌換取判定加值',
            '十個城區與十六名角色按折牌進度分五段解鎖，先獲人物「認可」才能解鎖對應卡牌',
            '12 種音效全部由 Web Audio 即時合成，支援自動寫檔續局與命運商店跨局強化',
          ],
          tags: ['JavaScript', 'Card Survival', 'Web Audio Synth', 'Zero-Dependency'],
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/seven-day-directive',
        },
        {
          id: 'backpack-battles',
          navLabel: '背包亂鬥 · 復刻版',
          badge: 'INVENTORY PVP AUTO-BATTLER · WEB GAME',
          title: '背包亂鬥 · 瀏覽器 PvP 自走棋復刻版',
          body: '瀏覽器直接可玩的背包空間管理 PvP 自走棋。把背包拆為固定的 9×7 透明舞台與可自由挪動、水平翻轉、順時針旋轉的「背包布」兩層——怎麼塞、誰先出手、誰和誰相鄰全由玩家決策。',
          highlights: [
            '支援按上下左右單方向購買格子向外擴容，不打亂既有裝備陣型',
            '商店卡片按住拖曳即時高亮落點，變換後超界道具自動折算金幣退回',
            '內建不佔戰鬥格的無限容量儲物箱，鎖定 64px 格距保障拖曳手感',
          ],
          tags: ['JavaScript', 'Spatial Grid Strategy', 'PvP Auto-Battler', 'Drag & Drop'],
          liveLabel: '線上試玩',
          liveHref: 'http://218.13.157.146:19991',
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/backpack-battles-clone',
        },
        {
          id: 'pompompurin-shop',
          navLabel: '布丁狗當鋪 Mod',
          badge: 'GAME ART MOD · 65 SPRITE TEXTURES',
          title: '布丁狗當鋪 · 固定設施美化 Mod',
          body: '為當鋪模擬遊戲《Probably Stolen》製作的介面裝修模組，將店裡全部固定設施替換為奶油布丁配色與布丁狗主題形象。',
          highlights: [
            '重繪 65 張與原版精靈像素尺寸嚴格一致的 PNG 貼圖，直接替換不改變幾何碰撞',
            '覆蓋牆面、櫃檯、三款展示櫃、收音機、市集電腦、談判平板等全套店內設施',
            '內建亮度與飽和度滑桿，零侵入商品資料、背包屬性與存檔',
          ],
          tags: ['Game Modding', '65 Sprite Assets', 'Probably Stolen', 'UI Reskin'],
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/pompompurin-fixed-shop',
        },
        {
          id: 'ucl-msc-2026',
          navLabel: '有限前瞻與亮線博弈',
          badge: 'UCL MSc DISSERTATION · 80 DISTINCTION',
          title: '有限前瞻與亮線博弈（UCL 碩士論文與程式碼）',
          body: 'Philippe Jehiel 教授指導的 UCL 經濟學碩士論文（獲 80 分）。研究有限前瞻視界 h 的個體在邊際成本躍變的「亮線」閾值附近如何產生過度行動，並透過類比類聚合成群體「磁吸輸入」，接入含策略性知情交易者的市場微觀結構模型。',
          highlights: [
            '打通個體滾動視窗最優化、群體類比均衡與市場訂單流三個理論層級',
            '證明知情交易者與可預測散戶壓力反向交易時，「穩定市場」與「從中獲利」是同一動作',
            '文中所有數值與圖表均在單一共享校準下由 Python / NumPy / SciPy / Matplotlib 生成',
          ],
          tags: ['Behavioural Game Theory', 'Market Microstructure', 'Python · SciPy', 'UCL MSc'],
          repoLabel: 'GitHub 論文與程式碼',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026',
        },
        {
          id: 'ucl-bsc-2025',
          navLabel: '行動偏差與效用理論',
          badge: 'UCL BSc DISSERTATION · 71.9 HALL OF FAME',
          title: '股票交易中的行動偏差與效用理論（UCL 本科論文）',
          body: 'Dunli Li 博士指導的 UCL 經濟學本科畢業論文（71.9 分一等榮譽，入選系史 Hall of Fame）。基於 2014–2024 年上證綜指十年日度交易資料與 Probit 回歸，檢驗心理亮線閾值、交易經驗與滯後行動慣性相較於邊際利潤的解釋力。',
          highlights: [
            '實證表明「上一次是否出手」的慣性顯著強於「上一次是否獲利」的邊際收益激勵',
            '涵蓋對數變換、中心化、滯後項構造以及多重共線性與殘差自相關穩健性檢驗',
            '提供完整論文 PDF 頁內閱讀與計量復現倉庫',
          ],
          tags: ['Behavioural Economics', 'Probit Econometrics', '10-Year SSEC Data', 'Hall of Fame'],
          paperKey: 'dissertation',
          paperLabel: '頁內閱讀 PDF',
          repoLabel: 'GitHub 倉庫',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025',
        },
      ],
    },
    quickLook: {
      ariaLabel: '證書原件預覽',
      closeLabel: '關閉預覽',
      openOriginal: '打開高清原件',
    },
    vision: {
      eyebrow: 'BEYOND THE HORIZON · 我的願景',
      headline: '把嚴謹的思考，做成真正好用的東西。',
      lead: '站在經濟學與人工智慧的交匯處，我希望未來走出的每一步，都兼顧推演的克制與造物的溫度。',
      pillars: [
        {
          title: '用可靠的智慧解決真問題',
          body: '把經濟學裡對人的理解、因果推斷的克制，與多智慧體協作結合起來——不追逐熱鬧的概念，專注打磨在真實場景裡站得住腳的系統。',
        },
        {
          title: '找更高效的路，把複雜留給底層',
          body: '技術越強大，越值得把工具做得輕巧、順手。無論是企業裡的智慧體工作流，還是幾兆大小、斷網也能玩的口袋小遊戲，都讓體驗回歸簡單。',
        },
        {
          title: '終身學習，心懷善意地向前走',
          body: '保持對未知的好奇，有事真上、穩穩兜底；走得再遠也記得最初為什麼出發，少耗一點燃料，護好身邊的人與小動物，讓世界溫柔地變好一點。',
        },
      ],
    },
    epilogue: {
      quote: '「永遠在熱愛的星域裡探索模型、構建智慧。」',
      availability: 'SS-92 DEEP SPACE · UCL ECONOMICS × AI',
      backToTop: '返回近地軌道 ↑',
      closingEcoLine: '少耗一點燃料，護好身邊的小動物，讓這個世界溫柔地變好。',
      crawlEpisode: 'EPISODE IX · BEYOND THE HELIOSPHERE',
      crawlHeadline: 'This is the start of a new world.',
      crawlParagraphs: [
        'This is the start of an uncharted horizon — where equations step off the page and autonomous intelligence takes the helm.',
        '穿過太陽系最後一顆冰封行星，數理經濟學的嚴謹秩序與 AI 智慧體的創造力在此交匯。',
        '舊地圖的終點，恰是下一場探索與造物的開篇……',
      ],
    },
    ending: {
      number: '05 · DEEP COSMOS',
      label: '尾聲 / TRANSMISSION SIGN-OFF',
      aria: '親筆手跡尾聲',
      videoLabel: '鍾全親筆手寫動態簽名',
      fallback: '你的瀏覽器暫不支援手跡影片播放。',
      footer: {
        aria: '星際航線導覽與聯絡',
        tagline: '歡迎圍繞行為經濟、機器學習、多智慧體與 AI 產品交流合作。',
        note: 'UCL Economics (First-Class BSc & MSc) · AI Systems & Creative Software.',
        explore: '星軌站點',
        links: [
          { label: '近地軌道 · 序章', href: '#top' },
          { label: '火星站 · 自我介紹', href: '#about' },
          { label: '木星站 · 我的時間線', href: '#direction' },
          { label: '土星環 · 待定', href: '#research' },
          { label: '冥王星 · AI 造物', href: '#builds' },
        ],
        direct: '通訊頻段',
        contacts: [
          { label: '17762583565@163.com', href: 'mailto:17762583565@163.com' },
          { label: 'Plays Offline · 沒網也能玩', href: 'https://nengwan.apps.air.build/' },
          { label: 'GitHub · SketchySaturn92', href: 'https://github.com/SketchySaturn92-Tyq' },
          { label: 'LinkedIn · Quan Zhong', href: 'https://www.linkedin.com/in/quan-zhong-ss92' },
        ],
        copyright: '© 2026 SketchySaturn92 · 鍾全 Quan Zhong',
      },
    },
  },

  en: {
    nav: [
      { label: 'Prologue', href: '#top' },
      { label: 'About Me', href: '#about' },
      { label: 'Timeline', href: '#direction' },
      { label: 'AI & Code', href: '#research' },
      { label: 'Pluto', href: '#builds' },
      { label: 'Vision', href: '#ending' },
    ],
    planetTelemetry: {
      '#top': 'ORBIT 00 · LOW EARTH ORBIT · LIFTOFF',
      '#about': 'ORBIT 01 · MARS STATION · 1.52 AU',
      '#direction': 'ORBIT 02 · JUPITER ORRERY · 5.20 AU',
      '#research': 'ORBIT 03 · SATURN RINGS · 9.58 AU',
      '#builds': 'ORBIT 04 · PLUTO FRONTIER · 39.48 AU',
      '#ending': 'ORBIT 05 · DEEP COSMOS',
    },
    soundOnLabel: 'Sound',
    soundOffLabel: 'Muted',
    languageAria: 'Select language',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    wordmarkAria: 'Quan Zhong SketchySaturn92',
    galaxyHud: {
      navHome: 'Starflight',
      startCruiseBtn: 'Depart',
      originLabel: 'Earth',
      starChartToggle: 'Solar System',
      consoleReverse: 'Reverse',
      consoleThrust: 'Thrust',
      consoleRoll: 'Roll',
      gearSlow: 'Slow',
      gearCruise: 'Cruise',
      gearBoost: 'Boost',
      enterBtn: 'Enter',
      landOnPrefix: 'Enter',
      enterPortalBtn: 'Enter Horizon',
      backToGalaxy: 'Back to Space',
      plutoSlotApp: 'Plays Offline',
      plutoSlotGithub: 'GitHub Projects',
      plutoSlotAgent: 'Multi-Agent System',
      plutoSlotRag: 'Spatial Vector RAG',
      copyEmail: 'Copy',
      copiedEmail: 'Copied',
    },
    blackHoleHud: {
      eyebrow: 'BLACK HOLE OBSERVATORY',
      inclination: 'Inclination',
      magnification: 'Magnification',
      hintDesktop: 'Drag to orbit · Scroll to zoom',
      pause: 'Pause',
      play: 'Play',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      reset: 'Reset view',
      reopenGuide: 'Time-Reversal Guide',
      freeObserve: 'Free View',
      replayGuide: 'Replay',
      properClock: 'Your Watch τ',
      cosmosClock: 'Cosmos Time Δt',
      loopUnit: 'Retrograde Orbits',
      holdRewind: 'Hold to Accelerate Time Reversal ↺',
      rewindingNow: 'Rewinding cosmos coordinate time…',
      act0Step: 'PROLOGUE',
      act0Title: 'What if spacetime could flow backward…',
      act0Body:
        'Before you lies a static Schwarzschild black hole, where time slows to a halt. Yet Einstein’s equations for a spinning Kerr black hole hide a mathematical passage back in time.',
      act0Cta: 'Reveal the Time-Reversal Formula →',
      act1Step: '01 / 03 · AWAKEN KERR SPIN',
      act1Title: 'Step 1: Spin Up the Black Hole',
      act1Body:
        'As spin a → M, frame-dragging flattens the shadow into a D-shape and opens the destructive central point singularity into a traversable Ring Singularity.',
      act1Cta: 'Next: Cross Dual Horizons →',
      act2Step: '02 / 03 · CROSSING THE HORIZONS',
      act2Title: 'Step 2: Space and Time Swap Roles',
      act2Body:
        'Between the outer horizon r₊ and inner Cauchy horizon r₋, the metric function Δ(r) flips negative—compressing the external universe into a sapphire blue-sheet halo.',
      act2Cta: 'Plunge Through Ring · Reverse Time ↺',
      act3Step: '03 / 03 · CARTER CLOSED TIMELIKE CURVE',
      act3Title: 'Step 3: Orbit Retrograde & Rewind the Cosmos',
      act3Body:
        'Inside the negative-r throat (g_φφ < 0), circling counter to the black hole spin advances your own watch τ forward while coordinate time Δt rewinds into the past.',
    },
    destinations: {
      mars: {
        planetName: 'Mars',
        navTitle: 'About Me',
        shortLabel: 'About Me',
      },
      jupiter: {
        planetName: 'Jupiter',
        navTitle: 'My Timeline',
        shortLabel: 'My Timeline',
      },
      saturn: {
        planetName: 'Saturn',
        navTitle: 'AI & Indie Works',
        shortLabel: 'AI & Indie Works',
      },
      pluto: {
        planetName: 'Pluto',
        navTitle: 'Pluto · TBD',
        shortLabel: 'TBD',
      },
      newworld: {
        planetName: 'Horizon',
        navTitle: 'My Vision',
        shortLabel: 'My Vision',
      },
    },
    hero: {
      nameEn: 'SKETCHYSATURN92',
      nameLocal: 'Quan Zhong · 钟全',
      headlineLead: 'UCL Economics · Machine Learning & AI',
    },
    opening: {
      skipLabel: 'Skip',
    },
    about: {
      headline: 'About Me',
      card: {
        monogram: '92',
        nameLocal: 'Quan Zhong',
        nameEn: '钟全',
        handle: 'SketchySaturn92',
        metaLines: ['Born 2004 · ENTJ', 'University College London (UCL) · Economics'],
      },
      interestsTitle: 'What I Care About',
      interests: [
        {
          term: 'AI',
          desc: 'How multi-agent systems divide work and collaborate, and how vector retrieval grounds AI apps in relevant context.',
        },
        {
          term: 'Economics',
          desc: 'Behavioural economics, causal inference, and applying machine learning to econometric analysis.',
        },
        {
          term: 'Music',
          desc: 'Mostly R&B — my favourite artist is Khalil Fong.',
        },
        {
          term: 'Film',
          desc: 'Oppenheimer first, followed closely by Chungking Express.',
        },
        {
          term: 'Sports',
          desc: 'Strength training and badminton.',
        },
        {
          term: 'Reading',
          desc: 'Literature, wuxia, sci-fi, and Keigo Higashino mysteries. Top recommendation: Mu Xin’s Reflections (恍然录).',
        },
      ],
      noteTitle: 'In My Words',
      noteParagraphs: [
        'I often come up with new ideas, and I enjoy breaking them down into clear steps and building them out. Faced with a standard workflow, I always ask whether there is a leaner path — provided quality never drops, and ideally ends up better.',
        'I am someone people can count on when things get tough. The reason is simple: when something needs doing, I step up.',
        'I want to keep learning for life — growing steadily through work and study, remembering why I started no matter how far I go, and keeping an even keel.',
      ],
    },
    timeline: {
      headline: 'Timeline',
      intro: 'Click any year to unfold its milestones.',
      years: [
        {
          year: '2019',
          anchor: '6.25%',
          left: false,
          items: [
            {
              title: 'Chose Business Studies in Year 10',
              body: 'Allowed only one elective, I picked Business and began seriously considering economics and commerce.',
            },
            {
              title: 'Taught Myself Python',
              body: 'Worked cover-to-cover through my first introductory Python book after school.',
            },
          ],
        },
        {
          year: '2020',
          anchor: '18.75%',
          left: false,
          items: [
            {
              title: 'Shifted to Mathematics & Economics',
              body: 'Moved toward quantitative economics in Year 11 and competed in the Waterloo math contests and the International Economics Olympiad.',
            },
            {
              title: 'Co-authored First Behavioural Economics Paper',
              body: 'Guided by a mentor from Queens’ College, Cambridge, studying how behavioural nudges could support COVID-19 vaccine rollout.',
            },
            {
              title: 'IELTS Overall 7.0',
              body: 'No band below 6.5.',
            },
          ],
        },
        {
          year: '2021',
          anchor: '31.25%',
          left: false,
          items: [
            {
              title: 'Top 25% in Two Waterloo Math Contests (Apr)',
              body: 'Placed in the top 25% in both Euclid and Hypatia, earning Distinction certificates from Waterloo CEMC.',
              proofs: [
                { certId: 'euclid-top25', label: 'Euclid', title: 'Euclid Mathematics Contest · Top 25%' },
                { certId: 'hypatia-top25', label: 'Hypatia', title: 'Hypatia Mathematics Contest · Top 25%' },
              ],
            },
            {
              title: 'ARML Regional Individual Top 100 (Apr 24)',
              body: 'Represented Wuhan Britain-China School in ARML Local, placing in the Regional Individual Top 100.',
              proofs: [{ certId: 'arml-top100', label: 'ARML', title: 'ARML Regional Individual Top 100' }],
            },
            {
              title: 'Completed Wharton Behavioural Science Course (May 4)',
              body: 'Studied Removing Barriers to Change with Prof. Jonah Berger at UPenn Wharton.',
              proofs: [{ certId: 'removing-barriers', label: 'Wharton Course', title: 'Removing Barriers to Change · Wharton' }],
            },
            {
              title: 'Completed Yale Introduction to Negotiation (May 6)',
              body: 'Learned principled negotiation strategy with Prof. Barry Nalebuff at Yale.',
              proofs: [{ certId: 'negotiation', label: 'Yale Negotiation', title: 'Introduction to Negotiation · Yale' }],
            },
            {
              title: 'IEOC Senior Individual First Prize',
              body: 'Won Individual First Prize (Senior Level) in the 2021 IEOC Open Round.',
              proofs: [{ certId: 'ieo-regional', label: 'IEOC', title: 'IEOC Senior Individual First Prize' }],
            },
            {
              title: 'Started Online Tutoring',
              body: 'Began tutoring students online in mathematics, business, and economics over the following years.',
            },
            {
              title: 'Focused on Final-Year A-Levels',
              body: 'Dedicated senior year to final A-Level preparation.',
            },
          ],
        },
        {
          year: '2022',
          anchor: '43.75%',
          left: false,
          items: [
            {
              title: 'Co-hosted Inaugural Graduation Ceremony at New Campus',
              body: 'After A-Level exams, co-hosted the ceremony before students, faculty, and invited district officials.',
            },
            {
              title: 'Completed University of Michigan Python Course (Jun 22)',
              body: 'Completed Charles Severance’s Programming for Everybody (Getting Started with Python).',
              proofs: [{ certId: 'python-everybody', label: 'Python Course', title: 'Programming for Everybody · Michigan' }],
            },
            {
              title: 'Matriculated at UCL for BSc Economics (Sep)',
              body: 'Began three years of undergraduate study in mathematics, micro/macroeconomics, and econometrics in London.',
            },
            {
              title: 'Learned Web Scraping in Year 1',
              body: 'Built on my Python foundation to collect and structure web datasets programmatically.',
            },
          ],
        },
        {
          year: '2023',
          anchor: '56.25%',
          left: true,
          items: [
            {
              title: 'First Big-Data Engineering Internship',
              body: 'Joined a Big Data division over freshman summer, applying Python data-wrangling workflows in production.',
            },
            {
              title: 'President, UCL Global China Research Society',
              body: 'Led a 16-member team to host 12 cross-university academic forums attracting 2,000+ students across UCL, LSE, and KCL; launched the society’s Xiaohongshu channel, invited a 1M+-follower creator to speak on campus, restructured departments with data-driven operations, and grew membership by 120%.',
            },
            {
              title: 'Second Prize · Belt & Road Youth Creativity Challenge',
              body: 'Advanced into the top 100 among hundreds of teams and won Second Prize.',
              proofs: [{ certId: 'nus-belt-road', label: 'Challenge', title: 'Belt & Road Youth Creativity Challenge · 2nd Prize' }],
            },
            {
              title: 'Solo-Published Pharmaceutical Index ARIMA Study (Dec)',
              body: 'Modelled short-run daily volatility and longer-run monthly trends in China’s pharmaceutical index using ARIMA.',
              links: [
                { label: 'Read PDF', paperKey: 'published' },
                { label: 'Journal DOI ↗', href: 'https://doi.org/10.54254/2754-1169/54/20230941' },
              ],
            },
          ],
        },
        {
          year: '2024',
          anchor: '68.75%',
          left: true,
          items: [
            {
              title: 'Cloud Division Intern at Baosight Software (Jun–Sep)',
              body: 'Cleaned 100,000+ raw material operation records with SQL and Python and built cloud dashboards tracing monthly summaries down to anomalous batches.',
            },
            {
              title: 'Turned Senior Thesis Toward Equity Trading',
              body: 'Returned to UCL asking: when investors trade, does expected return or the urge to do something explain more?',
            },
            {
              title: 'Completed Supervised Machine Learning (Nov 14)',
              body: 'Studied regression and classification in Andrew Ng’s DeepLearning.AI & Stanford course.',
              proofs: [{ certId: 'machine-learning', label: 'ML Certificate', title: 'Supervised Machine Learning · Stanford' }],
            },
          ],
        },
        {
          year: '2025',
          anchor: '81.25%',
          left: true,
          items: [
            {
              title: 'Completed UCL BSc Thesis (71.9 · First Class & Hall of Fame)',
              body: 'Supervised by Dr Dunli Li on ten years of daily SSE data: prior trading predicts the next trade better than prior profit. Graduated First Class in June.',
              links: [
                { label: 'Read Thesis PDF', paperKey: 'dissertation' },
                { label: 'Thesis Repo ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025' },
              ],
            },
            {
              title: 'AI Startup Intern at CHXWealth, London (Jun–Sep)',
              body: 'Selected as 1 of 8 interns from ~800 applicants alongside Oxford and LSE peers; built a vector-search property database for rent and comparable analysis.',
            },
            {
              title: 'Summer Research Assistant for UCL Year-1 Econometrics',
              body: 'One of two RAs for Dr Dunli Li — migrated the entire Stata curriculum into Python with new notes, slides, problem sets, and solutions.',
            },
            {
              title: 'Led UK Study Tour for Visiting Students',
              body: 'Guided students into local London primary schools, regional visits, and weekend landmark tours.',
            },
            {
              title: 'Started MSc Economics at UCL (Sep)',
              body: 'Deepened work in behavioural economics, advanced econometrics, and machine learning while dedicating spare hours to AI builds.',
            },
          ],
        },
        {
          year: '2026',
          anchor: '93.75%',
          left: true,
          items: [
            {
              title: 'Built First Pet-Journal App “follow (爪记)”',
              body: 'After getting a pet, built a playful AI-assisted daily journal to record life in the UK; currently in testing and refinement.',
            },
            {
              title: 'Leading Agent Commercialization (from Aug)',
              body: 'Joined Gauss Memory in Guangzhou after coursework, building the growth team from scratch and co-creating enterprise Agent deployments (2 of 3 live).',
            },
            {
              title: 'Completed MSc Behavioural Economics Dissertation (Score: 80)',
              body: 'Supervised by Prof. Philippe Jehiel, studying how boundedly foresighted traders create buy/sell pressure near thresholds and how informed contrarians profit while dampening it.',
              links: [
                { label: 'MSc Thesis ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026' },
              ],
            },
            {
              title: 'Shipped First Mobile Game “Plays Offline (没网也能玩)”',
              body: 'A collection of offline mini-games — direct Android APK download and live on the iOS App Store.',
              links: [
                { label: 'Download Page ↗', href: 'https://nengwan.apps.air.build/' },
                { label: 'App Store ↗', href: 'https://apps.apple.com/app/id6831492302' },
              ],
            },
            {
              title: 'Completed All UCL MSc Economics Degree Requirements',
              body: 'All coursework and dissertation completed; awaiting formal degree conferral and CSCSE accreditation.',
            },
          ],
        },
      ],
    },
    plutoPlaceholder: {
      eyebrow: 'PLUTO · 39.48 AU',
      title: 'Pluto',
      note: 'Left open for now while this station’s new chapter is being planned.',
    },
    builds: {
      headline: 'AI & Indie Works',
      profileLabel: 'GitHub Profile',
      profileHref: 'https://github.com/SketchySaturn92-Tyq',
      categories: {
        games: 'Indie Games',
        tools: 'Dev Tools',
        research: 'Research',
      },
      appBadge: 'INDIE MOBILE GAME · iOS & ANDROID',
      appTitle: 'Plays Offline',
      appEnTitle: '没网也能玩',
      appLead:
        'Independently built and shipped on iOS App Store and Android — a lightweight offline strategy mini-game collection with zero network dependency.',
      app: {
        primaryCta: 'Official Site',
        primaryHref: 'https://nengwan.apps.air.build/en/',
        secondaryCta: 'App Store',
        secondaryHref: 'https://apps.apple.com/app/id6831492302',
        testflightCta: 'TestFlight',
        testflightHref: 'https://testflight.apple.com/join/UrQ5GuZ8',
        games: [
          { title: 'Boltpack', caption: 'Spatial grid optimization and automated combat simulation.' },
          { title: 'Matchforge', caption: 'Stochastic crafting paths and tiered weapon synthesis.' },
          { title: 'Raccoon Recycle Farm', caption: 'Resource-loop economics and compounding yield mechanics.' },
        ],
      },
      projects: [
        {
          id: 'mini-codex',
          navLabel: 'mini-codex',
          badge: 'LOCAL CODING AGENT · ZERO-DEPENDENCY NODE.JS',
          title: 'mini-codex · Zero-Dependency Local Coding Agent',
          body: 'A minimal local coding agent built solely on native Node.js modules — “giving a talk-only LLM a pair of hands”. The model plans each step while the local runner reads/edits files, executes commands, and loops feedback.',
          highlights: [
            'Built-in local web UI (127.0.0.1:3333) streaming live tool-call traces on the right',
            'Explicit permission tiers & approval cards before any file edit or shell execution',
            'API keys stored locally with chmod 600; zero third-party npm packages',
          ],
          tags: ['Node.js Built-ins', 'Coding Agent', 'Permission Guardrails', 'Web UI'],
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/mini-codex',
        },
        {
          id: 'antigravity-proxy-macos',
          navLabel: 'antigravity-proxy',
          badge: 'MACOS PROXY · ZERO-DEPENDENCY NODE.JS',
          title: 'antigravity-proxy-macos · Zero-TUN macOS Proxy Daemon',
          body: 'Keeps Antigravity and its Go language_server sidecar reliably routed through your local proxy on macOS — no TUN mode, no root, and without breaking app code signatures. Combines a local hybrid SOCKS5/HTTP proxy, Aqua session env injection (launchctl setenv), and Chromium proxy flags.',
          highlights: [
            'Single-port (127.0.0.1:7917) hybrid SOCKS5 + HTTP router using zero external packages',
            'LaunchAgent daemon + session env injection survive app auto-updates and reboots',
            'Includes VS Code / Antigravity IDE extension and agp verify / doctor / risk checks',
          ],
          tags: ['Node.js Built-ins', 'macOS LaunchAgent', 'SOCKS5 / HTTP', 'IDE Extension'],
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/antigravity-proxy-macos',
        },
        {
          id: 'qboard',
          navLabel: 'QBoard Canvas',
          badge: 'AI INFINITE CANVAS · ZERO-DEPENDENCY',
          title: 'QBoard · Per-Element AI Rewrite Canvas',
          body: 'An infinite canvas where every dropped asset stays alive: animated GIFs, SVGs, videos, and HTML snippets with scripts and hover states. Drag, scale, rotate, select any single element to rewrite just that piece via AI, and export a self-contained HTML.',
          highlights: [
            'Public deployment keeps API keys strictly in browser storage, never persisted on disk',
            'Same-origin fragment hosting preserves interactive <script> and hover behaviors',
            'Zero external dependencies; exports standalone single-file HTML artifacts',
          ],
          tags: ['Infinite Canvas', 'Per-Element AI Edit', 'Zero-Dependency', 'HTML Export'],
          liveLabel: 'Live Demo',
          liveHref: 'https://artifact.catsco.cc/qboard/',
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/qboard',
        },
        {
          id: 'seven-day-directive',
          navLabel: 'Seven-Day Directive',
          badge: 'CYBERPUNK CARD SURVIVAL · PURE FRONTEND',
          title: 'The Seven-Day Directive · 七日指令',
          body: 'A cyberpunk political card-survival game built in pure zero-dependency JavaScript. Handed 12 Directive Cards by the board, you must clear at least one every 7 days across a shifting city map — clear all 12 to survive.',
          highlights: [
            'Four paths (Control, Capital, Expansion, Purge) × four tiers; burn cards as dice boosts at the cost of their questline',
            '10 districts and 16 NPCs unlock across 5 progression stages with trust-gated card pools',
            '12 procedural sound effects synthesized live via Web Audio API + auto-save & meta-progression shop',
          ],
          tags: ['JavaScript', 'Card Survival', 'Web Audio Synth', 'Zero-Dependency'],
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/seven-day-directive',
        },
        {
          id: 'backpack-battles',
          navLabel: 'Backpack Battles Clone',
          badge: 'INVENTORY PVP AUTO-BATTLER · WEB GAME',
          title: 'Backpack Battles · Browser PvP Auto-Battler',
          body: 'A browser-playable inventory-management PvP auto-battler separating a fixed 9×7 stage from a movable, flippable, rotatable “cloth” layer — adjacency synergies and placement are 100% player-driven.',
          highlights: [
            'Directional cloth expansion (up/down/left/right) without disturbing existing item layouts',
            'Direct shop-to-grid drag-and-drop with live placement validation and automatic gold refunds',
            'Unlimited off-combat stash box and locked 64px grid cells for crisp drag feel',
          ],
          tags: ['JavaScript', 'Spatial Grid Strategy', 'PvP Auto-Battler', 'Drag & Drop'],
          liveLabel: 'Play Online',
          liveHref: 'http://218.13.157.146:19991',
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/backpack-battles-clone',
        },
        {
          id: 'pompompurin-shop',
          navLabel: 'Pompompurin Shop Mod',
          badge: 'GAME ART MOD · 65 SPRITE TEXTURES',
          title: 'Pompompurin Fixed Shop · Probably Stolen Mod',
          body: 'A complete interior reskin mod for the pawnshop sim Probably Stolen, replacing fixed shop fixtures with cream-pudding palettes and Pompompurin artwork.',
          highlights: [
            '65 pixel-matched PNG sprite replacements preserving exact original geometry',
            'Covers walls, counters, 3 display cases, radio, market PC, negotiation tablet, and doors',
            'Includes brightness/saturation sliders without touching save files or item stats',
          ],
          tags: ['Game Modding', '65 Sprite Assets', 'Probably Stolen', 'UI Reskin'],
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/pompompurin-fixed-shop',
        },
        {
          id: 'ucl-msc-2026',
          navLabel: 'Foresight & Bright-Line Games',
          badge: 'UCL MSc DISSERTATION · 80 DISTINCTION',
          title: 'Behavioral Foresight Games with Bright-Line Heuristics',
          body: 'UCL MSc Economics dissertation supervised by Prof. Philippe Jehiel (Score: 80). Traces boundedly foresighted agents near discrete marginal-cost jumps (“bright lines”) from individual rolling windows to analogy-class crowd pressure and market microstructure.',
          highlights: [
            'Connects individual horizon-h optimization, analogy-class crowd “magnet input”, and strategic informed trading',
            'Shows informed contrarian profit and crowd stabilization arise from the exact same trade',
            'Every table and figure generated from a unified Python / NumPy / SciPy / Matplotlib calibration',
          ],
          tags: ['Behavioural Game Theory', 'Market Microstructure', 'Python · SciPy', 'UCL MSc'],
          repoLabel: 'GitHub Thesis & Code',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026',
        },
        {
          id: 'ucl-bsc-2025',
          navLabel: 'Action Bias vs. Utility',
          badge: 'UCL BSc DISSERTATION · 71.9 HALL OF FAME',
          title: 'Action Bias vs. Utility Theory in Stock Markets',
          body: 'UCL BSc Economics dissertation supervised by Dr Dunli Li (71.9 First Class, Dept Hall of Fame). Estimates Probit models on 10 years of daily SSE Composite data (2014–2024) comparing behavioural bright lines and lagged action inertia against marginal profit.',
          highlights: [
            'Demonstrates prior trading inertia dominates lagged profit incentives in explaining trade probability',
            'Includes log-transforms, centering, lag structures, and multicollinearity/autocorrelation checks',
            'Full 49-page thesis readable inline alongside the replication repository',
          ],
          tags: ['Behavioural Economics', 'Probit Econometrics', '10-Year SSEC Data', 'Hall of Fame'],
          paperKey: 'dissertation',
          paperLabel: 'Read Thesis PDF',
          repoLabel: 'GitHub Repo',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025',
        },
      ],
    },
    quickLook: {
      ariaLabel: 'Certificate original preview',
      closeLabel: 'Close preview',
      openOriginal: 'Open original file',
    },
    vision: {
      eyebrow: 'BEYOND THE HORIZON · MY VISION',
      headline: 'Turn rigorous thinking into tools that genuinely work.',
      lead: 'At the intersection of economics and artificial intelligence, I want every step forward to pair analytical discipline with human warmth.',
      pillars: [
        {
          title: 'Solve Real Problems with Grounded Intelligence',
          body: 'Combine behavioural economics and causal discipline with multi-agent engineering — skipping transient hype to build systems that hold up in real workflows.',
        },
        {
          title: 'Find Leaner Paths, Keep Complexity Under the Hood',
          body: 'The more capable technology becomes, the lighter and clearer software should feel — whether an enterprise agent pipeline or a 4MB offline game.',
        },
        {
          title: 'Learn for Life & Move Forward with Care',
          body: 'Stay curious, step up when things get hard, remember why I started, burn a little less fuel, and leave the people and small creatures around me a little better off.',
        },
      ],
    },
    epilogue: {
      quote: '“Keep exploring models and building intelligence across new frontiers.”',
      availability: 'SS-92 DEEP SPACE · UCL ECONOMICS × AI',
      backToTop: 'Return to Low Orbit ↑',
      closingEcoLine:
        'Burn a little less fuel, care for every small creature — and leave this world a little kinder.',
      crawlEpisode: 'EPISODE IX · BEYOND THE HELIOSPHERE',
      crawlHeadline: 'This is the start of a new world.',
      crawlParagraphs: [
        'This is the start of an uncharted horizon — where equations step off the page and autonomous intelligence takes the helm.',
        'Beyond the icy orbit of Pluto, the rigor of mathematical economics converges with the creative reach of multi-agent AI.',
        'Where the known star-chart ends, the next act of discovery and creation begins...',
      ],
    },
    ending: {
      number: '05 · DEEP COSMOS',
      label: 'EPILOGUE / SIGN-OFF',
      aria: 'Handwritten signature epilogue',
      videoLabel: 'Quan Zhong handwritten sign-off',
      fallback: 'Your browser does not support inline video playback.',
      footer: {
        aria: 'Orbital stations and contact',
        tagline: 'Open to conversations around behavioural economics, machine learning, and agentic AI.',
        note: 'UCL Economics (First-Class BSc & MSc) · AI Systems & Creative Software.',
        explore: 'Orbital Stations',
        links: [
          { label: 'Low Orbit · Prologue', href: '#top' },
          { label: 'Mars · About Me', href: '#about' },
          { label: 'Jupiter · Timeline', href: '#direction' },
          { label: 'Saturn · TBD', href: '#research' },
          { label: 'Pluto · AI Builds', href: '#builds' },
        ],
        direct: 'Frequencies',
        contacts: [
          { label: '17762583565@163.com', href: 'mailto:17762583565@163.com' },
          { label: 'Plays Offline · Official Site', href: 'https://nengwan.apps.air.build/en/' },
          { label: 'GitHub · SketchySaturn92', href: 'https://github.com/SketchySaturn92-Tyq' },
          { label: 'LinkedIn · Quan Zhong', href: 'https://www.linkedin.com/in/quan-zhong-ss92' },
        ],
        copyright: '© 2026 SketchySaturn92 · Quan Zhong',
      },
    },
  },

  fr: {
    nav: [
      { label: 'Prologue', href: '#top' },
      { label: 'À Propos', href: '#about' },
      { label: 'Parcours', href: '#direction' },
      { label: 'IA & Code', href: '#research' },
      { label: 'Pluton', href: '#builds' },
      { label: 'Vision', href: '#ending' },
    ],
    planetTelemetry: {
      '#top': 'ORBITE 00 · ORBITE BASSE · DÉCOLLAGE',
      '#about': 'ORBITE 01 · STATION MARS · 1,52 UA',
      '#direction': 'ORBITE 02 · JUPITER · 5,20 UA',
      '#research': 'ORBITE 03 · ANNEAUX DE SATURNE · 9,58 UA',
      '#builds': 'ORBITE 04 · PLUTON · 39,48 UA',
      '#ending': 'ORBITE 05 · COSMOS PROFOND',
    },
    soundOnLabel: 'Son',
    soundOffLabel: 'Muet',
    languageAria: 'Choisir la langue',
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    wordmarkAria: 'Quan Zhong SketchySaturn92',
    galaxyHud: {
      navHome: 'Navigation',
      startCruiseBtn: 'Départ',
      originLabel: 'Terre',
      starChartToggle: 'Système Solaire',
      consoleReverse: 'Reculer',
      consoleThrust: 'Propulser',
      consoleRoll: 'Tonneau',
      gearSlow: 'Lent',
      gearCruise: 'Normal',
      gearBoost: 'Rapide',
      enterBtn: 'Entrer',
      landOnPrefix: 'Entrer ·',
      enterPortalBtn: 'Entrer',
      backToGalaxy: 'Retour',
      plutoSlotApp: 'Plays Offline',
      plutoSlotGithub: 'Projets GitHub',
      plutoSlotAgent: 'Multi-Agents',
      plutoSlotRag: 'Spatial Vector RAG',
      copyEmail: 'Copier',
      copiedEmail: 'Copié',
    },
    blackHoleHud: {
      eyebrow: 'OBSERVATOIRE DU TROU NOIR',
      inclination: 'Inclinaison',
      magnification: 'Grossissement',
      hintDesktop: 'Glisser pour tourner · Molette pour zoomer',
      pause: 'Pause',
      play: 'Lecture',
      zoomOut: 'Dézoomer',
      zoomIn: 'Zoomer',
      reset: 'Réinitialiser',
      reopenGuide: 'Guide Temporel',
      freeObserve: 'Vue Libre',
      replayGuide: 'Rejouer',
      properClock: 'Votre Montre τ',
      cosmosClock: 'Temps Cosmique Δt',
      loopUnit: 'Orbites Rétrogrades',
      holdRewind: 'Maintenir pour Inverser le Temps ↺',
      rewindingNow: 'Inversion du temps cosmique en cours…',
      act0Step: 'PROLOGUE',
      act0Title: 'Et si l’espace-temps pouvait s’inverser…',
      act0Body:
        'Un trou noir statique de Schwarzschild fige le temps. Mais la solution rotative de Kerr révèle un passage mathématique permettant de remonter le temps.',
      act0Cta: 'Découvrir la Formule →',
      act1Step: '01 / 03 · SPIN DE KERR',
      act1Title: 'Étape 1 : Mettre le trou noir en rotation',
      act1Body:
        'Lorsque a → M, l’effet Lense–Thirring déforme l’ombre en D et déploie la singularité centrale en un anneau traversable.',
      act1Cta: 'Suivant : Franchir les Horizons →',
      act2Step: '02 / 03 · ENTRE DEUX HORIZONS',
      act2Title: 'Étape 2 : L’espace et le temps s’inversent',
      act2Body:
        'Entre r₊ et l’horizon de Cauchy r₋, Δ(r) devient négatif : le futur extérieur se concentre en un halo bleu relativiste.',
      act2Cta: 'Traverser l’Anneau · Inverser ↺',
      act3Step: '03 / 03 · COURBE TEMPORELLE FERMÉE (CTC)',
      act3Title: 'Étape 3 : Remonter le temps cosmique',
      act3Body:
        'Dans le feuillet r < 0 où g_φφ < 0, votre montre τ continue d’avancer tandis que le temps cosmique Δt s’écoule vers le passé.',
    },
    destinations: {
      mars: {
        planetName: 'Mars',
        navTitle: 'À Propos',
        shortLabel: 'À Propos',
      },
      jupiter: {
        planetName: 'Jupiter',
        navTitle: 'Mon Parcours',
        shortLabel: 'Mon Parcours',
      },
      saturn: {
        planetName: 'Saturne',
        navTitle: 'IA & Créations',
        shortLabel: 'IA & Créations',
      },
      pluto: {
        planetName: 'Pluton',
        navTitle: 'Pluton · À venir',
        shortLabel: 'À venir',
      },
      newworld: {
        planetName: 'Horizon',
        navTitle: 'Ma Vision',
        shortLabel: 'Ma Vision',
      },
    },
    hero: {
      nameEn: 'SKETCHYSATURN92',
      nameLocal: 'Quan Zhong · 钟全',
      headlineLead: 'UCL Economics · Machine Learning & IA',
    },
    opening: {
      skipLabel: 'Passer',
    },
    about: {
      headline: 'À Propos',
      card: {
        monogram: '92',
        nameLocal: 'Quan Zhong',
        nameEn: '钟全',
        handle: 'SketchySaturn92',
        metaLines: ['Né en 2004 · ENTJ', 'University College London (UCL) · Économie'],
      },
      interestsTitle: 'Centres d’Intérêt',
      interests: [
        {
          term: 'IA',
          desc: 'Collaboration entre systèmes multi-agents et recherche vectorielle pour enrichir les applications IA.',
        },
        {
          term: 'Économie',
          desc: 'Économie comportementale, inférence causale et machine learning appliqué à l’économétrie.',
        },
        {
          term: 'Musique',
          desc: 'Surtout du R&B — mon artiste préféré est Khalil Fong.',
        },
        {
          term: 'Cinéma',
          desc: 'Oppenheimer en premier, suivi de Chungking Express.',
        },
        {
          term: 'Sport',
          desc: 'Musculation anaérobie et badminton.',
        },
        {
          term: 'Lecture',
          desc: 'Littérature, wuxia, science-fiction et romans policiers de Keigo Higashino. Coup de cœur : 恍然录 de Mu Xin.',
        },
      ],
      noteTitle: 'Portrait',
      noteParagraphs: [
        'J’ai souvent de nouvelles idées et j’aime les découper en étapes concrètes. Face aux méthodes établies, je cherche toujours une voie plus efficace — sans jamais sacrifier la qualité.',
        'On peut compter sur moi en toute circonstance. La raison est simple : quand il faut agir, je réponds présent.',
        'Je veux apprendre toute ma vie, progresser par l’étude et le travail, garder un bon état d’esprit et ne jamais oublier pourquoi je suis parti.',
      ],
    },
    timeline: {
      headline: 'Mon Parcours',
      intro: 'Cliquez sur une année pour dérouler ses étapes.',
      years: [
        {
          year: '2019',
          anchor: '6.25%',
          left: false,
          items: [
            {
              title: 'Option Commerce au lycée',
              body: 'Première orientation réfléchie vers l’économie et les affaires.',
            },
            {
              title: 'Premier apprentissage autodidacte de Python',
              body: 'Lecture complète de mon premier manuel d’introduction à Python.',
            },
          ],
        },
        {
          year: '2020',
          anchor: '18.75%',
          left: false,
          items: [
            {
              title: 'Transition vers les mathématiques et l’économie',
              body: 'Orientation quantitative et participation aux concours de Waterloo et aux Olympiades d’Économie.',
            },
            {
              title: 'Premier travail en économie comportementale',
              body: 'Étude sur les nudges appliqués à la distribution vaccinale avec un mentor de Queens’ College, Cambridge.',
            },
            {
              title: 'IELTS 7,0',
              body: 'Minimum 6,5 par épreuve.',
            },
          ],
        },
        {
          year: '2021',
          anchor: '31.25%',
          left: false,
          items: [
            {
              title: 'Top 25 % aux concours Euclid et Hypatia (avr.)',
              body: 'Certificats Distinction délivrés par l’Université de Waterloo.',
              proofs: [
                { certId: 'euclid-top25', label: 'Euclid', title: 'Concours Euclid · Top 25 %' },
                { certId: 'hypatia-top25', label: 'Hypatia', title: 'Concours Hypatia · Top 25 %' },
              ],
            },
            {
              title: 'Top 100 régional individuel ARML (24 avr.)',
              body: 'Participation à l’ARML Local pour Wuhan Britain-China School.',
              proofs: [{ certId: 'arml-top100', label: 'ARML', title: 'ARML Top 100 Régional' }],
            },
            {
              title: 'Cours de sciences comportementales de Wharton (4 mai)',
              body: 'Removing Barriers to Change avec le Prof. Jonah Berger (UPenn).',
              proofs: [{ certId: 'removing-barriers', label: 'Wharton', title: 'Sciences Comportementales · Wharton' }],
            },
            {
              title: 'Cours de négociation de Yale (6 mai)',
              body: 'Introduction to Negotiation avec le Prof. Barry Nalebuff.',
              proofs: [{ certId: 'negotiation', label: 'Yale', title: 'Négociation · Yale' }],
            },
            {
              title: 'Premier prix individuel IEOC (Senior)',
              body: 'Premier prix individuel à l’IEOC Open Round 2021.',
              proofs: [{ certId: 'ieo-regional', label: 'IEOC', title: 'Premier Prix Individuel IEOC' }],
            },
            {
              title: 'Premiers cours particuliers en ligne',
              body: 'Tutorat en mathématiques, commerce et économie poursuivi sur plusieurs années.',
            },
            {
              title: 'Préparation finale aux A-Levels',
              body: 'Année terminale consacrée aux examens A-Level.',
            },
          ],
        },
        {
          year: '2022',
          anchor: '43.75%',
          left: false,
          items: [
            {
              title: 'Co-animation de la cérémonie de remise des diplômes',
              body: 'Présentation devant les élèves, enseignants et invités officiels du nouveau campus.',
            },
            {
              title: 'Certification Python · Université du Michigan (22 juin)',
              body: 'Validation du cours Programming for Everybody de Charles Severance.',
              proofs: [{ certId: 'python-everybody', label: 'Python', title: 'Programming for Everybody · Michigan' }],
            },
            {
              title: 'Entrée à l’UCL en licence d’économie (sept.)',
              body: 'Début du cursus en mathématiques, micro/macroéconomie et économétrie à Londres.',
            },
            {
              title: 'Apprentissage du web scraping en L1',
              body: 'Collecte automatisée de données web en Python.',
            },
          ],
        },
        {
          year: '2023',
          anchor: '56.25%',
          left: true,
          items: [
            {
              title: 'Premier stage en traitement Big Data',
              body: 'Application concrète des méthodes de traitement de données durant l’été de L1.',
            },
            {
              title: 'Président, UCL Global China Research Society',
              body: 'À la tête d’une équipe de 16 personnes, organisation de 12 forums académiques réunissant plus de 2 000 étudiants (UCL, LSE, KCL) ; lancement du compte Xiaohongshu, invitation d’un créateur à plus d’un million d’abonnés, refonte des pôles par la donnée et hausse de 120 % des membres.',
            },
            {
              title: 'Deuxième prix · Défi International Belt & Road',
              body: 'Classé parmi le top 100 sur plusieurs centaines d’équipes.',
              proofs: [{ certId: 'nus-belt-road', label: 'Concours', title: 'Deuxième Prix · Belt & Road Challenge' }],
            },
            {
              title: 'Publication individuelle ARIMA sur l’indice pharmaceutique (déc.)',
              body: 'Modélisation des variations quotidiennes et mensuelles autour de l’évolution sanitaire.',
              links: [
                { label: 'Lire le PDF', paperKey: 'published' },
                { label: 'Article DOI ↗', href: 'https://doi.org/10.54254/2754-1169/54/20230941' },
              ],
            },
          ],
        },
        {
          year: '2024',
          anchor: '68.75%',
          left: true,
          items: [
            {
              title: 'Stage chez Baosight Software · Division Cloud (juin–sept.)',
              body: 'Structuration de plus de 100 000 registres SQL/Python et tableaux de bord cloud traçant les lots anormaux.',
            },
            {
              title: 'Mémoire de L3 orienté vers les décisions boursières',
              body: 'À l’UCL : le rendement attendu ou l’impulsion d’agir explique-t-il le mieux les transactions ?',
            },
            {
              title: 'Spécialisation Supervised Machine Learning (14 nov.)',
              body: 'Régression et classification avec Andrew Ng (DeepLearning.AI & Stanford).',
              proofs: [{ certId: 'machine-learning', label: 'Machine Learning', title: 'Supervised Machine Learning · Stanford' }],
            },
          ],
        },
        {
          year: '2025',
          anchor: '81.25%',
          left: true,
          items: [
            {
              title: 'Mémoire BSc UCL (71,9 · First Class & Hall of Fame)',
              body: 'Sous la direction du Dr Dunli Li : avoir échangé la veille prédit mieux l’ordre suivant que le gain passé. Diplômé First Class en juin.',
              links: [
                { label: 'Lire le Mémoire', paperKey: 'dissertation' },
                { label: 'Dépôt GitHub ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025' },
              ],
            },
            {
              title: 'Stage IA chez CHXWealth à Londres (juin–sept.)',
              body: 'Retenu parmi 8 stagiaires sur ~800 candidats avec des étudiants d’Oxford et LSE ; base immobilière par recherche vectorielle.',
            },
            {
              title: 'Assistant de recherche en économétrie L1 à l’UCL',
              body: 'Migration complète du cursus Stata vers Python (supports, exercices et corrigés) pour le Dr Dunli Li.',
            },
            {
              title: 'Encadrement d’un séjour d’études au Royaume-Uni',
              body: 'Immersion dans des écoles londoniennes et visites culturelles.',
            },
            {
              title: 'Début du MSc Economics à l’UCL (sept.)',
              body: 'Économie comportementale, économétrie avancée, machine learning et projets IA.',
            },
          ],
        },
        {
          year: '2026',
          anchor: '93.75%',
          left: true,
          items: [
            {
              title: 'Développement de l’application « follow (爪记) »',
              body: 'Journal quotidien ludique conçu avec l’IA pour garder trace de la vie au Royaume-Uni avec mon animal.',
            },
            {
              title: 'Responsable commercialisation Agents IA (depuis août)',
              body: 'Chez Gauss Memory à Guangzhou : création de l’équipe croissance et déploiement d’agents IA avec des clients entreprises (2 sur 3 en ligne).',
            },
            {
              title: 'Mémoire de MSc en économie comportementale (Note : 80)',
              body: 'Sous la direction du Prof. Philippe Jehiel sur la pression d’achat/vente autour de seuils et le rôle stabilisateur des traders informés.',
              links: [
                { label: 'Mémoire MSc ↗', href: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026' },
              ],
            },
            {
              title: 'Sortie du jeu mobile « Plays Offline (没网也能玩) »',
              body: 'Collection de mini-jeux hors-ligne disponible sur Android et sur l’App Store iOS.',
              links: [
                { label: 'Téléchargement ↗', href: 'https://nengwan.apps.air.build/' },
                { label: 'App Store ↗', href: 'https://apps.apple.com/app/id6831492302' },
              ],
            },
            {
              title: 'Validation complète du MSc Economics à l’UCL',
              body: 'Cours et mémoire achevés ; en attente de la remise officielle du diplôme et de l’accréditation CSCSE.',
            },
          ],
        },
      ],
    },
    plutoPlaceholder: {
      eyebrow: 'PLUTON · 39,48 UA',
      title: 'Pluton',
      note: 'Escale temporairement laissée libre en attendant son nouveau chapitre.',
    },
    builds: {
      headline: 'IA & Créations Indé',
      profileLabel: 'Profil GitHub',
      profileHref: 'https://github.com/SketchySaturn92-Tyq',
      categories: {
        games: 'Jeux Indé',
        tools: 'Outils Dev',
        research: 'Recherche',
      },
      appBadge: 'JEU MOBILE INDÉ · iOS & ANDROID',
      appTitle: 'Plays Offline',
      appEnTitle: '没网也能玩',
      appLead:
        'Collection de mini-jeux stratégiques hors-ligne développée et publiée sur l’App Store iOS et Android.',
      app: {
        primaryCta: 'Site Officiel',
        primaryHref: 'https://nengwan.apps.air.build/en/',
        secondaryCta: 'App Store',
        secondaryHref: 'https://apps.apple.com/app/id6831492302',
        testflightCta: 'TestFlight',
        testflightHref: 'https://testflight.apple.com/join/UrQ5GuZ8',
        games: [
          { title: 'Boltpack', caption: 'Optimisation spatiale et combats simulés.' },
          { title: 'Matchforge', caption: 'Synthèse probabiliste et forge stratégique.' },
          { title: 'Raccoon Recycle Farm', caption: 'Boucle économique et rendements composés.' },
        ],
      },
      projects: [
        {
          id: 'mini-codex',
          navLabel: 'mini-codex',
          badge: 'AGENT LOCAL · NODE.JS SANS DÉPENDANCE',
          title: 'mini-codex · Agent de Codage Local Sans Dépendance',
          body: 'Agent de codage minimal bâti uniquement avec les modules natifs de Node.js : le modèle planifie, l’exécuteur local lit/modifie les fichiers et lance les commandes après validation.',
          highlights: [
            'Interface web locale (127.0.0.1:3333) affichant chaque appel d’outil en direct',
            'Niveaux de permissions et cartes de confirmation avant toute écriture ou commande',
            'Clés stockées localement (chmod 600), zéro paquet npm externe',
          ],
          tags: ['Node.js Natif', 'Coding Agent', 'Permissions', 'Web UI'],
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/mini-codex',
        },
        {
          id: 'antigravity-proxy-macos',
          navLabel: 'antigravity-proxy',
          badge: 'PROXY MACOS · NODE.JS SANS DÉPENDANCE',
          title: 'antigravity-proxy-macos · Démon Proxy macOS sans TUN',
          body: 'Route de manière fiable Antigravity et son sidecar Go (language_server) via votre proxy local sur macOS — sans mode TUN, sans root et sans casser la signature de l’application.',
          highlights: [
            'Routeur hybride SOCKS5 + HTTP sur un port unique (127.0.0.1:7917) sans dépendance externe',
            'Démon LaunchAgent et injection Aqua (launchctl setenv) persistants après mise à jour',
            'Extension IDE intégrée et diagnostics agp verify / doctor / risk contre les fuites QUIC/IPv6',
          ],
          tags: ['Node.js Natif', 'macOS LaunchAgent', 'SOCKS5 / HTTP', 'Extension IDE'],
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/antigravity-proxy-macos',
        },
        {
          id: 'qboard',
          navLabel: 'QBoard Canvas',
          badge: 'CANEVAS IA INFINI · SANS DÉPENDANCE',
          title: 'QBoard · Canevas Infini à Réécriture IA par Élément',
          body: 'Canevas libre conservant l’interactivité native des GIF, SVG, vidéos et fragments HTML. Sélectionnez un seul élément pour le modifier par IA et exportez un fichier HTML autonome.',
          highlights: [
            'Clé API conservée uniquement dans le navigateur client, jamais écrite sur disque',
            'Hébergement same-origin préservant les scripts et effets hover des fragments HTML',
            'Zéro dépendance externe et export HTML autonome en un clic',
          ],
          tags: ['Canevas Infini', 'Édition IA Ciblée', 'Zéro Dépendance', 'Export HTML'],
          liveLabel: 'Démo en Ligne',
          liveHref: 'https://artifact.catsco.cc/qboard/',
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/qboard',
        },
        {
          id: 'seven-day-directive',
          navLabel: 'Seven-Day Directive',
          badge: 'SURVIE CYBERPUNK PAR CARTES · FRONTEND PUR',
          title: 'The Seven-Day Directive · 七日指令',
          body: 'Jeu solo de survie et d’intrigue cyberpunk par cartes, 100 % frontend sans dépendance : accomplissez au moins une des 12 cartes Directive tous les 7 jours pour survivre.',
          highlights: [
            '4 voies × 4 rangs ; possibilité de brûler une carte pour renforcer un jet critique',
            '10 districts et 16 personnages débloqués progressivement en 5 paliers',
            '12 effets sonores synthétisés en direct via Web Audio API et sauvegarde automatique',
          ],
          tags: ['JavaScript', 'Card Survival', 'Web Audio Synth', 'Sans Dépendance'],
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/seven-day-directive',
        },
        {
          id: 'backpack-battles',
          navLabel: 'Backpack Battles Clone',
          badge: 'AUTO-BATTLER PVP · JEU NAVIGATEUR',
          title: 'Backpack Battles · Auto-Battler PvP sur Navigateur',
          body: 'Auto-battler PvP séparant une grille fixe 9×7 d’un tissu d’inventaire déplaçable, retournable et orientable.',
          highlights: [
            'Extension directionnelle du sac sans perturber les objets déjà placés',
            'Glisser-déposer direct depuis la boutique avec validation visuelle en temps réel',
            'Coffre de réserve illimité hors combat et cellules fixes de 64px',
          ],
          tags: ['JavaScript', 'Grille Spatiale', 'PvP Auto-Battler', 'Drag & Drop'],
          liveLabel: 'Jouer en Ligne',
          liveHref: 'http://218.13.157.146:19991',
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/backpack-battles-clone',
        },
        {
          id: 'pompompurin-shop',
          navLabel: 'Mod Pompompurin',
          badge: 'MOD GRAPHIQUE · 65 TEXTURES',
          title: 'Pompompurin Fixed Shop · Mod Probably Stolen',
          body: 'Mod de décoration intérieure pour Probably Stolen remplaçant l’ensemble du mobilier fixe par un thème Pompompurin.',
          highlights: [
            '65 sprites PNG aux dimensions exactes sans altérer la géométrie du jeu',
            'Couvre murs, comptoirs, vitrines, radio, ordinateur et tablette de négociation',
            'Curseurs luminosité/saturation intégrés, sans impact sur les sauvegardes',
          ],
          tags: ['Modding', '65 Sprites PNG', 'Probably Stolen', 'UI Reskin'],
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/pompompurin-fixed-shop',
        },
        {
          id: 'ucl-msc-2026',
          navLabel: 'Prévision Limitée (MSc)',
          badge: 'MÉMOIRE MSc UCL · 80 DISTINCTION',
          title: 'Behavioral Foresight Games with Bright-Line Heuristics',
          body: 'Mémoire de MSc Economics à l’UCL dirigé par le Prof. Philippe Jehiel (Note : 80), reliant prévision limitée près de seuils critiques et microstructure financière.',
          highlights: [
            'Relie optimisation individuelle à horizon h, agrégation par classes d’analogie et flux d’ordres',
            'Montre que le profit contrarien informé stabilise simultanément la pression de marché',
            'Chiffres et graphiques intégralement générés sous Python / NumPy / SciPy / Matplotlib',
          ],
          tags: ['Théorie des Jeux', 'Microstructure', 'Python · SciPy', 'UCL MSc'],
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-msc-dissertation-2026',
        },
        {
          id: 'ucl-bsc-2025',
          navLabel: 'Biais d’Action (BSc)',
          badge: 'MÉMOIRE BSc UCL · 71,9 HALL OF FAME',
          title: 'Action Bias vs. Utility Theory in Stock Markets',
          body: 'Mémoire de BSc Economics à l’UCL dirigé par le Dr Dunli Li (71,9 First Class, Hall of Fame), estimant par modèles Probit dix ans de données quotidiennes SSE (2014–2024).',
          highlights: [
            'L’inertie de l’action passée domine nettement le gain marginal passé',
            'Tests complets de multicolinéarité et d’autocorrélation des résidus',
            'Mémoire intégral lisible sur le site accompagné du dépôt de réplication',
          ],
          tags: ['Économie Comportementale', 'Probit', '10 Ans SSEC', 'Hall of Fame'],
          paperKey: 'dissertation',
          paperLabel: 'Lire le PDF',
          repoLabel: 'Dépôt GitHub',
          repoHref: 'https://github.com/SketchySaturn92-Tyq/ucl-bsc-dissertation-2025',
        },
      ],
    },
    quickLook: {
      ariaLabel: 'Aperçu du certificat original',
      closeLabel: 'Fermer l’aperçu',
      openOriginal: 'Ouvrir l’original',
    },
    vision: {
      eyebrow: 'AU-DELÀ DE L’HORIZON · MA VISION',
      headline: 'Transformer une pensée rigoureuse en outils vraiment utiles.',
      lead: 'À la croisée de l’économie et de l’intelligence artificielle, je souhaite allier la rigueur du modèle à la chaleur humaine.',
      pillars: [
        {
          title: 'Résoudre de Vrais Problèmes par une IA Fiable',
          body: 'Unir l’économie comportementale, l’inférence causale et l’orchestration multi-agents pour bâtir des systèmes solides loin des effets de mode.',
        },
        {
          title: 'Chercher la Voie la Plus Fluide',
          body: 'Plus la technologie progresse, plus les outils doivent rester légers et intuitifs — d’un pipeline entreprise jusqu’à un jeu hors-ligne de 4 Mo.',
        },
        {
          title: 'Apprendre Toute sa Vie avec Bienveillance',
          body: 'Garder sa curiosité, répondre présent dans les moments clés, économiser un peu d’énergie et prendre soin de ceux qui nous entourent.',
        },
      ],
    },
    epilogue: {
      quote: '« Explorer les modèles et bâtir l’intelligence vers de nouveaux mondes. »',
      availability: 'SS-92 DEEP SPACE · UCL ECONOMICS × AI',
      backToTop: 'Retour en Orbite Basse ↑',
      closingEcoLine:
        'Brûler un peu moins, veiller sur chaque petit être — et laisser ce monde devenir plus doux.',
      crawlEpisode: 'EPISODE IX · BEYOND THE HELIOSPHERE',
      crawlHeadline: 'This is the start of a new world.',
      crawlParagraphs: [
        'This is the start of an uncharted horizon — where equations step off the page and autonomous intelligence takes the helm.',
        'Au-delà de l’orbite glacée de Pluton, la rigueur de l’économétrie rejoint l’élan créatif des systèmes multi-agents.',
        'Là où s’achève la carte stellaire connue commence le prochain chapitre...',
      ],
    },
    ending: {
      number: '05 · COSMOS PROFOND',
      label: 'ÉPILOGUE / SIGNATURE',
      aria: 'Signature manuscrite',
      videoLabel: 'Signature manuscrite de Quan Zhong',
      fallback: 'Votre navigateur ne prend pas en charge la vidéo.',
      footer: {
        aria: 'Stations orbitales et contact',
        tagline: 'Échangeons autour de l’économie comportementale, du machine learning et des systèmes IA.',
        note: 'UCL Economics (First-Class BSc & MSc) · AI Systems & Creative Software.',
        explore: 'Stations Orbitales',
        links: [
          { label: 'Orbite Basse · Prologue', href: '#top' },
          { label: 'Mars · À Propos', href: '#about' },
          { label: 'Jupiter · Parcours', href: '#direction' },
          { label: 'Saturne · À venir', href: '#research' },
          { label: 'Pluton · Systèmes IA', href: '#builds' },
        ],
        direct: 'Fréquences',
        contacts: [
          { label: '17762583565@163.com', href: 'mailto:17762583565@163.com' },
          { label: 'Plays Offline · Site Officiel', href: 'https://nengwan.apps.air.build/en/' },
          { label: 'GitHub · SketchySaturn92', href: 'https://github.com/SketchySaturn92-Tyq' },
          { label: 'LinkedIn · Quan Zhong', href: 'https://www.linkedin.com/in/quan-zhong-ss92' },
        ],
        copyright: '© 2026 SketchySaturn92 · Quan Zhong',
      },
    },
  },
}
