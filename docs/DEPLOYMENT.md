# 部署说明

## 当前状态

- 现有公开网站：<https://dogbowl-howtoeat.netlify.app>，由维护者通过 Netlify Drop 上传并认领。本次整理沿用该网站，不新建替代站点。
- 本项目是纯静态网页。`dist/` 是可直接发布的目录，不需要构建命令、后端、数据库或 AI 接口。
- GitHub 仓库整理与网站发布分开进行；本次不连接 Netlify 持续部署，不上传或覆盖现站。
- Netlify Site ID（控制台也可能显示为 Project ID）、所属团队、当前生产部署 ID 和实际生产分支尚待在既有项目控制台确认，不能从域名猜测。
- `netlify.toml` 仅声明 `publish = "dist"`，不包含构建命令。配置文件存在不代表仓库已连接，也不会自行发布网站。

## 后续方案：在既有网站连接 GitHub

连接 Git 仓库会启用持续部署，随后提交可能替换生产内容；保存连接设置也应按可能触发首次部署处理。因此，本次只记录方案，待维护者确认后再操作。Netlify 官方说明见 [Repository permissions and linking](https://docs.netlify.com/build/git-workflows/repo-permissions-linking/)。

### 连接前保留恢复依据

1. 登录 Netlify，打开 `dogbowl-howtoeat` 对应的**既有项目**，核对生产域名、团队及 Site ID，记录当前成功部署的 ID、时间和部署永久链接。
2. 在该成功部署的详情页下载部署文件，并保留原 Drop ZIP。仓库中的 `dist/` 与在线成功部署尚未证明逐字节相同，不能将仓库副本视为现站备份。
3. 记录当前发布设置，确认生产分支、自动发布状态和恢复权限。确认成功部署详情页中的 `Publish Deploy` 操作可用于恢复；此时只确认位置，不点击发布。
4. 首次连接前，将备份与待发布的 `dist/` 按相对路径逐文件比较 SHA-256；若不同，先列出差异并评审，不能直接覆盖线上版本。必要时通过 Netlify 的锁定发布功能保留现有生产部署，待预览确认后再发布。

下载与回滚功能见 Netlify 官方 [Manage deploys](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/)。备份 ZIP、部署日志或控制台截图如包含账号信息，应私下保存，不提交公开仓库。

### 经确认后的连接配置

在**现有项目内**选择 `Link repository`。截至 2026 年 12 月，Netlify 官方文档的路径是：

`Project configuration → Developer settings → Continuous deployment → Repository`

部分界面可能仍将相关设置归在 `Build & deploy`；应以现有项目内的 `Continuous deployment / Repository` 为准。不要走创建新项目的导入流程。选择正确的 GitHub 仓库，并只授予 Netlify GitHub App 所需的仓库访问权限。

| 设置 | 计划值 |
| --- | --- |
| 关联目标 | 已认领的现有 Netlify 项目，保留其 Site ID |
| 生产网址 | `https://dogbowl-howtoeat.netlify.app`，保留现有域名设置 |
| 生产分支 | `main`，启用前再次核对 |
| Base directory | 仓库根目录，通常留空 |
| Publish directory | `dist` |
| Build command | 留空 |
| 环境变量、部署令牌 | 本工具运行不需要；不写入仓库 |

构建设置依据：[Netlify Build configuration overview](https://docs.netlify.com/build/configure-builds/overview/)。无构建命令表示直接发布现成文件；如平台仍执行依赖检测或准备步骤，不应据此添加不必要的构建命令。

连接后先检查首次部署的文件清单、日志和部署预览，核对计算结果、手机布局、复制及分享地址。只有确认与批准的内容一致后，才允许其成为生产版本；保留原生产网址与恢复点。

## 出现问题时恢复

在既有项目的 `Deploys` 列表找到前面记录的成功部署，进入详情后选择 `Publish Deploy`，将该现成版本恢复为生产版本。它恢复的是已有部署，而非重新构建当前 `main`。如果持续部署和自动发布仍启用，之后的新生产部署可能再次覆盖恢复版本，应先锁定发布或停止后续构建，再修复仓库。

当前没有可用的 Netlify 授权工具来核查或更改该账户配置，因此以上是经官方文档核实的手工操作方案，不代表这些操作已经执行。公开仓库不应包含 Netlify token、账号凭据、`.netlify/state.json`、私有站点资料或部署备份中的敏感数据。
