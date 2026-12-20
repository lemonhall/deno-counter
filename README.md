# 手工计数器

一个面向 Windows 11 的轻量手工计数器。桌面外壳使用 Tauri 2，界面由系统 WebView2 渲染，不捆绑 Chromium；计数仅保存在当前进程内，关闭应用后自动归零。

## 功能

- 点击 `+1`、按 `Space` 或按 `Enter` 加一。
- 点击“清零”或按 `Escape` 清零。
- 固定 420 x 590 客户区，标准 Windows 标题栏，禁止调整尺寸和页面缩放快捷键。
- 自定义多分辨率 Windows 图标。
- 支持减少动态效果设置。

## 开发环境

- Windows 11
- Node.js 24.12.0
- npm 11.11.1
- Rust 1.93.0
- Deno 2.9.2，仅用于前端检查和测试
- Tauri CLI 2.11.4 / Tauri 2.11.5

## 验证与构建

```powershell
npm install
& "$HOME\.deno\bin\deno.exe" task check
& "$HOME\.deno\bin\deno.exe" task test
cargo test --manifest-path src-tauri\Cargo.toml
npm run tauri build
```

Tauri 的原始 release 产物位于：

```text
src-tauri\target\release\HandCounter.exe
```

最终便携版会复制到：

```text
dist\HandCounter.exe
```

该 exe 不需要安装 Deno、Node.js 或 Rust。Windows 11 自带的 WebView2 Runtime 必须可用。

---

> **License notice (2026-12-20):** this repository is licensed under the **MIT + NO CLAUDE License (MITNC-1.0)** — see [LICENSE](LICENSE). It supersedes earlier license statements in this README. Third-party components keep their original licenses. Upstream license: https://github.com/the-shop/mitnc
