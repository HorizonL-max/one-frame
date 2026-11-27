import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Cue} from '../core/base';
import type {WordTs} from '../core/film';
import {FONT} from './theme';
import {useT} from './lib';

const PUNCT = /[，。？！、；：,.?!;:“”"'‘’（）()…—]/;

/**
 * 字幕条目：一句一条，没有标点；一句里前后两个字的开口间隔 ≥ gap 秒就拆成两条（keep 里的词不从中间拆）。
 * 每条显示到下一条开口；一句的最后一条显示到下一句开口，最多比这句说完晚 hold 秒。
 */
export const splitCues = (ts: WordTs, opts: {gap?: number; keep?: string[]; hold?: number; lastHold?: number} = {}): Cue[] => {
  const {gap = 0.4, keep = [], hold = 0.3, lastHold = 0.4} = opts;
  return ts.sentences.flatMap((s, i, all) => {
    const next = all[i + 1];
    const end = next ? Math.min(next.start, s.end + hold) : s.end + lastHold;
    const cs = s.words.flatMap((w) => [...w.text].map((ch) => ({ch, t: w.start}))).filter((c) => !PUNCT.test(c.ch) && c.ch.trim());
    if (!cs.length) return [];
    const txt = cs.map((c) => c.ch).join('');
    const inKeep = (k: number) => keep.some((w) => {
      for (let j = txt.indexOf(w); j >= 0; j = txt.indexOf(w, j + 1)) if (k > j && k < j + w.length) return true;
      return false;
    });
    const cuts: number[] = [];
    cs.forEach((c, k) => k > 0 && c.t - cs[k - 1].t >= gap && !inKeep(k) && cuts.push(k));
    const bounds = [0, ...cuts, cs.length];
    return bounds.slice(0, -1).map((b, j) => ({
      text: cs.slice(b, bounds[j + 1]).map((c) => c.ch).join(''),
      from: cs[b].t,
      to: j + 1 < bounds.length - 1 ? cs[bounds[j + 1]].t : end,
    }));
  });
};

/**
 * 字幕：底部居中、白字、整句硬现、无标点；重点词白字加银色下划线（.gems），一句最多一个。
 *  hi       口播原词（读音写法），一句里命中第一个就不再找
 *  display  读音 → 写法（「二九六八」→「2968」），长词写前面
 * 底下压一条渐黑，白字在胶卷上也好认。
 */
export const Subs: React.FC<{cues: Cue[]; hi?: string[]; display?: Record<string, string>; y?: number; size?: number; shade?: boolean}> = ({cues, hi = [], display = {}, y = 972, size = 46, shade = true}) => {
  const t = useT();
  const cur = cues.find((p) => t >= p.from && t < p.to);
  const disp = (s: string) => Object.entries(display).reduce((a, [k, v]) => a.split(k).join(v), s);
  let body: React.ReactNode = null;
  if (cur) {
    const raw = cur.text.split('').filter((ch) => !PUNCT.test(ch)).join('');
    const text = disp(raw);
    const w = hi.find((h) => raw.includes(h));
    const hl = w ? disp(w) : undefined;
    if (!hl || !text.includes(hl)) body = text;
    else {
      const [a, ...rest] = text.split(hl);
      body = <>{a}<span className="gems">{hl}</span>{rest.join(hl)}</>;
    }
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {shade && <div style={{position: 'absolute', left: 0, top: y - 52, width: '100%', bottom: 0, background: 'linear-gradient(transparent, rgba(0,0,0,.82) 55%)'}} />}
      {cur && (
        <div style={{position: 'absolute', left: 0, top: y, width: '100%', textAlign: 'center', fontFamily: FONT.wide, fontSize: size, lineHeight: 1.1, color: '#f2f4f6', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 2px 0 #000'}}>
          {body}
        </div>
      )}
    </AbsoluteFill>
  );
};
