document.addEventListener('DOMContentLoaded', () => {
  const fileCard = document.querySelector('.upload-card-1');
  const checkbox = document.getElementById('checkDefault1');
  const textarea = document.getElementById('exampleFormControlTextarea12');
  const nextBtn = document.querySelector('#step-files-details .next-btn');
  const prevBtn = document.querySelector('#step-files-details .previous-btn');

  const step4Section = document.getElementById('step-files-details');
  const step3Section = document.getElementById('step-delivery');
  const step5Section = document.getElementById('step-payment'); // Assuming the next step's ID is step-payment

  const priceRangeDisplay = document.querySelector('#step-files-details .price-range');


  let uploadedFile = null;

  // Create hidden file input
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.pdf,.ppt,.pptx,.doc,.docx';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  // File upload trigger
  fileCard.addEventListener('click', () => fileInput.click());

  // File selected
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      uploadedFile = e.target.files[0];

      window.presentationWizardPresentationFile = uploadedFile;

      const existing = fileCard.querySelector('.uploaded-file-name');
      if (existing) existing.remove();

      const fileNameDisplay = document.createElement('div');
      fileNameDisplay.classList.add('mt-2', 'text-muted', 'uploaded-file-name');
      fileNameDisplay.textContent = uploadedFile.name;
      fileCard.appendChild(fileNameDisplay);
    }
  });

  function isValidLink(text) {
    const regex = /(https?:\/\/)?(drive\.google\.com\/|docs\.google\.com\/presentation\/)[^\s"]+/;
    return regex.test(text.trim());
  }

  function saveStep4Data() {
    const checkboxChecked = checkbox.checked;
    const instructionText = textarea.value.trim();

    if (checkboxChecked && !isValidLink(instructionText)) {
      alert('Please enter a valid Google Slides or Drive link.');
      return false;
    }

    const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
    wizardData.filesDetails = {
      fileName: uploadedFile ? uploadedFile.name : null,
      checkboxChecked: checkboxChecked,
      instructions: instructionText
    };
    localStorage.setItem('presentationWizard', JSON.stringify(wizardData));
    return true;
  }

  function restoreStep4Data() {
    const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
    const data = wizardData.filesDetails;
    if (!data) return;

    if (data.checkboxChecked) checkbox.checked = true;
    if (data.instructions) textarea.value = data.instructions;

    if (data.fileName) {
      const existing = fileCard.querySelector('.uploaded-file-name');
      if (existing) existing.remove(); // Remove existing if present to avoid duplicates

      const fileNameDisplay = document.createElement('div');
      fileNameDisplay.classList.add('mt-2', 'text-muted', 'uploaded-file-name');
      fileNameDisplay.textContent = data.fileName;
      fileCard.appendChild(fileNameDisplay);
    }
  }

  // This function will now be called when the step becomes visible
  function updateEstimatedPriceStep4() {
    const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
    const estimated = wizardData?.delivery?.estimatedText;

    console.log("🔍 [Step 4] Loaded estimatedText from localStorage:", estimated);
    if (estimated && priceRangeDisplay) {
      priceRangeDisplay.textContent = estimated;
      console.log("✅ [Step 4] Updated DOM with estimatedText:", estimated);
    } else {
      priceRangeDisplay.textContent = "$0";
      console.log("❌ [Step 4] No estimatedText found. Defaulting to $0");
    }
  }

  // Use a MutationObserver to watch for when step4Section becomes visible
  const observer = new MutationObserver(() => {
    if (!step4Section.classList.contains('d-none')) {
      // When step4Section becomes visible, restore data and update the price
      restoreStep4Data(); // Restore any saved data for this step
      updateEstimatedPriceStep4(); // Crucially, update the price display
    }
  });
  observer.observe(step4Section, { attributes: true, attributeFilter: ['class'] });


  nextBtn?.addEventListener('click', () => {
      const valid = saveStep4Data();
      if (!valid) return;

      // Move to step 5
      step4Section.classList.add('d-none');
      step5Section.classList.remove('d-none');
      window.scrollTo(0, 0);

      // ✅ Update estimated price on the *next* (payment) step
      // This timeout ensures the payment step's DOM is rendered before we try to update it.
      setTimeout(() => {
        const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
        const estimated = wizardData?.delivery?.estimatedText;
        const paymentPriceEl = document.querySelector('#step-payment .price-range'); // Make sure this selector is correct for your payment step

        if (paymentPriceEl && estimated) {
          paymentPriceEl.textContent = estimated;
          console.log("✅ [Step 5] Updated estimated price on payment page:", estimated);
        } else {
          paymentPriceEl.textContent = "$0";
          console.warn("⚠️ [Step 5] Estimated price missing, fallback to $0 for payment step.");
        }
      }, 100); // Small delay to ensure DOM update for next step
    });

  prevBtn?.addEventListener('click', () => {
    saveStep4Data(); // Save current step's data before navigating back
    step4Section.classList.add('d-none');
    step3Section.classList.remove('d-none');
    window.scrollTo(0, 0);
  });

  // Initial call on DOMContentLoaded is still useful if step4 is the first step visible,
  // but the MutationObserver will handle transitions from other steps.
  // We'll call restoreStep4Data here, but updateEstimatedPriceStep4 will be handled by observer
  // or on `nextBtn` click from prev step
  // restoreStep4Data(); // Initial restore, price update will be via observer
  // updateEstimatedPriceStep4(); // Initial price update, also handled by observer
  // The observer is robust, so we can rely on it to trigger these when the step becomes visible.

});