import { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { sendToITerm } from "../iterm";

type RawSettings = {
    text?: string;
    label?: string;
    appendEnter?: boolean;
    activate?: boolean;
};

@action({ UUID: "com.mishigo.claude-terminal.raw" })
export class RawSend extends SingletonAction<RawSettings> {
    override onWillAppear(ev: WillAppearEvent<RawSettings>): Promise<void> | void {
        const label = ev.payload.settings.label?.trim();
        if (label) return ev.action.setTitle(label);
        const text = ev.payload.settings.text ?? "";
        const preview = text.slice(0, 12);
        return ev.action.setTitle(preview || "Send");
    }

    override async onKeyDown(ev: KeyDownEvent<RawSettings>): Promise<void> {
        const text = ev.payload.settings.text ?? "";
        await sendToITerm(text, {
            newline: ev.payload.settings.appendEnter ?? true,
            activate: ev.payload.settings.activate ?? false
        });
    }
}
