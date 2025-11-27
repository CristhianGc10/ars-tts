// src/components/TtsForm.jsx

import { generateTtsAudio } from '../api/ttsApi';
import { useState } from 'react';

// Opciones de voz: label corto (solo nombre), value = ID completo
const VOICE_OPTIONS = [
    { value: 'ja-JP-Chirp3-HD-Achernar', label: 'Achernar' },
    { value: 'ja-JP-Chirp3-HD-Aoede', label: 'Aoede' },
    { value: 'ja-JP-Chirp3-HD-Autonoe', label: 'Autonoe' },
    { value: 'ja-JP-Chirp3-HD-Callirrhoe', label: 'Callirrhoe' },
    { value: 'ja-JP-Chirp3-HD-Despina', label: 'Despina' },
    { value: 'ja-JP-Chirp3-HD-Erinome', label: 'Erinome' },
    { value: 'ja-JP-Chirp3-HD-Gacrux', label: 'Gacrux' },
    { value: 'ja-JP-Chirp3-HD-Kore', label: 'Kore' },
    { value: 'ja-JP-Chirp3-HD-Laomedeia', label: 'Laomedeia' },
    { value: 'ja-JP-Chirp3-HD-Leda', label: 'Leda' },
    { value: 'ja-JP-Chirp3-HD-Pulcherrima', label: 'Pulcherrima' },
    { value: 'ja-JP-Chirp3-HD-Sulafat', label: 'Sulafat' },
    { value: 'ja-JP-Chirp3-HD-Vindemiatrix', label: 'Vindemiatrix' },
    { value: 'ja-JP-Chirp3-HD-Zephyr', label: 'Zephyr' },
];

export function TtsForm() {
    const [text, setText] = useState('');
    const [audioUrl, setAudioUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [voiceName, setVoiceName] = useState(VOICE_OPTIONS[0].value);

    const handleGenerate = async () => {
        if (!text.trim()) {
            setError('Escribe algún texto en japonés.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const blob = await generateTtsAudio({
                text: text.trim(),
                voiceName,
            });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Error desconocido al generar el audio.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <label className="label">
                Texto en japonés:
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={5}
                    placeholder="Escribe aquí en japonés..."
                />
            </label>

            {/* Botón + selector, con mismo diseño base (glass-button) */}
            <div className="buttons-row">
                <button
                    className="glass-button"
                    onClick={handleGenerate}
                    disabled={loading}
                >
                    {loading ? 'Generando...' : 'Generar audio'}
                </button>

                <select
                    className="glass-button voice-select"
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    disabled={loading}
                >
                    {VOICE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {error && <div className="message error">{error}</div>}

            <div className="audio-container">
                <audio controls src={audioUrl || undefined}>
                    Tu navegador no soporta el elemento audio.
                </audio>
            </div>
        </>
    );
}
