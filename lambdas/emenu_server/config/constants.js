/**
 * 配置常量
 * 包含订阅计划限制和邀请令牌策略
 */

// ====================================================================
// SUBSCRIPTION PLAN LIMITS CONSTANTS
// ====================================================================
// The only source of plan limits: they are derived from restaurant.subscriptionPlan,
// never stored on the restaurant. Dishes, dish types and waiters are unlimited on
// every plan; all waiters of a restaurant share its tables. PRO also gets customer
// QR ordering (v2).
export const SUBSCRIPTION_LIMITS = {
  FREE: { tables: 8 },
  PRO: { tables: 999 } // shown as "unlimited"; the cap only catches typos like 1200
};

export function getTableLimit(subscriptionPlan) {
  const limits = SUBSCRIPTION_LIMITS[subscriptionPlan];
  if (!limits) throw new Error(`Unknown subscription plan: ${subscriptionPlan}`);
  return limits.tables;
}

// How many tables the restaurant has: what the waiter app draws and the tables that can
// take orders. FREE always has 8 (its limit). PRO owners set their own number in the admin
// portal, from 8 (never fewer than FREE) up to the PRO limit; never set = 8. A count stored
// under PRO is kept through a downgrade, so it comes back if the restaurant upgrades again.
export const MIN_TABLE_COUNT = SUBSCRIPTION_LIMITS.FREE.tables;

export function getTableCount(restaurant) {
  const limit = getTableLimit(restaurant.subscriptionPlan);
  if (restaurant.subscriptionPlan === 'FREE') return limit;
  const stored = restaurant.tableCount ?? MIN_TABLE_COUNT;
  return Math.min(Math.max(stored, MIN_TABLE_COUNT), limit);
}

// ====================================================================
// INVITE TOKEN POLICY
// ====================================================================
// TTL (in hours) for waiter invite tokens. After this window, the token is
// considered expired and registration must be re-invited by boss.
export const INVITE_TOKEN_TTL_HOURS = 72; // 3 days

// Invite email limits. Every invite goes out from our own domain through SES; too many
// bounces or spam complaints would pause sending for the whole account (sign-up codes too).
export const INVITE_RESEND_COOLDOWN_MINUTES = 15;      // between two emails for the same invite
export const INVITE_MAX_RESENDS = 3;                    // resends per invite (4 emails in total)
export const INVITE_EMAILS_PER_RESTAURANT_PER_DAY = 20; // invites + resends, per UTC day
