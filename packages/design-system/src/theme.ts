/** Sets data-theme on <html> from the device and follows changes; Oat is the fallback. */
export function followDeviceTheme(): void {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    document.documentElement.dataset['theme'] = query.matches ? 'dark' : 'light';
    // The browser's own bar follows the page ground, read from the token.
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface);
  };
  apply();
  query.addEventListener('change', apply);
}
