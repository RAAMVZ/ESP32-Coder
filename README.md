<div align="center">

<img width="760" alt="ESP32 Coder" src="docs/assets/esp32coder-logo-rounded.png" />

### Free portable offline IDE for ESP32 on Windows

Arduino C++, MicroPython (beta) and Rust (beta) in one standalone app, with Arduino IDE and PlatformIO project import (Arduino C++ only).<br>
No VS Code or plugins required.

[![Latest release](https://img.shields.io/github/v/release/RAAMVZ/ESP32-Coder?label=release&color=2ea44f)](https://github.com/RAAMVZ/ESP32-Coder/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/RAAMVZ/ESP32-Coder/total?color=blue)](https://github.com/RAAMVZ/ESP32-Coder/releases)
![Platform](https://img.shields.io/badge/platform-Windows-0078D6?logo=windows)
![Offline](https://img.shields.io/badge/works-offline-success)
[![Sigstore](https://img.shields.io/badge/release-signed%20%28Sigstore%29-blueviolet)](https://raamvz.github.io/ESP32-Coder/sigstore-en.html)

**[⬇️ Download for Windows](https://github.com/RAAMVZ/ESP32-Coder/releases/latest)** ·
**[🌐 Website](https://raamvz.github.io/ESP32-Coder/en.html)** ·
**[📖 Docs](https://raamvz.github.io/ESP32-Coder/docs-en.html)** ·


<br>

<img src="docs/assets/interface-light-en-coder-css.png?v=shots-2027-1" width="900" alt="ESP32 Coder main window in the light theme: project tree, code editor and build output" />

</div>

---

## ✨ Why ESP32 Coder

| | |
|---|---|
| ◎ **Works offline** | Fully offline once components are installed. A VPN may interfere with downloads and updates. |
| ▣ **All in one app** | Editor, compiler, flasher, Serial Monitor and Plotter, with Arduino C++, MicroPython (beta) and Rust (beta) modes. |
| ϟ **Turbo builds** | Multicore parallel compilation, persistent object cache, ccache. |
| ◇ **Smart dependency scan** | Finds required libraries via `#include` and skips unused sources. |
| ⬡ **Whole ESP32 family** | ESP32, S2, S3, C3, C6 and H2 boards and modules. |
| ⇣ **Easy import** | Open Arduino IDE and PlatformIO projects together with their libraries. |
| ◌ **No forced updates** | No forced component updates, plus quick rollback to earlier core and library versions. |

## 🚀 Quick start

1. Download the **ZIP archive** from the [latest release](https://github.com/RAAMVZ/ESP32-Coder/releases/latest)
   *(the separate `.exe` asset is used by the built-in updater)*.
2. Unpack it anywhere — no installation required — and run **ESP32 Coder**.
3. Open **Components** and install the tools for Arduino C++, MicroPython (beta) or Rust (beta). Shared tools include esptool and 7-Zip.
4. Create or import an Arduino C++ project, or create a MicroPython (beta)/Rust (beta) project, select your board and port, then upload firmware, flash a Rust ELF via espflash, or transfer MicroPython files.

Want to try it right away? Grab a sample project:
[ESP32 Smart Monitor](docs/assets/ESP32_Smart_Monitor_Coder.zip) ·
[Arduino import example](docs/assets/Arduino_Import_Example.zip) ·
[PlatformIO import example](docs/assets/PlatformIO_Import_Example.zip)

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/assets/serial-en-coder-css.png?v=shots-2027-1" alt="Serial Monitor" /><br><b>Serial Monitor</b></td>
    <td align="center"><img src="docs/assets/plotter-en-coder-css.png?v=shots-2027-1" alt="Plotter" /><br><b>Real-time Plotter</b></td>
  </tr>
</table>

## 🧰 Features

<details open>
<summary><b>Projects</b></summary>

- Create and open projects, browse recent projects, restore deleted items
- Import Arduino IDE and PlatformIO projects (Arduino C++ only); work with multiple files
- A dedicated `libs/` folder for each project's libraries
</details>

<details>
<summary><b>MicroPython (beta)</b></summary>

- Install Python, mpremote and MicroPython firmware for the selected ESP32 board
- Create MicroPython (beta) projects with `main.py`; **Check** validates all project `.py` files, including `lib/`, and highlights errors in the editor and Output
- Run scripts and copy files to the board via mpremote; Serial Monitor and REPL
- Search GitHub for MicroPython libraries and install `.py`, `.mpy` and JSON files into the project `lib/` folder
- Flash MicroPython `.bin` firmware via esptool and transfer project files with mpremote

</details>

<details>
<summary><b>Rust (beta)</b></summary>

- Cargo projects with `Cargo.toml`, `src\main.rs`, `build.rs` and `.cargo\config.toml` generated for the selected chip
- Verify with `cargo check --release` and build with `cargo build --release`
- Components: rustup, Rust stable (rustc, cargo, rust-src), Rust targets, espup, Espressif Rust toolchain and espflash
- Flash the built Cargo ELF firmware via espflash; crates from `Cargo.toml` are shown in the Rust library tab
</details>

<details>
<summary><b>Code editor</b></summary>

- Syntax highlighting for C/C++, Python, Rust, HTML, CSS and JavaScript; autocomplete, folding, file tabs
- Matching brackets and HTML tags, nesting guides
- Regex search & replace; jump to files, symbols and definitions (`Ctrl+P`, `F12`)
- Line operations: comment, duplicate, move
</details>

<details>
<summary><b>Build & cache</b></summary>

- Verify and build ESP32 firmware with multicore parallel compilation
- Object cache reused across builds and restarts; ccache support
- Build progress, cache statistics, ⚡ / ♻️ markers, cancel at any time
- Build Rust (beta) projects with Cargo for the selected chip (Xtensa via the esp toolchain, RISC-V via stable Rust)
- Static analysis with cppcheck; copy errors for AI analysis in one click
</details>

<details>
<summary><b>Libraries & components</b></summary>

- Library Manager: install, update, pin versions, import from a folder
- Search libraries on GitHub; detect dependencies from `#include`
- Components Manager: shared esptool and 7-Zip, Arduino ESP32 Core, SDK and toolchain, plus Python, mpremote and MicroPython firmware, and Rust components (rustup, Rust stable, targets, espup, Espressif Rust toolchain, espflash)
- Version check for core, SDK, tools and libraries
</details>

<details>
<summary><b>Flashing & tools</b></summary>

- Inspect board information, including chip and flash details; upload compiled firmware or flash a ready-made `.bin` via esptool
- Build and flash LittleFS filesystem images separately
- Build and flash Rust (beta) firmware from the Cargo ELF via espflash
- Serial Monitor and graphical Plotter
</details>

## 🔒 Security & trust

Every release is checked and signed, and the reports are public:

- **[Antivirus report](https://raamvz.github.io/ESP32-Coder/security-en.html)** — published scan results for the release artifacts
- **[Sigstore build attestation](https://raamvz.github.io/ESP32-Coder/sigstore-en.html)** — verifies the identity of the published release artifacts
- **[Code security audit](https://raamvz.github.io/ESP32-Coder/audit-en.html)**

## ❓ FAQ

<details>
<summary><b>Do I need Arduino IDE or VS Code?</b></summary>

No. ESP32 Coder is a standalone Windows app with Arduino C++, MicroPython (beta) and Rust (beta) modes. Required SDKs, toolchains and Rust components are installed from its interface.
</details>

<details>
<summary><b>Can I flash a .bin without the source code?</b></summary>

Yes, if the BIN matches the target board and its flash layout.
</details>

<details>
<summary><b>Can LittleFS be flashed independently?</b></summary>

Yes. A separate mode writes a prepared LittleFS image — use the correct partition address and layout.
</details>

<details>
<summary><b>How do I get updates?</b></summary>

Download the latest GitHub Release or use the app's built-in signed-update check.
</details>

## 💬 Feedback

Found a bug or have an idea? [Open an issue](https://github.com/RAAMVZ/ESP32-Coder/issues) — and if ESP32 Coder saves you time, a ⭐ helps other makers find it.
