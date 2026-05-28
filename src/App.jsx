import { useEffect, useMemo, useRef, useState } from "react";

const QUESTIONS = [
  {
    q: "Theo Lenin, yếu tố quan trọng nhất để phân biệt các giai cấp trong xã hội là gì?",
    options: [
      "Tuổi tác",
      "Thu nhập",
      "Quan hệ đối với tư liệu sản xuất",
      "Nơi sinh sống",
    ],
    correctIndex: 2,
  },
  {
    q: "Vì sao giữa giai cấp thống trị và giai cấp lao động thường xuất hiện mâu thuẫn?",
    options: [
      "Vì khác sở thích cá nhân",
      "Vì có lợi ích kinh tế và vị trí xã hội khác nhau",
      "Vì khác độ tuổi",
      "Vì khác nơi làm việc",
    ],
    correctIndex: 1,
  },
  {
    q: "Theo chủ nghĩa Mác – Lenin, đấu tranh giai cấp là gì?",
    options: [
      "Cuộc cạnh tranh giữa các doanh nghiệp",
      "Cuộc đấu tranh giữa các giai cấp có lợi ích đối lập nhau",
      "Cuộc tranh luận trên mạng xã hội",
      "Cuộc cạnh tranh học tập",
    ],
    correctIndex: 1,
  },
  {
    q: "Hình thức nào sau đây được xem là đấu tranh giai cấp về kinh tế?",
    options: [
      "Đình công đòi tăng lương",
      "Tổ chức lễ hội",
      "Thi đấu thể thao",
      "Hoạt động giải trí",
    ],
    correctIndex: 0,
  },
  {
    q: "Trong thời đại công nghệ số, công cụ nào đang được dùng để quản lý lao động hiện đại?",
    options: [
      "Máy đánh chữ",
      "Thuật toán và AI",
      "Loa phát thanh",
      "Bảng chấm công giấy",
    ],
    correctIndex: 1,
  },
  {
    q: "Vì sao tài xế công nghệ có thể được xem là “người làm thuê kiểu mới”?",
    options: [
      "Vì họ sở hữu ứng dụng",
      "Vì họ hoàn toàn quyết định giá cước",
      "Vì họ phụ thuộc vào nền tảng và thuật toán để kiếm sống",
      "Vì họ không cần khách hàng",
    ],
    correctIndex: 2,
  },
  {
    q: "“Tắt app tập thể” của tài xế công nghệ được xem là hình thức gì?",
    options: [
      "Giải trí trực tuyến",
      "Đấu tranh tập thể hiện đại",
      "Hoạt động quảng cáo",
      "Hình thức nghỉ ngơi cá nhân",
    ],
    correctIndex: 1,
  },
  {
    q: "Điểm khác biệt lớn nhất giữa đấu tranh giai cấp ngày nay và thế kỷ 19 là gì?",
    options: [
      "Không còn người lao động",
      "Đấu tranh hiện nay diễn ra trên nền tảng số và mạng xã hội",
      "Không còn công nghệ",
      "Không còn mâu thuẫn lợi ích",
    ],
    correctIndex: 1,
  },
  {
    q: "Theo bài thuyết trình, điều gì cho thấy tài xế công nghệ không thật sự “tự do”?",
    options: [
      "Có thể bật tắt ứng dụng",
      "Có xe cá nhân",
      "Bị đánh giá, kiểm soát và phân phối cuốc xe bởi thuật toán",
      "Có thể chọn quần áo làm việc",
    ],
    correctIndex: 2,
  },
  {
    q: "Kết luận chính của bài thuyết trình là gì?",
    options: [
      "Đấu tranh giai cấp đã biến mất trong thời đại số",
      "Công nghệ xóa bỏ hoàn toàn bất công lao động",
      "Đấu tranh giai cấp đang chuyển sang hình thức hiện đại hơn thông qua nền tảng số và AI",
      "Tài xế công nghệ hoàn toàn là chủ doanh nghiệp",
    ],
    correctIndex: 2,
  },
];

const POINTS_PER_CORRECT = 10;
const KEYWORD = "THUATTOAN";
const KEYWORD_LETTERS = KEYWORD.split("");
// 9 chữ cái nhưng có 10 câu: câu 10 không mở thêm chữ (chỉ chốt nội dung).
const REVEAL_LETTER_INDEX_BY_QUESTION = [0, 1, 2, 3, 4, 5, 6, 7, 8, null];
const FINAL_MESSAGE =
  "“Trong nền kinh tế số, thuật toán và AI đang trở thành công cụ kiểm soát lao động hiện đại. Đấu tranh giai cấp không biến mất mà đang chuyển sang hình thức mới thông qua nền tảng số và công nghệ.”";

function playTone(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);

    const now = ctx.currentTime;
    const isCorrect = kind === "correct";
    o.type = "sine";
    o.frequency.setValueAtTime(isCorrect ? 880 : 220, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (isCorrect ? 0.18 : 0.28),
    );
    o.start(now);
    o.stop(now + (isCorrect ? 0.2 : 0.3));
    o.onended = () => ctx.close();
  } catch {
    // ignore (autoplay policies / unsupported)
  }
}

function classNames(...xs) {
  return xs.filter(Boolean).join(" ");
}

function randFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function ConfettiBurst({ fire }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!fire) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const colors = ["#34d399", "#60a5fa", "#a78bfa", "#fbbf24", "#fb7185"];
    const pieces = Array.from({ length: 140 }, () => ({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 120,
      y: window.innerHeight * 0.18 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 9 - 4,
      g: 0.26 + Math.random() * 0.12,
      r: 3 + Math.random() * 4,
      a: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.3,
      c: randFrom(colors),
      life: 70 + Math.floor(Math.random() * 30),
    }));

    let raf = 0;
    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of pieces) {
        if (p.life <= 0) continue;
        p.life -= 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.a += p.va;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 80));
        ctx.fillRect(-p.r, -p.r, p.r * 2.4, p.r * 1.6);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    }

    tick();
    const stop = window.setTimeout(() => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }, 1800);

    return () => {
      window.removeEventListener("resize", resize);
      window.clearTimeout(stop);
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [fire]);

  return (
    <canvas
      ref={canvasRef}
      className={classNames(
        "pointer-events-none fixed inset-0 z-50",
        fire ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

export default function App() {
  const [correctCount, setCorrectCount] = useState(0);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null); // number | null
  const [reveal, setReveal] = useState(false);
  const [started, setStarted] = useState(false);
  const [revealedLetters, setRevealedLetters] = useState(() =>
    KEYWORD_LETTERS.map(() => false),
  );
  const [soundOn, setSoundOn] = useState(true);
  const [confettiKey, setConfettiKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [note, setNote] = useState("");
  const [finalReveal, setFinalReveal] = useState(false);

  const question = QUESTIONS[idx];
  const total = QUESTIONS.length;

  const isGameOver = idx >= total;
  const points = correctCount * POINTS_PER_CORRECT;
  const openedLettersCount = revealedLetters.filter(Boolean).length;
  const keywordDisplay = KEYWORD_LETTERS.join("");
  const cardShakeClass = useMemo(
    () => (shakeKey ? "quiz-shake" : ""),
    [shakeKey],
  );
  const encouragement = useMemo(
    () => [
      "Chuẩn! Mở 1 chữ cái.",
      "Tuyệt! Lớp bám sát nội dung.",
      "Chính xác — tiếp tục nhé!",
      "Đúng rồi! Gần ra từ khóa rồi.",
    ],
    [],
  );
  const tryAgain = useMemo(
    () => [
      "Chưa đúng. Thử lại câu sau!",
      "Sai rồi, nhưng sắp ra từ khóa!",
      "Chưa chính xác — xem lại gợi ý.",
    ],
    [],
  );

  function resetGame() {
    setCorrectCount(0);
    setIdx(0);
    setSelected(null);
    setReveal(false);
    setStarted(false);
    setRevealedLetters(KEYWORD_LETTERS.map(() => false));
    setNote("");
    setFinalReveal(false);
  }

  function startGame() {
    setStarted(true);
  }

  function chooseAnswer(optionIndex) {
    if (!started || reveal || isGameOver) return;
    setSelected(optionIndex);
    setReveal(true);

    const correct = optionIndex === question.correctIndex;
    if (correct) {
      setCorrectCount((c) => c + 1);
      setRevealedLetters((prev) => {
        const letterIndex = REVEAL_LETTER_INDEX_BY_QUESTION[idx];
        if (typeof letterIndex !== "number") return prev;
        const next = [...prev];
        next[letterIndex] = true;
        return next;
      });
      if (soundOn) playTone("correct");
      setNote(randFrom(encouragement));
    } else {
      if (soundOn) playTone("wrong");
      setNote(randFrom(tryAgain));
      setShakeKey((k) => k + 1);
    }
  }

  function nextQuestion() {
    if (!reveal) return;
    const next = idx + 1;
    setIdx(next);
    setSelected(null);
    setReveal(false);
  }

  function revealFinalKeyword() {
    setFinalReveal(true);
    setRevealedLetters(KEYWORD_LETTERS.map(() => true));
    setConfettiKey((k) => k + 1);
  }

  return (
    <div className="min-h-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100">
      <ConfettiBurst fire={confettiKey} />
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 md:px-8">
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/30">
                ML
              </div>
              <div>
                <div className="text-sm text-slate-300">
                  Trò chơi Quiz lớp học
                </div>
                <div className="text-base font-semibold tracking-tight">
                  Chủ đề: Giai cấp & Đấu tranh giai cấp — “Đối tác” hay “người
                  làm thuê kiểu mới”?
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
                Âm thanh: {soundOn ? "Bật" : "Tắt"}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
                Chơi lại
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-100">
                  Ô chữ từ khóa
                </div>
                <div className="text-xs text-slate-300">
                  Trả lời đúng sẽ mở 1 chữ cái trong từ khóa ẩn.
                </div>
              </div>
              <div className="text-xs text-slate-300">
                Đã mở:{" "}
                <span className="font-semibold text-slate-100">
                  {openedLettersCount}/{KEYWORD_LETTERS.length}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {KEYWORD_LETTERS.map((ch, i) => {
                const opened = revealedLetters[i];
                return (
                  <div
                    key={`${ch}-${i}`}
                    className={classNames(
                      "grid h-12 w-10 place-items-center rounded-2xl border text-xl font-extrabold shadow-sm transition md:h-14 md:text-2xl",
                      opened
                        ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/20"
                        : "border-white/10 bg-white/5 text-slate-200/40",
                    )}>
                    <span className={opened ? "quiz-flip-in" : ""}>
                      {opened ? ch : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur md:col-span-2">
              <div className="text-sm text-slate-300">Tiến độ & điểm lớp</div>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wide text-slate-400">
                    Câu hỏi
                  </div>
                  <div className="mt-1 text-2xl font-bold">
                    {isGameOver ? `${total}/${total}` : `${idx + 1}/${total}`}
                  </div>
                  <div className="mt-2 h-2 w-48 max-w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-indigo-400/70"
                      style={{
                        width: `${Math.round(((isGameOver ? total : idx + 1) / total) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-slate-400">
                    Điểm lớp
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-300">
                    {points}
                  </div>
                  <div className="text-xs text-slate-400">
                    {correctCount}/{total} câu đúng • mỗi câu +
                    {POINTS_PER_CORRECT}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <div className="text-sm text-slate-300">Luật chơi</div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-300">
                <li>Mỗi câu có 4 đáp án.</li>
                <li>Đúng: +10 điểm và mở 1 chữ cái ô chữ.</li>
                <li>Sai: +0 điểm.</li>
                <li>Sau 10 câu, lớp đoán từ khóa rồi bấm “Hiện từ khóa”.</li>
              </ul>
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          {!started ? (
            <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-6 text-left shadow-2xl shadow-black/30 backdrop-blur md:p-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/20">
                Lớp cùng chơi • Đúng +10 điểm • Mở 1 chữ cái
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
                Quiz: Giai cấp & Đấu tranh giai cấp (Marxism–Leninism)
              </h1>
              <p className="mt-3 text-slate-200/90">
                Mỗi câu có 4 đáp án. Trả lời đúng sẽ mở dần từ khóa ẩn. Sau khi
                hết 10 câu, lớp đoán từ khóa cuối cùng.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={startGame}
                  className="rounded-2xl bg-indigo-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400">
                  Bắt đầu
                </button>
              </div>
            </div>
          ) : isGameOver ? (
            <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-6 text-left shadow-2xl shadow-black/30 backdrop-blur md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm text-slate-300">Kết quả</div>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">
                    Điểm lớp: {points}
                  </div>
                  <div className="mt-1 text-sm text-slate-300">
                    Trả lời đúng {correctCount}/{total} câu • Đã mở{" "}
                    {openedLettersCount}/{KEYWORD_LETTERS.length} chữ cái.
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {finalReveal
                    ? "Từ khóa ẩn (đã hoàn chỉnh)"
                    : "Từ khóa ẩn (cho lớp đoán)"}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {KEYWORD_LETTERS.map((ch, i) => {
                    const opened = revealedLetters[i];
                    return (
                      <div
                        key={`${ch}-${i}`}
                        className={classNames(
                          "grid h-14 w-10 place-items-center rounded-2xl border text-2xl font-extrabold ring-1",
                          opened
                            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100 ring-emerald-400/20"
                            : "border-white/10 bg-white/5 text-slate-200/40 ring-white/10",
                        )}>
                        {opened ? ch : ""}
                      </div>
                    );
                  })}
                </div>
                {finalReveal ? (
                  <div className="mt-3 text-center text-sm font-semibold text-emerald-200">
                    {keywordDisplay}
                  </div>
                ) : (
                  <div className="mt-3 text-center text-xs text-slate-300">
                    Lớp đoán từ khóa rồi bấm “Hiện từ khóa”.
                  </div>
                )}
              </div>

              {finalReveal ? (
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Thông điệp tổng kết
                  </div>
                  <div className="mt-2 text-slate-100 text-base leading-relaxed">
                    {FINAL_MESSAGE}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Câu hỏi thảo luận
                </div>
                <div className="mt-2 text-lg font-bold text-slate-50">
                  Tài xế công nghệ là đối tác hay người làm thuê kiểu mới?
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {!finalReveal ? (
                  <button
                    type="button"
                    onClick={revealFinalKeyword}
                    className="rounded-2xl bg-emerald-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-400">
                    Hiện từ khóa
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={resetGame}
                  className="rounded-2xl bg-indigo-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400">
                  Chơi lại
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-4xl">
              <div
                className={classNames(
                  "rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur md:p-10",
                  cardShakeClass,
                )}
                key={shakeKey}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Câu {idx + 1}
                    </div>
                    <div className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-slate-50 md:text-2xl">
                      {question.q}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center">
                    <div className="text-xs text-slate-300">Điểm câu</div>
                    <div className="text-lg font-extrabold text-slate-50">
                      +{POINTS_PER_CORRECT}
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-2">
                  {question.options.map((opt, i) => {
                    const isCorrect = i === question.correctIndex;
                    const isChosen = selected === i;
                    const showCorrect = reveal && isCorrect;
                    const showWrong = reveal && isChosen && !isCorrect;

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => chooseAnswer(i)}
                        disabled={reveal}
                        className={classNames(
                          "group rounded-2xl border px-4 py-4 text-left text-base font-semibold shadow-sm transition",
                          "border-white/10 bg-white/5 hover:bg-white/10",
                          reveal ? "cursor-default" : "cursor-pointer",
                          showCorrect
                            ? "border-emerald-400/40 bg-emerald-500/20 ring-2 ring-emerald-400/30"
                            : "",
                          showWrong
                            ? "border-rose-400/40 bg-rose-500/20 ring-2 ring-rose-400/30"
                            : "",
                        )}>
                        <div className="flex items-start gap-3">
                          <div
                            className={classNames(
                              "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold ring-1",
                              showCorrect
                                ? "bg-emerald-500/20 text-emerald-100 ring-emerald-400/30"
                                : showWrong
                                  ? "bg-rose-500/20 text-rose-100 ring-rose-400/30"
                                  : "bg-white/5 text-slate-200 ring-white/10",
                            )}>
                            {String.fromCharCode(65 + i)}
                          </div>
                          <div className="text-slate-50">{opt}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-slate-300">
                    {reveal ? (
                      selected === question.correctIndex ? (
                        <span>
                          Chính xác!{" "}
                          <span className="font-semibold text-emerald-200">
                            +{POINTS_PER_CORRECT} điểm
                          </span>
                          {typeof REVEAL_LETTER_INDEX_BY_QUESTION[idx] ===
                          "number"
                            ? " — Mở thêm 1 chữ cái."
                            : " — Sẵn sàng sang phần đoán từ khóa!"}
                        </span>
                      ) : (
                        <span>
                          Chưa đúng. Đáp án đúng được tô{" "}
                          <span className="font-semibold text-emerald-200">
                            xanh
                          </span>
                          .
                        </span>
                      )
                    ) : (
                      <span>Chọn 1 đáp án.</span>
                    )}
                    {note ? (
                      <div className="mt-2 text-xs text-slate-400">{note}</div>
                    ) : null}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={nextQuestion}
                      disabled={!reveal}
                      className={classNames(
                        "rounded-2xl px-5 py-3 text-base font-bold shadow-lg",
                        reveal
                          ? "bg-indigo-500 text-white shadow-indigo-500/25 hover:bg-indigo-400"
                          : "bg-white/5 text-slate-300 shadow-black/0 ring-1 ring-white/10",
                      )}>
                      Câu tiếp theo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="mt-auto pt-2 text-center text-xs text-slate-400">
          Không dùng backend • Gợi ý: bật âm thanh loa để nghe hiệu ứng
          đúng/sai.
        </footer>
      </div>
    </div>
  );
}
