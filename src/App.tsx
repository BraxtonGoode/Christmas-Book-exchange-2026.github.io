import { useEffect, useRef, useState } from 'react';
import initialNames from './names';
import './App.css';

const colors = ['#b52e31', '#28734a', '#d39b30', '#473b70'];

function App() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const selectedName = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [names, setNames] = useState(initialNames);
  const selectedIndex = useRef<number | null>(null);
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    if (winner !== null && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [winner]);

  const segments = names.map((_, index) => {
    const start = (index / names.length) * 100;
    const end = ((index + 1) / names.length) * 100;
    return `${colors[index % colors.length]} ${start}% ${end}%`;
  });

  function spin() {
    if (spinning || names.length === 0) return;

    const index = Math.floor(Math.random() * names.length);
    selectedIndex.current = index;
    selectedName.current = names[index];

    // Align the center of the selected segment with the top pointer.
    const target = (360 - ((index + 0.5) * 360) / names.length) % 360;
    const extra = (target - (rotation % 360) + 360) % 360;

    setSpinning(true);
    setRotation(rotation + 5 * 360 + extra);
    setSpinCount((count) => count + 1);
  }

  return (
    <main>
      <h1>Christmas Book Exchange</h1>
      <p>Spin the wheel to select a name!</p>
      <p> current number of spins : {initialNames.length - spinCount } </p>

      <div className='wheel-container'>
        <div className='pointer' aria-hidden='true'>
          ▼
        </div>
        <div
          className='wheel'
          style={{
            background: names.length
              ? `conic-gradient(${segments.join(', ')})`
              : '#ccc',
            transform: `rotate(${rotation}deg)`,
          }}
          onTransitionEnd={(event) => {
            if (event.propertyName === 'transform' && spinning) {
              setSpinning(false);
              setWinner(selectedName.current);
              setNames((current) =>
                current.filter((_, index) => index !== selectedIndex.current)
              );
            }
          }}
        >
          {names.map((name, index) => {
            const angle = ((index + 0.5) * 2 * Math.PI) / names.length;
            return (
              <span
                className='wheel-name'
                key={`${name}-${index}`}
                style={{
                  left: `${50 + 34 * Math.sin(angle)}%`,
                  top: `${50 - 34 * Math.cos(angle)}%`,
                  transform: `translate(-50%, -50%) rotate(${angle + Math.PI / 2}rad)`,
                }}
              >
                {name}
              </span>
            );
          })}
        </div>
      </div>

      <button className='spin-button' onClick={spin} disabled={spinning || names.length === 0}>
        {spinning ? 'Spinning...' : 'Spin the wheel'}
      </button>
      {names.length === 0 && <p>Add names to names.ts to get started.</p>}

      <dialog ref={dialog} onClose={() => setWinner(null)}>
        <h2>The wheel picked:</h2>
        <p>{winner}</p>
        <form method='dialog'>
          <button>Close</button>
        </form>
      </dialog>
    </main>
  );
}

export default App;
