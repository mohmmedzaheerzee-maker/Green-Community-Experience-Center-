/* =========================================================
   G'CEC — Green Community Experience Centre
   script.js — site interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =========================================================
     01. MOBILE NAVIGATION TOGGLE
     (injects a hamburger button next to the header button,
     since it's only needed below the nav breakpoint)
     ========================================================= */

  const headerContainer = document.querySelector(".header-container");
  const mainNav = document.querySelector(".main-navigation");

  if (headerContainer && mainNav) {

    const menuToggle = document.createElement("button");
    menuToggle.classList.add("menu-toggle");
    menuToggle.setAttribute("aria-label", "Toggle navigation menu");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = "<span></span><span></span><span></span>";

    headerContainer.appendChild(menuToggle);

    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("nav-open");
      menuToggle.classList.toggle("is-active", isOpen);
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.classList.toggle("nav-lock", isOpen);
    });

    // Close menu when a link is clicked
    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("nav-open");
        menuToggle.classList.remove("is-active");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-lock");
      });
    });
  }


  /* =========================================================
     02. HEADER — shrink / shadow on scroll
     ========================================================= */

  const siteHeader = document.querySelector(".site-header");

  const handleHeaderScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  window.addEventListener("scroll", handleHeaderScroll, { passive: true });
  handleHeaderScroll();


  /* =========================================================
     03. ACTIVE NAV LINK ON SCROLL (IntersectionObserver)
     ========================================================= */

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".main-navigation a");

  if (sections.length && navLinks.length) {

    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.getAttribute("id");
        const link = document.querySelector(`.main-navigation a[href="#${id}"]`);
        if (!link) return;

        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove("active-link"));
          link.classList.add("active-link");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(section => navObserver.observe(section));
  }


  /* =========================================================
     04. SCROLL-REVEAL ANIMATIONS
     (adds .reveal-visible to elements as they enter view)
     ========================================================= */

  const revealTargets = document.querySelectorAll(
    ".impact-card, .programme-card, .facility-card, .stat-item, " +
    ".gallery-item, .experience-step, .testimonial-card"
  );

  revealTargets.forEach(el => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => revealObserver.observe(el));


  /* =========================================================
     05. ANIMATED STAT COUNTERS
     Handles values like "10+", "1M+", "25", "5"
     ========================================================= */

  const statItems = document.querySelectorAll(".stat-item strong");

  const animateCounter = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^([\d.]+)(.*)$/); // number + suffix
    if (!match) return;

    const targetNum = parseFloat(match[1]);
    const suffix = match[2]; // e.g. "+", "M+", ""
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(targetNum * eased);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = raw; // ensure exact final value
      }
    };

    requestAnimationFrame(step);
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  statItems.forEach(el => statsObserver.observe(el));


  /* =========================================================
     06. CONTACT FORM — validation + submit feedback
     ========================================================= */

  const contactForm = document.querySelector(".contact-form");

  if (contactForm) {

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : "";

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameField = contactForm.querySelector("#name");
      const emailField = contactForm.querySelector("#email");
      const messageField = contactForm.querySelector("#message");

      let valid = true;
      [nameField, emailField, messageField].forEach(field => {
        if (field && !field.value.trim()) {
          field.classList.add("field-error");
          valid = false;
        } else if (field) {
          field.classList.remove("field-error");
        }
      });

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailField && !emailPattern.test(emailField.value.trim())) {
        emailField.classList.add("field-error");
        valid = false;
      }

      if (!valid) {
        showFormNotice(contactForm, "Please fill in all required fields correctly.", "error");
        return;
      }

      // Simulate submission (replace with real endpoint / fetch call)
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      setTimeout(() => {
        showFormNotice(contactForm, "Thank you! Your message has been sent — we'll be in touch soon.", "success");
        contactForm.reset();

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }, 900);
    });

    // Clear error state as the user types
    contactForm.querySelectorAll("input, textarea, select").forEach(field => {
      field.addEventListener("input", () => field.classList.remove("field-error"));
    });
  }

  function showFormNotice(form, message, type) {
    let notice = form.querySelector(".form-notice");

    if (!notice) {
      notice = document.createElement("p");
      notice.classList.add("form-notice");
      form.appendChild(notice);
    }

    notice.textContent = message;
    notice.classList.remove("form-notice-success", "form-notice-error");
    notice.classList.add(type === "success" ? "form-notice-success" : "form-notice-error");
  }


  /* =========================================================
     07. BACK TO TOP BUTTON
     ========================================================= */

  const backToTop = document.createElement("button");
  backToTop.classList.add("back-to-top");
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.innerHTML = "↑";
  document.body.appendChild(backToTop);

  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 600);
  }, { passive: true });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });


  /* =========================================================
     08. FOOTER YEAR (keeps copyright current automatically)
     ========================================================= */

  const footerBottomText = document.querySelector(".footer-bottom p");
  if (footerBottomText) {
    footerBottomText.innerHTML = footerBottomText.innerHTML.replace(
      /©\s*\d{4}/,
      `© ${new Date().getFullYear()}`
    );
  }

});
// =========================================================
// 09. G'CEC PROGRAMME BOOKING SYSTEM
// Google Sheet Backend Connection
// =========================================================

const bookingForm = document.querySelector(".booking-form");


if (bookingForm) {


const GOOGLE_SCRIPT_URL = 
"https://script.google.com/macros/s/AKfycbzGs6ob3NRgu7BU8hADopJuHF-dNn41u3Aefb9sIfahIp2dAi1lXLWfHlIxHO1QO3US/exec";



bookingForm.addEventListener("submit", async (e)=>{


e.preventDefault();



const submitBtn =
bookingForm.querySelector("button[type='submit']");



const formData = {


fullname:
bookingForm.querySelector("#fullname").value,


email:
bookingForm.querySelector("#booking-email").value,


phone:
bookingForm.querySelector("#phone").value,


organisation:
bookingForm.querySelector("#organisation").value,


programme:
bookingForm.querySelector("#programme").value,


participants:
bookingForm.querySelector("#participants").value,


preferreddate:
bookingForm.querySelector("#preferreddate").value,


message:
bookingForm.querySelector("#booking-message").value


};




if(submitBtn){

submitBtn.disabled=true;

submitBtn.innerHTML="Submitting...";

}




try{


const response = await fetch(
GOOGLE_SCRIPT_URL,
{


method:"POST",


body: JSON.stringify(formData)


});



const result = await response.json();




if(result.success){


alert(
"Thank you! Your programme registration has been submitted successfully.\n\nBooking ID: "
+ result.bookingID
);



bookingForm.reset();



}

else{


alert(
"Submission failed: "
+ result.message
);


}



}



catch(error){


console.error(error);


alert(
"Something went wrong. Please try again."
);



}



finally{


if(submitBtn){

submitBtn.disabled=false;

submitBtn.innerHTML="Submit Registration";

}


}



});


}