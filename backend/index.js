const express = require('express');
const cors = require('cors');
const textToSpeech = require('@google-cloud/text-to-speech');

const app = express();
const port = process.env.PORT || 3001;

const client = new textToSpeech.TextToSpeechClient();

app.use(cors());
app.use(express.json());

// Lista de voces permitidas (IDs completos)
const ALLOWED_VOICES = [
    'ja-JP-Chirp3-HD-Achernar',
    'ja-JP-Chirp3-HD-Aoede',
    'ja-JP-Chirp3-HD-Autonoe',
    'ja-JP-Chirp3-HD-Callirrhoe',
    'ja-JP-Chirp3-HD-Despina',
    'ja-JP-Chirp3-HD-Erinome',
    'ja-JP-Chirp3-HD-Gacrux',
    'ja-JP-Chirp3-HD-Kore',
    'ja-JP-Chirp3-HD-Laomedeia',
    'ja-JP-Chirp3-HD-Leda',
    'ja-JP-Chirp3-HD-Pulcherrima',
    'ja-JP-Chirp3-HD-Sulafat',
    'ja-JP-Chirp3-HD-Vindemiatrix',
    'ja-JP-Chirp3-HD-Zephyr',
];

// Escapar caracteres especiales para SSML
function escapeForSsml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// Construir SSML simple, con prosodia por defecto
function buildSsmlFromText(text) {
    const safe = escapeForSsml(text);
    return `<speak>${safe}</speak>`;
}

app.get('/', (req, res) => {
    res.send('Backend ARS-TTS funcionando. Usa POST /api/tts para sintetizar.');
});

app.post('/api/tts', async (req, res) => {
    try {
        const { text, voiceName } = req.body;

        if (!text || !text.trim()) {
            return res
                .status(400)
                .json({ error: 'El texto no puede estar vacío.' });
        }

        const trimmed = text.trim();

        if (trimmed.length > 5000) {
            return res.status(400).json({
                error: 'El texto es demasiado largo. Máximo ~5000 caracteres.',
            });
        }

        // Voz seleccionada o valor por defecto (Achernar)
        const selectedVoice = ALLOWED_VOICES.includes(voiceName)
            ? voiceName
            : 'ja-JP-Chirp3-HD-Achernar';

        const ssml = buildSsmlFromText(trimmed);

        const request = {
            input: { ssml },
            voice: {
                languageCode: 'ja-JP',
                name: selectedVoice,
                ssmlGender: 'FEMALE',
            },
            audioConfig: {
                audioEncoding: 'OGG_OPUS',
                sampleRateHertz: 24000,
            },
        };

        const [response] = await client.synthesizeSpeech(request);

        if (!response.audioContent) {
            return res
                .status(502)
                .json({ error: 'La API no devolvió contenido de audio.' });
        }

        res.setHeader('Content-Type', 'audio/ogg');
        res.setHeader(
            'Content-Disposition',
            'inline; filename="ars-tts-ja.ogg"'
        );
        res.send(response.audioContent);
    } catch (err) {
        console.error('Error en /api/tts:', err);

        const message =
            (err.details && err.details[0] && err.details[0].message) ||
            err.message ||
            'Error al generar audio';

        res.status(500).json({
            error: 'Error al generar audio',
            details: message,
        });
    }
});

// Importante: escuchar en 0.0.0.0 para localhost e IP de red
app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor TTS escuchando en http://localhost:${port}`);
});
