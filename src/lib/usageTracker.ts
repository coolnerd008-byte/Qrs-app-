export type UserPlan = 'free' | 'paid';

const FREE_LIMIT_WEEKLY = 1000;
const PAID_LIMIT_MONTHLY = 5000;

export const UsageTracker = {
  getLimit(plan: UserPlan): number {
    return plan === 'free' ? FREE_LIMIT_WEEKLY : PAID_LIMIT_MONTHLY;
  },

  getResetDate(plan: UserPlan): Date {
    const now = new Date();
    if (plan === 'free') {
      // Weekly reset (start of current week, e.g., Sunday)
      const reset = new Date(now);
      reset.setDate(now.getDate() - now.getDay());
      reset.setHours(0, 0, 0, 0);
      return reset;
    } else {
      // Monthly reset (start of current month)
      return new Date(now.getFullYear(), now.getMonth(), 1);
    }
  },

  checkAndIncrement(plan: UserPlan): boolean {
    const limit = this.getLimit(plan);
    const resetDate = this.getResetDate(plan);
    
    const stored = localStorage.getItem(`usage_${plan}`);
    let data = { count: 0, lastReset: resetDate.getTime() };
    
    if (stored) {
      data = JSON.parse(stored);
      // Check if reset is needed
      if (new Date(data.lastReset) < resetDate) {
        data = { count: 0, lastReset: resetDate.getTime() };
      }
    }
    
    if (data.count >= limit) {
      return false; // Limit reached
    }
    
    data.count++;
    try {
      localStorage.setItem(`usage_${plan}`, JSON.stringify(data));
    } catch (e) {
      // Ignore
    }
    return true;
  }
};
