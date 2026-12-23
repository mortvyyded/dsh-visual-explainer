// English and Chinese preview samples. The Russian set lives in preview.mjs.
export const SAMPLES_EN = {
  cards: {
    kind: 'cards',
    title: 'Release readiness',
    subtitle: 'Summary of the latest run',
    items: [
      { label: 'Automated tests', value: '68/68', hint: 'All green', tone: 'success' },
      { label: 'Coverage', value: '84%', hint: '+6% this week', tone: 'info' },
      { label: 'Open defects', value: '3', hint: '1 blocking', tone: 'warning' },
      { label: 'Build time', value: '2:14', hint: 'Was 3:01', tone: 'neutral' },
    ],
  },
  checklist: {
    kind: 'checklist',
    title: 'Migration plan',
    items: [
      { label: 'Audit current services', detail: 'Accepted', status: 'done' },
      { label: 'Design new schema', detail: 'Provisionally accepted', status: 'active' },
      { label: 'Data transfer', detail: 'Deployed, pending review', status: 'pending' },
    ],
    progress: { value: 0.72, label: '5 of 7 stages complete', tone: 'success' },
    footer: { left: 'UX-01', badge: 'Awaiting acceptance', tone: 'warning' },
  },
  hero: {
    kind: 'hero',
    heading: 'MIGRATION-01 — production watch',
    value: '59 h 39 min',
    label: 'Until the observation window ends',
    progress: 0.4,
    progressLeft: 'Dec 23, 01:20',
    progressRight: 'Dec 26, 01:20',
    footnote: 'Moscow time. The timer expiring does not mean automatic acceptance.',
  },
  bars: {
    kind: 'bars',
    title: 'Program results',
    subtitle: '7 of 7 stages completed',
    items: [
      { label: 'Gunsmith', value: 49, tone: 'info' },
      { label: 'PUBLISH-02', value: 56, tone: 'info' },
      { label: 'PUBLISH-04', value: 66, tone: 'info' },
      { label: 'PUBLISH-06', value: 68, tone: 'info' },
      { label: 'v0.1.1', value: 70, tone: 'success' },
    ],
  },
  timeline: {
    kind: 'timeline',
    title: 'How a request flows',
    items: [
      { date: 'Step 1', title: 'User sends a message', detail: 'Text and attachments enter the session', status: 'done' },
      { date: 'Step 2', title: 'Model plans the reply', detail: 'Decides whether a diagram helps', status: 'done' },
      { date: 'Step 3', title: 'Call the visual tool', detail: 'The SVG kit builds the card', status: 'active' },
      { date: 'Step 4', title: 'Image appears in chat', detail: 'Markdown link to a local SVG', status: 'pending' },
    ],
  },
  flow: {
    kind: 'flow',
    title: 'Order processing flow',
    nodes: [
      { id: 'a', label: 'Request', detail: 'Website form', tone: 'info' },
      { id: 'b', label: 'Validation', detail: 'Validation and anti-fraud', tone: 'info' },
      { id: 'c', label: 'Payment', detail: 'Acquiring', tone: 'accent' },
      { id: 'd', label: 'Assembly', detail: 'Warehouse', tone: 'accent' },
      { id: 'e', label: 'Delivery', detail: 'Courier', tone: 'success' },
    ],
  },
  flowHorizontal: {
    kind: 'flow',
    title: 'Hypothesis check',
    nodes: [
      { id: '1', label: 'Idea', tone: 'info' },
      { id: '2', label: 'Prototype', tone: 'accent' },
      { id: '3', label: 'Metrics', tone: 'warning' },
      { id: '4', label: 'Release', tone: 'success' },
    ],
    edges: [
      { from: '1', to: '2' },
      { from: '2', to: '3', label: '2 weeks' },
      { from: '3', to: '4', label: 'if growth' },
    ],
  },
  architecture: {
    kind: 'architecture',
    title: 'Visual generation architecture',
    columns: [
      {
        title: 'MODEL',
        items: [{ id: 'spec', label: 'JSON spec', detail: 'kind, data, labels', status: 'info' }],
      },
      {
        title: 'DSH PLUGIN',
        items: [
          { id: 'tool', label: 'visual tool', detail: 'validation and theme selection', status: 'info' },
          { id: 'kit', label: 'SVG kit', detail: '8 visual kinds', status: 'success' },
          { id: 'store', label: 'Storage', detail: '~/.dsh/visuals/*.svg', status: 'success' },
        ],
      },
      {
        title: 'CHAT',
        items: [{ id: 'md', label: 'Markdown image', detail: '![...](<file.svg>)', status: 'success' }],
      },
    ],
    links: [
      { from: 'spec', to: 'tool' },
      { from: 'tool', to: 'kit' },
      { from: 'kit', to: 'store' },
      { from: 'store', to: 'md' },
    ],
  },
  compare: {
    kind: 'compare',
    title: 'Comparing the options',
    options: [
      {
        title: 'SVG kit',
        subtitle: 'Local, zero dependencies',
        tone: 'success',
        points: [
          { mark: 'plus', text: 'Works offline' },
          { mark: 'plus', text: 'Any language out of the box' },
          { mark: 'plus', text: 'Reproducible' },
          { mark: 'minus', text: 'Needs a tool call' },
        ],
      },
      {
        title: 'Mermaid plugin',
        subtitle: 'Built in, but diagrams only',
        tone: 'neutral',
        points: [
          { mark: 'plus', text: 'Zero code' },
          { mark: 'minus', text: 'No cards or metrics' },
          { mark: 'minus', text: 'Per-block custom style' },
        ],
      },
    ],
  },
};

export const SAMPLES_ZH = {
  cards: {
    kind: 'cards',
    title: '发布就绪',
    subtitle: '最近一次运行概览',
    items: [
      { label: '自动化测试', value: '68/68', hint: '全部通过', tone: 'success' },
      { label: '覆盖率', value: '84%', hint: '本周 +6%', tone: 'info' },
      { label: '未解决缺陷', value: '3', hint: '1 个阻塞', tone: 'warning' },
      { label: '构建时间', value: '2:14', hint: '此前 3:01', tone: 'neutral' },
    ],
  },
  checklist: {
    kind: 'checklist',
    title: '迁移计划',
    items: [
      { label: '审计现有服务', detail: '已通过', status: 'done' },
      { label: '设计新架构', detail: '初步通过', status: 'active' },
      { label: '数据迁移', detail: '已部署，待评审', status: 'pending' },
    ],
    progress: { value: 0.72, label: '已完成 5/7 个阶段', tone: 'success' },
    footer: { left: 'UX-01', badge: '等待验收', tone: 'warning' },
  },
  hero: {
    kind: 'hero',
    heading: 'MIGRATION-01 — 运行观察',
    value: '59 小时 39 分',
    label: '距观察窗口结束',
    progress: 0.4,
    progressLeft: '12月23日 01:20',
    progressRight: '12月26日 01:20',
    footnote: '莫斯科时间。计时结束并不代表自动验收成功。',
  },
  bars: {
    kind: 'bars',
    title: '项目结果',
    subtitle: '7/7 个阶段已完成',
    items: [
      { label: 'Gunsmith', value: 49, tone: 'info' },
      { label: 'PUBLISH-02', value: 56, tone: 'info' },
      { label: 'PUBLISH-04', value: 66, tone: 'info' },
      { label: 'PUBLISH-06', value: 68, tone: 'info' },
      { label: 'v0.1.1', value: 70, tone: 'success' },
    ],
  },
  timeline: {
    kind: 'timeline',
    title: '请求的处理流程',
    items: [
      { date: '第 1 步', title: '用户发送消息', detail: '文本和附件进入会话', status: 'done' },
      { date: '第 2 步', title: '模型规划回复', detail: '判断是否需要图示', status: 'done' },
      { date: '第 3 步', title: '调用 visual 工具', detail: 'SVG 工具包生成图片', status: 'active' },
      { date: '第 4 步', title: '图片显示在聊天中', detail: '指向本地 SVG 的 Markdown 链接', status: 'pending' },
    ],
  },
  flow: {
    kind: 'flow',
    title: '订单处理流程',
    nodes: [
      { id: 'a', label: '下单', detail: '网站表单', tone: 'info' },
      { id: 'b', label: '校验', detail: '校验与反欺诈', tone: 'info' },
      { id: 'c', label: '支付', detail: '收单', tone: 'accent' },
      { id: 'd', label: '装配', detail: '仓库', tone: 'accent' },
      { id: 'e', label: '配送', detail: '快递', tone: 'success' },
    ],
  },
  flowHorizontal: {
    kind: 'flow',
    title: '验证假设',
    nodes: [
      { id: '1', label: '想法', tone: 'info' },
      { id: '2', label: '原型', tone: 'accent' },
      { id: '3', label: '指标', tone: 'warning' },
      { id: '4', label: '发布', tone: 'success' },
    ],
    edges: [
      { from: '1', to: '2' },
      { from: '2', to: '3', label: '2 周' },
      { from: '3', to: '4', label: '若增长' },
    ],
  },
  architecture: {
    kind: 'architecture',
    title: '可视化生成架构',
    columns: [
      {
        title: '模型',
        items: [{ id: 'spec', label: 'JSON 规格', detail: '类型、数据、标签', status: 'info' }],
      },
      {
        title: 'DSH 插件',
        items: [
          { id: 'tool', label: 'visual 工具', detail: '校验与主题选择', status: 'info' },
          { id: 'kit', label: 'SVG 工具包', detail: '8 种可视化', status: 'success' },
          { id: 'store', label: '存储', detail: '~/.dsh/visuals/*.svg', status: 'success' },
        ],
      },
      {
        title: '聊天',
        items: [{ id: 'md', label: 'Markdown 图片', detail: '![...](<file.svg>)', status: 'success' }],
      },
    ],
    links: [
      { from: 'spec', to: 'tool' },
      { from: 'tool', to: 'kit' },
      { from: 'kit', to: 'store' },
      { from: 'store', to: 'md' },
    ],
  },
  compare: {
    kind: 'compare',
    title: '方案对比',
    options: [
      {
        title: 'SVG 工具包',
        subtitle: '本地运行，零依赖',
        tone: 'success',
        points: [
          { mark: 'plus', text: '离线可用' },
          { mark: 'plus', text: '原生支持中英俄文' },
          { mark: 'plus', text: '可复现' },
          { mark: 'minus', text: '需要工具调用' },
        ],
      },
      {
        title: 'Mermaid 插件',
        subtitle: '开箱即用，仅支持图表',
        tone: 'neutral',
        points: [
          { mark: 'plus', text: '零代码' },
          { mark: 'minus', text: '不支持卡片和指标' },
          { mark: 'minus', text: '每个块样式不统一' },
        ],
      },
    ],
  },
};
