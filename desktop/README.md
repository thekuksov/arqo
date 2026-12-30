# Arqo Setup

A small program that prepares an iPhone for Arqo over USB. Run it once after every iPhone restart.

It checks that the iPhone trusts this computer, turns on Developer Mode if needed, and loads Apple's developer image. It never asks for an Apple Account.

- `cli/src/bin/arqo-setup.rs`: the program
- `core/`: the code it uses to talk to the iPhone

Build it with Rust:

```sh
cargo build --release --manifest-path desktop/Cargo.toml -p poki-setup-cli --bin arqo-setup
```

Options: `--udid <id>` picks one iPhone, `--no-wait` stops if none is connected, `--version` prints the version.
