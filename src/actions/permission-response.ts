import { action, DidReceiveSettingsEvent, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import streamDeck from "@elgato/streamdeck";
import { sendToITerm } from "../iterm";

type Choice = "1" | "2" | "3";

type PermissionSettings = {
    choice?: Choice;
    activate?: boolean;
};

const TITLES: Record<Choice, string> = {
    "1": "Yes",
    "2": "Yes\n+ skip",
    "3": "No"
};

const SVG_YES = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#173A28"/><path d="M 36 76 L 62 102 L 110 50" stroke="#3DDC84" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const SVG_YES_ALL = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#173A28"/><path d="M 18 78 L 44 104 L 86 58" stroke="#3DDC84" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M 56 78 L 82 104 L 126 58" stroke="#3DDC84" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const SVG_NO = `<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg"><rect width="144" height="144" rx="24" fill="#3A1B1B"/><path d="M 44 44 L 100 100 M 100 44 L 44 100" stroke="#FF5C5C" stroke-width="14" stroke-linecap="round"/></svg>`;

function dataUri(svg: string): string {
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

const IMAGES: Record<Choice, string> = {
    "1": dataUri(SVG_YES),
    "2": dataUri(SVG_YES_ALL),
    "3": dataUri(SVG_NO)
};

async function applyVisuals(action: WillAppearEvent<PermissionSettings>["action"], choice: Choice): Promise<void> {
    streamDeck.logger.info(`PermissionResponse: applying choice=${choice}`);
    await action.setTitle(TITLES[choice]);
    await action.setImage(IMAGES[choice]);
}

@action({ UUID: "com.mishigo.claude-terminal.permission" })
export class PermissionResponse extends SingletonAction<PermissionSettings> {
    override async onWillAppear(ev: WillAppearEvent<PermissionSettings>): Promise<void> {
        await applyVisuals(ev.action, ev.payload.settings.choice ?? "1");
    }

    override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<PermissionSettings>): Promise<void> {
        await applyVisuals(ev.action, ev.payload.settings.choice ?? "1");
    }

    override async onKeyDown(ev: KeyDownEvent<PermissionSettings>): Promise<void> {
        const choice = ev.payload.settings.choice ?? "1";
        await sendToITerm(choice, { newline: false, activate: ev.payload.settings.activate ?? false });
    }
}
