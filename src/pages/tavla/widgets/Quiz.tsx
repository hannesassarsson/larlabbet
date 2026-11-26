import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { readJSON } from '../../../lib/storage';
import { hrefFor, useRouter } from '../../../lib/router';
import { markFromBoard } from '../../../quiz/board';
import { formatQuizCode, type Game } from '../../../quiz/game';
import { HOST_KEY } from '../../quiz/QuizHost';
import { Symbol } from '../../../tavla/symbols';

/**
 * Klassquiz på tavlan. Quizet körs på quizets egen sida, eftersom det är den
 * som styr frågorna. Här startar läraren det, och när ett quiz väntar på
 * elever visas koden och QR-koden stort. Inga elevnamn visas här.
 */
function useRunningQuiz() {
  const read = () => readJSON<Game | null>(HOST_KEY, null, 'session');
  const [game, setGame] = useState(read);
  useEffect(() => {
    const update = () => setGame(read());
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    const t = setInterval(update, 3000);
    return () => {
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
      clearInterval(t);
    };
  }, []);
  return game && game.phase !== 'end' ? game : null;
}

export default function Quiz() {
  const { navigate } = useRouter();
  const game = useRunningQuiz();
  const [qr, setQr] = useState('');
  const code = game?.code;
  useEffect(() => {
    if (!code) return setQr('');
    const url = new URL(hrefFor(`/quiz/${code}`), window.location.href).href;
    void QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1D2433', light: '#FFFFFF' } }).then(setQr);
  }, [code]);

  const open = (path: string) => {
    markFromBoard();
    navigate(path);
  };

  if (!game) {
    return (
      <div className="tv-center tv-quiz-start">
        <span className="tv-meter-icon">
          <Symbol id="quizkod" withBg={false} />
        </span>
        <button className="tv-btn tv-primary tv-big" onClick={() => open('/quiz')}>
          Starta ett klassquiz
        </button>
        <p className="tv-small">Välj frågor, så visas koden stort. Du kommer tillbaka hit efteråt.</p>
      </div>
    );
  }

  const shortUrl = new URL(hrefFor('/quiz/spela'), window.location.href).href.replace(/^https?:\/\//, '');
  return (
    <div className="tv-quiz">
      {game.phase === 'lobby' ? (
        <>
          <p className="tv-small">
            Gå in på <b>{shortUrl}</b>
          </p>
          <p className="tv-quiz-code" aria-label={`Koden är ${game.code.split('').join(' ')}`}>
            {formatQuizCode(game.code)}
          </p>
          {qr && <span className="tv-quiz-qr" role="img" aria-label="QR-kod till quizet" dangerouslySetInnerHTML={{ __html: qr }} />}
        </>
      ) : (
        <p className="tv-quiz-code small">Quizet pågår</p>
      )}
      <button className="tv-btn tv-primary" onClick={() => open('/quiz/vard')}>
        {game.phase === 'lobby' ? 'Visa quizet och starta' : 'Visa quizet'}
      </button>
    </div>
  );
}
