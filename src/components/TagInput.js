"use client";

import { useState, useRef } from "react";

export default function TagInput({ tags, onChange, placeholder = "Ketik keyword lalu Enter..." }) {
  const [input, setInput] = useState("");
  const inputRef = useRef(null);

  function addTag(value) {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput("");
  }

  function removeTag(tag) {
    onChange(tags.filter((t) => t !== tag));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="min-h-[44px] flex flex-wrap gap-2 items-center bg-white border border-[#d5d7da] rounded-lg px-3 py-2 cursor-text focus-within:border-[#f97587] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 bg-[#fff0f2] text-[#f97587] text-xs font-medium px-2 py-1 rounded-full"
        >
          {tag}
          <button
            onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
            className="hover:text-[#e55a6e] transition-colors leading-none"
          >
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (input.trim()) addTag(input); }}
        placeholder={tags.length === 0 ? placeholder : ""}
        className="flex-1 min-w-24 text-sm text-[#181d27] placeholder:text-[#717680] outline-none bg-transparent"
      />
    </div>
  );
}
