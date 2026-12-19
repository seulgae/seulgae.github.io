import "../styles/brandSignature.css";

function BrandSignature({ context }) {
  if (context == null) {
    return (
      <span className="brand-signature brand-signature--wordmark" aria-hidden="true">
        gth<span className="brand-signature-dot">.</span>
      </span>
    );
  }

  return (
    <span className="brand-signature" aria-hidden="true">
      <span>
        gth<span className="brand-signature-brackets">(</span><span className="brand-signature-context">{context}</span><span className="brand-signature-brackets">);</span>
      </span>
    </span>
  );
}

export default BrandSignature;
