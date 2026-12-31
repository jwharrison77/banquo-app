// Help, Privacy Policy and Terms of Use links for screens outsiders see
// (sidebar footer, donor and actor sign in). These pages open in a new tab.
const SUPPORT_EMAIL = 'support@banquo.app';

function LegalLinks({ onDark = false, className = '' }) {
  const linkClass = onDark ? 'legal-link legal-link--on-dark' : 'legal-link';
  return (
    <nav aria-label="Help and legal" className={`legal-links ${className}`}>
      <a href="help.html" target="_blank" rel="noopener noreferrer" className={linkClass}>Help</a>
      <span aria-hidden="true"> • </span>
      <a href="privacy.html" target="_blank" rel="noopener noreferrer" className={linkClass}>Privacy Policy</a>
      <span aria-hidden="true"> • </span>
      <a href="terms.html" target="_blank" rel="noopener noreferrer" className={linkClass}>Terms of Use</a>
    </nav>
  );
}

window.SUPPORT_EMAIL = SUPPORT_EMAIL;
window.LegalLinks = LegalLinks;
