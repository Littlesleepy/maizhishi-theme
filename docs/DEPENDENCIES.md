# Dashboard 1.10.11 依赖声明

当前构建使用 [bun.lock](../frontend-source/bun.lock)。[本地安装包声明](licenses/BUN-NOTICES.txt)覆盖 1,005 个包及版本组合，含开发依赖。966 项附独立声明。下列 39 项未在包根目录找到单独声明，括号内容来自包元数据。历史补充声明可用于排查，不代表适用于其他版本。

- @esbuild/win32-x64@0.25.12 (MIT)
- @esbuild/win32-x64@0.28.2 (MIT)
- @humanfs/types@0.15.0 (Apache-2.0)
- @napi-rs/wasm-runtime@1.2.2 (MIT)
- @polka/url@1.0.0-next.29 (MIT)
- @tailwindcss/oxide-wasm32-wasi@4.3.5 (MIT)
- @tybys/wasm-util@0.10.3 (MIT)
- @uiw/codemirror-extensions-basic-setup@4.25.14 (MIT)
- @uiw/react-codemirror@4.25.14 (MIT)
- @uppy/components@1.2.0 (MIT)
- app-builder-lib@26.18.0 (MIT)
- chromium-pickle-js@0.2.0 (MIT)
- compare-version@0.1.2 (MIT)
- cross-dirname@0.1.0 (MIT)
- dmg-builder@26.18.0 (MIT)
- err-code@2.0.3 (MIT)
- esrecurse@4.3.0 (BSD-2-Clause)
- filelist@1.0.6 (Apache-2.0)
- imurmurhash@0.1.4 (MIT)
- isarray@1.0.0 (MIT)
- jake@10.9.4 (Apache-2.0)
- keyv@4.5.4 (MIT)
- language-subtag-registry@0.3.23 (CC0-1.0)
- language-tags@1.0.9 (MIT)
- lazy-val@1.0.5 (MIT)
- mime-match@1.0.2 (ISC)
- natural-compare@1.4.0 (MIT)
- node-api-version@0.2.1 (MIT)
- react-remove-scroll-bar@2.3.8 (MIT)
- read-binary-file-arch@1.0.6 (MIT)
- rehype-katex@7.0.1 (MIT)
- remark-math@6.0.0 (MIT)
- saxes@6.0.0 (ISC)
- sirv@3.0.2 (MIT)
- stackback@0.0.2 (MIT)
- temp-file@3.4.0 (MIT)
- tmp-promise@3.0.3 (MIT)
- truncate-utf8-bytes@1.0.2 (WTFPL)
- wildcard@1.1.2 (MIT)

## 历史记录



前端以 package-lock.json 锁定依赖。清单仅覆盖其中 403 个非 dev / 非 devOptional 条目，不能据此声称所有构建工具或最终 bundle 均已完成法律审计。

- 381 项安装包根目录有原始许可声明，383 份原文合并保留于 licenses/NPM_LICENSES.txt。
- 18 项包通过精确 npm 发布版本所指向的源码或版本标签补齐了仓库许可原文；同仓库许可文件可覆盖多个条目。记录保留 revision、源 URL 和 blob/SHA256。
- mime-match 和 wildcard 的完整声明实际位于安装包 README 的 License(s) 段，已收录该原始段落。
- victory-vendor 另有 13 份嵌套的第三方声明，已逐份保留。
- html-parse-stringify 3.0.1 与 react-remove-scroll-bar 2.3.8 的精确 npm 发行包已按锁文件的 SHA512 integrity 核对，包内 package.json 均声明 MIT；发行包内没有独立完整许可原文，发布 gitHead 或标签也没有可直接对应的完整原文。已收录当前上游仓库原文并记录 blob 哈希，仍将旧版本适用性标为待核对。

完整机器可读记录见 dependency-licenses.json。该记录提供来源事实和缺口，不宣称取得额外许可，不替代对游戏素材分发权利的核实。
