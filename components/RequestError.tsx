import { useEffect, useState } from "react";

type Props = {
  retryAfter: number;
  retry: () => void;
};

export default function RequestError({ retryAfter, retry }: Props) {
  const [seconds, setSeconds] = useState(retryAfter);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <div className="mt-6 rounded-xl bg-white p-6 text-center">
      <p>{retryAfter ? "Too many requests." : "Could not load support requests."}</p>
      <button
        disabled={seconds > 0}
        onClick={retry}
        className="mt-3 cursor-pointer rounded-lg bg-sky-700 px-4 py-2 font-bold text-white disabled:cursor-wait disabled:bg-slate-500"
      >
        {seconds > 0 ? `Try again in ${seconds}s` : "Try again"}
      </button>
    </div>
  );
}
