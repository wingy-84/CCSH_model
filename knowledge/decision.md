# 待決策事項

## Fork 的 GitHub Pages 啟用方式

### 觀察

- fork 已包含 `.github/workflows/pages.yml`，推送到 `main` 會建置、測試並部署 `dist`。
- 最新失敗 run `52880688361` 的 `npm run build:pages` 與章節狀態測試成功；章節 UI 測試在 Linux Chrome 的 `page.reload()` 等待 `load` 事件逾時 30 秒，尚未進入 UI 斷言，因此 deploy job 跳過。已改成等待 `domcontentloaded` 並設定 90 秒 timeout；修正提交 `390dcbb` 觸發的 run `52881172369` 目前排隊中。
- 本機 Windows 的完整 `npm test`、額外手機章節 UI 流程和 `npm run build:pages` 均通過。公開 Actions API 能看到 job／step 結果，但下載此 repo 的日誌需要登入；目前環境沒有可用的 GitHub CLI 工作階段。
- 已將 workflow 改成每項既有測試各自一個具名步驟；推送後可由 run 狀態直接辨認雲端失敗的測試命令，再依結果修正。本機完整測試、修正後章節 UI 測試和 Pages 打包均通過。

### 推薦

先確認排隊中的 run 是否通過具名 UI 測試並完成部署。若 deploy job 隨後仍失敗或被跳過，再由 repo owner 在 GitHub **Settings → Pages** 將 Build and deployment source 設成 **GitHub Actions**，並確認 **Settings → Actions → General** 允許 workflow 執行。

這項設定只影響 fork 的 GitHub 發布，不阻礙本機實作、建置、測試或推送程式碼。部署成功後，回到本文件更新網站狀態並在 README 加入 fork 網址。
