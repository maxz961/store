import { readFileSync } from 'fs';
import { join } from 'path';


const pageSource = readFileSync(join(__dirname, 'page.tsx'), 'utf8');

describe('ProductPage server component', () => {
  it('does not use server: true in prefetch (breaks SSG with generateStaticParams)', () => {
    expect(pageSource).not.toMatch(/prefetchQuery[\s\S]*server:\s*true/);
  });

  it('does not prefetch auth on server (JWT cookie is on API domain, overwrites client session)', () => {
    expect(pageSource).not.toContain('authQueryFn');
    expect(pageSource).not.toContain('AUTH_QUERY_KEY');
  });
});
