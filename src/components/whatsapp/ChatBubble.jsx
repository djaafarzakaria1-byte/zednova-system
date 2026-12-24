import { CheckCheck } from "lucide-react";

export default function ChatBubble({ from, text, time }) {
  if (from === "system") {
    return (
      <div className="my-3 flex justify-center">
        <span className="rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold text-[#3b4a54]">{text}</span>
      </div>
    );
  }

  const mine = from === "patient";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-7 shadow-sm ${
          mine ? "rounded-bl-sm bg-[#DCF8C6] text-[#111b21]" : "rounded-br-sm bg-white text-[#111b21]"
        }`}
      >
        {text}
        <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
          {time}
          {mine && <CheckCheck className="h-3 w-3 text-[#53BDEB]" />}
        </span>
      </div>
    </div>
  );
}