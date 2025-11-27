// src/api/ttsApi.js

const host = window.location.hostname || 'localhost';
const API_BASE_URL = `http://${host}:3001`;

export async function generateTtsAudio({ text, voiceName }) {
    const response = await fetch(`${API_BASE_URL}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceName }),
    });

    if (!response.ok) {
        let errorMessage = `Error del servidor: ${response.status}`;
        try {
            const data = await response.json();
            if (data?.error) errorMessage = data.error;
        } catch {
            // ignorar parse fallido
        }
        throw new Error(errorMessage);
    }

    const arrayBuffer = await response.arrayBuffer();
    return new Blob([arrayBuffer], { type: 'audio/ogg' });
}
