import { action, DidReceiveSettingsEvent, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { sendToITerm } from "../iterm";

type SlashSettings = {
    command?: string;
    activate?: boolean;
};

const DEFAULT_COMMAND = "/help";

const SVG_DEFAULT = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><path d="M 50 112 L 96 32" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/><circle cx="100" cy="32" r="9" fill="#D97757"/></svg>`;

const SVG_CLEAR = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><path d="M 28 72 L 60 38 L 116 38 L 116 106 L 60 106 Z" fill="none" stroke="#D97757" stroke-width="8" stroke-linejoin="round"/><path d="M 72 58 L 100 86 M 100 58 L 72 86" stroke="#D97757" stroke-width="6" stroke-linecap="round"/></svg>`;

const SVG_COMPACT = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><path d="M 22 22 L 60 60 M 60 30 L 60 60 L 30 60" stroke="#D97757" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M 122 122 L 84 84 M 84 114 L 84 84 L 114 84" stroke="#D97757" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const SVG_REVIEW = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><circle cx="62" cy="62" r="30" stroke="#D97757" stroke-width="8" fill="none"/><line x1="84" y1="84" x2="116" y2="116" stroke="#D97757" stroke-width="10" stroke-linecap="round"/></svg>`;

const SVG_HELP = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><path d="M 50 56 a 22 22 0 1 1 22 22 v 16" fill="none" stroke="#D97757" stroke-width="10" stroke-linecap="round"/><circle cx="72" cy="110" r="6" fill="#D97757"/></svg>`;

const SVG_USAGE = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#1A1A1A"/><rect x="30" y="78" width="18" height="38" rx="3" fill="#D97757"/><rect x="63" y="58" width="18" height="58" rx="3" fill="#D97757"/><rect x="96" y="36" width="18" height="80" rx="3" fill="#D97757"/></svg>`;

function dataUri(svg: string): string {
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

const ICON_BY_COMMAND: Record<string, string> = {
    "/clear": dataUri(SVG_CLEAR),
    "/compact": dataUri(SVG_COMPACT),
    "/review": dataUri(SVG_REVIEW),
    "/help": dataUri(SVG_HELP),
    "/usage": dataUri(SVG_USAGE)
};

const DEFAULT_ICON = dataUri(SVG_DEFAULT);

function normalize(raw: string | undefined): string {
    const cmd = raw?.trim() || DEFAULT_COMMAND;
    return cmd.startsWith("/") ? cmd : `/${cmd}`;
}

async function applyVisuals(action: WillAppearEvent<SlashSettings>["action"], cmd: string): Promise<void> {
    await action.setTitle(cmd);
    await action.setImage(ICON_BY_COMMAND[cmd.toLowerCase()] ?? DEFAULT_ICON);
}

@action({ UUID: "com.mishigo.claude-terminal.slash" })
export class SlashCommand extends SingletonAction<SlashSettings> {
    override async onWillAppear(ev: WillAppearEvent<SlashSettings>): Promise<void> {
        await applyVisuals(ev.action, normalize(ev.payload.settings.command));
    }

    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<SlashSettings>): Promise<void> {
        await applyVisuals(ev.action, normalize(ev.payload.settings.command));
    }

    override async onKeyDown(ev: KeyDownEvent<SlashSettings>): Promise<void> {
        const cmd = normalize(ev.payload.settings.command);
        await sendToITerm(cmd, { newline: true, activate: ev.payload.settings.activate ?? false });
    }
}
