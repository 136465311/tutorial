---
title: Mac 安装 Codex
description: Codex 客户端、VS Code 插件及环境配置教程。
product: Codex 安装教程
---

## 4. 下载并安装 Codex【ChatGPT】

可以使用 Codex 客户端，或者在 VS Code 中安装 Codex 插件。

- 需要梯子：[Codex 官方网站](https://openai.com/zh-Hans-CN/codex/)
- 不需要梯子：[Microsoft Store 下载](https://apps.microsoft.com/detail/9plm9xgg6vks?hl=zh-CN&gl=CN)

![Codex 客户端下载页面](../vendor/Codex%20客户端下载页面.png)

这一步需要打开梯子下载，或者百度搜索 Codex 客户端官方下载。

## 5. 配置环境

打开：[https://transitai.chat/](https://transitai.chat/)

获取密钥和 URL。

### 1. 打开 API 密钥页面

进入“我的账户 → API 密钥”。

![我的账户中的 API 密钥页面](../vendor/我的账户中的%20API%20密钥页面.png)

### 2. 选择订阅分组

选择对应的订阅分组。

![订阅分组选择页面](../vendor/订阅分组选择页面.png)

### 3. 获取 API Key 和 URL

复制页面提供的 API Key 和 URL。

![API Key 和 URL](../vendor/API%20Key%20和%20URL.png)

### 4. 配置 Codex【ChatGPT】一定要看这里！！！！！！
#### 第一步：打开终端
在 Mac 上操作：
1. 按下键盘上的 Command + 空格
2. 输入：终端
3. 点击打开「终端」应用
打开后，会看到一个黑色或白色的命令窗口。
#### 第二步：写入配置文件
> [!IMPORTANT]
> 1.修改config.toml
> 复制下面的代码：在 终端   粘贴   回车  即可！

cp ~/.codex/config.toml ~/.codex/config.toml.bak
mkdir -p ~/.codex && cat > ~/.codex/config.toml << 'EOF'

```toml
model_provider = "OpenAI"
model = "gpt-5.6-sol"
review_model = "gpt-5.6-sol"
model_reasoning_effort = "max"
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