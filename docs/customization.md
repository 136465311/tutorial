---
title: Windows 安装 Claude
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

![获取 API Key 和 URL](./vendor/claude/09-api-key-and-url.png)

- 打开文件资源管理器，找到 `C:\Users\你的用户名\.claude` 文件夹（如果没有则创建），如下图：

![.claude 文件夹位置](./vendor/claude/10-claude-folder.png)

- 修改 `settings.json`，用 Notepad++ 或者记事本打开，直接复制下面的内容并全部替换：

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://transitai.chat",
    "ANTHROPIC_AUTH_TOKEN": "这个要替换成自己的密钥",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "CLAUDE_CODE_ATTRIBUTION_HEADER": "0"
  }
}
```

配置好后重启 VS Code，即可使用。

如果不行，请检查配置。

## （五）使用 Claude

### 切换模型

![打开模型切换菜单](./vendor/claude/11-switch-model.png)

![选择 Claude 模型](./vendor/claude/12-switch-model-result.png)
