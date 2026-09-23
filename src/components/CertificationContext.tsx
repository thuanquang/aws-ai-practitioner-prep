'use client';
import { createContext, useContext } from 'react';
import { tracks } from '@/lib/certification/tracks';
import type { CertificationId, CertificationTrack } from '@/lib/certification/types';

const CertificationContext = createContext<CertificationTrack>(tracks.aif);
export function CertificationProvider({ id, children }: { id: CertificationId; children: React.ReactNode }) {
  return <CertificationContext.Provider value={tracks[id]}>{children}</CertificationContext.Provider>;
}
export function useCertification() { return useContext(CertificationContext); }
