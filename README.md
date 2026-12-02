# 小狗饭碗 · Little Doggy Bowl

**用一点科学，装满一碗关爱。**

一个免费、无需登录的犬只日常喂养初始估算工具。用温暖的复古儿童绘本风格，帮助使用者理解系数、能量与食品克重，从计算出发，再通过观察了解自己的小狗。

A simple and interactive daily feeding calculator for dogs. For healthy, weaned dogs; calculations are starting points, not fixed feeding prescriptions.

本项目以 **GitHub 源码分享、个人学习与知识交流**为主，不承诺长期维护在线服务、持续更新或提供技术支持。阅读者可以按下面的教程了解运行和修改方式；教程本身不额外授予代码、插画或文字的使用权，当前授权状态见[授权说明](#授权状态与后续选择)。

## 第一步：下载并完整解压

项目仓库：[slBLUE-sketch/little-bowl-for-dogs](https://github.com/slBLUE-sketch/little-bowl-for-dogs)。

### 不熟悉 Git：下载 ZIP

1. 打开上面的 GitHub 仓库。
2. 点击绿色 **Code** 按钮，再点 **Download ZIP**。
3. 也可直接下载[完整项目 ZIP](https://github.com/slBLUE-sketch/little-bowl-for-dogs/archive/refs/heads/main.zip)。
4. 下载后将 ZIP **完整解压**到电脑上的普通文件夹，不要只拖出一个 HTML 文件。
5. 打开解压后的 `little-bowl-for-dogs-main` 文件夹；如果系统多套了一层同名目录，继续进入包含 `README.md`、`dist/`、`offline/` 和 `scripts/` 的那一层。这一层就是下文所说的**项目根目录**。

不要在 GitHub 源码页面或 ZIP 的预览窗口里尝试运行网页：它们是在查看文件，不是在运行完整项目。

### 熟悉 Git：可选克隆

已安装 Git 的使用者，也可以在自己的电脑或已授权工作区执行：

```sh
git clone https://github.com/slBLUE-sketch/little-bowl-for-dogs.git
cd little-bowl-for-dogs
```

克隆目录通常叫 `little-bowl-for-dogs`，与 ZIP 解压目录 `little-bowl-for-dogs-main` 名称不同。后续请进入自己的真实目录，不必为了匹配示例而重命名。

## 第二步：选择运行方式

### 方式 A：直接打开离线版，最适合普通使用

1. 完整解压后，打开 `offline/` 文件夹。
2. 找到 `little-doggy-bowl-offline.html`。
3. 双击，或右键选择“打开方式”，使用现代桌面浏览器打开，例如 Chrome、Edge、Firefox 或 Safari。
4. 填写小狗信息，选择计算模式，即可在本地使用。

**离线版计算不需要安装 Python、Node.js 或 AI 工具，也不需要联网。** 代码、样式与插画已经包含在这个 HTML 文件中。

外部参考资料链接仍需联网。手机的文件预览器可能不执行 JavaScript；请尝试使用支持本地网页的浏览器，或在电脑上打开。部分浏览器会限制本地文件的剪贴板或系统分享功能，这不影响基本计算。

离线版的“分享”及复制结果中的网站链接，目前默认使用历史 Netlify 示例网址；这不是对该网址持续可用的承诺。分享链接不包含本地文件路径和表单输入。自己独立部署后可重新生成离线版，替换这个分享地址，见后文。

### 方式 B：用本地服务运行源码版，适合修改与调试

`dist/` 是可直接托管的原始静态源码，没有构建步骤。它使用浏览器 ES Modules，**不要直接双击 `dist/index.html`**；浏览器可能因 `file://` 模块限制而阻止加载。

此方式需要 Python。先在终端进入项目根目录，确认这里能看到 `dist/` 和 `README.md`。路径中有空格或中文时，保留引号；将示例中的路径换成实际保存位置。

macOS / Linux 示例：

```sh
cd "/实际保存位置/小狗饭碗/little-bowl-for-dogs-main"
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Windows 示例（PowerShell）：

```powershell
cd "C:\实际保存位置\小狗饭碗\little-bowl-for-dogs-main"
py -3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

如果 Windows 没有 `py`、但已有可用的 Python 命令，也可改用：

```powershell
python -m http.server 3000 --bind 127.0.0.1 --directory dist
```

保持终端窗口运行，在浏览器打开 **http://127.0.0.1:3000**。这里的 `127.0.0.1` 指自己的电脑，不会创建公开网址。停止服务时回到终端按 `Ctrl+C`。

常见问题：

| 现象 | 可以检查什么 |
| --- | --- |
| 找不到 Python 命令 | 普通使用可直接打开离线版；需要源码服务时再安装 Python，并按平台选择 `python3`、`py -3` 或 `python`。 |
| `dist` 不存在或出现 404 | 检查是否完整解压，并进入含 `README.md` 和 `dist/` 的项目根目录。 |
| 页面没有样式、插画或交互 | 检查 `dist/` 是否完整，包含两个 `.mjs` 文件、CSS 和 `assets/`；不要只复制 HTML。确认通过本地 HTTP 地址打开。 |
| 3000 端口被占用 | 把启动命令中的 `3000` 改成 `3001`，并访问 `http://127.0.0.1:3001`。 |
| 终端路径找不到 | 使用真实解压位置，并为整个目录路径加引号；ZIP 版本与 Git 克隆目录名称可能不同。 |

## 修改、测试与重新生成文件

仅运行网页不需要开发工具。需要修改源码时，使用自己有权操作的副本，并先阅读本文件、[参数来源](docs/SOURCES.md)和[授权状态](docs/LICENSE-OPTIONS.md)。

### 手动修改

- `dist/index.html`：页面结构、说明文字。
- `dist/styles.css`：配色、排版与响应式布局。
- `dist/app.mjs`：输入联动、结果与交互。
- `dist/calculations.mjs`：纯计算逻辑和系数。
- `dist/assets/`：小狗 SVG 插画；使用前另看[资产说明](docs/ASSETS.md)。

保存后刷新本地服务页面。修改 `dist/` 不会自动更新离线 HTML，需要重新生成；生成文件也不会自动上传到任何站点。

### 运行计算测试

需要 **Node.js 20 或更高版本**，无需 `npm install`，项目没有第三方依赖。从项目根目录运行：

```sh
npm test
```

测试覆盖八组课程参数、上下限与中值、月龄边界、超过 10 月龄幼犬、成年状态、自定义、能量单位、计算精度、餐次与区间联动、非法输入、Atwater 和混合热量比例。

纯计算测试之外，修改后还应在浏览器实际切换体型与阶段，检查滑块、输入框、错误提示以及手机窄屏布局。测试通过不代表个体喂养方案已经被验证。

### 生成离线版与静态部署包

这两个脚本需要 **Python 3.9 或更高版本**，使用标准库，无需安装 Python 依赖：

```sh
python3 scripts/build-offline.py
python3 scripts/package-static.py
```

Windows 可将 `python3` 换成 `py -3`，或自己的 Python 3 命令。第一个命令输出 `offline/little-doggy-bowl-offline.html`；第二个输出 `releases/little-doggy-bowl-netlify-drop.zip`，其中 `index.html` 位于压缩包根目录。

若已有自己独立部署的网址，可替换离线版的分享地址：

```sh
python3 scripts/build-offline.py --public-url https://your-own-site.example/
```

请将示例域名换成自己真实的 HTTPS 网址。不传参数时，脚本沿用历史 Netlify 分享地址。参数只改变离线文件中的分享链接，不会创建网站、修改 DNS 或部署文件。

## 使用 AI Agent / Codex 协助修改

AI 工具是可选项，普通使用不需要它。请在**自己的副本、指定项目目录或有权操作的仓库**中工作，不要让 Agent 直接修改上游仓库或原维护者的 Netlify 站点。

先让 Agent 阅读 `README.md`、`docs/SOURCES.md` 与 `docs/LICENSE-OPTIONS.md`，确认修改目的和授权范围，再给出具体任务。可以复制下面的中文模板：

```text
请在我指定、且我有权修改的“小狗饭碗”项目副本中完成以下任务：
[在这里写清楚想改的文字、外观或功能，以及验收要求]

先阅读 README.md、docs/SOURCES.md 和 docs/LICENSE-OPTIONS.md。
只操作当前项目目录；保留现有功能、温暖复古绘本风格和手机适配。
所有 RER、ME、Atwater 与混合喂养计算继续在浏览器客户端本地完成，
不新增表单上传、账户、数据库或 AI 接口。
保留通用模式为默认；课程参数标注“用户提供，出处待核实”，
不得称为 FEDIAF、NRC 或 Merck 官方体型细分推荐值。
保留八组区间与中值，切换体型、阶段后实时更新；不擅自添加体重划分。
超过10月龄不自动视为成年；未断奶及特殊阶段不生成普通喂食估算。
不新增 LICENSE，不扩大代码、插画或文字的授权，不改代码版本号。
不修改上游仓库或原 Netlify 站点，不自动 push、连接自动部署或发布。
完成后运行 npm test，检查八组交互与手机布局，
重新生成 offline 单文件和静态部署包，说明改了什么及验证结果。
若工具或环境无法完成某项检查，请如实说明，不声称已经通过。
```

如果电脑已安装并配置 Codex CLI，可在项目根目录进入：

```sh
codex
```

尚未安装时，请查看 [OpenAI 官方 Codex 指引](https://developers.openai.com/learn/codex)，按最新文档安装和登录。也可以使用自己已有、支持项目文件的 Agent 工具；无需为了运行网页而安装 AI 工具。

**网页本地计算与 AI 服务的数据处理是两回事。** 把源码或测试数据主动交给云端 Agent/Codex 后，这些内容按所选服务的条款与设置处理。“工具在本地算”不表示“AI 在本地运行”。建议使用虚构的小狗信息做测试，并确认自己有权向该服务提交相关代码、插画和文字。

## 可选：独立部署自己的副本

部署前先确认代码、插画、文字及独立部署的授权范围；本教程不额外授予许可。需要长期使用自己的网址时，请使用**自己的托管账号和独立站点**。

1. 确认本地测试与页面检查完成，`dist/` 中全部文件完整。
2. 发布目录设为 **`dist`**；不需要构建命令、环境变量、数据库或后端。
3. 可用 Netlify Drop 上传 `dist/` 文件夹。若使用 `releases/little-doggy-bowl-netlify-drop.zip`，请先完整解压，再上传其中根目录含 `index.html` 的文件夹；不要多包一层目录。
4. 若读取仓库配置，`netlify.toml` 只声明 `publish = "dist"`，没有构建命令。选择手动发布即可，无需连接 Netlify 自动部署。
5. 在自己的新网址检查模块、插画、计算和手机布局；如需离线分享链接指向新站，再使用 `--public-url` 重新生成离线版。

不要覆盖原维护者的站点，不要连接或修改其自动部署设置。生成压缩包是本地操作，不会自动发布。更多说明见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 功能与温暖绘本设计

- 选择预计成年体型、月龄、实际生长阶段、当前体重、食品 ME 与餐次，实时查看初始喂养参考。
- 三种模式：通用参考、幼犬课程参考、完全自定义。
- 课程模式匹配区间，中值起算，支持滑动及输入，切换后联动更新。
- 同时展示系数、系数区间、RER、每日 ME 与克重区间、当前系数对应的每日及每餐量。
- 提供 ME 单位换算、修正 Atwater 粗估、按热量比例分配的混合喂养、BCS 知识、复制、分享与重置。
- 纸张感底色、柔和配色、圆润卡片与原创小狗 SVG 插画，保持简单直观；资产来源见 [docs/ASSETS.md](docs/ASSETS.md)。

## 三种系数模式

### 通用参考系数（默认）

采用 [Merck Veterinary Manual 的公开通用系数](https://www.merckvetmanual.com/multimedia/table/daily-maintenance-energy-requirements-for-dogs-and-cats)：

| 实际阶段／状态 | 系数 |
| --- | ---: |
| 已断奶幼犬，4 月龄前 | 3.0 |
| 已断奶幼犬，后续生长期 | 2.0 |
| 未绝育成年犬 | 1.8 |
| 已绝育成年犬 | 1.6 |
| 易肥胖成年犬 | 1.4 |

Merck 原表幼犬标签为 `<4 mo`、`>4 mo`；工具为使分组连续，将恰好 4 月龄归入后阶段，这是界面约定。**超过 10 月龄不自动视为成年**，是否完成生长需明确选择实际阶段。通用模式只有单点参考，不虚构上下限。

### 幼犬课程参考系数

以下为**宠物营养课程参考参数；用户提供，出处待核实**。不是 FEDIAF、NRC 或 Merck 官方体型细分推荐值，原始文献核实前不作为网站默认模式。

| 预计成年体型 | 4 月龄前 | 初始中值 | 4～10 月龄 | 初始中值 |
| --- | ---: | ---: | ---: | ---: |
| 小型犬（预计成年体重 10kg 以内） | 3.0～3.5 | 3.25 | 2.0～2.5 | 2.25 |
| 中型犬 | 2.5～3.0 | 2.75 | 1.8～2.2 | 2.0 |
| 大型犬 | 2.0～2.25 | 2.125 | 1.6～2.0 | 1.8 |
| 巨型犬 | 1.8～2.2 | 2.0 | 1.4～1.8 | 1.6 |

仅小型犬提供上述体重范围。本工具未自行定义中型、大型及巨型犬体重分界。中值只是计算起点，并非适合所有犬只的最佳值。

课程区间仅覆盖健康、已断奶且符合所列月龄的幼犬。超过 10 月龄但尚未成年、体型不确定或已成年时，课程模式不生成不适用的结果，可使用通用模式或完全自定义。

### 完全自定义系数

允许输入任意有效正数，不受课程区间限制。没有预设参考上下限，页面如实显示“无预设参考区间”。请结合实际生长、体况及专业意见选择系数。

## 计算方法

体重均为**当前体重**，预计成年体型只用于课程区间选择。

```text
RER（kcal/日） = 70 × 当前体重（kg）^0.75
每日 ME 需求（kcal/日） = RER × 当前系数
每日食品克重（g/日） = 每日 ME 需求 × 1000 ÷ 食品 ME（kcal/kg）
每餐食品克重（g/餐） = 每日食品克重 ÷ 每日喂食次数
```

RER 是静息能量需求，ME 是代谢能。课程能量与克重范围分别代入系数上下限。计算不提前舍入，结果通常显示一位小数；大型犬前期中值以 `2.125` 参与计算。

### 修正 Atwater：食品代谢能粗估

优先使用厂家可靠 ME。未知时可用同一**原物质基础（as-fed）**的五项百分比粗估：

```text
NFE% = 100 − 粗蛋白质% − 粗脂肪% − 粗纤维% − 水分% − 粗灰分%
食品 ME（kcal/kg） = 10 ×（3.5 × 粗蛋白质% + 8.5 × 粗脂肪% + 3.5 × NFE%）
```

NFE 是无氮浸出物差值估算。五项都需填写，未知项不默认为零，不能混用干物质和原物质数据。AAFCO 原文使用平均分析值；标签保证最低／最高值代入只能粗估，不等同于实测或营养完整性判断。

### 混合喂养：按热量比例分配

```text
食品 i 每日热量 = 当前系数对应的每日 ME × 食品 i 热量占比 ÷ 100
食品 i 每日克重 = 食品 i 每日热量 × 1000 ÷ 食品 i ME（kcal/kg）
```

占比是**热量比例**，不是重量比例，合计须为 100%。例如每日 400 kcal，4000 kcal/kg 干粮占 60%、1000 kcal/kg 湿粮占 40%，分别为 60g、160g。满足热量不代表满足全部营养需求，仍需考虑食品阶段适用性与完整均衡。

## 每只小狗都有自己的饭量

本工具适用于**健康、已断奶犬只**的日常初始估算。未断奶、妊娠、哺乳、患病及特殊饮食管理应咨询兽医或专业宠物营养师，页面不生成普通预设估算。

即使品种、年龄、体重相同，实际能量需求也可能不同。请结合年龄与实际发育阶段、体重变化及生长曲线、体况评分（BCS）、活动量、绝育状态、食欲与实际摄入、排便与消化、健康状态以及食品营养组成和消化利用情况调整。

BCS 应结合体重、肋骨触摸、俯视腰线、侧视腹线及生长趋势综合观察。幼犬不应完全照搬成年犬外形标准，应以健康、稳定的生长发育为目标，避免只凭一次体重变化或食欲表现大幅调整食量。

## 本地计算与隐私

**所有营养计算在本地完成，不需要上传个人数据、私人记录或宠物病历，也不需要提供 AI API 密钥。**

RER、每日 ME、食品克重、修正 Atwater 和混合喂养均在浏览器客户端本地计算，不向服务器上传表单或个人数据，不保存小狗档案，不写入浏览器持久存储，刷新后恢复初始值。

分享只包含网站链接，复制结果仅在用户主动操作时交给浏览器剪贴板。在线托管平台可能处理提供网页所需的常规访问记录。使用云端 Agent 修改时主动提交的源码或测试数据，仍按对应 AI 服务处理，建议使用虚构数据；这与网页本身的本地计算不同。检查范围见 [docs/SECURITY-REVIEW.md](docs/SECURITY-REVIEW.md)。

## 技术架构与目录

HTML、CSS 与浏览器原生 JavaScript ES Modules，无框架、第三方运行依赖、账户、数据库或 AI 接口。纯计算与界面逻辑分开，静态源码无需构建。

```text
little-bowl-for-dogs-main/         # ZIP 解压目录；Git 克隆目录通常无 -main
├── README.md
├── CHANGELOG.md
├── package.json                  # Node 测试等快捷命令，无依赖
├── netlify.toml                  # 仅声明 publish = "dist"
├── dist/                         # 可直接托管的原始静态源码
│   ├── index.html
│   ├── styles.css
│   ├── app.mjs
│   ├── calculations.mjs
│   └── assets/                   # SVG 插画
├── tests/calculations.test.mjs
├── offline/little-doggy-bowl-offline.html
├── scripts/
│   ├── build-offline.py
│   └── package-static.py
└── docs/
    ├── SOURCES.md
    ├── ASSETS.md
    ├── DEPLOYMENT.md
    ├── SECURITY-REVIEW.md
    ├── LICENSE-OPTIONS.md
    └── GITHUB-PUBLISHING.md
```

`releases/` 是打包脚本生成的输出目录。源码分享与仓库更新说明见 [docs/GITHUB-PUBLISHING.md](docs/GITHUB-PUBLISHING.md)。

## 参考来源

- [Merck：Nutritional Requirements of Small Animals](https://www.merckvetmanual.com/management-and-nutrition/nutrition-small-animals/nutritional-requirements-of-small-animals)：RER 与个体调整原则。
- [Merck：犬猫每日维持能量需求表](https://www.merckvetmanual.com/multimedia/table/daily-maintenance-energy-requirements-for-dogs-and-cats)：通用幼犬与成年犬系数。
- [AAFCO：Calorie Content](https://www.aafco.org/resources/startups/calorie-content/)：原物质基础的修正 Atwater。
- [WSAVA：犬 BCS 图表 PDF](https://wsava.org/wp-content/uploads/2025/06/WSAVA_BCSCat_BCSDog_Nutrition_250612.pdf)：九分制及肋骨、腰线、腹线观察。

课程八组参数与这些公开来源分开标注，不能借机构名称为未核实参数背书。准确支持范围及使用限制见 [docs/SOURCES.md](docs/SOURCES.md)。外部资料保留各自权利，不表示机构审核或认可本工具。

## 授权状态与后续选择

**当前不添加 `LICENSE`，保留现有权利，不授予通用开源许可。** GitHub 公开可见、提供下载及教程，不自动给予商用、修改、再分发或部署的一般许可；适用法律、GitHub 条款及单独授权应按各自范围判断。

后续可评估的方向，尚未实施：

| 方向 | 需理解的边界 |
| --- | --- |
| 继续无额外许可 | 保持当前状态，不从公开可见推定获得进一步权限。 |
| 有限非商业个人学习／自用、私下修改 | 需明确对象、用途与范围；带用途限制的许可不属于 OSI 定义的开源许可。 |
| MIT | 对明确纳入的内容允许商业使用，不能再附加“仅个人／非商业”限制。 |

需分别确认公开 fork、平台外再分发、私下修改、自用部署与公开部署，以及代码、SVG 插画、文字的范围。代码许可不能自动覆盖所有资产。教程和 AI 示例均不替代授权；详细评估见 [docs/LICENSE-OPTIONS.md](docs/LICENSE-OPTIONS.md)，插画说明见 [docs/ASSETS.md](docs/ASSETS.md)。

## 可选的历史在线示例

以下地址仅保留作历史示例，不是项目主要交付方式，也不保证长期在线、更新或技术支持：

- Netlify 历史示例（维护者提供）：https://dogbowl-howtoeat.netlify.app
- Sites 历史备用示例：https://little-doggy-bowl.buzzydragonfly64.chatgpt.site/

更适合保存的是完整源码与离线文件；如需自己的长期网址，请在确认授权后自行独立部署。

## 版本记录

| 日期（北京时间） | 说明 |
| --- | --- |
| 2026-12-02 | 整理静态源码项目，保留三模式、八组课程区间、ME 粗估、混合喂养、BCS 与科学说明，补充测试、离线版和打包。 |
| 2026-12-02 | 文档更新：改为 GitHub 源码分享优先，补充新手下载、离线与源码运行、Agent 修改和独立部署教程，说明本地计算、维护及授权边界；仅文档更新，不更改代码版本。 |

数字是参考，观察才是了解小狗的开始。

没有完全相同的小狗，也没有适合所有小狗的固定饭量。希望每一只小狗都能在科学、耐心和关爱中健康成长。
