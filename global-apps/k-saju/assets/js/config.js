/* ============================================================
   StarPath K-Saju — checkout configuration
   ------------------------------------------------------------
   CHECKOUT_URL
     Paste your Gumroad / Polar / Creem product link here
     (e.g. "https://yourname.gumroad.com/l/starpath-ksaju-2027").
     While it is empty, the Unlock button opens a "checkout coming
     soon" notice — no payment is ever simulated.

   ACCESS_CODE_HASHES
     SHA-256 hex hashes of the access codes you hand to buyers
     (one per code, or one shared code). The app unlocks the Full
     2027 Blueprint when a visitor opens the page with
     ?code=YOUR-CODE or types the code under "Already purchased?".
     Generate a hash with:
       python3 -c "import hashlib; print(hashlib.sha256(b'STAR-XXXX-XXXX').hexdigest())"
   ============================================================ */
window.STARPATH_CONFIG = {
  CHECKOUT_URL: '',
  PRICE: '$9.99',
  ACCESS_CODE_HASHES: []
};
