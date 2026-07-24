document.addEventListener('DOMContentLoaded', function () {
    const stepDelivery = document.getElementById('step-delivery');
    const priceRangeEl = stepDelivery.querySelector('.price-range');
    const minusBtn = stepDelivery.querySelector('.minus');
    const plusBtn = stepDelivery.querySelector('.plus');
    const slideInput = stepDelivery.querySelector('.number-value');
    const dateCards = stepDelivery.querySelectorAll('.date-card');
    const optionalCards = stepDelivery.querySelectorAll('.delivery-card-1');
    const nextBtn = stepDelivery.querySelector('.next-btn');
    const prevBtn = stepDelivery.querySelector('.previous-btn');

    let slideCount = 1;
    let selectedDate = null;
    let selectedDateBaseMin = 0; // Store numeric base min price for calculation
    let selectedDateBaseMax = 0; // Store numeric base max price for calculation
    let selectedOption = null;
    let selectedOptionRate = 0;
    // let selectedTreatmentPriceRange = null; // This variable is no longer strictly needed as rates are now always in the matrix

    // --- Define the pricing matrix based on Treatment
    const treatmentDeliveryRates = {
        'Let us decide': [ // UPDATED RATES FOR "LET US DECIDE"
            { min: 12, max: 37, display: '$12-$37 per slide' }, // Day 1
            { min: 10, max: 35, display: '$10-$35 per slide' }, // Day 2
            { min: 8, max: 33, display: '$8-$33 per slide' }  // Day 3
        ],
        'Fast Track': [
            { min: 12, max: 12, display: '$12 per slide' }, // Day 1
            { min: 10, max: 10, display: '$10 per slide' }, // Day 2
            { min: 8, max: 8, display: '$8 per slide' }  // Day 3
        ],
        'Standard': [
            { min: 22, max: 22, display: '$22 per slide' },
            { min: 20, max: 20, display: '$20 per slide' },
            { min: 18, max: 18, display: '$18 per slide' }
        ],
        'High Level Enhancement': [
            { min: 30, max: 30, display: '$30 per slide' },
            { min: 28, max: 28, display: '$28 per slide' },
            { min: 26, max: 26, display: '$26 per slide' }
        ],
        // For 'Additional Design Services', it's TBD. I'm keeping it as a single object
        // but within the array structure for consistency with how it's handled below.
        'Additional Design Services': [
            { min: 0, max: 0, display: 'TBD' },
            { min: 0, max: 0, display: 'TBD' },
            { min: 0, max: 0, display: 'TBD' }
        ]
    };


    // --- Auto-generate next 3 days and populate date card prices
    function populateDateCards() {
        const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
        const selectedTreatment = wizardData.treatment?.name;

        const dateTitles = stepDelivery.querySelectorAll('.date-title');
        const dateSubtitles = stepDelivery.querySelectorAll('.date-subtitle');
        const today = new Date();

        const rates = treatmentDeliveryRates[selectedTreatment];

        if (rates) {
            dateTitles.forEach((el, i) => {
                const nextDate = new Date();
                nextDate.setDate(today.getDate() + i + 1); // +1 for tomorrow, +2 for day after, etc.
                const day = nextDate.toLocaleString('default', { day: '2-digit' });
                const month = nextDate.toLocaleString('default', { month: 'short' });
                el.textContent = `${day} ${month}`;

                // Set the price based on the selected treatment and day index
                const rateForDay = rates[i];
                if (rateForDay) {
                    dateSubtitles[i].textContent = rateForDay.display;
                }
            });

            // Set default active card and its rate
            if (dateCards.length > 0 && !document.querySelector('.date-card.active')) { // Only set default if no card is already active
                dateCards[0].classList.add('active');
                selectedDate = dateCards[0].querySelector('.date-title')?.textContent.trim();
                selectedDateBaseMin = rates[0].min;
                selectedDateBaseMax = rates[0].max;
            } else if (document.querySelector('.date-card.active')) { // If a card is active, ensure its rates are correct
                const activeCard = document.querySelector('.date-card.active');
                const activeIndex = Array.from(dateCards).indexOf(activeCard);
                if (rates[activeIndex]) {
                    selectedDate = activeCard.querySelector('.date-title')?.textContent.trim();
                    selectedDateBaseMin = rates[activeIndex].min;
                    selectedDateBaseMax = rates[activeIndex].max;
                }
            }


        } else {
            // Fallback if no treatment or unknown treatment is selected
            dateSubtitles.forEach(el => {
                el.textContent = '$0 per slide'; // Or some default/error message
            });
            selectedDateBaseMin = 0;
            selectedDateBaseMax = 0;
        }
        updateEstimatedPrice(); // Update price after populating card prices
    }

    // Call populateDateCards when the step becomes visible
    const observer = new MutationObserver(() => {
        if (!stepDelivery.classList.contains('d-none')) {
            populateDateCards(); // Re-populate dates/prices when step becomes active
            restoreFromStorage(); // Restore selections (which will also call updateEstimatedPrice)
        }
    });
    observer.observe(stepDelivery, { attributes: true, attributeFilter: ['class'] });


    // --- Slide Counter Logic (+, -, and manual typing)
    // Initial slide count setup - make sure it's 1 by default
    slideInput.value = slideCount = 1;

    minusBtn.addEventListener('click', () => {
        if (slideCount > 1) {
            slideCount--;
            slideInput.value = slideCount;
            saveDeliveryData();
            updateEstimatedPrice();
        }
    });

    plusBtn.addEventListener('click', () => {
        slideCount++;
        slideInput.value = slideCount;
        saveDeliveryData();
        updateEstimatedPrice();
    });

    // --- Handle typing in the input box
    slideInput.addEventListener('input', () => {
        const val = parseInt(slideInput.value);
        if (!isNaN(val) && val >= 1) {
            slideCount = val;
            saveDeliveryData();
            updateEstimatedPrice();
        }
    });

    // --- Prevent invalid values (like 0 or blank) on blur
    slideInput.addEventListener('blur', () => {
        if (!slideInput.value || parseInt(slideInput.value) < 1) {
            slideCount = 1;
            slideInput.value = 1;
            saveDeliveryData();
            updateEstimatedPrice();
        }
    });


    // --- Date card selection
    dateCards.forEach((card, index) => {
        card.addEventListener('click', () => {
            dateCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
            const selectedTreatment = wizardData.treatment?.name;

            selectedDate = card.querySelector('.date-title')?.textContent.trim();

            const rates = treatmentDeliveryRates[selectedTreatment];
            if (rates && rates[index]) {
                selectedDateBaseMin = rates[index].min;
                selectedDateBaseMax = rates[index].max;
            } else {
                selectedDateBaseMin = 0; // Fallback
                selectedDateBaseMax = 0; // Fallback
            }

            saveDeliveryData();
            updateEstimatedPrice();
        });
    });

    // --- Optional service selection
    optionalCards.forEach(card => {
        card.addEventListener('click', () => {
            optionalCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            selectedOption = card.querySelector('.delivery-title-1')?.textContent.trim();
            const priceEl = card.querySelector('.delivery-title-4');
            // Ensure selectedOptionRate is 0 if "No Thanks"
            selectedOptionRate = (selectedOption === 'No Thanks') ? 0 : (priceEl ? parseFloat(priceEl.textContent.replace('$', '').trim()) : 0);

            saveDeliveryData();
            updateEstimatedPrice();
        });
    });

    // --- Save all selections to localStorage
    function saveDeliveryData() {
        const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};

        wizardData.delivery = {
            slides: slideCount,
            date: selectedDate,
            baseMin: selectedDateBaseMin, // Save the numeric values
            baseMax: selectedDateBaseMax, // Save the numeric values
            option: selectedOption,
            optionPrice: selectedOptionRate,
            estimatedText: priceRangeEl?.textContent || ''
        };

        localStorage.setItem('presentationWizard', JSON.stringify(wizardData));
    }

    // --- Estimated price updater
    function updateEstimatedPrice() {
        // If treatment is 'Additional Design Services', display TBD
        const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
        const selectedTreatment = wizardData.treatment?.name;

        if (selectedTreatment === 'Additional Design Services') {
            priceRangeEl.textContent = 'TBD';
            // Also update the stored estimatedText
            if (!wizardData.delivery) wizardData.delivery = {};
            wizardData.delivery.estimatedText = 'TBD';
            wizardData.delivery.totalMin = 0; // Store 0 for TBD calculations if needed
            wizardData.delivery.totalMax = 0;
            localStorage.setItem('presentationWizard', JSON.stringify(wizardData));
            return; // Exit function early
        }

        const totalMin = (selectedDateBaseMin + selectedOptionRate) * slideCount;
        const totalMax = (selectedDateBaseMax + selectedOptionRate) * slideCount;

        const estimatedText = totalMin === totalMax
            ? `$${totalMin}`
            : `$${totalMin} - $${totalMax}`;

        priceRangeEl.textContent = estimatedText;

        // Save updated price to localStorage
        if (!wizardData.delivery) wizardData.delivery = {};
        wizardData.delivery.estimatedText = estimatedText;
        wizardData.delivery.totalMin = totalMin;
        wizardData.delivery.totalMax = totalMax;
        localStorage.setItem('presentationWizard', JSON.stringify(wizardData));
    }

    // --- Restore on revisit
    function restoreFromStorage() {
        const wizardData = JSON.parse(localStorage.getItem('presentationWizard')) || {};
        const delivery = wizardData.delivery;
        const selectedTreatment = wizardData.treatment?.name;

        if (delivery) {
            slideCount = delivery.slides || 1;
            slideInput.value = slideCount;

            // Date: Re-apply active class and rates based on stored data
            dateCards.forEach((card, index) => {
                const title = card.querySelector('.date-title')?.textContent.trim();
                // Check if the stored date matches the card's date title AND the stored base rates match the calculated rates for that treatment/day
                // This is a more robust check in case dates shift or treatment changes
                const ratesForCurrentTreatmentAndDay = treatmentDeliveryRates[selectedTreatment]?.[index];

                if (title === delivery.date &&
                    (ratesForCurrentTreatmentAndDay && delivery.baseMin === ratesForCurrentTreatmentAndDay.min && delivery.baseMax === ratesForCurrentTreatmentAndDay.max)
                   ) {
                    card.classList.add('active');
                    selectedDate = delivery.date;
                    selectedDateBaseMin = delivery.baseMin;
                    selectedDateBaseMax = delivery.baseMax;
                } else {
                    card.classList.remove('active');
                }
            });

            // If no date card was active after restoring (e.g., treatment changed or dates passed), default to the first one
            if (!document.querySelector('#step-delivery .date-card.active') && dateCards.length > 0) {
                 dateCards[0].click(); // Simulate click on the first card to set it as active and update rates
            }


            // Optional: Re-apply active class and rates
            optionalCards.forEach(card => {
                const title = card.querySelector('.delivery-title-1')?.textContent.trim();
                if (title === delivery.option) {
                    card.classList.add('active');
                    selectedOption = delivery.option;
                    selectedOptionRate = delivery.optionPrice;
                } else {
                    card.classList.remove('active');
                }
            });

            // If no optional card was active after restoring, default to "No Thanks"
            if (!document.querySelector('#step-delivery .delivery-card-1.active') && optionalCards.length > 0) {
                 const noThanksCard = Array.from(optionalCards).find(card =>
                    card.querySelector('.delivery-title-1')?.textContent.trim() === 'No Thanks'
                 );
                 if (noThanksCard) {
                     noThanksCard.click();
                 } else {
                     optionalCards[0].click(); // Fallback to first optional if "No Thanks" not found
                 }
            }

            // Update estimated price based on restored data
            updateEstimatedPrice();
        } else {
            // If no delivery data in storage, ensure default selections are made
            if (dateCards.length > 0) {
                dateCards[0].click(); // Simulate click on first date card to activate and set prices
            }
            if (optionalCards.length > 0) {
                const noThanksCard = Array.from(optionalCards).find(card =>
                    card.querySelector('.delivery-title-1')?.textContent.trim() === 'No Thanks'
                );
                if (noThanksCard) {
                    noThanksCard.click();
                } else {
                     optionalCards[0].click(); // Fallback to first optional if "No Thanks" not found
                }
            }
            updateEstimatedPrice(); // Ensure price is calculated
        }
    }

    // --- Navigation buttons
    nextBtn?.addEventListener('click', () => {
        saveDeliveryData(); // Save latest data first

        // Step transition
        document.getElementById('step-delivery').classList.add('d-none');
        document.getElementById('step-files-details').classList.remove('d-none');
        // You might want to update the price in the next step here if it also displays it.
        // It's good practice to update the price in the *next* step's JS when that step becomes visible.
    });

    // --- Previous Button Handler
    prevBtn?.addEventListener('click', () => {
        saveDeliveryData(); // Save current delivery data
        document.getElementById('step-delivery').classList.add('d-none');
        document.getElementById('step-style').classList.remove('d-none');
    });

    // --- Initial setup when the page loads (or DOMContentLoaded)
    // This will handle the very first load or if you navigate directly here.
    // The MutationObserver handles subsequent returns to this step.
    populateDateCards(); // Initial population of date card prices (based on what's currently in localStorage)
    restoreFromStorage(); // Restore selections and update price
});