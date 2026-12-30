//! Arqo Setup: plug the iPhone in, open this, and Arqo can use the phone until it restarts.
//!
//! It trusts the phone over USB, checks Developer Mode and mounts Apple's developer disk image.
//! It talks to the phone, to Apple's signing server (gs.apple.com) and to the public mirror of
//! Apple's image on GitHub. It never asks for an Apple Account and installs nothing.
use poki_setup_core::{Reporter, Result, device};
use std::time::Duration;

const HELP: &str = "Arqo Setup prepares an iPhone for Arqo.\n\nPlug the iPhone in, unlock it and run arqo-setup.\n\n  --udid <id>   choose one of several iPhones\n  --no-wait     close at once when done (for scripts)\n  --version     show the version";

async fn prepare(udid: Option<&str>) -> Result<()> {
    let reporter = Reporter::stderr();
    let phone = device::prepare::trusted_usb(udid, &reporter).await?;
    if !device::devmode::status(&phone).await? {
        println!("\nDeveloper Mode is off. Watch the iPhone: it may restart, then asks you to turn it on.\n");
        if !device::devmode::enable(&phone, &reporter).await? {
            device::devmode::wait_until_on(&phone.udid, &reporter, Duration::from_secs(600)).await?;
        }
    }
    // After a restart the phone is a new connection.
    let phone = device::prepare::trusted_usb(Some(&phone.udid), &reporter).await?;
    device::ddi::mount(&phone, &reporter).await?;
    if !device::ddi::mounted(&phone).await? {
        return Err(poki_setup_core::Error::device("The iPhone did not confirm the preparation. Reconnect it and try again."));
    }
    Ok(())
}

#[tokio::main]
async fn main() -> std::process::ExitCode {
    let (mut udid, mut wait) = (None, true);
    let mut args = std::env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--udid" => udid = args.next(),
            "--no-wait" => wait = false,
            "--version" => {
                println!("Arqo Setup {}", poki_setup_core::full_version());
                return std::process::ExitCode::SUCCESS;
            }
            _ => {
                println!("{HELP}");
                return if arg == "--help" || arg == "-h" { std::process::ExitCode::SUCCESS } else { std::process::ExitCode::from(2) };
            }
        }
    }
    println!("Arqo Setup\n\nPlug the iPhone in with a cable and unlock it.\n");
    let ok = match prepare(udid.as_deref()).await {
        Ok(()) => {
            println!("\nDone. Unplug the iPhone and open Arqo.\nAfter the iPhone restarts, run this again.");
            true
        }
        Err(e) => {
            println!("\nNot ready yet: {e}\nFix that, then open Arqo Setup again.");
            false
        }
    };
    if wait {
        println!("\nPress Return to close.");
        let _ = std::io::stdin().read_line(&mut String::new());
    }
    if ok { std::process::ExitCode::SUCCESS } else { std::process::ExitCode::FAILURE }
}
