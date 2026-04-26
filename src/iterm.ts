import { spawn } from "node:child_process";

export type SendOptions = {
    newline?: boolean;
    activate?: boolean;
};

/**
 * Sends text to the current session of the front iTerm2 window via AppleScript.
 * The text is passed as an argv parameter (not interpolated into the script),
 * so no escaping concerns.
 */
export function sendToITerm(text: string, options: SendOptions = {}): Promise<void> {
    const newline = options.newline ?? true;
    const activate = options.activate ?? false;

    const script = `on run argv
  set theText to item 1 of argv
  tell application "iTerm2"
    ${activate ? "activate" : ""}
    tell current session of current window
      write text theText newline ${newline ? "yes" : "no"}
    end tell
  end tell
end run
`;

    return new Promise((resolve, reject) => {
        const child = spawn("osascript", ["-", text]);
        let stderr = "";
        child.stderr.on("data", (d) => (stderr += d.toString()));
        child.on("error", reject);
        child.on("close", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`osascript exited ${code}: ${stderr.trim()}`));
        });
        child.stdin.write(script);
        child.stdin.end();
    });
}
