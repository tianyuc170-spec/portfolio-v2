# TIANYUC DESIGN · 作品集 V2 媒体资源与目录规范 (`SPEC.md`)

> 本文档定义 **portfolio-v2 (`E:\portfolio-v2`)** 的纯英文安全路径规范、6 大作品分类目录及全部 25 组作品映射清单。

## 1. 目录结构规范

- 项目根目录与所有静态资源目录及文件名均采用**纯英文小写 + 短横线（kebab-case）**，杜绝空格、`&` 与中文路径导致的 URL / Three.js `TextureLoader` / Vite 打包异常。
- 原始 WebP 源图已独立备份至项目外同级目录 `E:\作品集源图备份\`，不进入 Git 仓库。

```text
E:\portfolio-v2/
├── SPEC.md
├── package.json
└── public/
    └── media/
        ├── 01-brand-vi/   # 01 品牌识别 & VI (6 张)
        ├── 02-poster-visual/   # 02 商业海报 & 视觉物料 (9 张)
        ├── 03-spatial-exhibition/   # 03 空间文化墙 & 展陈 (3 张)
        ├── 04-ecommerce/   # 04 电商视觉 & 详情页 (5 张)
        ├── 05-interior/   # 05 室内设计 & 空间效果 (1 张)
        └── 06-packaging/   # 06 包装设计 & 印前工艺 (1 张)
```

## 2. 站点基础信息（继承自 V1）

- **品牌名称**：TIANYUC DESIGN
- **设计师**：陈天宇
- **定位标语**：摄影 · 品牌视觉 · 商业空间与电商全案设计
- **微信联系**：`z2728588294`
- **所在地 / 状态**：中国 · 商业视觉与品牌设计工作室｜档期开放 · 承接品牌全案 / 电商视觉 / 商业平面与空间落地

## 3. 作品 6 大分类目录与规范

| 编号 | Category ID | 磁盘目录名 | 中文展示名（用于 `works.ts`） | 英文展示名 | 图片数量 | 交付格式 |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 01 | `brand` | `01-brand-vi` | 品牌识别 & VI | BRAND IDENTITY & VI | 6 | AI · CDR · EPS · PDF · PNG |
| 02 | `poster` | `02-poster-visual` | 商业海报 & 视觉物料 | KEY VISUAL & PRINT | 9 | PSD · AI · PDF · CMYK 300DPI |
| 03 | `culture` | `03-spatial-exhibition` | 空间文化墙 & 展陈 | CULTURAL WALL & EXHIBITION | 3 | CDR · AI · DXF · PDF |
| 04 | `ecommerce` | `04-ecommerce` | 电商视觉 & 详情页 | E-COMMERCE & PRODUCT | 5 | PSD · PNG · WEBP · JPG |
| 05 | `interior` | `05-interior` | 室内设计 & 空间效果 | INTERIOR DESIGN & SPACE | 1 | 3DS MAX · CAD · SKP · PSD · PDF |
| 06 | `packaging` | `06-packaging` | 包装设计 & 印前工艺 | PACKAGING & PRINT | 1 | AI · PDF · Pantone · 3D |

### 01 · 品牌识别 & VI (`brand`)
- **资源路径**：`/media/01-brand-vi/`（磁盘：`public/media/01-brand-vi/`）
- **概述**：涵盖品牌标志创意、定制字体与全套视觉规范，以统一的设计语言建立高辨识度品牌形象。
- **核心交付**：品牌 Logo / VI 视觉手册 / 字体与配色 / 实景样机提案
- **工艺与交付标准**：AI / CDR / EPS 标准矢量源文件（全文字转曲与网格制图规范）；标准色 CMYK / RGB / Pantone 专色色值对照表；特种纸名片、信封、画册等烫金 / 击凸 / 压纹印前工艺规范；高定 3D 实景材质样机效果图提案

### 02 · 商业海报 & 视觉物料 (`poster`)
- **资源路径**：`/media/02-poster-visual/`（磁盘：`public/media/02-poster-visual/`）
- **概述**：覆盖品牌主视觉（KV）、节点营销海报及画册折页，兼顾线上社媒传播与线下印刷质感。
- **核心交付**：主视觉 KV / 营销海报 / 新媒体延展 / 折页与画册
- **工艺与交付标准**：印刷级 CMYK 300DPI 源文件（含 3mm 标准裁切出血位）；图层清晰分组的可编辑分层 PSD / AI 源文件；小红书 / 微信朋友圈 / 门店灯箱多尺寸无损延展适配；印前四色黑、叠印与字体嵌入预检核对

### 03 · 空间文化墙 & 展陈 (`culture`)
- **资源路径**：`/media/03-spatial-exhibition/`（磁盘：`public/media/03-spatial-exhibition/`）
- **概述**：专注企业形象墙、展厅导视与主题文化墙设计，结合立体材质与空间尺度实现精准落地。
- **核心交付**：企业形象墙 / 展厅导视 / 材质与工艺 / 实景效果图
- **工艺与交付标准**：1:1 或 1:10 精准施工尺寸 CDR / AI 矢量排版源文件；亚克力水晶字、PVC 雕刻、拉丝不锈钢与金属腐蚀工艺标注单；结合现场照片的 1:1 透视实景材质合成效果图；雕刻机直读闭合路径与分色图层规范

### 04 · 电商视觉 & 详情页 (`ecommerce`)
- **资源路径**：`/media/04-ecommerce/`（磁盘：`public/media/04-ecommerce/`）
- **概述**：打造全平台高点击主图、产品光影精修与沉浸式详情页，用清晰卖点逻辑提升转化表现。
- **核心交付**：高点击主图 / 产品精修合成 / 长图详情页 / 多平台适配
- **工艺与交付标准**：800×800 / 3:4 高点击率主图、直通车图与纯白底精修图；产品 3D 质感重塑、光影精修与高品质生活方式场景合成；790px / 750px 零缝隙切片长图详情页与可改字分层 PSD；天猫 / 淘宝 / 京东 / 抖音商城 / 小红书多端视觉规范适配

### 05 · 室内设计 & 空间效果 (`interior`)
- **资源路径**：`/media/05-interior/`（磁盘：`public/media/05-interior/`）
- **概述**：涵盖住宅与商业空间规划、三维写实效果图渲染及材质灯光氛围营造，兼顾空间美学与施工落地。
- **核心交付**：空间布局规划 / 3D 写实效果图 / 材质与灯光表现 / CAD 施工图规范
- **工艺与交付标准**：高写实 3ds Max / V-Ray / Corona 室内空间光影渲染效果图；CAD 平面布局图、立面施工图、天花灯位与节点大样图规范；主材样板（木饰面、岩板、金属、软装布艺）与色温灯光搭配清单；商业店铺、办公空间与住宅全屋定制尺度复核与落地指导

### 06 · 包装设计 & 印前工艺 (`packaging`)
- **资源路径**：`/media/06-packaging/`（磁盘：`public/media/06-packaging/`）
- **概述**：涵盖礼盒结构、产品贴标与精装画册视觉，精通刀版展开与特种纸工艺，确保成品零偏差。
- **核心交付**：礼盒与包装 / 刀版结构规范 / 特种纸与工艺 / 3D 渲染样机
- **工艺与交付标准**：标准包装刀版展开图、折线/裁切线与出血位精准分色图层；烫金 / 局部 UV / 击凸 / 压纹独立专色通道制作；高逼真 3D 礼盒与瓶贴多角度光影渲染样机；印前四色、专色叠印、条形码精度与低 DPI 预检报告

## 4. 全部 25 组作品文件映射清单

| 分类目录 | Web 引用路径 | Work ID | 作品标题 | 客户 / 场景 | 分辨率 | 体积 | 精选 | 原备份文件名 |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `01-brand-vi` | `/media/01-brand-vi/brand-corporate-vi-system.webp` | `brand-corporate-vi-system` | 企业品牌全案 VI 视觉识别系统 · 3D 实景样机提案 | 企业品牌全案定制 | 5504×3072 | 303.7 KB | 是 | `05_tianyuc_design_vi_v5.webp` |
| `01-brand-vi` | `/media/01-brand-vi/tianyuc-logo-seal.webp` | `tianyuc-logo-seal` | TIANYUC · 现代构成主义印章标志 | TIANYUC DESIGN | 4096×4096 | 89.0 KB | 否 | `grs_v9_orchestrator.webp` |
| `01-brand-vi` | `/media/01-brand-vi/tianyuc-brand-mockup.webp` | `tianyuc-brand-mockup` | TIANYUC · 特种纸名片与皮质画册 VI 样机 | TIANYUC DESIGN Studio | 1264×848 | 129.3 KB | 否 | `tianyuc_luxury_brand_mockup_1794992011866.webp` |
| `01-brand-vi` | `/media/01-brand-vi/tianyuc-logo-isometric.webp` | `tianyuc-logo-isometric` | TIANYUC · 等轴空间取景框几何标志 | TIANYUC DESIGN | 2880×2880 | 258.5 KB | 否 | `grs_v6_pro.webp` |
| `01-brand-vi` | `/media/01-brand-vi/tianyuc-logo-prism.webp` | `tianyuc-logo-prism` | TIANYUC · 新东方几何棱镜快门标志 | TIANYUC DESIGN | 1200×896 | 14.9 KB | 否 | `logo_concept_c_neo_oriental_prism_1794992460711.webp` |
| `01-brand-vi` | `/media/01-brand-vi/tianyuc-logo-script.webp` | `tianyuc-logo-script` | TIANYUC · 环形快门光圈手写签名标志 | TIANYUC DESIGN | 1200×896 | 17.8 KB | 否 | `logo_concept_a_final_1794992318724.webp` |
| `02-poster-visual` | `/media/02-poster-visual/poster-art-training-voucher.webp` | `poster-art-training-voucher` | 艺术培训 · 新中式青绿水墨烫金代金券（正背面） | 艺术培训中心 | 1773×1309 | 83.8 KB | 是 | `v1_final_both_sides.webp` |
| `02-poster-visual` | `/media/02-poster-visual/bbq-menu-dark-a.webp` | `bbq-menu-dark-a` | 小杨烧烤 · 国潮黑金餐饮点菜单（A面 · 烤肉蔬食篇） | 小杨烧烤 · 餐饮连锁门店 | 5056×3392 | 707.1 KB | 是 | `11.webp` |
| `02-poster-visual` | `/media/02-poster-visual/bbq-menu-dark-b.webp` | `bbq-menu-dark-b` | 小杨烧烤 · 国潮黑金餐饮点菜单（B面 · 龙虾热菜与酒水篇） | 小杨烧烤 · 餐饮连锁门店 | 5056×3392 | 741.8 KB | 是 | `12.webp` |
| `02-poster-visual` | `/media/02-poster-visual/bbq-menu-light-a.webp` | `bbq-menu-light-a` | 小杨烧烤 · 宣纸米金雅致点菜单（A面 · 烤肉蔬食篇） | 小杨烧烤 · 餐饮连锁门店 | 3520×2352 | 797.8 KB | 是 | `shaokao21.webp` |
| `02-poster-visual` | `/media/02-poster-visual/bbq-menu-light-b.webp` | `bbq-menu-light-b` | 小杨烧烤 · 宣纸米金雅致点菜单（B面 · 龙虾热菜与酒水篇） | 小杨烧烤 · 餐饮连锁门店 | 5056×3392 | 812.1 KB | 是 | `shaokao22.webp` |
| `02-poster-visual` | `/media/02-poster-visual/muse-skin-lab.webp` | `muse-skin-lab` | MUSE SKIN LAB · 透亮水光肌高定视觉海报 | MUSE SKIN LAB (Seoul) | 2352×3520 | 398.4 KB | 是 | `美容.webp` |
| `02-poster-visual` | `/media/02-poster-visual/luna-nail-galaxy.webp` | `luna-nail-galaxy` | LUNA NAIL · 指尖星河液态银芭蕾美甲海报 | LUNA NAIL STUDIO | 896×1200 | 63.4 KB | 是 | `luna_nail_ballet_cateye_poster_1795151017055.webp` |
| `02-poster-visual` | `/media/02-poster-visual/luna-nail-glassy.webp` | `luna-nail-glassy` | LUNA NAIL · 指尖微光冰透玻璃珠猫眼海报 | LUNA NAIL STUDIO | 896×1200 | 56.0 KB | 否 | `01_nail_cat_eye_poster_1795150634736.webp` |
| `02-poster-visual` | `/media/02-poster-visual/study-method-infographic.webp` | `study-method-infographic` | 高效学习五关进阶闭环 · 视觉导图海报 | 教育科普 / 新媒体视觉专栏 | 896×1200 | 102.6 KB | 否 | `study_method_level_map_poster_1795156806012.webp` |
| `03-spatial-exhibition` | `/media/03-spatial-exhibition/culture-party-building-3d.webp` | `culture-party-building-3d` | 「不忘初心 牢记使命」党建文化墙 · 3D 空间实景效果图 | 政企单位 / 党建展厅空间 | 5504×3072 | 243.1 KB | 是 | `01_party_building_culture_v2.webp` |
| `03-spatial-exhibition` | `/media/03-spatial-exhibition/culture-community-wall-3d.webp` | `culture-community-wall-3d` | 「邻里和睦 共建美好家园」社区文化墙 · 3D 空间效果图 | 社区党群服务中心 / 公共空间 | 5504×3072 | 781.3 KB | 是 | `03_community_culture_wall.webp` |
| `03-spatial-exhibition` | `/media/03-spatial-exhibition/school-party-culture-wall.webp` | `school-party-culture-wall` | 为党育人 为国育才 · 校园党建文化墙展板 | 教育院校 / 党建文化空间 | 4800×3584 | 341.7 KB | 否 | `school_board_v2_flat.webp` |
| `04-ecommerce` | `/media/04-ecommerce/ecom-provocativo-abyss-stand.webp` | `ecom-provocativo-abyss-stand` | PROVOCATIVO CAVA · 起泡酒深渊镜发光陈列展架 3D 渲染 | PROVOCATIVO 西班牙起泡酒品牌 | 4096×4096 | 310.1 KB | 是 | `provocativo-abyss-stand-v4.webp` |
| `04-ecommerce` | `/media/04-ecommerce/ecom-ipad-keyboard.webp` | `ecom-ipad-keyboard` | 平板磁吸妙控键盘 · 暖阳桌面数码场景视觉 | 3C 数码配件品牌 | 1080×1530 | 77.2 KB | 是 | `ab4b9f006db9f931315a53bbe14f21e3.webp` |
| `04-ecommerce` | `/media/04-ecommerce/ecom-harman-speaker.webp` | `ecom-harman-speaker` | HARMAN KARDON 哈曼卡顿 · 水母蓝牙音箱暖阳场景主图 | 哈曼卡顿 / 3C 声学数码 | 1000×599 | 31.2 KB | 是 | `e99927e11d2aa86aef908c41701ea0a9.webp` |
| `04-ecommerce` | `/media/04-ecommerce/ecom-ing-earbuds.webp` | `ecom-ing-earbuds` | ING 无线降噪耳机 · 大漠落日场景渲染海报 | ING 数码声学 | 1000×600 | 49.2 KB | 否 | `e8b0200a58878d7f1a21d7cf25b846cd.webp` |
| `04-ecommerce` | `/media/04-ecommerce/ecom-robot-vacuum.webp` | `ecom-robot-vacuum` | 智能扫拖机器人 · 现代客厅实景合成效果图 | 智能家居品牌 | 960×540 | 84.2 KB | 否 | `e66566935dcb53ce45eb94293fb634d5.webp` |
| `05-interior` | `/media/05-interior/interior-minimalist-living-3d.webp` | `interior-minimalist-living-3d` | 现代极简侘寂客厅 · 洞石木饰面 3D 空间效果图 | 住宅空间 / 室内设计全案 | 4897×2754 | 672.9 KB | 是 | `modern_minimalist_furniture_3d_bananapro.webp` |
| `06-packaging` | `/media/06-packaging/packaging-huashidi-tableware.webp` | `packaging-huashidi-tableware` | HUASHIDI 华诗迪 · 陶瓷餐具套装礼盒刀版包装 | HUASHIDI 华诗迪陶瓷（广东汕头） | 4096×2940 | 174.4 KB | 是 | `华诗迪陶瓷餐具包装_预览图.webp` |

## 5. 作品详细元数据（供 `src/data/works.ts` 生成参考）

### `brand-corporate-vi-system` — 企业品牌全案 VI 视觉识别系统 · 3D 实景样机提案
- **Web 路径**：`/media/01-brand-vi/brand-corporate-vi-system.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Corporate Brand Identity & VI System · 3D Stationery Mockup
- **客户 / 年份**：企业品牌全案定制 · 2026
- **规格说明**：16:9 3D 样机提案 / 名片 + VI 手册 + 办公物料 + 周边延展
- **尺寸 / 比例**：5504×3072（aspectRatio: `1.7917`）
- **标签**：VI 视觉手册 / 实景样机提案 / 品牌 Logo
- **主色板**：`#B2B5BF, #9FA5B0, #D2D3DA, #77808C`
- **说明**：将几何菱形与金色环绕光轨标志系统化延展至企业全套办公与商务物料，涵盖特种黑卡/白卡名片、VI 视觉规范手册、信封信纸、手提袋、精装笔记本、员工工牌、陶瓷马克杯及帆布袋，在黑白石材阶梯光影中呈现高度统一的商业品牌质感。

### `tianyuc-logo-seal` — TIANYUC · 现代构成主义印章标志
- **Web 路径**：`/media/01-brand-vi/tianyuc-logo-seal.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Constructivist Seal Monogram (TYC)
- **客户 / 年份**：TIANYUC DESIGN · 2026
- **规格说明**：1:1 品牌印记 / 45°斜切几何构成
- **尺寸 / 比例**：4096×4096（aspectRatio: `1.0`）
- **标签**：品牌 Logo / 字体与配色 / 实景样机提案
- **主色板**：`#9FA7B3, #9BA4B0, #B9BEC5, #8E9BAA`
- **说明**：汲取东方方印的轮廓边界与现代构成主义的 45° 斜切分割，将 T、Y、C 融于一方几何印章之中，兼具国际现代感与东方人文气韵。

### `tianyuc-brand-mockup` — TIANYUC · 特种纸名片与皮质画册 VI 样机
- **Web 路径**：`/media/01-brand-vi/tianyuc-brand-mockup.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Luxury Stationery & Blind-Deboss Portfolio Mockup
- **客户 / 年份**：TIANYUC DESIGN Studio · 2026
- **规格说明**：特种黑卡烫哑金 / 350g 艺术棉纸 / 皮质压印画册
- **尺寸 / 比例**：1264×848（aspectRatio: `1.4906`）
- **标签**：实景样机提案 / VI 视觉手册 / 品牌 Logo
- **主色板**：`#E4E1D7, #292824, #5E564B, #C6BAA7`
- **说明**：将环形光学快门标识与定制衬线字体落地于黑金/白金双色特种棉纸名片及皮质盲压画册封面，在自然窗影与洞石肌理衬托下呈现沉稳高定的触感质感。

### `tianyuc-logo-isometric` — TIANYUC · 等轴空间取景框几何标志
- **Web 路径**：`/media/01-brand-vi/tianyuc-logo-isometric.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Isometric Viewfinder Monogram (TYC)
- **客户 / 年份**：TIANYUC DESIGN · 2026
- **规格说明**：1:1 品牌符号 / 字母 T·Y·C 空间负空间构成
- **尺寸 / 比例**：2880×2880（aspectRatio: `1.0`）
- **标签**：品牌 Logo / 字体与配色 / 实景样机提案
- **主色板**：`#797E88, #B2B3B9, #8B909A, #6E635D`
- **说明**：将品牌首字母 T、Y、C 整合进三维等轴立方体结构中，外围四角嵌入相机取景框对焦线，在远山云海的自然意境背板下展现出理性建筑感与影像张力。

### `tianyuc-logo-prism` — TIANYUC · 新东方几何棱镜快门标志
- **Web 路径**：`/media/01-brand-vi/tianyuc-logo-prism.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Neo-Oriental Prism Shutter Identity
- **客户 / 年份**：TIANYUC DESIGN · 2026
- **规格说明**：4:3 品牌提案 / 菱形快门折线 + 朱砂点睛
- **尺寸 / 比例**：1200×896（aspectRatio: `1.3393`）
- **标签**：品牌 Logo / 字体与配色 / VI 视觉手册
- **主色板**：`#FFFFFF, #8D8C8C, #EBEBEB, #FFFFFE`
- **说明**：以旋转 45° 的菱形窗格重构相机快门叶片，右上角点缀一抹东方朱砂红圆点，如同摄影红点标识与传统印泥的巧妙呼应。

### `tianyuc-logo-script` — TIANYUC · 环形快门光圈手写签名标志
- **Web 路径**：`/media/01-brand-vi/tianyuc-logo-script.webp`
- **分类**：`brand`（01 品牌识别 & VI）
- **副标题**：Aperture Ring & Bespoke Calligraphic Logotype
- **客户 / 年份**：TIANYUC DESIGN · 2026
- **规格说明**：4:3 品牌提案 / 极细几何光圈 + 连笔手写体
- **尺寸 / 比例**：1200×896（aspectRatio: `1.3393`）
- **标签**：品牌 Logo / 字体与配色 / VI 视觉手册
- **主色板**：`#FFFFFF, #A5A6A7, #E9EAEA, #FBFBFB`
- **说明**：上方为精密旋转的环形镜头光圈与香槟金焦点，下方配以流畅洒脱的定制英文手写签名体，传递独立摄影师与设计师兼具理性精密与感性温度的创作态度。

### `poster-art-training-voucher` — 艺术培训 · 新中式青绿水墨烫金代金券（正背面）
- **Web 路径**：`/media/02-poster-visual/poster-art-training-voucher.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Art Studio · 680 RMB VIP Cash Voucher (Front & Back)
- **客户 / 年份**：艺术培训中心 · 2026
- **规格说明**：160 × 54 mm 双面印刷卡券 / 青绿水墨肌理 + 细金线框
- **尺寸 / 比例**：1773×1309（aspectRatio: `1.3545`）
- **标签**：营销海报 / 折页与画册 / 主视觉 KV
- **主色板**：`#FBF5ED, #F5F1EC, #EFEAE2, #B9C1B2`
- **说明**：为艺术培训机构定制的高级感 VIP 体验代金券正背面排版规范。采用温润宣纸底纹搭配青绿水墨晕染与枯枝金箔点缀，正面以大字号墨绿『¥680』视觉锚点结合扫码预约区强化转化，背面清晰梳理四条核销使用说明，兼顾东方艺术气韵与 300DPI 印前裁切规范。

### `bbq-menu-dark-a` — 小杨烧烤 · 国潮黑金餐饮点菜单（A面 · 烤肉蔬食篇）
- **Web 路径**：`/media/02-poster-visual/bbq-menu-dark-a.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Chinese Neo-Classical BBQ Menu Design · Side A (Grills & Veggies)
- **客户 / 年份**：小杨烧烤 · 餐饮连锁门店 · 2026
- **规格说明**：A3 横版双面塑封菜单 / 玄黑描金回纹边框 + 招牌菜品实拍图鉴
- **尺寸 / 比例**：5056×3392（aspectRatio: `1.4906`）
- **标签**：餐饮菜单设计 / 折页与画册 / 营销海报
- **主色板**：`#F4E4CC, #381D1C, #5B4439, #CAB5A0`
- **说明**：针对夜宵烧烤门店打造的高辨识度国潮黑金版点菜单（A面）。外框采用中式鎏金回纹与暗红底纹烘托炭火烟火气，内区以暖米宣纸色块承载『烤肉类』与『蔬食类』高密度价目表，搭配『必点』朱砂印章角标与右侧五大招牌菜品高清图卡，兼顾夜间弱光环境下的高可读性与点单转化率。

### `bbq-menu-dark-b` — 小杨烧烤 · 国潮黑金餐饮点菜单（B面 · 龙虾热菜与酒水篇）
- **Web 路径**：`/media/02-poster-visual/bbq-menu-dark-b.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Chinese Neo-Classical BBQ Menu Design · Side B (Crayfish, Hot Dishes & Drinks)
- **客户 / 年份**：小杨烧烤 · 餐饮连锁门店 · 2026
- **规格说明**：A3 横版双面塑封菜单 / 四栏高密度信息排版 + 主推套餐视觉锚点
- **尺寸 / 比例**：5056×3392（aspectRatio: `1.4906`）
- **标签**：餐饮菜单设计 / 折页与画册 / 营销海报
- **主色板**：`#F6E2C8, #3C1D1F, #614036, #BDA38F`
- **说明**：与黑金版 A 面配套的背面点菜单设计。采用清晰四栏网格统筹『锡纸类』『龙虾类』『凉菜下酒菜』『热菜类』『饮料类』与『主食类』六大分区；左下角以油焖、蒜蓉、麻辣三款小龙虾实拍图搭配红金价格横幅强化高毛利爆品引流，点线引导符确保多菜品快速扫视不串行。

### `bbq-menu-light-a` — 小杨烧烤 · 宣纸米金雅致点菜单（A面 · 烤肉蔬食篇）
- **Web 路径**：`/media/02-poster-visual/bbq-menu-light-a.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Warm Parchment Editorial BBQ Menu Design · Side A (Grills & Veggies)
- **客户 / 年份**：小杨烧烤 · 餐饮连锁门店 · 2026
- **规格说明**：A3 横版双面覆膜菜单 / 暖米宣纸质感 + 书法题字与双区图文排版
- **尺寸 / 比例**：3520×2352（aspectRatio: `1.4966`）
- **标签**：餐饮菜单设计 / 折页与画册 / 主视觉 KV
- **主色板**：`#F6EEE4, #F1E7DB, #DCCDBF, #896950`
- **说明**：提供给门店的浅色雅致版菜单方案（A面）。以温润米白宣纸肌理为基底，顶部融合苍劲毛笔书法店招、朱文印章与炭烤肉串/蒜蓉生蚝特写横幅；主体采用深褐圆角分类眉题与虚线对齐价目体系，右侧纵向陈列招牌烤串与清蒸生蚝实拍图，视觉清爽透气、耐脏易读。

### `bbq-menu-light-b` — 小杨烧烤 · 宣纸米金雅致点菜单（B面 · 龙虾热菜与酒水篇）
- **Web 路径**：`/media/02-poster-visual/bbq-menu-light-b.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Warm Parchment Editorial BBQ Menu Design · Side B (Crayfish, Hot Dishes & Drinks)
- **客户 / 年份**：小杨烧烤 · 餐饮连锁门店 · 2026
- **规格说明**：A3 横版双面覆膜菜单 / 六大菜系模块化网格 + 印前 CMYK 300DPI 规范
- **尺寸 / 比例**：5056×3392（aspectRatio: `1.4906`）
- **标签**：餐饮菜单设计 / 折页与画册 / 主视觉 KV
- **主色板**：`#F9EEE3, #D4C2B4, #F3E5DA, #866453`
- **说明**：浅色雅致版菜单背面（B面）完整呈现锡纸、龙虾、凉菜、热菜、酒水及主食六大板块。通过严谨的留白比例、字重层级与暖金细线框分割，将近百道菜品梳理得井然有序；底部提炼『新鲜食材 · 炭火现烤 · 美味实惠』线性图标背书，直接满足印刷厂 300DPI 覆膜裁切工艺。

### `muse-skin-lab` — MUSE SKIN LAB · 透亮水光肌高定视觉海报
- **Web 路径**：`/media/02-poster-visual/muse-skin-lab.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Glass Skin Ritual · 轻奢皮肤管理主视觉
- **客户 / 年份**：MUSE SKIN LAB (Seoul) · 2026
- **规格说明**：2:3 竖版商业海报 / 院线灯箱 & 社媒宣发
- **尺寸 / 比例**：2352×3520（aspectRatio: `0.6682`）
- **标签**：主视觉 KV / 营销海报 / 新媒体延展
- **主色板**：`#ACA1A0, #DDE4ED, #C5C2C8, #727074`
- **说明**：针对高端院线级皮肤管理品牌打造的主推视觉。利用高透冰晶的焦散折射光斑与通透水光肌理形成视觉通感，搭配高对比现代衬线标题与克制的负空间留白，打破传统美业促销海报的廉价感。

### `luna-nail-galaxy` — LUNA NAIL · 指尖星河液态银芭蕾美甲海报
- **Web 路径**：`/media/02-poster-visual/luna-nail-galaxy.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：New Collection · 暗调星芒美业商业海报
- **客户 / 年份**：LUNA NAIL STUDIO · 2026
- **规格说明**：3:4 竖版海报 / 银箔立体字效 + 星轨光效
- **尺寸 / 比例**：896×1200（aspectRatio: `0.7467`）
- **标签**：主视觉 KV / 营销海报 / 新媒体延展
- **主色板**：`#352C32, #D8BDB7, #AB8D87, #665252`
- **说明**：以深邃碳灰暗调烘托指尖液态银猫眼与丝带水晶球的高光质感，主标题采用微弧金属拉丝光泽，配合环绕星轨线条与底部高辨识度价格锚点，实现高审美与商业引流转化的平衡。

### `luna-nail-glassy` — LUNA NAIL · 指尖微光冰透玻璃珠猫眼海报
- **Web 路径**：`/media/02-poster-visual/luna-nail-glassy.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Glassy Cat-Eye · 春夏新色上市宣发
- **客户 / 年份**：LUNA NAIL STUDIO · 2026
- **规格说明**：3:4 竖版海报 / 奶油暖调 + 冰晶水波纹台面
- **尺寸 / 比例**：896×1200（aspectRatio: `0.7467`）
- **标签**：营销海报 / 新媒体延展 / 折页与画册
- **主色板**：`#DFD3CA, #F3EFE8, #E9E1D9, #B59E92`
- **说明**：采用温润奶油米灰调与冰透亚克力水波纹砖作为视觉底座，突出玻璃珠猫眼的清透光泽；底部采用磨砂玻璃信息栏清晰梳理新客体验价与三大核心服务卖点。

### `study-method-infographic` — 高效学习五关进阶闭环 · 视觉导图海报
- **Web 路径**：`/media/02-poster-visual/study-method-infographic.webp`
- **分类**：`poster`（02 商业海报 & 视觉物料）
- **副标题**：Educational Infographic & Social Media Visual
- **客户 / 年份**：教育科普 / 新媒体视觉专栏 · 2026
- **规格说明**：3:4 信息图表海报 / 路径式闯关信息架构
- **尺寸 / 比例**：896×1200（aspectRatio: `0.7467`）
- **标签**：新媒体延展 / 主视觉 KV / 折页与画册
- **主色板**：`#FDFAF1, #FAF8EF, #DFE4E2, #A1AEB8`
- **说明**：将枯燥的方法论转化为『S型五关进阶闯关地图』，通过清晰的视觉动线引导、便签式信息卡片与亲和力手绘图标，大幅提升新媒体图文完读率与收藏转发率。

### `culture-party-building-3d` — 「不忘初心 牢记使命」党建文化墙 · 3D 空间实景效果图
- **Web 路径**：`/media/03-spatial-exhibition/culture-party-building-3d.webp`
- **分类**：`culture`（03 空间文化墙 & 展陈）
- **副标题**：Party Building Cultural Wall · 3D Architectural Visualization
- **客户 / 年份**：政企单位 / 党建展厅空间 · 2026
- **规格说明**：16:9 3D 空间渲染 / 流线双色造型 + 亚克力精密背发光字
- **尺寸 / 比例**：5504×3072（aspectRatio: `1.7917`）
- **标签**：企业形象墙 / 实景效果图 / 材质与工艺
- **主色板**：`#B9A99E, #AE9B91, #7D3533, #C9B9AD`
- **说明**：采用流线型故宫红与深绛红双层波浪造型打造庄重而不失现代感的党建主视觉墙，主标题采用亚克力精密背发光立体字工艺；右侧衔接四联悬浮灯箱展板，融入祥云、麦穗与红飘带立体浮雕构件，兼具 3D 空间光影表现与 1:1 施工落地精度。

### `culture-community-wall-3d` — 「邻里和睦 共建美好家园」社区文化墙 · 3D 空间效果图
- **Web 路径**：`/media/03-spatial-exhibition/culture-community-wall-3d.webp`
- **分类**：`culture`（03 空间文化墙 & 展陈）
- **副标题**：Community Cultural Wall · Warm Wood & Modular 3D Display
- **客户 / 年份**：社区党群服务中心 / 公共空间 · 2026
- **规格说明**：16:9 3D 空间渲染 / 原木格栅 + 暖橙森绿异形立体模块
- **尺寸 / 比例**：5504×3072（aspectRatio: `1.7917`）
- **标签**：企业形象墙 / 展厅导视 / 实景效果图
- **主色板**：`#A27C53, #C29E73, #E7C89B, #674724`
- **说明**：围绕『文明新风、志愿同行、邻里互助、绿色生活』四大社区主题，打破传统平面展板形式，采用圆角半弧立体错落模块搭配原木格栅、暖阳洗墙灯与底部实木绿植花箱，营造亲和力十足的社区公共文化空间。

### `school-party-culture-wall` — 为党育人 为国育才 · 校园党建文化墙展板
- **Web 路径**：`/media/03-spatial-exhibition/school-party-culture-wall.webp`
- **分类**：`culture`（03 空间文化墙 & 展陈）
- **副标题**：“四有”好老师主题空间文化展陈设计
- **客户 / 年份**：教育院校 / 党建文化空间 · 2026
- **规格说明**：4:3 巨幅墙面展陈 / 沉稳故宫红 + 拉丝香槟金立体字
- **尺寸 / 比例**：4800×3584（aspectRatio: `1.3393`）
- **标签**：企业形象墙 / 材质与工艺 / 实景效果图
- **主色板**：`#891F1B, #5A1315, #AD7361, #7B1414`
- **说明**：摒弃传统展板生硬拼凑的色块，采用沉稳故宫红与深绛红双层分区，主标题『为党育人 为国育才』以拉丝香槟金亚克力立体字呈现，辅以中式回纹窗格与四联立体卷轴，兼具庄重感与空间施工落地性。

### `ecom-provocativo-abyss-stand` — PROVOCATIVO CAVA · 起泡酒深渊镜发光陈列展架 3D 渲染
- **Web 路径**：`/media/04-ecommerce/ecom-provocativo-abyss-stand.webp`
- **分类**：`ecommerce`（04 电商视觉 & 详情页）
- **副标题**：Provocativo Cava Brut · Abyss Mirror LED Display Stand 3D Render
- **客户 / 年份**：PROVOCATIVO 西班牙起泡酒品牌 · 2026
- **规格说明**：1:1 商业 3D 渲染 / 深渊镜无限反射灯效 + 亚光黑金属底座
- **尺寸 / 比例**：4096×4096（aspectRatio: `1.0`）
- **标签**：产品精修合成 / 高点击主图 / 3D 渲染
- **主色板**：`#30211B, #191110, #070606, #866C47`
- **说明**：为西班牙起泡酒品牌 PROVOCATIVO 打造的终端吧台发光陈列展架 3D 渲染提案。圆形背板结合『深渊镜』光学无限反射结构与暖金 LED 灯带，精准勾勒品牌面具徽标与环形字标；底部亚光黑金属灯箱与镂空发光字相呼应，在暗调吧台环境中凸显翡翠绿玻璃瓶身与鎏金酒标的奢华质感。

### `ecom-ipad-keyboard` — 平板磁吸妙控键盘 · 暖阳桌面数码场景视觉
- **Web 路径**：`/media/04-ecommerce/ecom-ipad-keyboard.webp`
- **分类**：`ecommerce`（04 电商视觉 & 详情页）
- **副标题**：Tablet Magic Keyboard Warm Desk Lifestyle Visual
- **客户 / 年份**：3C 数码配件品牌 · 2026
- **规格说明**：数码配件种草主图 / 暖阳景深摄影与屏幕 UI 精修
- **尺寸 / 比例**：1080×1530（aspectRatio: `0.7059`）
- **标签**：高点击主图 / 数码配件电商 / 多平台适配
- **主色板**：`#C7B1A2, #855F43, #AF896C, #442C1C`
- **说明**：结合午后暖阳木质办公桌与皮革桌垫的真实生活质感，突出磁吸悬浮支架的轻薄几何角度与背光键盘细节，兼具天猫主图转化与小红书种草调性。

### `ecom-harman-speaker` — HARMAN KARDON 哈曼卡顿 · 水母蓝牙音箱暖阳场景主图
- **Web 路径**：`/media/04-ecommerce/ecom-harman-speaker.webp`
- **分类**：`ecommerce`（04 电商视觉 & 详情页）
- **副标题**：Aura Studio Transparent Speaker Warm Home Lifestyle Visual
- **客户 / 年份**：哈曼卡顿 / 3C 声学数码 · 2026
- **规格说明**：声学数码电商主视觉 / 烟熏玻璃折射 + 暖阳胡桃木实景合成
- **尺寸 / 比例**：1000×599（aspectRatio: `1.6694`）
- **标签**：高点击主图 / 产品精修合成 / 3C 声学电商
- **主色板**：`#DBCAB7, #E7DACA, #613F23, #BDA384`
- **说明**：以午后穿过白纱帘的柔和暖阳为环境光基调，在胡桃木餐边柜实景中精准还原烟熏玻璃穹顶通透反射、内部波纹暖光与织物音箱底座细节，打造兼具家居美学与高转化力的声学数码主图。

### `ecom-ing-earbuds` — ING 无线降噪耳机 · 大漠落日场景渲染海报
- **Web 路径**：`/media/04-ecommerce/ecom-ing-earbuds.webp`
- **分类**：`ecommerce`（04 电商视觉 & 详情页）
- **副标题**：TWS Earbuds Sunset Dune Scene Rendering
- **客户 / 年份**：ING 数码声学 · 2026
- **规格说明**：3C 数码详情页首屏 / 珠光材质渲染 + 沙漠光影合成
- **尺寸 / 比例**：1000×600（aspectRatio: `1.6667`）
- **标签**：产品精修合成 / 长图详情页 / 多平台适配
- **主色板**：`#FAE1CC, #8D5D3C, #B68A6F, #F2C8A5`
- **说明**：打破传统数码产品冷硬的工业背景，以暖金大漠沙丘与落日余晖烘托耳机充电仓的温润珠光漆面与玫瑰金声学格栅细节。

### `ecom-robot-vacuum` — 智能扫拖机器人 · 现代客厅实景合成效果图
- **Web 路径**：`/media/04-ecommerce/ecom-robot-vacuum.webp`
- **分类**：`ecommerce`（04 电商视觉 & 详情页）
- **副标题**：Smart Robot Vacuum Living Room CGI Integration
- **客户 / 年份**：智能家居品牌 · 2026
- **规格说明**：家电电商详情主图 / 室内全局光照 + 清洁动态实景合成
- **尺寸 / 比例**：960×540（aspectRatio: `1.7778`）
- **标签**：产品精修合成 / 长图详情页 / 多平台适配
- **主色板**：`#9A856D, #BAA489, #E0D0BF, #71593C`
- **说明**：在现代侘寂风阳光客厅场景中精准匹配地面透视与环境反射，直观呈现扫拖机器人的激光导航模组、基站嵌入形态与地面清洁前后的动态对比。

### `interior-minimalist-living-3d` — 现代极简侘寂客厅 · 洞石木饰面 3D 空间效果图
- **Web 路径**：`/media/05-interior/interior-minimalist-living-3d.webp`
- **分类**：`interior`（05 室内设计 & 空间效果）
- **副标题**：Modern Minimalist Living Room · 3D Architectural Visualization
- **客户 / 年份**：住宅空间 / 室内设计全案 · 2026
- **规格说明**：16:9 写实 3D 空间渲染 / 天然洞石 + 胡桃木格栅 + 午后自然光影
- **尺寸 / 比例**：4897×2754（aspectRatio: `1.7781`）
- **标签**：3D 写实效果图 / 材质与灯光表现 / 空间布局规划
- **主色板**：`#B7A18A, #957C64, #5D4734, #D9C9B6`
- **说明**：以天然米白洞石护墙板搭配深胡桃木竖向格栅与隐藏式洗墙灯带，营造克制而温润的现代极简客厅氛围；地面结合粗织亚麻地毯、模块化米白布艺沙发、烟熏玻璃圆几与焦糖色鞍革单人椅，精准还原午后斜阳穿透落地窗的全局光照与材质肌理。

### `packaging-huashidi-tableware` — HUASHIDI 华诗迪 · 陶瓷餐具套装礼盒刀版包装
- **Web 路径**：`/media/06-packaging/packaging-huashidi-tableware.webp`
- **分类**：`packaging`（06 包装设计 & 印前工艺）
- **副标题**：Ceramic Tableware Minimalist Folding Carton & Die-line
- **客户 / 年份**：HUASHIDI 华诗迪陶瓷（广东汕头） · 2026
- **规格说明**：卡纸礼盒结构刀版展开图 / 极简线稿插画 + 单黑精印
- **尺寸 / 比例**：4096×2940（aspectRatio: `1.3932`）
- **标签**：礼盒与包装 / 刀版结构规范 / 特种纸与工艺
- **主色板**：`#FBFCF6, #F7F8F3, #FFFFFF, #DDDED9`
- **说明**：以『让日常变为仪式感』为核心视觉调性，采用极简留白与高雅单色印刷规范。正面呈现经典衬线 HSD 徽标与品牌字标，侧面与背面融合精细器型线稿插画、清晰规格信息框及食品接触/环保回收标识，兼顾货架高级感与刀版压痕模切落地精度。
