const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

/**
 * Basic in-memory rate limiter.
 * In a distributed serverless environment (like Vercel), this map is per-instance,
 * meaning it's a "soft" limit rather than a strict global limit.
 * 
 * @param ip Client IP address
 * @param limit Max requests allowed in the window
 * @param windowMs Time window in milliseconds
 * @returns boolean true if allowed, false if rate-limited
 */
export function checkRateLimit(ip: string, limit: number = 5, windowMs: number = 60000): boolean {
  const now = Date.now();
  
  // Occasional cleanup to prevent memory leaks in long-running processes
  if (rateLimitMap.size > 10000) {
    const expiredKeys = [];
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) expiredKeys.push(key);
    }
    expiredKeys.forEach(k => rateLimitMap.delete(k));
    
    // Emergency clear if still too large
    if (rateLimitMap.size > 10000) {
      rateLimitMap.clear();
    }
  }

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (record.count >= limit) {
    return false;
  }
  
  record.count += 1;
  return true;
}
