"use client";
import { useState } from "react";
import { photoBook } from "@/content/print";
import css from "./Book.module.css";

const { pages } = photoBook;
const LAST_PAGE = pages.length - 2; // without the two covers
const SHEETS = Math.ceil((pages.length + 1) / 2);

/** Front and back image of each sheet of paper. The odd one out is a blank. */
const sheets = Array.from({ length: SHEETS }, (_, i) =>
  i === SHEETS - 1 ? [null, pages[pages.length - 1]] : [pages[i * 2], pages[i * 2 + 1]],
);

function label(turn: number) {
  if (turn === 0) return "Cover";
  if (turn === SHEETS) return "Back cover";
  const left = turn * 2 - 1;
  return left === LAST_PAGE ? `Page ${left} of ${LAST_PAGE}` : `Pages ${left} and ${left + 1} of ${LAST_PAGE}`;
}

export function Book() {
  const [turn, setTurn] = useState(0);
  const go = (step: number) => setTurn((t) => Math.min(SHEETS, Math.max(0, t + step)));

  return (
    <div className={css.section}>
      <div className={css.text}>
        <h2>{photoBook.title}</h2>
        <p className={css.meta}>{photoBook.meta}</p>
        <p>{photoBook.text}</p>
        <div className={css.controls}>
          <button className="pill" onClick={() => go(-1)} disabled={turn === 0}>Previous page</button>
          <button className="pill" onClick={() => go(1)} disabled={turn === SHEETS}>Next page</button>
        </div>
        <p className={css.count} aria-live="polite">{label(turn)}</p>
      </div>
      <div className={css.desk}>
        <div
          className={css.book}
          style={{ translate: turn === 0 ? "-25% 0" : turn === SHEETS ? "25% 0" : "0 0" }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            go(turn === 0 || (turn < SHEETS && e.clientX > r.left + r.width / 2) ? 1 : -1);
          }}
        >
          {sheets.map((faces, i) => {
            const turned = i < turn;
            const near = Math.abs(i - turn) < 3;
            return (
              <div key={i} className={css.sheet} data-turned={turned} data-top={i === turn || i === turn - 1} style={{ zIndex: turned ? i + 1 : SHEETS - i }}>
                {faces.map((face, side) => (
                  <div key={side} className={side ? css.back : css.front}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {face && near && <img src={face.src} alt="" width={face.width} height={face.height} loading="lazy" />}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
