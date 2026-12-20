export default function DisclaimerBar({ text }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl justify-center px-2">
      <p className="w-full rounded-full border border-hairline bg-graphite/80 px-5 py-2.5 text-center text-[11.5px] leading-snug text-ink-muted backdrop-blur-sm sm:w-auto sm:text-[12px]">
        {text}
      </p>
    </div>
  );
}
