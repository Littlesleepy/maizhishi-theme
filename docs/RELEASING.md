# 发行核对

1. 核对插件版本、宿主、SDK、Dashboard、源码与载荷清单。执行[构建与校验](BUILDING.md)，使用白名单生成 ZIP。
2. 检查 Git 树与 ZIP 文件逐项相符，排除真实配置、凭据、记录文件、依赖目录和开发预览。保留 `.gitattributes` 以避免换行转换。
3. 在隔离宿主执行安装、禁用、重启、恢复和升级回归。确认原版文件指纹完整，旧版本不会覆盖新前端。核查素材来源和第三方声明。
4. 保持插件 ID 不变，按[官方贡献指南](https://github.com/Mai-with-u/plugin-repo/blob/main/CONTRIBUTING.md)发布与清单版本对应的固定标签和 GitHub Release。保留过去的提交及标签。附上标准 ZIP 和 SHA-256，待市场同步后核对索引。
