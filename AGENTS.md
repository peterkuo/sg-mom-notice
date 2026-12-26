# sg-mom-notice 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes sg-mom-notice`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區豁免（SG / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`SG`**（Singapore），公開清單 `webApps` 投遞標記為 `data-region="SG"`。
- **介面語系豁免**：Beta 期依 `languages.md` 與產線規範，產品內文 UI **僅提供英文（`en`）與簡體中文（`zh-CN`）**，其餘首選語系（含 `zh-TW`、`zh-HK`）自動回退至 `en`；公開清單 `tools/directory-names.json` 維持完整 18 語系簡短名稱並註明適用新加坡（SG / Singapore）。轉正式版前再評估擴充 18 語系 UI。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。
- **雙導流與分享二分**：`#moreApps` 僅置於「？」彈窗底部（`#feedback` 旁），`#share` 依 R053 純個人試算工具規範置於「？」彈窗頂端，主頁保持極簡不放置導流或分享鈕。
- **免責底線**：結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及計算依據（MOM Employment Act 不完整月工作日折算、代通知金、未休年假折現 `12×Gross/(52×Days)`、年假按月折算 `<0.5 捨 / ≥0.5 入` 與 2025–2026 新加坡法定公假）。
