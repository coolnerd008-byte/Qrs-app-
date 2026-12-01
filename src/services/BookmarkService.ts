export interface Bookmark {
  id?: string;
  userId: string;
  itemId: string;
  itemType: 'CASE' | 'QUESTION' | 'TRIAL' | 'TROUBLESHOOTING';
  title: string;
  metadata?: any;
}

export const BookmarkService = {
  async bookmarkItem(userId: string, item: Bookmark) {
    const cacheKey = `bookmarks_${userId}`;
    const cached = localStorage.getItem(cacheKey);
    const list = cached ? JSON.parse(cached) : [];
    const newBookmark = {
      ...item,
      id: `bookmark_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      userId
    };
    list.push(newBookmark);
    localStorage.setItem(cacheKey, JSON.stringify(list));
    return newBookmark;
  },

  async unbookmarkItem(bookmarkId: string) {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('bookmarks_'));
    keys.forEach(k => {
      const cached = localStorage.getItem(k);
      if (cached) {
        const list = JSON.parse(cached) as Bookmark[];
        const filtered = list.filter(b => b.id !== bookmarkId && b.itemId !== bookmarkId);
        localStorage.setItem(k, JSON.stringify(filtered));
      }
    });
  },

  async getUserBookmarks(userId: string) {
    const cacheKey = `bookmarks_${userId}`;
    const cached = localStorage.getItem(cacheKey);
    return cached ? JSON.parse(cached) : [];
  },

  async isBookmarked(userId: string, itemId: string) {
    const cacheKey = `bookmarks_${userId}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as Bookmark[];
        return parsed.some(b => b.itemId === itemId);
      } catch {
        return false;
      }
    }
    return false;
  }
};
