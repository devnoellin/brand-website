# Brand Website（`brand-website`）— 高山建築旅宿形象網站規格書（SPEC）

## 1. 專案定位
- **專案名稱**：`brand-website`（高山建築旅宿形象網站）
- **產品型態**：純前端靜態山岳旅宿體驗網站（零後端依賴，可直接部署於 Vercel、Cloudflare Pages 或 GitHub Pages）
- **視覺與互動目標**：結合 240 格直條百葉換場、CSS 遮罩揭幕、釘選縮放 Hero、逐字顯影序幕、動態木柵版畫劇場、3D 旋轉地形群山、雙層光柵交集顯像、12 欄交錯視差卡片牆與互動弧形季節撥盤，呈現連貫的高山建築敘事節奏。
- **語系支援**：繁體中文（`zh-TW`）與英文（`en-US`）完整雙語即時切換，所有語系鍵值維持 100% 對齊。

## 2. 功能能力清冊（Capability Map）

本專案採能力導向（Capability-First）模組切分：單一能力置於 `src/modules/<capability>/`，多能力領域採兩層結構 `src/modules/<domain>/<capability>/`，每個能力維持獨立 Store、Action 與宣告式 View 的單向資料流；跨模組共用且零業務耦合的元件依控制項類型收斂於 `src/components/<controlType>/` 並直接匯入 `.vue`；`src/core/` 提供純基礎設施與靜態資料；測試集中於 `tests/`。

| 領域（Domain） | 獨立能力（Capability） | 前端模組路徑 | 專屬 Store / Action（或 Composable） | 路由 / 掛載位置 |
| :--- | :--- | :--- | :--- | :--- |
| 全站外框（Layouts） | Header、Footer、選單抽屜與過場幕簾 | `src/layouts/` | `useLayoutStore` / `useLayoutActions` / `useAlpineSlatDioramaCanvas` | 全站殼層（含 `WovenBrandMark`、`AlpineSlatDioramaCanvas`） |
| 首頁敘事（Home） | 首頁組裝、捲動編排與區段過場畫布 | `src/modules/home/overview/` | `useHomeLifecycle` / `useSlatCurtainBridgeCanvas` | `/`（含 `SlatCurtainBridge`、`bridgePainters`） |
| 首頁敘事（Home） | 380vh 電影開場 Hero 舞台與景深畫布 | `src/modules/home/hero/` | `useHeroStageMotion` / `useHeroDepthCanvas` / `useHeroForegroundSlatsCanvas` | 首頁區段（`HomeView`） |
| 首頁敘事（Home） | 逐字顯影序幕（串接預約諮詢） | `src/modules/home/prologue/` | `usePrologueReveal` / `useInquiryAction` | 首頁區段（`HomeView`） |
| 首頁敘事（Home） | 3D 建築浮雕群山互動舞台 | `src/modules/home/mountain3d/` | `useMountain3DInteraction` / `useAlpine3DMountainCanvas` | 首頁區段（`HomeView`，含 `alpine3dGeometry`） |
| 首頁敘事（Home） | 雙層光柵交集顯像劇場 | `src/modules/home/intersection/` | `useIntersectionStore` / `useIntersectionAction` / `useWovenHalftoneCanvas` | 首頁區段（`HomeView`） |
| 首頁敘事（Home） | 秘境座標非對稱疊層 | `src/modules/home/location/` | `useLocationStore` / `useLocationAction` | 首頁區段（`HomeView`） |
| 首頁敘事（Home） | 雙季互動弧形撥盤 | `src/modules/home/seasons/` | `useSeasonsStore` / `useSeasonsAction` | 首頁區段（`HomeView`） |
| 高山旅宿（Stays） | 全館山屋總覽與首頁精選切換 | `src/modules/stays/list/` | `useStaysListStore` / `useStaysListAction` | `/stays`、首頁區段（`HomeView`） |
| 高山旅宿（Stays） | 單棟山屋獨立鑑賞頁 | `src/modules/stays/detail/` | `useStaysDetailStore` / `useStaysDetailAction` | `/stays/:slug` |
| 山岳旅誌（Journal） | 旅誌總覽與首頁精選預覽 | `src/modules/journal/list/` | `useJournalListStore` / `useJournalListAction` | `/journal`、首頁區段（`HomeView`） |
| 山岳旅誌（Journal） | 旅誌深度長文閱讀頁 | `src/modules/journal/detail/` | `useJournalDetailStore` / `useJournalDetailAction` | `/journal/:slug` |
| 山岳壯遊（Expeditions） | 探索路線與 12 欄視差體驗牆 | `src/modules/expeditions/` | `useExpeditionsStore` / `useExpeditionsAction` | `/expeditions`、首頁區段（`HomeView`） |
| 預約諮詢（Inquiry） | 預約諮詢抽屜與 CTA 票卡 | `src/modules/inquiry/` | `useInquiryStore` / `useInquiryAction` | 全域抽屜（`App.vue`）、首頁區段 |

### 共用元件與基礎設施邊界（`src/components/` & `src/core/`）
- `src/components/visual/`：存放跨 `expeditions`、`journal`、`stays` 共用的 `ParallaxFrame.vue` 視差圖片框，直接匯入 `.vue`，與業務模組、路由及靜態資料層解耦。
- `src/core/`：集中維護跨模組基礎設施，包括畫布著色器工具（`canvas/slatShaderUtils.ts`）、靜態內容資料（`data/`）、全域錯誤邊界（`error/`）、雙語配置（`i18n/`）、動效與音效工具（`motion/`）與路由定義（`router/`）。

## 3. 核心動效與互動驗收標準
1. **Preloader 幕簾揭幕**：顯示編織山稜印記與 0%→100% 載入進度，以 CSS `mask-image` 柔霧向上擦除進場（同 Session 重訪自動略過）。
2. **240 格直條百葉換場**：所有內部路由切換皆觸發 GSAP 對角線波浪狀 `scaleX` 蓋簾 → 換頁與捲動歸零 → 反向掀簾。
3. **慣性平滑捲動**：整合 Lenis 並與 GSAP ScrollTrigger 同步；支援 `prefers-reduced-motion` 降級保護。
4. **連續抗鋸齒木柵像素著色器（`AlpineSlatDioramaCanvas` & `WovenHalftoneCanvas`）**：以共用 `slatShaderUtils.ts` 搭配 `Uint32Array` 單次 `putImageData` 實作連續可變寬度垂直木柵顯像與彩色原圖漸變，並疊加捲動波動柵欄。
5. **3D 建築浮雕群山畫布（`Alpine3DMountainCanvas` + `alpine3dGeometry.ts`）**：半透明青瓷地形網格結合 Lambertian 晨光法線明暗、3D 峰頂標記避讓與捲動／拖曳環繞。
6. **柔焦霧林與水墨霧山過場（`SlatCurtainBridge` + `bridgePainters.ts`）**：隨捲動視差移動的純 Canvas 景深霧林與平滑遠山過場，消除區段生硬邊界。
7. **互動弧形季節撥盤與 Web Audio 環境音**：支援指標拖曳／點擊切換盛夏與冬韻，同步切換高清實景與合成高山微風頻率。

## 4. 技術棧與品質驗證
- **技術棧**：Vue 3.5 + TypeScript 5.8 + Vite 8（含 Vendor 拆包）+ Pinia + Vue Router 4 + Vue I18n 11 + Tailwind CSS 3.4 + GSAP 3 + Lenis + Lucide Icons + Vitest 5 + Playwright。
- **驗證流程**：`npm run verify` 依序執行雙語鍵值對齊、架構邊界與靜態規則檢查、ESLint、`vue-tsc` 型別檢查、Vitest 單元測試與 Production Build，並搭配 Playwright 驗證桌機（`1440×900`）與行動版（`390×844`）視覺與互動表現。
