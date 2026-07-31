---
title: Mac 安装 Claude
description: Claude 客户端与 VS Code 的安装和环境配置教程。
product: Claude 安装教程
---

## 4. 下载并安装 Claude

需要魔法：[https://claude.com/](https://claude.com/)

![Claude 官网客户端下载位置](./vendor/claude/01-claude-website.png)

或者可以使用 Claude 客户端，或者在 VS Code 中安装 Codex 插件。

![Claude 客户端或 VS Code 安装方式](./vendor/claude/02-claude-client-or-vscode.png)

## 5. 配置环境

打开：[https://transitai.chat](https://transitai.chat)

### 获取密钥和 URL

#### 1. 在“我的账户 - API 密钥”中

![进入 API 密钥页面](./vendor/claude/03-api-key-menu.png)

#### 2. 选择对应的订阅分组

![选择订阅分组](./vendor/claude/04-subscription-group.png)

## 6. Claude 客户端

然后启动 App，先不要登录。Mac 端在顶部菜单栏寻找；Windows 按官方文档，点击桌面版左上角三条横线：

- `Help -> Troubleshooting -> Enable Developer mode`

![启用 Developer Mode](./vendor/claude/05-enable-developer-mode.png)

然后，继续在顶部选择：

- `Developer -> Configure third-party inference`

进入配置界面：

![打开第三方推理配置](./vendor/claude/06-configure-third-party-inference.png)

配置账号密码：

![填写第三方账号配置](./vendor/claude/07-account-config.png)

![第三方账号配置结果](./vendor/claude/08-account-config-result.png)

## 7. VS Code 使用方式：使用编辑配置

###  获取 API Key 和 URL

![获取 API Key 和 URL](./vendor/claude/13-api-key-and-url.png)

## 配置 Codex
#### 第一步：打开终端
在 Mac 上操作：
1. 按下键盘上的 Command + 空格
2. 输入：终端
3. 点击打开「终端」应用
打开后，会看到一个黑色或白色的命令窗口。

#### 第二步：写入配置文件
如果这一步不会，直接让codex帮忙配置
在根目录下， cd .claude 
然后 vi  settings.json
- 修改 settings.json，直接全部替换复制，保存按esc  然后输入:wq 退出
```toml

{
  "env": {
    "ANTHROPIC_BASE_URL": "https://transitai.chat",
    "ANTHROPIC_AUTH_TOKEN": "输入自己的密钥",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "CLAUDE_CODE_ATTRIBUTION_HEADER": "0"
  }
}
```
配置好后重启vscode !!!! 即可以使用了。
如果不行，请检查配置

## （五）使用 Claude

### 切换模型

![打开模型切换菜单](./vendor/claude/11-switch-model.png)

![选择 Claude 模型](./vendor/claude/12-switch-model-result.png)
