// src/components/ProgressBar.jsx

export function ProgressBar({ progress }) {
    const clamped = Math.min(100, Math.max(0, progress));
    const isActive = clamped > 0 && clamped < 100;

    return (
        <div
            className={`progress-wrapper ${isActive ? 'progress-active' : ''}`}
        >
            <div className="progress-track">
                <div
                    className="progress-fill"
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
