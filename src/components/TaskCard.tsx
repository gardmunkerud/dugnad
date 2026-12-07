'use client';
import Link from 'next/link';
import type { Task } from '@/lib/types';
import { LEVEL, STATUS, date, hrs, nok } from '@/lib/format';
import { nameOf } from '@/lib/store';
import { USERS } from '@/lib/seed';

export function LevelTag({ level }: { level: Task['level'] }) {
  return <span className={`tag ${level}`} title={LEVEL[level].hint}>{level === 'autorisert' ? '✓ ' : ''}{LEVEL[level].label}</span>;
}

export function TaskCard({ t, showStatus }: { t: Task; showStatus?: boolean }) {
  const req = USERS.find((u) => u.id === t.requesterId);
  return (
    <Link href={`/oppdrag?id=${t.id}`} className="card task flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`tag ${t.mode}`}>{t.category}</span>
        <LevelTag level={t.level} />
        {showStatus && <span className={`tag ${t.status === 'disputed' ? 'neg' : 'status'}`}>{STATUS[t.status]}</span>}
      </div>
      <div>
        <h3 className="text-[17px] font-semibold leading-snug tracking-tight">{t.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{t.description}</p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-1">
        <div className="text-[13px] text-muted">
          <div>{date(t.when)} · {t.area}</div>
          <div>{nameOf(t.requesterId)}{req ? ` · ★ ${req.rating.toFixed(1)}` : ''}</div>
        </div>
        <div className="text-right">
          {t.mode === 'timer'
            ? <div className="text-[20px] font-semibold tracking-tight text-timer num">{hrs(t.hours)}</div>
            : <><div className="text-[20px] font-semibold tracking-tight text-jobb num">{nok((t.priceNok ?? 0) * t.hours)}</div><div className="note num">{nok(t.priceNok ?? 0)}/t · {t.hours} t</div></>}
        </div>
      </div>
    </Link>
  );
}
