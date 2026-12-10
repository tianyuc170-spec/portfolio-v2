import { getMediaUrl } from '../lib/media.ts'

export type CategoryId =
  | 'brand'
  | 'poster'
  | 'culture'
  | 'ecommerce'
  | 'interior'

export interface Category {
  id: CategoryId
  code: string
  dir: string
  titleZh: string
  titleEn: string
  navLabel: string
  count: number
  formats: string[]
  summary: string
  deliverables: string[]
  standards: string[]
}

export interface Work {
  id: string
  categoryId: CategoryId
  title: string
  subtitle: string
  client: string
  year: number
  spec: string
  tags: string[]
  palette: string[]
  description: string
  src: string
  width: number
  height: number
  aspectRatio: number
  isLongScroll: boolean
  featured: boolean
  alt: string
}

export const LONG_SCROLL_RATIO = 0.5

export const categories: Category[] = [
  {
    id: 'brand',
    code: '01',
    dir: '01-brand-vi',
    titleZh: '品牌识别 & VI',
    titleEn: 'BRAND IDENTITY & VI',
    navLabel: '品牌',
    count: 6,
    formats: ['AI', 'CDR', 'EPS', 'PDF', 'PNG'],
    summary:
      '涵盖品牌标志创意、定制字体与全套视觉规范，以统一的设计语言建立高辨识度品牌形象。',
    deliverables: ['品牌 Logo', 'VI 视觉手册', '字体与配色', '实景样机提案'],
    standards: [
      'AI / CDR / EPS 标准矢量源文件（全文字转曲与网格制图规范）',
      '标准色 CMYK / RGB / Pantone 专色色值对照表',
      '特种纸名片、信封、画册等烫金 / 击凸 / 压纹印前工艺规范',
      '高定 3D 实景材质样机效果图提案',
    ],
  },
  {
    id: 'poster',
    code: '02',
    dir: '02-poster-visual',
    titleZh: '商业海报 & 视觉物料',
    titleEn: 'KEY VISUAL & PRINT',
    navLabel: '海报',
    count: 3,
    formats: ['PSD', 'AI', 'PDF', 'CMYK 300DPI'],
    summary:
      '覆盖品牌主视觉（KV）、节点营销海报及画册折页，兼顾线上社媒传播与线下印刷质感。',
    deliverables: ['主视觉 KV', '营销海报', '新媒体延展', '折页与画册'],
    standards: [
      '印刷级 CMYK 300DPI 源文件（含 3mm 标准裁切出血位）',
      '图层清晰分组的可编辑分层 PSD / AI 源文件',
      '小红书 / 微信朋友圈 / 门店灯箱多尺寸无损延展适配',
      '印前四色黑、叠印与字体嵌入预检核对',
    ],
  },
  {
    id: 'culture',
    code: '03',
    dir: '03-spatial-exhibition',
    titleZh: '空间文化墙 & 展陈',
    titleEn: 'CULTURAL WALL & EXHIBITION',
    navLabel: '空间',
    count: 3,
    formats: ['CDR', 'AI', 'DXF', 'PDF'],
    summary:
      '专注企业形象墙、展厅导视与主题文化墙设计，结合立体材质与空间尺度实现精准落地。',
    deliverables: ['企业形象墙', '展厅导视', '材质与工艺', '实景效果图'],
    standards: [
      '1:1 或 1:10 精准施工尺寸 CDR / AI 矢量排版源文件',
      '亚克力水晶字、PVC 雕刻、拉丝不锈钢与金属腐蚀工艺标注单',
      '结合现场照片的 1:1 透视实景材质合成效果图',
      '雕刻机直读闭合路径与分色图层规范',
    ],
  },
  {
    id: 'ecommerce',
    code: '04',
    dir: '04-ecommerce',
    titleZh: '电商视觉 & 详情页',
    titleEn: 'E-COMMERCE & PRODUCT',
    navLabel: '电商',
    count: 12,
    formats: ['PSD', 'PNG', 'WEBP', 'JPG'],
    summary:
      '打造全平台高点击主图、产品光影精修与沉浸式详情页，用清晰卖点逻辑提升转化表现。',
    deliverables: ['高点击主图', '产品精修合成', '长图详情页', '多平台适配'],
    standards: [
      '800×800 / 3:4 高点击率主图、直通车图与纯白底精修图',
      '产品 3D 质感重塑、光影精修与高品质生活方式场景合成',
      '790px / 750px 零缝隙切片长图详情页与可改字分层 PSD',
      '亚马逊 Listing / Premium A+ 与拼多多 / 天猫 / 京东 / 抖音 / 小红书多端视觉规范适配',
    ],
  },
  {
    id: 'interior',
    code: '05',
    dir: '05-interior',
    titleZh: '室内设计 & 空间效果',
    titleEn: 'INTERIOR DESIGN & SPACE',
    navLabel: '室内',
    count: 1,
    formats: ['3DS MAX', 'CAD', 'SKP', 'PSD', 'PDF'],
    summary:
      '涵盖住宅与商业空间规划、三维写实效果图渲染及材质灯光氛围营造，兼顾空间美学与施工落地。',
    deliverables: ['空间布局规划', '3D 写实效果图', '材质与灯光表现', 'CAD 施工图规范'],
    standards: [
      '高写实 3ds Max / V-Ray / Corona 室内空间光影渲染效果图',
      'CAD 平面布局图、立面施工图、天花灯位与节点大样图规范',
      '主材样板（木饰面、岩板、金属、软装布艺）与色温灯光搭配清单',
      '商业店铺、办公空间与住宅全屋定制尺度复核与落地指导',
    ],
  },
]

const categoryById = new Map<CategoryId, Category>(categories.map((c) => [c.id, c]))

type WorkInput = Omit<Work, 'src' | 'isLongScroll' | 'alt'> & {
  file?: string
}

function defineWork(input: WorkInput): Work {
  const category = categoryById.get(input.categoryId)
  if (!category) {
    throw new Error(`Unknown categoryId: ${input.categoryId}`)
  }
  const file = input.file ?? `${input.id}.webp`
  return {
    id: input.id,
    categoryId: input.categoryId,
    title: input.title,
    subtitle: input.subtitle,
    client: input.client,
    year: input.year,
    spec: input.spec,
    tags: input.tags,
    palette: input.palette,
    description: input.description,
    src: getMediaUrl(`media/${category.dir}/${file}`),
    width: input.width,
    height: input.height,
    aspectRatio: input.aspectRatio,
    isLongScroll: input.aspectRatio < LONG_SCROLL_RATIO,
    featured: input.featured,
    alt: input.title,
  }
}

export const works: Work[] = [
  // 01 · 品牌识别 & VI (6 张)
  defineWork({
    id: 'brand-corporate-vi-system',
    categoryId: 'brand',
    title: '企业品牌全案 VI 视觉识别系统 · 3D 实景样机提案',
    subtitle: 'Corporate Brand Identity & VI System · 3D Stationery Mockup',
    client: '企业品牌全案定制',
    year: 2026,
    spec: '16:9 3D 样机提案 / 名片 + VI 手册 + 办公物料 + 周边延展',
    width: 5504,
    height: 3072,
    aspectRatio: 1.7917,
    tags: ['VI 视觉手册', '实景样机提案', '品牌 Logo'],
    palette: ['#B2B5BF', '#9FA5B0', '#D2D3DA', '#77808C'],
    description:
      '将几何菱形与金色环绕光轨标志系统化延展至企业全套办公与商务物料，涵盖特种黑卡/白卡名片、VI 视觉规范手册、信封信纸、手提袋、精装笔记本、员工工牌、陶瓷马克杯及帆布袋，在黑白石材阶梯光影中呈现高度统一的商业品牌质感。',
    featured: true,
  }),
  defineWork({
    id: 'tianyuc-logo-seal',
    categoryId: 'brand',
    title: 'TIANYUC · 现代构成主义印章标志',
    subtitle: 'Constructivist Seal Monogram (TYC)',
    client: 'TIANYUC DESIGN',
    year: 2026,
    spec: '1:1 品牌印记 / 45°斜切几何构成',
    width: 4096,
    height: 4096,
    aspectRatio: 1.0,
    tags: ['品牌 Logo', '字体与配色', '实景样机提案'],
    palette: ['#9FA7B3', '#9BA4B0', '#B9BEC5', '#8E9BAA'],
    description:
      '汲取东方方印的轮廓边界与现代构成主义的 45° 斜切分割，将 T、Y、C 融于一方几何印章之中，兼具国际现代感与东方人文气韵。',
    featured: false,
  }),
  defineWork({
    id: 'tianyuc-brand-mockup',
    categoryId: 'brand',
    title: 'TIANYUC · 特种纸名片与皮质画册 VI 样机',
    subtitle: 'Luxury Stationery & Blind-Deboss Portfolio Mockup',
    client: 'TIANYUC DESIGN Studio',
    year: 2026,
    spec: '特种黑卡烫哑金 / 350g 艺术棉纸 / 皮质压印画册',
    width: 1264,
    height: 848,
    aspectRatio: 1.4906,
    tags: ['实景样机提案', 'VI 视觉手册', '品牌 Logo'],
    palette: ['#E4E1D7', '#292824', '#5E564B', '#C6BAA7'],
    description:
      '将环形光学快门标识与定制衬线字体落地于黑金/白金双色特种棉纸名片及皮质盲压画册封面，在自然窗影与洞石肌理衬托下呈现沉稳高定的触感质感。',
    featured: false,
  }),
  defineWork({
    id: 'tianyuc-logo-isometric',
    categoryId: 'brand',
    title: 'TIANYUC · 等轴空间取景框几何标志',
    subtitle: 'Isometric Viewfinder Monogram (TYC)',
    client: 'TIANYUC DESIGN',
    year: 2026,
    spec: '1:1 品牌符号 / 字母 T·Y·C 空间负空间构成',
    width: 2880,
    height: 2880,
    aspectRatio: 1.0,
    tags: ['品牌 Logo', '字体与配色', '实景样机提案'],
    palette: ['#797E88', '#B2B3B9', '#8B909A', '#6E635D'],
    description:
      '将品牌首字母 T、Y、C 整合进三维等轴立方体结构中，外围四角嵌入相机取景框对焦线，在远山云海的自然意境背板下展现出理性建筑感与影像张力。',
    featured: false,
  }),
  defineWork({
    id: 'tianyuc-logo-prism',
    categoryId: 'brand',
    title: 'TIANYUC · 新东方几何棱镜快门标志',
    subtitle: 'Neo-Oriental Prism Shutter Identity',
    client: 'TIANYUC DESIGN',
    year: 2026,
    spec: '4:3 品牌提案 / 菱形快门折线 + 朱砂点睛',
    width: 1200,
    height: 896,
    aspectRatio: 1.3393,
    tags: ['品牌 Logo', '字体与配色', 'VI 视觉手册'],
    palette: ['#FFFFFF', '#8D8C8C', '#EBEBEB', '#FFFFFE'],
    description:
      '以旋转 45° 的菱形窗格重构相机快门叶片，右上角点缀一抹东方朱砂红圆点，如同摄影红点标识与传统印泥的巧妙呼应。',
    featured: false,
  }),
  defineWork({
    id: 'tianyuc-logo-script',
    categoryId: 'brand',
    title: 'TIANYUC · 环形快门光圈手写签名标志',
    subtitle: 'Aperture Ring & Bespoke Calligraphic Logotype',
    client: 'TIANYUC DESIGN',
    year: 2026,
    spec: '4:3 品牌提案 / 极细几何光圈 + 连笔手写体',
    width: 1200,
    height: 896,
    aspectRatio: 1.3393,
    tags: ['品牌 Logo', '字体与配色', 'VI 视觉手册'],
    palette: ['#FFFFFF', '#A5A6A7', '#E9EAEA', '#FBFBFB'],
    description:
      '上方为精密旋转的环形镜头光圈与香槟金焦点，下方配以流畅洒脱的定制英文手写签名体，传递独立摄影师与设计师兼具理性精密与感性温度的创作态度。',
    featured: false,
  }),

  // 02 · 商业海报 & 视觉物料 (3 张)
  defineWork({
    id: 'muse-skin-lab',
    categoryId: 'poster',
    title: 'MUSE SKIN LAB · 透亮水光肌高定视觉海报',
    subtitle: 'Glass Skin Ritual · 轻奢皮肤管理主视觉',
    client: 'MUSE SKIN LAB (Seoul)',
    year: 2026,
    spec: '2:3 竖版商业海报 / 院线灯箱 & 社媒宣发',
    width: 2352,
    height: 3520,
    aspectRatio: 0.6682,
    tags: ['主视觉 KV', '营销海报', '新媒体延展'],
    palette: ['#ACA1A0', '#DDE4ED', '#C5C2C8', '#727074'],
    description:
      '针对高端院线级皮肤管理品牌打造的主推视觉。利用高透冰晶的焦散折射光斑与通透水光肌理形成视觉通感，搭配高对比现代衬线标题与克制的负空间留白，打破传统美业促销海报的廉价感。',
    featured: true,
  }),
  defineWork({
    id: 'luna-nail-galaxy',
    categoryId: 'poster',
    title: 'LUNA NAIL · 指尖星河液态银芭蕾美甲海报',
    subtitle: 'New Collection · 暗调星芒美业商业海报',
    client: 'LUNA NAIL STUDIO',
    year: 2026,
    spec: '3:4 竖版海报 / 银箔立体字效 + 星轨光效',
    width: 896,
    height: 1200,
    aspectRatio: 0.7467,
    tags: ['主视觉 KV', '营销海报', '新媒体延展'],
    palette: ['#352C32', '#D8BDB7', '#AB8D87', '#665252'],
    description:
      '以深邃碳灰暗调烘托指尖液态银猫眼与丝带水晶球的高光质感，主标题采用微弧金属拉丝光泽，配合环绕星轨线条与底部高辨识度价格锚点，实现高审美与商业引流转化的平衡。',
    featured: true,
  }),
  defineWork({
    id: 'luna-nail-glassy',
    categoryId: 'poster',
    title: 'LUNA NAIL · 指尖微光冰透玻璃珠猫眼海报',
    subtitle: 'Glassy Cat-Eye · 春夏新色上市宣发',
    client: 'LUNA NAIL STUDIO',
    year: 2026,
    spec: '3:4 竖版海报 / 奶油暖调 + 冰晶水波纹台面',
    width: 896,
    height: 1200,
    aspectRatio: 0.7467,
    tags: ['营销海报', '新媒体延展', '折页与画册'],
    palette: ['#DFD3CA', '#F3EFE8', '#E9E1D9', '#B59E92'],
    description:
      '采用温润奶油米灰调与冰透亚克力水波纹砖作为视觉底座，突出玻璃珠猫眼的清透光泽；底部采用磨砂玻璃信息栏清晰梳理新客体验价与三大核心服务卖点。',
    featured: false,
  }),

  // 03 · 空间文化墙 & 展陈 (3 张)
  defineWork({
    id: 'culture-party-building-3d',
    categoryId: 'culture',
    title: '「不忘初心 牢记使命」党建文化墙 · 3D 空间实景效果图',
    subtitle: 'Party Building Cultural Wall · 3D Architectural Visualization',
    client: '政企单位 / 党建展厅空间',
    year: 2026,
    spec: '16:9 3D 空间渲染 / 流线双色造型 + 亚克力精密背发光字',
    width: 5504,
    height: 3072,
    aspectRatio: 1.7917,
    tags: ['企业形象墙', '实景效果图', '材质与工艺'],
    palette: ['#B9A99E', '#AE9B91', '#7D3533', '#C9B9AD'],
    description:
      '采用流线型故宫红与深绛红双层波浪造型打造庄重而不失现代感的党建主视觉墙，主标题采用亚克力精密背发光立体字工艺；右侧衔接四联悬浮灯箱展板，融入祥云、麦穗与红飘带立体浮雕构件，兼具 3D 空间光影表现与 1:1 施工落地精度。',
    featured: true,
  }),
  defineWork({
    id: 'culture-community-wall-3d',
    categoryId: 'culture',
    title: '「邻里和睦 共建美好家园」社区文化墙 · 3D 空间效果图',
    subtitle: 'Community Cultural Wall · Warm Wood & Modular 3D Display',
    client: '社区党群服务中心 / 公共空间',
    year: 2026,
    spec: '16:9 3D 空间渲染 / 原木格栅 + 暖橙森绿异形立体模块',
    width: 5504,
    height: 3072,
    aspectRatio: 1.7917,
    tags: ['企业形象墙', '展厅导视', '实景效果图'],
    palette: ['#A27C53', '#C29E73', '#E7C89B', '#674724'],
    description:
      '围绕『文明新风、志愿同行、邻里互助、绿色生活』四大社区主题，打破传统平面展板形式，采用圆角半弧立体错落模块搭配原木格栅、暖阳洗墙灯与底部实木绿植花箱，营造亲和力十足的社区公共文化空间。',
    featured: true,
  }),
  defineWork({
    id: 'school-party-culture-wall',
    categoryId: 'culture',
    title: '为党育人 为国育才 · 校园党建文化墙展板',
    subtitle: '“四有”好老师主题空间文化展陈设计',
    client: '教育院校 / 党建文化空间',
    year: 2026,
    spec: '4:3 巨幅墙面展陈 / 沉稳故宫红 + 拉丝香槟金立体字',
    width: 4800,
    height: 3584,
    aspectRatio: 1.3393,
    tags: ['企业形象墙', '材质与工艺', '实景效果图'],
    palette: ['#891F1B', '#5A1315', '#AD7361', '#7B1414'],
    description:
      '摒弃传统展板生硬拼凑的色块，采用沉稳故宫红与深绛红双层分区，主标题『为党育人 为国育才』以拉丝香槟金亚克力立体字呈现，辅以中式回纹窗格与四联立体卷轴，兼具庄重感与空间施工落地性。',
    featured: false,
  }),

  // 04 · 电商视觉 & 详情页 (12 张)
  defineWork({
    id: 'ecom-amazon-aura-dome-case',
    categoryId: 'ecommerce',
    title: 'Aura Dome 360° 氛围音响 · 亚马逊 Listing 与高级 A+ 全套视觉全案',
    subtitle:
      'Amazon Full-Funnel Visual System · 7-Image Gallery + Mobile & Desktop Premium A+',
    client: 'Aura Dome / 跨境声学消费电子',
    year: 2026,
    spec: '1464×7402 全案超长图 / 7 张 2000×2000 Listing 套图 + 7 模块桌面端高级 A+ (1464×600) + 7 模块移动端 A+ (600×450)',
    width: 1464,
    height: 7402,
    aspectRatio: 0.1978,
    tags: ['亚马逊 Listing', '高级 A+ 页面', '长图详情页', '3C 声学电商'],
    palette: ['#17191D', '#E0A957', '#F5F3EE', '#313640'],
    description:
      '面向欧美跨境市场的 360° 氛围蓝牙音箱亚马逊全套视觉全案。完整涵盖品牌色彩规范、7 张 2000×2000 高转化 Listing 主副图（纯白底主图、声学结构剖面、场景氛围与触控交互）、7 组 600×450 移动端高级 A+ 模块，以及 7 屏 1464×600 桌面端沉浸式高级 A+ 叙事页面，以暗调声学光影与暖木极简家居的明暗节奏兼顾品牌溢价与转化表现。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-pdd-ripple-speaker-case',
    categoryId: 'ecommerce',
    title: '声光水波纹蓝牙音箱 · 拼多多全套 11 张高转化主图与详情页',
    subtitle:
      'PDD Domestic E-Commerce Suite · 6 Conversion Hero Images + 5-Screen Detail Page',
    client: '3C 声学数码 / 国内平台电商全案',
    year: 2026,
    spec: '800×10135 全套 11 张超长图 / 6 张 800×800 高转化主图（营销首图置顶）+ 5 屏沉浸式详情页',
    width: 800,
    height: 10135,
    aspectRatio: 0.0789,
    tags: ['拼多多全套', '高点击主图', '长图详情页', '3C 声学电商'],
    palette: ['#181819', '#6C5D50', '#EBE8E1', '#BDB0A0'],
    description:
      '面向国内拼多多与主流综合电商平台打造的 360° 声光水波纹蓝牙音箱全套转化视觉方案。采用「主图 6 营销促转首图置顶」策略，集齐 6 张 800×800 主图套图（活动价锚点首图、声场旗舰、下沉低音、蓝牙 5.3 双模、背光触控工艺及纯白底合规图）与 5 屏沉浸式详情页（全向声场架构、精工材质拆解、暖白水波纹客厅光影、双模一触即控实景及完整产品规格包装清单），兼顾点击率与客单价说服力。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-provocativo-abyss-stand',
    categoryId: 'ecommerce',
    title: 'PROVOCATIVO CAVA · 起泡酒深渊镜发光陈列展架 3D 渲染',
    subtitle: 'Provocativo Cava Brut · Abyss Mirror LED Display Stand 3D Render',
    client: 'PROVOCATIVO 西班牙起泡酒品牌',
    year: 2026,
    spec: '1:1 商业 3D 渲染 / 深渊镜无限反射灯效 + 亚光黑金属底座',
    width: 4096,
    height: 4096,
    aspectRatio: 1.0,
    tags: ['产品精修合成', '高点击主图', '3D 渲染'],
    palette: ['#30211B', '#191110', '#070606', '#866C47'],
    description:
      '为西班牙起泡酒品牌 PROVOCATIVO 打造的终端吧台发光陈列展架 3D 渲染提案。圆形背板结合『深渊镜』光学无限反射结构与暖金 LED 灯带，精准勾勒品牌面具徽标与环形字标；底部亚光黑金属灯箱与镂空发光字相呼应，在暗调吧台环境中凸显翡翠绿玻璃瓶身与鎏金酒标的奢华质感。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-ipad-keyboard',
    categoryId: 'ecommerce',
    title: '平板磁吸妙控键盘 · 暖阳桌面数码场景视觉',
    subtitle: 'Tablet Magic Keyboard Warm Desk Lifestyle Visual',
    client: '3C 数码配件品牌',
    year: 2026,
    spec: '数码配件种草主图 / 暖阳景深摄影与屏幕 UI 精修',
    width: 1080,
    height: 1530,
    aspectRatio: 0.7059,
    tags: ['高点击主图', '数码配件电商', '多平台适配'],
    palette: ['#C7B1A2', '#855F43', '#AF896C', '#442C1C'],
    description:
      '结合午后暖阳木质办公桌与皮革桌垫的真实生活质感，突出磁吸悬浮支架的轻薄几何角度与背光键盘细节，兼具天猫主图转化与小红书种草调性。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-harman-speaker',
    categoryId: 'ecommerce',
    title: 'HARMAN KARDON 哈曼卡顿 · 水母蓝牙音箱暖阳场景主图',
    subtitle: 'Aura Studio Transparent Speaker Warm Home Lifestyle Visual',
    client: '哈曼卡顿 / 3C 声学数码',
    year: 2026,
    spec: '声学数码电商主视觉 / 烟熏玻璃折射 + 暖阳胡桃木实景合成',
    width: 1000,
    height: 599,
    aspectRatio: 1.6694,
    tags: ['高点击主图', '产品精修合成', '3C 声学电商'],
    palette: ['#DBCAB7', '#E7DACA', '#613F23', '#BDA384'],
    description:
      '以午后穿过白纱帘的柔和暖阳为环境光基调，在胡桃木餐边柜实景中精准还原烟熏玻璃穹顶通透反射、内部波纹暖光与织物音箱底座细节，打造兼具家居美学与高转化力的声学数码主图。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-ing-earbuds',
    categoryId: 'ecommerce',
    title: 'ING 无线降噪耳机 · 大漠落日场景渲染海报',
    subtitle: 'TWS Earbuds Sunset Dune Scene Rendering',
    client: 'ING 数码声学',
    year: 2026,
    spec: '3C 数码详情页首屏 / 珠光材质渲染 + 沙漠光影合成',
    width: 1000,
    height: 600,
    aspectRatio: 1.6667,
    tags: ['产品精修合成', '长图详情页', '多平台适配'],
    palette: ['#FAE1CC', '#8D5D3C', '#B68A6F', '#F2C8A5'],
    description:
      '打破传统数码产品冷硬的工业背景，以暖金大漠沙丘与落日余晖烘托耳机充电仓的温润珠光漆面与玫瑰金声学格栅细节。',
    featured: false,
  }),
  defineWork({
    id: 'ecom-cordless-drill',
    categoryId: 'ecommerce',
    title: '工业级无刷锂电钻 · 暖木工坊实景合成视觉',
    subtitle: 'Brushless Cordless Drill · Workshop Scene Rendering',
    client: '电动工具品牌',
    year: 2026,
    spec: '1:1 商业产品渲染 / 金属拉丝与橡胶纹理 + 木工坊自然光影',
    width: 722,
    height: 735,
    aspectRatio: 0.9823,
    tags: ['产品精修合成', '高点击主图', '3D 渲染'],
    palette: ['#D88A38', '#4F5359', '#C9A173', '#232428'],
    description:
      '以实木工作台、黄铜游标卡尺、木屑与洞洞板工具墙构建真实的匠人工坊氛围，精准刻画锂电钻深灰防滑握把、橘金功能按键与金属夹头的材质质感，兼顾工业力量感与电商转化视觉。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-rattan-lounge-chair',
    categoryId: 'ecommerce',
    title: '极简藤编亚麻单人椅 · 静谧居室氛围主图',
    subtitle: 'Woven Rattan & Linen Lounge Chair · Interior Lifestyle Visual',
    client: '家居软装品牌',
    year: 2026,
    spec: '4:5 家居电商视觉 / 天然藤编肌理 + 柔和窗影实景合成',
    width: 832,
    height: 1005,
    aspectRatio: 0.8279,
    tags: ['高点击主图', '家居软装电商', '多平台适配'],
    palette: ['#C7BFB5', '#968B7E', '#E3DDD5', '#5C5247'],
    description:
      '在极简奶油白壁炉线脚与浅灰编织圆毯的空间基调中，细腻还原手工藤编扶手、粗织亚麻坐垫及窗帘褶皱的漫反射光影，营造松弛高级的宅家阅读角种草氛围。',
    featured: false,
  }),
  defineWork({
    id: 'ecom-aesop-body-balm',
    categoryId: 'ecommerce',
    title: 'Aesop 伊索 · 橙香身体乳霜洞石光影海报',
    subtitle: 'Aesop Rejuvenate Body Balm · Travertine & Sunlight Visual',
    client: 'Aesop / 个护护肤电商',
    year: 2026,
    spec: '9:16 竖版种草视觉 / 琥珀玻璃折射 + 粗糙洞石台面光影',
    width: 720,
    height: 1280,
    aspectRatio: 0.5625,
    tags: ['产品精修合成', '新媒体延展', '个护美妆电商'],
    palette: ['#7A4322', '#B5A897', '#DFDBD2', '#2E2B27'],
    description:
      '以自然斑驳的粗粝洞石断面为陈列底座，配合墙面斜射的午后树影与微斜竹叶，凸显琥珀色玻璃瓶身的通透液体质感与极简纸质标签细节，强化天然植萃的有机品牌调性。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-bosch-coffee-maker',
    categoryId: 'ecommerce',
    title: 'BOSCH 博世 · 奶油风滴滤咖啡机晨间场景主图',
    subtitle: 'BOSCH Cream Drip Coffee Maker · Morning Kitchen Visual',
    client: 'BOSCH 博世家电',
    year: 2026,
    spec: '2:3 厨电种草主图 / 百叶窗晨光 + 大理石台面实景合成',
    width: 830,
    height: 1262,
    aspectRatio: 0.6577,
    tags: ['高点击主图', '产品精修合成', '小家电电商'],
    palette: ['#E6E2D3', '#242423', '#C9C9C7', '#6E462D'],
    description:
      '将奶白与哑黑拼色的滴滤咖啡机置于百叶窗洒落晨光的大理石吧台，结合玻璃壶内透亮的琥珀咖啡液与前景微虚绿植，以极简北欧生活感激发居家咖啡消费冲动。',
    featured: true,
  }),
  defineWork({
    id: 'ecom-niolife-tumbler',
    categoryId: 'ecommerce',
    title: 'NIO Life · 蔚来随行保温杯双色桌面生活视觉',
    subtitle: 'NIO Life Insulated Tumbler · Sunlit Table Lifestyle Visual',
    client: 'NIO Life 蔚来生活方式',
    year: 2026,
    spec: '数码生活好物主图 / 哑光磨砂漆面 + 暖阳餐桌静物摄影',
    width: 1080,
    height: 1537,
    aspectRatio: 0.7027,
    tags: ['高点击主图', '产品精修合成', '多平台适配'],
    palette: ['#F0BA8F', '#84B7CE', '#E3DFDA', '#4A433E'],
    description:
      '通过柔杏暖橙与晴空冰蓝两款配色一立一卧的错落构图，搭配翻开的书页、大理石圆桌与窗外朦胧绿意，精准呈现杯身细腻的磨砂触感与透明杯盖通透结构。',
    featured: false,
  }),
  defineWork({
    id: 'ecom-robot-vacuum',
    categoryId: 'ecommerce',
    title: '智能扫拖机器人 · 现代客厅实景合成效果图',
    subtitle: 'Smart Robot Vacuum Living Room CGI Integration',
    client: '智能家居品牌',
    year: 2026,
    spec: '家电电商详情主图 / 室内全局光照 + 清洁动态实景合成',
    width: 960,
    height: 540,
    aspectRatio: 1.7778,
    tags: ['产品精修合成', '长图详情页', '多平台适配'],
    palette: ['#9A856D', '#BAA489', '#E0D0BF', '#71593C'],
    description:
      '在现代侘寂风阳光客厅场景中精准匹配地面透视与环境反射，直观呈现扫拖机器人的激光导航模组、基站嵌入形态与地面清洁前后的动态对比。',
    featured: false,
  }),

  // 05 · 室内设计 & 空间效果 (1 张)
  defineWork({
    id: 'interior-minimalist-living-3d',
    categoryId: 'interior',
    title: '现代极简侘寂客厅 · 洞石木饰面 3D 空间效果图',
    subtitle: 'Modern Minimalist Living Room · 3D Architectural Visualization',
    client: '住宅空间 / 室内设计全案',
    year: 2026,
    spec: '16:9 写实 3D 空间渲染 / 天然洞石 + 胡桃木格栅 + 午后自然光影',
    width: 4897,
    height: 2754,
    aspectRatio: 1.7781,
    tags: ['3D 写实效果图', '材质与灯光表现', '空间布局规划'],
    palette: ['#B7A18A', '#957C64', '#5D4734', '#D9C9B6'],
    description:
      '以天然米白洞石护墙板搭配深胡桃木竖向格栅与隐藏式洗墙灯带，营造克制而温润的现代极简客厅氛围；地面结合粗织亚麻地毯、模块化米白布艺沙发、烟熏玻璃圆几与焦糖色鞍革单人椅，精准还原午后斜阳穿透落地窗的全局光照与材质肌理。',
    featured: true,
  }),
]

const worksByCategoryMap = new Map<CategoryId, Work[]>()
for (const c of categories) {
  worksByCategoryMap.set(
    c.id,
    works.filter((w) => w.categoryId === c.id),
  )
}

export function getCategory(id: CategoryId): Category {
  const category = categoryById.get(id)
  if (!category) {
    throw new Error(`Unknown categoryId: ${id}`)
  }
  return category
}

export function getWorksByCategory(id: CategoryId): Work[] {
  return worksByCategoryMap.get(id) ?? []
}

export const TOTAL_WORKS = works.length
