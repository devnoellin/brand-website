# Brand Website 逐山莊園 — 架構與動效工程決策紀錄（DECISIONS）

## ADR-01：以 Vue Router 4 搭配 240 格百葉過場實現純靜態 SPA
- **背景**：全站採純靜態部署，同時需要在頁面切換時維持連貫的視覺過場並正確重置捲動位置。
- **決策**：採用 Vue 3 + Vue Router 4 建構單頁應用，並將 240 格直條百葉過場封裝於 `src/core/motion/usePageTransition.ts` 與 `src/layouts/SlatTransitionCurtain.vue`，由全域路由導航協調「蓋簾 → 換頁與捲動重置 → 掀簾」。
- **效益**：零跨頁重新載入延遲、與 Pinia 及 Vue I18n 狀態無縫整合，並可完整部署於任意靜態託管平台。

## ADR-02：Canvas 2D 像素著色器取代高容量透明通道影片
- **背景**：捲動驅動的木柵顯像與景深動態若以多段 Alpha 通道影片實作，將帶來龐大的資產體積，且跨瀏覽器對 HEVC Alpha 編碼的支援度不一致。
- **決策**：於 `src/core/canvas/slatShaderUtils.ts` 封裝像素緩衝工具，透過 `Uint32Array` 單次 `putImageData` 驅動 `AlpineSlatDioramaCanvas.vue` 與 `WovenHalftoneCanvas.vue` 繪製連續抗鋸齒木柵與光柵交會特效，並搭配 `HeroDepthCanvas.vue` 與 `Alpine3DMountainCanvas.vue` 完成景深與 3D 地形渲染。
- **效益**：全瀏覽器渲染一致、首次載入迅速、60fps 流暢捲動刷幀，且無需承擔高額影音頻寬。

## ADR-03：自研輕量 `useSplitReveal` 處理中英文逐字揭露
- **決策**：於 `src/core/motion/useSplitReveal.ts` 實作純 TypeScript 逐詞／逐字切分工具（同時兼容中文單字與英文單詞切分），結合 ScrollTrigger 實現序幕文字隨捲動點亮與標題交錯浮現。
- **效益**：無額外商業外掛授權依賴、完整支援中英文混排，且不透過 `v-html` 注入未過濾標記。

## ADR-04：低飽和青霧與深松柏綠視覺系統
- **決策**：採用 Alpine Celadon Mist 低飽和色系，以晨霧青白（`#EDF2EE`）與淡青石（`#E4ECE6`）作為主要淺色底層，穿插深松柏綠（`#1E2B26`）構成段落明暗節奏，佐以山嵐玉綠（`#4C6B5C`）作為互動焦點點綴。
- **效益**：兼顧高山建築攝影的高雅調性與 WCAG 閱讀對比度，避免高飽和色塊干擾視覺焦點。
