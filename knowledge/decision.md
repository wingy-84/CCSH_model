# 發布決策紀錄

## Fork 的 GitHub Pages 啟用方式

### 結果

- fork 已包含 `.github/workflows/pages.yml`，推送到 `main` 會建置、測試並部署 `dist`。
- run `52881267718` 的 Pages build、全部測試和 deploy 均成功；網站回傳 HTTP 200。
- Linux Chrome 的 reload 改成等待 `domcontentloaded` 並設 90 秒 timeout；桌機與手機章節 UI 也拆成獨立 Actions 步驟，後續 CI 可定位到 viewport。
- README 已加入 fork 網站連結。GitHub Pages 現用 GitHub Actions 發布，推送 `main` 後會自動部署。
