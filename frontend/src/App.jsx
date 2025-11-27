// src/App.jsx

import './App.css';

import { TtsForm } from './components/TtsForm';

function App() {
    return (
        <div className="app-root">
            <div className="app-card">
                <h1 className="app-title">ARS TTS</h1>
                <TtsForm />
            </div>
        </div>
    );
}

export default App;
