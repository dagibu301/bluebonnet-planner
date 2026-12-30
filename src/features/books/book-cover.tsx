"use client";

import { useI18n } from "@/application/use-i18n";
import { COLOR_VALUES } from "@/components/colors";
import type { Book } from "@/domain/entities";

const hash = (text: string) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Portada dibujada a partir del título, para no depender de imágenes de fuera. */
export function BookCover({ book, className }: { book: Book; className?: string }) {
  const seed = hash(book.title);
  const sunX = 25 + (seed % 50);
  const lift = seed % 9;
  return (
    <div
      className={`relative aspect-[2/3] shrink-0 overflow-hidden rounded-r-lg rounded-l-[3px] text-white shadow-[0_8px_18px_-8px_rgb(0_0_0/.6)] ${className ?? ""}`}
      style={{ background: COLOR_VALUES[book.color] }}
    >
      <svg viewBox="0 0 100 150" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx={sunX} cy={92 + lift} r="17" fill="#fff" opacity=".85" />
        <path d={`M0 ${106 + lift}C22 ${92 + lift} 44 ${100 + lift} 60 ${110 + lift}S90 ${116 + lift} 100 ${104 + lift}V150H0Z`} fill="#000" opacity=".22" />
        <path d={`M0 ${124 + lift}C30 ${132 + lift} 52 ${112 + lift} 100 ${128 + lift}V150H0Z`} fill="#000" opacity=".3" />
        <rect width="5" height="150" fill="#000" opacity=".22" />
      </svg>
      <div className="relative p-[9%] pl-[14%]">
        <p className="line-clamp-4 font-display text-[clamp(13px,1.05em,19px)] leading-[1.12] break-words">
          {book.title}
        </p>
        {book.author && <p className="mt-1.5 line-clamp-2 text-[12px] leading-tight">{book.author}</p>}
      </div>
    </div>
  );
}

export function BookSpine({ book, onClick }: { book: Book; onClick: () => void }) {
  const { t } = useI18n();
  const height = 158 + Math.min(1, book.pages / 800) * 40 + (hash(book.title) % 4) * 7;
  const width = 44 + Math.min(1, book.pages / 900) * 26;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={book.author ? t.books.by(book.title, book.author) : book.title}
      title={book.title}
      className="relative grid shrink-0 place-items-center rounded-t-[4px] rounded-b-[2px] px-1 text-white transition-transform duration-200 hover:-translate-y-2"
      style={{
        height,
        width,
        background: `linear-gradient(90deg, rgb(0 0 0 / .28), transparent 22% 80%, rgb(0 0 0 / .22)), ${COLOR_VALUES[book.color]}`,
      }}
    >
      <span className="absolute inset-x-0 top-3 h-1 bg-white/55" aria-hidden />
      <span className="absolute inset-x-0 bottom-3 h-1 bg-white/55" aria-hidden />
      <span className="max-h-[calc(100%-44px)] overflow-hidden font-display text-[15px] leading-tight text-ellipsis whitespace-nowrap [writing-mode:vertical-rl]">
        {book.title}
      </span>
    </button>
  );
}
