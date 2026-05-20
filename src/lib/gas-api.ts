/* eslint-disable @typescript-eslint/no-explicit-any */

// ====================================================
// GAS Communication Layer
// Uses google.script.run when deployed in GAS
// ====================================================

// Check if running inside GAS webapp
export function isGAS(): boolean {
  try {
    return !!(
      typeof window !== 'undefined' &&
      (window as any).google?.script?.run
    );
  } catch { return false; }
}

// Promise wrapper for google.script.run
function run<T = any>(fn: string, ...args: any[]): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!isGAS()) { reject(new Error('Not GAS')); return; }
    (window as any).google.script.run
      .withSuccessHandler((r: any) => resolve(r as T))
      .withFailureHandler((e: any) => reject(e))
      [fn](...args);
  });
}

// ============ All GAS API functions ============
export const gas = {
  // Penitipan records
  loadAll: () => run<{records:any[],pending:any[],profile:any,tarif:number,qris:any}>('gasLoadAll'),
  saveRecord: (r: any) => run('gasSaveRecord', r),
  updateRecord: (r: any) => run('gasUpdateRecord', r),
  deleteRecord: (id: string) => run('gasDeleteRecord', id),
  // Pending
  savePending: (r: any) => run('gasSavePending', r),
  updatePending: (r: any) => run('gasUpdatePending', r),
  deletePending: (id: string) => run('gasDeletePending', id),
  // Settings
  setProfile: (p: any) => run('gasSetProfile', p),
  setTarif: (t: number) => run('gasSetTarif', t),
  setQRIS: (q: any) => run('gasSetQRIS', q),
  // Counters
  nextPenitipan: () => run<string>('gasNextPenitipan'),
  nextAntrian: () => run<string>('gasNextAntrian'),
};
