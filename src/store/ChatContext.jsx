import React, { createContext, useContext, useMemo, useReducer } from "react";
import { ask } from "../services/chatApi";

const ChatStateCtx = createContext(null);
const ChatDispatchCtx = createContext(null);

function reducer(state, action) {
    switch (action.type) {
        case "ADD":
            return { ...state, messages: [...state.messages, action.payload] };
        case "LOADING":
            return { ...state, loading: action.payload, error: null };
        case "ERROR":
            return { ...state, error: action.payload, loading: false };
        case "CLEAR":
            return { ...state, messages: [] };
        default:
            return state;
    }
}

export function ChatProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, {
        messages: [
            { role: "assistant", text: "Hej! Jag är din flygassistent ✈️" },
        ],
        loading: false,
        error: null,
    });

    const api = useMemo(() => ({
        async send(message) {
            if (!message?.trim()) return;
            dispatch({ type: "ADD", payload: { role: "user", text: message } });
            dispatch({ type: "LOADING", payload: true });
            try {
                const data = await ask(message);
                const reply = typeof data === "string" ? data : (data.reply ?? JSON.stringify(data));
                dispatch({ type: "ADD", payload: { role: "assistant", text: reply } });
            } catch (err) {
                dispatch({ type: "ERROR", payload: "Kunde inte nå AI just nu." });
            } finally {
                dispatch({ type: "LOADING", payload: false });
            }
        },
        clear() { dispatch({ type: "CLEAR" }); },
    }), []);

    return (
        <ChatStateCtx.Provider value={state}>
            <ChatDispatchCtx.Provider value={api}>
                {children}
            </ChatDispatchCtx.Provider>
        </ChatStateCtx.Provider>
    );
}

export function useChatState() {
    const ctx = useContext(ChatStateCtx);
    if (!ctx) throw new Error("useChatState must be used inside <ChatProvider>");
    return ctx;
}

export function useChatActions() {
    const ctx = useContext(ChatDispatchCtx);
    if (!ctx) throw new Error("useChatActions must be used inside <ChatProvider>");
    return ctx;
}
