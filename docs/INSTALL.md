# 安装与恢复

安装包 `maizhishi-theme-0.3.0.zip` 适配 MaiBot 1.4.11、Plugin SDK 2.24.0、Dashboard 1.10.11。安装和切换方式见 [使用说明](../README.md)。

## 安装前

备份宿主和各 Bot 工作目录。旧版插件需在旧宿主中禁用并确认已还原后再更新。使用官方 Python 包提供的 Dashboard，关闭本地前端覆盖。多个 Bot 共享一套 Dashboard，只在一个 Bot 上启用插件。安装 ZIP 后检查启用状态，如宿主提示重启，重启对应测试 Bot 并刷新浏览器。若使用其他浏览器，请重新选择麦之诗。

## 回退

先在插件扩展中禁用麦之诗。确认刷新后只有三个内置风格，再删除插件。ZIP 覆盖只替换插件目录，不能代替还原外部静态文件。不要删除插件数据或覆盖原备份。若宿主异常退出，可先用同一个 Bot 和同一版本的安装包重新加载，再禁用。

若仍未还原，停止共用这套 Dashboard 的宿主与 Bot，保留现场。使用同一 Python 环境、对应版本的插件源码和原始私有数据目录。先确认 `patch-state.json` 的 target 与 `get_dist_path()` 完全一致，目录中保留 originals。从插件根目录执行以下 PowerShell 命令，将示例路径改为包含该记录的目录。

```powershell
$dist = python -c "from maibot_dashboard import get_dist_path; print(get_dist_path())"
python -m maizhishi_patch recover --static-root "$dist" --data-dir "原始插件数据目录/frontend-patch"
```

恢复只处理该安装记录中的文件，先恢复首页再移除自有资源。若检测到他人改写、备份损坏或许可不足，请保留记录和原文件，排查原因后再试。不要强制覆盖。
