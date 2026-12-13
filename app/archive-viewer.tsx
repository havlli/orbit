'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, BookOpen, Expand } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import type { ArchiveRecord } from './mission-archive';

interface Props {
  record: ArchiveRecord;
  discovery: string;
  onOpenChange: (open: boolean) => void;
}

export default function ArchiveViewer({
  record,
  discovery,
  onOpenChange,
}: Props) {
  const [failed, setFailed] = useState(false);
  const photo = failed ? undefined : record.image;
  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger className="archive-trigger">
        {photo ? (
          <span className="archive-thumbnail">
            <Image
              unoptimized
              fill
              src={photo.src}
              alt=""
              onError={() => setFailed(true)}
            />
          </span>
        ) : (
          <BookOpen size={18} aria-hidden="true" />
        )}
        <span>
          <small>Mission archive</small>
          {record.title}
        </span>
        <Expand size={14} aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        className="archive-dialog"
        initialFocus={() =>
          document.querySelector<HTMLElement>(
            '.archive-dialog [data-slot="dialog-close"]',
          )
        }
      >
        {photo && (
          <div className="archive-plate">
            <Image
              unoptimized
              fill
              src={photo.src}
              alt={photo.alt}
              style={{ objectFit: 'contain' }}
              onError={() => setFailed(true)}
            />
          </div>
        )}
        <div className="archive-entry">
          <small>{record.date}</small>
          <DialogTitle>{record.title}</DialogTitle>
          <DialogDescription>{discovery}</DialogDescription>
          <p>{record.caption}</p>
          <p className="archive-credit">{record.credit}</p>
          <a href={record.source} target="_blank" rel="noreferrer">
            {photo
              ? 'Original record'
              : 'View the image in the original record'}
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
