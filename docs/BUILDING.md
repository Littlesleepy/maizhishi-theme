# 构建与校验

0.3.0 使用 Python 3.12 与 Bun。在插件项目根目录运行以下命令，可直接验证并重新封装已附的源码与前端。脚本比对版本、源码清单、官方基线和载荷指纹。

```powershell
python -m unittest discover -s tests -v
python -m tools.build_package --output release/maizhishi-theme-0.3.0.zip
```

## 从源码更新

使用本机的目标环境安装 MaiBot 1.4.11、SDK 2.24.0、Dashboard 1.10.11。准备已核对的官方 wheel，其 SHA-256 为 `64e6e63917d0c08673fd739975c66d57ed3680f880ff0425c230969e6111eb6c`。

```powershell
Set-Location frontend-source
bun install --frozen-lockfile
bun run typecheck
bun run test:run
node scripts/component-inventory.mjs --check
node --test scripts/component-inventory.node-check.mjs
bun run build
bun run workbench:build
Set-Location ..
python -m tools.build_package --refresh-from-wheel maibot_dashboard-1.10.11-py3-none-any.whl --output release/maizhishi-theme-0.3.0.zip
```

修改源码后，按 [工作台说明](COMPONENT_WORKBENCH.md) 先更新并审查组件索引。刷新命令使用 wheel 中的原版静态文件和 `frontend-source/dist` 正式产物，保留旧载荷于本地 .test-tmp。工作台构建产物、开发依赖、实例配置和备份均不打包。生产包附有工作台源文件，方便独立复现和对比。

复核发行时用另一个输出文件名再次打包并对比 SHA-256。升级目标版本需更新 `maizhishi_patch/target.json` 和对应清单，核验干净 wheel，并完成实际安装与还原测试。
