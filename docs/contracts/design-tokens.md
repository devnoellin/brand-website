# Brand Website 逐山莊園 — 視覺樣式規範

## 1. 低飽和色彩系統（Alpine Celadon Mist Palette）

| 語意名稱 | 色碼 | 用途說明 |
| :--- | :--- | :--- |
| `celadonMist` / `linen` | `#EDF2EE` | 晨霧青白底色（全域畫布、Hero 外框、獨棟山屋展區） |
| `celadonSoft` | `#E6EFE9` | 柔霧青白（序幕、3D 群山背景上緣、百葉格柵色） |
| `sand` | `#E4ECE6` | 淡青石主底色（體驗牆、山岳旅誌、CTA 票卡、次頁閱讀區） |
| `celadon` | `#DCE6DF` | 淺青綠畫布底色（木柵劇場、光柵交集、Footer 上半部） |
| `pineSurface` | `#1E2B26` | 深松柏綠底色（四季氣候撥盤、光柵交集反相模式） |
| `pineDeep` | `#16211D` | 深林卡片與畫框底色（季節撥盤儀表板容器） |
| `pineInk` | `#1E2D27` | 深松青墨（木柵畫布墨色、Footer 文字與標記點） |
| `ink` | `#1A1815` | 淺底主文字（高對比深墨黑） |
| `inkMuted` | `#4E5D55` | 淺底次要說明文字（低飽和松灰綠） |
| `ivory` | `#F2EDE4` | 深底主文字（柔和象牙白） |
| `bronze` / `bronzeLight` | `#4C6B5C` / `#7E9E8E` | 山嵐玉綠主點綴色（標籤、焦點標記與游標選取） |
| `danger` | `#8C3B38` | 表單驗證錯誤提示色（低飽和磚紅） |

## 2. 字體系統（Typography）
- **展示無襯線體（`font-display`）**：`'Outfit'`, `'Noto Sans TC'`, `system-ui`, `sans-serif` — 用於 Hero 品牌巨字（逐山莊園）、KPI 數據與品牌字標。
- **編輯器明體（`font-serif`）**：`'Outfit'`, `'Shippori Mincho'`, `'Noto Serif TC'`, `Georgia`, `serif` — 用於各區主標題與引言編排。
- **幾何正文體（`font-sans`）**：`'Plus Jakarta Sans'`, `'Noto Sans TC'`, `system-ui`, `sans-serif` — 用於導覽列、微型大寫標籤（`tracking-[0.22em]`）、按鈕與內文。
- **數據等寬體（`font-mono`）**：`'JetBrains Mono'`, `ui-monospace`, `monospace` 搭配 `tabular-nums` — 用於海拔、方位角、氣溫、頁碼與座標。

## 3. 動效時間與緩動曲線
- `--dur-s: 0.4s`（按鈕微互動、邊線展開）
- `--dur-m: 0.65s`（卡片進場、頁籤切換、抽屜開闔）
- `--dur-l: 1.15s`（Preloader 遮罩、240 格換場幕簾、選單揭幕）
- `--ease-in-out: cubic-bezier(0.76, 0, 0.24, 1)`（換場與遮罩主曲線）
- `--ease-out: cubic-bezier(0.25, 1, 0.5, 1)`（位移、視差與文字浮現）
- `--ease-in: cubic-bezier(0.5, 0, 0.75, 0)`（退場收合）
