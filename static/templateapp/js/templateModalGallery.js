document.addEventListener("DOMContentLoaded", function () {

    const mainImage = document.getElementById("mainPreviewImage");

    const thumbnails = document.querySelectorAll(".thumbnail-image");

    thumbnails.forEach(function (thumb) {

        thumb.addEventListener("click", function () {

            // Change Main Image
            mainImage.src = this.dataset.image;

            // Remove previous active
            thumbnails.forEach(function (item) {
                item.classList.remove("active");
            });

            // Highlight selected
            this.classList.add("active");

        });

    });

});


////about template section

document.addEventListener("DOMContentLoaded", function () {

    const modalBody = document.getElementById("templateModalBody");
    const tabs = document.querySelectorAll(".template-tab");
    const sections = document.querySelectorAll(".template-detail-section");

    if (!modalBody) return;

    // -----------------------------
    // Smooth Scroll on Tab Click
    // -----------------------------
    tabs.forEach(tab => {

        tab.addEventListener("click", function () {

            const target = document.getElementById(this.dataset.target);

            if (!target) return;

            // Update active tab immediately
            tabs.forEach(t => t.classList.remove("active"));
            this.classList.add("active");

            // Scroll inside modal
            modalBody.scrollTo({
                top: target.offsetTop - 80,
                behavior: "smooth"
            });

        });

    });

    // -----------------------------
    // Active Tab While Scrolling
    // -----------------------------
    modalBody.addEventListener("scroll", function () {

        let currentSection = "";

        sections.forEach(section => {

            if (modalBody.scrollTop >= section.offsetTop - 120) {
                currentSection = section.id;
            }

        });

        tabs.forEach(tab => {

            tab.classList.remove("active");

            if (tab.dataset.target === currentSection) {
                tab.classList.add("active");
            }

        });

    });

});