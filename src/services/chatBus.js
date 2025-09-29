// src/utils/chatBus.js
export const openChat = () => {
    window.dispatchEvent(new Event("ui:openChat"));
};

export const showFlightCard = (id) => {
    window.dispatchEvent(
        new CustomEvent("chat:showCard", { detail: { id: Number(id) } })
    );
};

export const openAndSend = (text) => {
    window.dispatchEvent(
        new CustomEvent("chat:openAndSend", { detail: { text: String(text) } })
    );
};
