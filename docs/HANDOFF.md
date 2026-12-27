# sg-mom-notice 接手紀錄

## 專案定位與地區標記
- **產品名稱**：SG MOM Notice & Proration（中文：新加坡 MOM 離職通知與薪資折算）
- **Slug / Repo**：`sg-mom-notice` / `peterkuo/sg-mom-notice`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 標記 `data-region="SG"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `en` + `zh-CN`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附新加坡地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、資料保存與離線單檔
- `calc.js`：MOM 雇佣法令 2025–2026 純 UTC 日曆計算引擎（不完整月折算、代通知金雙模式、未休年假折現與進位、2025–2026 法定公假）。
- `app.js` / `locales.js` / `style.css` / `index.html`：UI 與本機 `localStorage` 保存（含損毀 JSON 容錯自癒、Reset + Undo、R053 分享於 `?` 頂端、`#moreApps` 與 `#feedback` 於 `?` 底部）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 產出之零 CDN 單檔離線版，僅保留 `#moreApps` 與 `#feedback` 白名單外連，含完整 MIT License。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-mom-notice --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-mom-notice
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成 `git init -b main` 與 `v001 · Beta` 乾淨本機提交，工作區乾淨。
- **GitHub 發布狀態**：**待 GH 發布員統一單線建倉、推送、啟用 GitHub Pages (`https://peterkuo.github.io/sg-mom-notice/`) 與投遞 `directory-queue`（`data-region="SG"`、`Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add sg-mom-notice "SG MOM Notice & Proration"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`、建置零 CDN `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` MOM 不完整月折算、代通知金、年假折現與進位單元測試、`(A)` 類 `en` + `zh-CN` 語系回退測試、18 語 `directory-names.json`、離線單檔與雙導流白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-mom-notice --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-mom-notice`（含 `concurrency-gate` 槽位保護）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、展開 `<details>` 與 `<dialog>`、`en`/`zh-CN`、立即離職／年假折算／Reset+Undo、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕與連結全數 ≥ 44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁皆附免責聲明（「僅供本機試算參考，非正式法律／稅務／財務意見」）。
- 依據 MOM Employment Act (2025–2026)：
  1. Incomplete-month salary：`Monthly Gross × (Days Actually Worked / Total Working Days in Month)`，排除休息日／非工作日，包含落在工作日的法定公假（內建 2025–2026 新加坡公假表）。
  2. Salary in lieu of notice：支援按日曆月工作日折算（完整未服務月計全月 Gross）與 MOM 日總薪資率 `(12 × Gross) / (52 × WorkDaysPerWeek)` 雙模式。
  3. Unused annual leave encashment：`((12 × Gross) / (52 × WorkDaysPerWeek)) × Unused Leave Days`；按月折算年假採 `< 0.5` 捨去、`>= 0.5` 進位規則。

## 已知限制與下一步
- 不含 CPF 公積金代扣／補繳與 IRAS 課稅試算（僅計算稅前 Gross 結算金額）。
- 待 GH 發布員建立 `peterkuo/sg-mom-notice`、啟用 Pages 並投遞 `webApps` 清單；未來轉正式版（移除 `Beta`）前須補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:17:37.092Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-mom-notice（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-mom-notice/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-mom-notice --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
