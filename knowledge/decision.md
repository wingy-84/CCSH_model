# 待決策事項

## Fork 的 GitHub Pages 啟用方式

### 觀察

- fork 已包含 `.github/workflows/pages.yml`，推送到 `main` 會建置、測試並部署 `dist`。
- fork 的 [Pages workflow 執行頁](https://github.com/wingy-84/CCSH_model/actions/workflows/pages.yml)目前顯示沒有 workflow runs。
- 預期網站 [https://wingy-84.github.io/CCSH_model/](https://wingy-84.github.io/CCSH_model/)目前回傳 404。
- 本機可以建置 Pages 發布內容；檢查 workflow 執行紀錄或修改 repo 設定需 GitHub owner 權限。本工作環境沒有 GitHub CLI 登入能力，也無法透過公開頁面變更私有設定。

### 推薦

由 repo owner 在 GitHub 的 **Settings → Actions → General** 確認允許 GitHub Actions 執行，再到 **Settings → Pages** 將 Build and deployment source 設成 **GitHub Actions**。設定完成後，從 Actions 手動執行 `Deploy campus to GitHub Pages`；若 workflow 尚未自動執行，重新推送一個提交也會觸發它。

這項設定只影響 fork 的 GitHub 發布，不阻礙本機實作、建置、測試或推送程式碼。部署成功後，回到本文件更新網站狀態並在 README 加入 fork 網址。
