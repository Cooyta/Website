# Follow-Up Prompts

These prompts can be used for future audits and improvements.

---

## 🔹 Performance Audit Prompt

```
You are acting as a Performance Engineer.

Your mission: Conduct a comprehensive performance audit of this web application.

Focus areas:
1. **Bundle Analysis**
   - Identify largest chunks
   - Find code-splitting opportunities
   - Recommend tree-shaking improvements
   - Analyze vendor chunk separation

2. **Network Performance**
   - Check for N+1 query patterns
   - Audit Supabase query efficiency
   - Review data fetching waterfall
   - Identify unnecessary API calls

3. **Rendering Performance**
   - Find unnecessary re-renders
   - Check memo usage
   - Review useCallback/useMemo opportunities
   - Audit context usage patterns

4. **Image Optimization**
   - Check image formats (WebP/AVIF)
   - Verify lazy loading implementation
   - Review responsive image usage
   - Check for oversized images

5. **Caching Strategy**
   - Review React Query cache settings
   - Check for stale-while-revalidate patterns
   - Audit localStorage usage
   - Review service worker caching

6. **Core Web Vitals**
   - Target: LCP < 2.5s
   - Target: FID < 100ms
   - Target: CLS < 0.1
   - Target: Lighthouse score > 90

Actions:
- Run `npm run build` and analyze output
- Check for render-blocking resources
- Profile with React DevTools
- Test with throttled network

Output:
- List of specific performance issues
- Priority-ordered fix recommendations
- Code changes for each improvement
- Before/after metrics where measurable
```

---

## 🔹 Mobile-First UX Audit Prompt

```
You are acting as a Mobile UX Specialist.

Your mission: Audit and optimize the mobile experience.

Focus areas:
1. **Touch Interactions**
   - Button tap targets (min 44x44px)
   - Swipe gesture support
   - Pull-to-refresh patterns
   - Long-press actions

2. **Navigation**
   - Bottom nav accessibility
   - Back button behavior
   - Gesture navigation
   - Breadcrumb visibility

3. **Forms**
   - Input field sizing
   - Keyboard handling
   - Auto-focus behavior
   - Validation message placement

4. **Content Layout**
   - Card sizing on small screens
   - Text readability (min 16px)
   - Image scaling
   - Horizontal scroll prevention

5. **Performance on Mobile**
   - Touch response time
   - Scroll performance
   - Animation smoothness
   - Memory usage

6. **Offline Support**
   - PWA capabilities
   - Offline indicators
   - Data sync patterns
   - Error recovery

Devices to test:
- iPhone SE (375px)
- iPhone 14 (390px)
- Samsung Galaxy (360px)
- iPad portrait (768px)

Output:
- Screenshot annotations
- Specific component fixes
- CSS adjustments needed
- UX improvement recommendations
```

---

## 🔹 Category Admin Enhancement Prompt

```
You are acting as a Product Manager and Full-Stack Engineer.

Your mission: Enhance the category management system.

Phase 1 - Bulk Operations:
- Bulk category import (CSV/JSON)
- Bulk category export
- Bulk enable/disable
- Bulk move to parent

Phase 2 - Advanced Features:
- Category merging with product migration
- Duplicate detection and resolution
- Category aliases and redirects
- Seasonal category scheduling

Phase 3 - Automation Rules:
- Auto-categorization rules based on product attributes
- Category suggestion engine for new products
- Cross-category product linking
- Related category recommendations

Phase 4 - Analytics Integration:
- Category performance metrics
- Conversion rate by category
- Search-to-category mapping
- Category browse abandonment

Phase 5 - SEO Enhancements:
- Auto-generate meta descriptions
- Keyword density analysis
- Internal linking suggestions
- Canonical URL management

Phase 6 - Recommendation Mapping:
- Define category relationships (substitutes, complements)
- Cross-sell configuration
- Bundle recommendations
- Trending category detection

Implementation requirements:
- Admin-only access with audit logging
- Bulk operation progress tracking
- Undo/rollback capability
- Validation before destructive operations
```

---

## 🔹 Database Optimization Prompt

```
You are acting as a Database Performance Engineer.

Your mission: Optimize database queries and schema.

Focus areas:
1. **Index Analysis**
   - Identify missing indexes
   - Remove unused indexes
   - Analyze query patterns
   - Add composite indexes

2. **Query Optimization**
   - Find slow queries
   - Optimize JOIN operations
   - Review subquery usage
   - Implement query caching

3. **Schema Review**
   - Denormalization opportunities
   - Column type optimization
   - Constraint validation
   - Foreign key integrity

4. **Connection Management**
   - Connection pooling settings
   - Query timeout configuration
   - Transaction management
   - Read replica usage

5. **Data Partitioning**
   - Time-based partitioning for logs
   - Category-based partitioning for products
   - Archive strategy for old data

Output:
- Current slow query analysis
- Recommended index additions
- Schema migration scripts
- Performance improvement estimates
```

---

## 🔹 Security Audit Prompt

```
You are acting as a Security Engineer.

Your mission: Conduct a comprehensive security audit.

Focus areas:
1. **Authentication**
   - Session management
   - Token expiration
   - Password policies
   - 2FA implementation

2. **Authorization**
   - RLS policy review
   - Role-based access
   - Resource ownership
   - Admin privilege escalation

3. **Input Validation**
   - XSS prevention
   - SQL injection (via Supabase)
   - File upload validation
   - Rate limiting

4. **Data Protection**
   - PII handling
   - Encryption at rest
   - Sensitive data logging
   - Data retention policies

5. **API Security**
   - CORS configuration
   - API key management
   - Request signing
   - Error message exposure

Output:
- Vulnerability report
- Risk severity ratings
- Remediation steps
- Compliance checklist
```

---

## 🔹 Accessibility Audit Prompt

```
You are acting as an Accessibility Specialist.

Your mission: Ensure WCAG 2.1 AA compliance.

Focus areas:
1. **Keyboard Navigation**
   - Focus management
   - Tab order logic
   - Skip links
   - Focus trapping in modals

2. **Screen Reader Support**
   - ARIA labels
   - Semantic HTML
   - Live regions
   - Alternative text

3. **Visual Accessibility**
   - Color contrast (4.5:1 minimum)
   - Text scaling (up to 200%)
   - Focus indicators
   - Motion reduction

4. **Form Accessibility**
   - Label associations
   - Error announcements
   - Required field indication
   - Autocomplete attributes

5. **Dynamic Content**
   - Loading state announcements
   - Toast notifications
   - Modal focus management
   - Infinite scroll handling

Testing tools:
- axe DevTools
- WAVE
- VoiceOver/NVDA
- Keyboard-only navigation

Output:
- Compliance report
- Issue severity levels
- Component-specific fixes
- Testing verification steps
```

