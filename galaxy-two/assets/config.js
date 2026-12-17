// Galaxy Two – Konfiguration (öffentlich, KEINE Schlüssel/Tokens hier eintragen).
// AI_CHAT_URL: Adresse des KI-Chats, der im kleinen Popup-Fenster aufgeht („Wanna talk to AI?“). Leer = „KI-Anbindung folgt“.
// OPENCLAW_WEBCHAT_URL: alternativ die eigene OpenClaw-WebChat-Seite (Control UI, z. B. https://<gateway>/chat/<agentId>).
//   Der Text wird als ?draft=… übergeben (laut docs.openclaw.ai/web/urls: einmaliger Composer-Wert auf Chat-Pfaden).
// AI_CHAT_URL hat Vorrang. Fremde KI-Seiten werden nicht eingebettet (iframe), weil sie das meist blockieren.
window.GALAXY_CONFIG={AI_CHAT_URL:'',OPENCLAW_WEBCHAT_URL:''};
