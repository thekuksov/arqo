<p align="center"><img src="docs/images/poki-app-icon.png" width="120" alt="Arqo's icon: a violet face with one raised eyebrow"></p>

<h1 align="center">Arqo</h1>

<p align="center">An AI helper that uses your iPhone for you: it reads the screen, taps, types and scrolls. It shows what it is doing in the Dynamic Island. Free and open source.</p>

Arqo is a fork of [Poki](https://github.com/JosssphZhou/poki) and is not made or supported by Poki's authors.

> **Early test version.** Watch it while it works, and keep approvals on.

## What you need

- An iPhone with iOS 18 or later
- A Mac (macOS 12 or later) or a Windows PC, and a cable
- A free Apple Account
- An AI account: **ChatGPT** (OpenAI decides which plans work in other apps) or an **OpenRouter** key for any of its models. OpenAI, Anthropic, Gemini and DeepSeek keys work too.

No App Store, jailbreak or extra VPN app. If you use a VPN, it can stay on.

## Install

1. Download `Arqo.ipa` and Arqo Setup from [Releases](../../releases/latest).
2. Install `Arqo.ipa` with a sideloading tool such as [Sideloadly](https://sideloadly.io). It signs the app with your own Apple Account.
3. On the iPhone, open **Settings › General › VPN & Device Management** and trust your account.
4. Keep the cable in and open **Arqo Setup**. On a Mac, right-click `Arqo Setup.command` and choose Open. If Developer Mode is off, it turns it on and the iPhone restarts once.
5. Open Arqo and sign in to ChatGPT or add your OpenRouter key.

**Every 7 days:** a free Apple Account signs apps for a week, so install it again the same way. Your chats stay.

**After the iPhone restarts:** connect it and open Arqo Setup again. Until then you can chat, but Arqo can't use other apps.

## Privacy

- Your messages, and pictures of the screen while Arqo works, go to the AI provider you pick. There is no Arqo server and no tracking.
- Your sign-ins and keys stay in the iPhone's Keychain.
- Arqo does not update or sign itself. Poki's update server and its third-party Apple sign-in helpers are switched off here.
- Arqo Setup never asks for an Apple Account. It downloads Apple's developer image from a [public GitHub copy](https://github.com/doronz88/DeveloperDiskImage), and Apple signs it for your iPhone.
- Optional features, such as connectors, contact the services you add yourself.

## Build it yourself

Fork this repository and run the **Build** workflow from the Actions tab.

## Licence

[AGPL-3.0-only](LICENSE), like Poki. The original code is copyright of Poki's authors and contributors; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [CHANGES.md](CHANGES.md). Arqo's character and icon are original and drawn by [tools/make-art.mjs](tools/make-art.mjs).
