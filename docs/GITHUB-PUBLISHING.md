# GitHub 仓库与更新说明

## 已确认的发布目标

- 网站名称：小狗饭碗 · Little Doggy Bowl。
- 使用维护者自行创建的现有 Public 仓库：[slBLUE-sketch/little-bowl-for-dogs](https://github.com/slBLUE-sketch/little-bowl-for-dogs)。不创建同名替代仓库。
- 英文项目简介：`A simple and interactive daily feeding calculator for dogs.`（亦见 README）。
- 仓库页面保留维护者设置的中文简介；当前集成支持文件写入，但修改仓库设置的请求返回 HTTP 403，未更改该简介。
- 默认分支：`main`。
- 授权状态：维护者选择暂不添加 `LICENSE`，保留现有权利。
- 本次 GitHub 授权已核对为该仓库所属账号；发布前已确认仓库为空，上传内容为检查后的本项目文件。

GitHub 仓库、Netlify 生产站点与离线 HTML 是三个独立交付位置。向本仓库提交代码不会由本项目自行调用 Netlify；没有部署工作流或站点凭据。当前没有连接 Netlify 持续部署。

## 下载与本地运行

GitHub 的 `Code → Download ZIP` 可下载完整源码。也可使用 Git：

```sh
git clone https://github.com/slBLUE-sketch/little-bowl-for-dogs.git
cd little-bowl-for-dogs
python3 -m http.server 3000 --directory dist
```

在浏览器打开 `http://localhost:3000`。运行测试、离线生成和打包的方法见 [README](../README.md)。

## 后续更新现有仓库

以下命令供维护者在自己的电脑操作。需要 Git 与 GitHub CLI；先通过浏览器授权，核对当前账号具有该仓库的写入权限。不要把密码或令牌发到聊天或提交到仓库。

```sh
gh auth login --web
gh api user --jq .login
git remote -v
git status --short
```

确认 origin 指向上述现有仓库；本项目不包含账号密码或作者邮箱配置。完成修改后，查看暂存差异、运行测试，再提交：

```sh
npm test
git add README.md dist tests offline scripts docs CHANGELOG.md package.json netlify.toml .gitignore
git diff --cached --stat
git diff --cached
git commit -m "Update Little Doggy Bowl"
git push origin main
```

上面的明确路径用于避免顺手加入本地备份。仍需逐项检查暂存内容；不要强制推送或覆盖远端新增修改。如果远端已有新的提交，先拉取并审查差异。需要团队审阅时可改用分支及 Pull Request。

## 保留现有网站

本目录不包含 Sites 项目身份、原仓库历史、账号凭据或部署密钥。本次没有修改 `https://dogbowl-howtoeat.netlify.app`，也没有连接自动部署。未来如决定连接 Netlify，先按 [DEPLOYMENT.md](DEPLOYMENT.md) 在现有项目内备份、核对 Site ID、域名与发布内容，再明确批准首次部署。
