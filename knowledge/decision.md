# 待決策事項

## Fork 的 GitHub Pages 啟用方式

### 觀察

- fork 已包含 `.github/workflows/pages.yml`，推送到 `main` 會建置、測試並部署 `dist`。
- run `52880688361` 的 Pages 打包與章節狀態測試成功；桌機 UI 測試在 Linux Chrome 的 `page.reload()` 等待 `load` 事件逾時 30 秒，尚未進入 UI 斷言，因此 deploy job 跳過。提交 `390dcbb` 將 reload 改成等待 `domcontentloaded` 並設 90 秒 timeout；該次 run 後因新提交取消。最新 run `52881267718` 正在執行。
- 本機 Windows 的完整 `npm test`、拆出的桌機／手機章節 UI 流程和 `npm run build:pages` 均通過。公開 Actions API 能看到 job／step 結果，但下載此 repo 的日誌需要登入；目前環境沒有可用的 GitHub CLI 工作階段。
- 已將 workflow 改成每項既有測試各自一個具名步驟，並把桌機與手機章節 UI 分為獨立測試；推送後可由 run 狀態直接辨認失敗的 viewport。本機完整測試、兩個章節 UI 測試和 Pages 打包均通過。

### 推薦

先確認 run `52881267718` 是否通過具名的桌機／手機 UI 步驟並完成部署。若其中一段仍失敗，再依具名步驟定位；若 deploy job 隨後仍失敗或被跳過，再由 repo owner 在 GitHub **Settings → Pages** 將 Build and deployment source 設成 **GitHub Actions**。
這項設定只影響 fork 的 GitHub 發布，不阻礙本機實作、建置、測試或推送程式碼。部署成功後，回到本文件更新網站狀態並在 README 加入 fork 網址。
