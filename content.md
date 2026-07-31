---
title: Windows 安装 Codex
description: Codex 客户端、VS Code 插件及环境配置教程。
product: Codex 安装教程
---

## 4. 下载并安装 Codex【ChatGPT】

可以使用 Codex 客户端，或者在 VS Code 中安装 Codex 插件。

- 需要梯子：[Codex 官方网站](https://openai.com/zh-Hans-CN/codex/)
- 不需要梯子：[Microsoft Store 下载](https://apps.microsoft.com/detail/9plm9xgg6vks?hl=zh-CN&gl=CN)

![Codex 客户端下载页面](./vendor/Codex%20客户端下载页面.png)

这一步需要打开梯子下载，或者百度搜索 Codex 客户端官方下载。

## 5. 配置环境

打开：[https://transitai.chat/](https://transitai.chat/)

获取密钥和 URL。

### 1. 打开 API 密钥页面

进入“我的账户 → API 密钥”。

![我的账户中的 API 密钥页面](./vendor/我的账户中的%20API%20密钥页面.png)

### 2. 选择订阅分组

选择对应的订阅分组。

![订阅分组选择页面](./vendor/订阅分组选择页面.png)

### 3. 获取 API Key 和 URL

复制页面提供的 API Key 和 URL。

![API Key 和 URL](./vendor/API%20Key%20和%20URL.png)

### 使用编辑配置

打开文件资源管理器，找到以下文件夹：

```text
C:\Users\你的用户名\.codex
```

如果没有 `.codex` 文件夹，请手动创建。

![.codex 文件夹位置](./vendor/.codex%20文件夹位置.png)

> [!IMPORTANT]
> 一定要仔细阅读下面的配置步骤。

### 修改 config.toml

使用 Notepad++ 或记事本打开 `config.toml`，清空原有内容，然后全部替换为下面的配置：

```toml
model_provider = "OpenAI"
model = "gpt-5.6-sol"
review_model = "gpt-5.6-sol"
model_reasoning_effort = "xhigh"
disable_response_storage = true
network_access = "enabled"
windows_wsl_setup_acknowledged = true

[model_providers.OpenAI]
name = "OpenAI"
base_url = "https://transitai.chat/"
wire_api = "responses"
requires_openai_auth = true

[features]
goals = true
```
- 创建 auth.json 文件，在文件添加以下内容：
```toml
{
  "OPENAI_API_KEY": "sk-xxxxxx"
}
```

> [!IMPORTANT]
> 将 `sk-xxxxxx` 替换为你复制的真实密钥。全部替换后记得保存，不要把自己的密钥发送给其他人。

配置完成后重启 Codex，即可开始使用。

如果仍然无法使用，请重新检查 `config.toml`、`auth.json`、API Key 和 URL 是否填写正确。

## （五）使用 Codex 插件

已经安装 Codex 客户端并且不需要插件的用户，可以忽略本节。

### 下载并安装 VS Code

打开：[https://code.visualstudio.com/](https://code.visualstudio.com/)

下载并安装 VS Code。

### 安装 Codex 插件

在 VS Code 的扩展页面中搜索并安装 Codex 插件。

![VS Code 中安装 Codex 插件](./vendor/VS%20Code%20中安装%20Codex%20插件.png)

### 使用 Codex

先完成第 5 步的环境配置，然后在 VS Code 右侧点击 Codex，即可开始对话。

![VS Code 中打开 Codex](./vendor/VS%20Code%20中打开%20Codex.png)

尽情使用！
