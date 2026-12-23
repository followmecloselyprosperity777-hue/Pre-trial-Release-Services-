(() => {
  "use strict";
  const form = document.querySelector("#checkout-form");
  const button = document.querySelector("#submit");
  const message = document.querySelector("#message");
  const params = new URLSearchParams(location.search);
  const sessionId = params.get("session_id");

  if (params.has("cancelled")) {
    message.textContent = "Checkout was cancelled. No payment was submitted.";
  } else if (sessionId) {
    form.classList.add("hidden");
    message.textContent = "Checking payment status…";
    let attempts = 0;
    const check = async () => {
      try {
        const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not check payment status.");
        if (result.status === "paid") {
          message.textContent = "Payment confirmed. Thank you.";
          return;
        }
        if (result.status === "expired") {
          message.textContent = "This checkout session expired. Please start again.";
          return;
        }
      } catch (error) {
        message.textContent = error.message;
        return;
      }
      attempts += 1;
      if (attempts < 10) setTimeout(check, 2000);
      else message.textContent = "Payment is processing. The business will confirm it after Stripe updates.";
    };
    check();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    message.textContent = "Starting secure checkout…";
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: form.elements.amount.value,
          reference: form.elements.reference.value.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not start checkout.");
      location.assign(result.url);
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });
})();
