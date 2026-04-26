import streamDeck from "@elgato/streamdeck";

import { SlashCommand } from "./actions/slash-command";
import { PermissionResponse } from "./actions/permission-response";
import { RawSend } from "./actions/raw-send";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new SlashCommand());
streamDeck.actions.registerAction(new PermissionResponse());
streamDeck.actions.registerAction(new RawSend());

streamDeck.connect();
