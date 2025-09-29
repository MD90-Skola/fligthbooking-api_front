// ChatContainer.jsx
import React, { useEffect } from "react";
import ChatUI from "./ChatUI";
import { useChatActions, useChatState } from "../../store/ChatContext";

/**
 * Event-protokoll:
 *  - "ui:openChat"                     → öppna chatpanelen (hanteras i överordnat UI)
 *  - "chat:openAndSend" {text}         → öppna + skicka text (ex. "Boka flight 6")
 *  - "chat:showCard"   {id:number}     → öppna + visa fokuserat flight-kort ("Vill du boka?")
 */
export default function ChatContainer({ mode = "compact", quick = [], ...props }) {
    const { messages, loading, error } = useChatState();
    const { send } = useChatActions();

    useEffect(() => {
        const openPanel = () => window.dispatchEvent(new Event("ui:openChat"));

        const onOpenAndSend = (e) => {
            const text =
                typeof e?.detail === "string" ? e.detail : e?.detail?.text || "";
            openPanel();
            if (text) send(text);
        };

        const onShowCard = (e) => {
            const id = e?.detail?.id;
            if (id == null) return;
            openPanel();
            // Skicka en intern token som ChatUI fångar och renderar som ett fokuserat kort:
            send(`__SHOW_FLIGHT_CARD__:${id}`);
        };

        window.addEventListener("chat:openAndSend", onOpenAndSend);
        window.addEventListener("chat:showCard", onShowCard);
        return () => {
            window.removeEventListener("chat:openAndSend", onOpenAndSend);
            window.removeEventListener("chat:showCard", onShowCard);
        };
    }, [send]);

    return (
        <ChatUI
            messages={messages}
            loading={loading}
            error={error}
            onSend={send}
            quick={quick}
            mode={mode}
            {...props}
        />
    );
}
