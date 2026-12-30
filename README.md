# Brand Website

以 **Vue 3 + TypeScript + Pinia + GSAP + Lenis + Tailwind CSS** 打造的高山建築旅宿純前端形象網站，聚焦高幀率 Canvas 視覺特效、捲動編排與多語系體驗。

---

## 畫面預覽

| 首頁主視覺 | 動態木柵劇場 | 3D 群山地形 |
| :---: | :---: | :---: |
| ![首頁主視覺](./docs/screenshots/hero-desktop.jpg) | ![動態木柵劇場](./docs/screenshots/diorama-desktop.jpg) | ![3D 群山地形](./docs/screenshots/mountain-3d-desktop.jpg) |

| 雙層光柵交會 | 四季撥盤切換 | 獨棟旅宿列表 |
| :---: | :---: | :---: |
| ![雙層光柵交會](./docs/screenshots/optical-intersection-desktop.jpg) | ![四季撥盤切換](./docs/screenshots/seasons-treeline-desktop.jpg) | ![獨棟旅宿列表](./docs/screenshots/stays-desktop.jpg) |

---

## 核心功能

- **240 格百葉轉場**：路由切換時透過 `12 × 20` 直條矩陣以 GSAP 對角波浪動畫過場並重置捲動位置。
- **像素級木柵著色器**：採用 `Uint32Array` 單次 `putImageData` 繪製連續抗鋸齒木柵與光柵交會全彩顯像。
- **3D 地形畫布**：預配置頂點與面緩衝（零 GC）、光照法線明暗與峰頂標記防重疊避讓。
- **捲動編排與四季切換**：結合 Lenis 平滑捲動與原生捲動同步，支援拖曳切換夏冬雙季實景與 Web Audio 環境音。
- **完整內容頁面與預約**：涵蓋獨棟旅宿列表與房型詳情、山岳行旅體驗牆、山林日誌與預約洽詢抽屜，支援 `zh-TW` / `en-US` 雙語切換。

---

## 專案架構

```text
brand-website/
├── src/
│   ├── components/
│   │   └── visual/                     # 跨模組共用視差圖片框（ParallaxFrame）
│   ├── core/                           # 基礎設施（canvas/data/error/i18n/motion/router）
│   ├── layouts/                        # 全站導覽列、選單抽屜、頁尾、預載與轉場百葉
│   └── modules/                        # 業務能力模組
│       ├── home/                       # 首頁各視覺舞台（overview/prologue/hero/mountain3d/intersection/location/seasons）
│       ├── stays/                      # 旅宿列表與房型詳情（list / detail）
│       ├── expeditions/                # 山岳行旅與互動體驗牆
│       ├── journal/                    # 山林日誌列表與文章詳情（list / detail）
│       └── inquiry/                    # 旅宿預約洽詢抽屜
├── tests/                              # Vitest 單元測試與 Playwright E2E 測試
└── docs/                               # 產品規格書、架構決策與視覺樣式規範
```

---

## 快速啟動

### 環境需求

- Node.js `>= 22`

```bash
npm install
npm run dev       # 啟動本機開發伺服器
npm run preview   # 預覽 dist/ 正式建置成品
```

---

## 測試與驗證

```bash
npm run verify      # 執行 i18n 對齊、靜態檢查、ESLint、型別檢查、Vitest 與正式建置
npm run test:unit   # 執行 Vitest 單元測試
npm run test:e2e    # 執行 Playwright 桌機與行動版 E2E 測試
```

---

## 相關文件

- [產品與技術規格書](./docs/SPEC.md)
- [架構決策紀錄](./docs/DECISIONS.md)
- [視覺樣式規範](./docs/contracts/design-tokens.md)
