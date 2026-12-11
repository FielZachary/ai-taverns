const entryKey = "ai-taverns:first-play-tour";

export function passFirstPlayTour(userId: string, campaignId: string) {
  try {
    window.sessionStorage.setItem(entryKey, JSON.stringify([userId, campaignId]));
  } catch {
    // Play is still available when the browser blocks storage.
  }
}

export function takeFirstPlayTour(userId: string, campaignId: string) {
  try {
    const entry = window.sessionStorage.getItem(entryKey);
    window.sessionStorage.removeItem(entryKey);
    return entry === JSON.stringify([userId, campaignId]);
  } catch {
    return false;
  }
}
