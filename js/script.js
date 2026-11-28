// Met à jour l'année affichée dans le pied de page.
function update() {
    const currentYear = new Date().getFullYear();
    const yearElement = document.getElementById("year1");
    const ageElement = document.getElementById("age");

    if (yearElement) {
        yearElement.textContent = currentYear;
    }

    if (ageElement) {
        ageElement.textContent = currentYear - 2007;
    }
}

update();

const skillsFrame = document.getElementById("skills-page");

if (skillsFrame) {
    function requestSkillsFrameHeight() {
        skillsFrame.contentWindow.postMessage({ type: "request-skills-frame-height" }, "*");
    }

    window.addEventListener("message", function(event) {
        const message = event.data;
        if (event.source !== skillsFrame.contentWindow ||
            !message ||
            message.type !== "skills-frame-height" ||
            !Number.isFinite(message.height) ||
            message.height < 0) {
            return;
        }

        skillsFrame.style.height = Math.ceil(message.height) + "px";
        skillsFrame.style.visibility = "visible";
    });

    skillsFrame.addEventListener("load", requestSkillsFrameHeight);
    window.addEventListener("load", requestSkillsFrameHeight);
    requestSkillsFrameHeight();
}

if (window.parent !== window) {
    function reportSkillsFrameHeight() {
        const height = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight
        );
        window.parent.postMessage({ type: "skills-frame-height", height: height }, "*");
    }

    window.addEventListener("load", reportSkillsFrameHeight);
    window.addEventListener("resize", reportSkillsFrameHeight);
    window.addEventListener("message", function(event) {
        const message = event.data;
        if (event.source === window.parent &&
            message &&
            message.type === "request-skills-frame-height") {
            reportSkillsFrameHeight();
        }
    });

    if (window.ResizeObserver) {
        const frameContentObserver = new ResizeObserver(reportSkillsFrameHeight);
        frameContentObserver.observe(document.documentElement);
        frameContentObserver.observe(document.body);
    }
}

document.querySelectorAll(".education-document-frame").forEach(function(frame) {
    const image = frame.querySelector(".education-document-image");
    const link = frame.closest(".education-document-link");

    function showImage() {
        frame.classList.add("has-image");
    }

    function showPlaceholder() {
        frame.classList.remove("has-image");
        if (link) {
            link.removeAttribute("href");
            link.removeAttribute("target");
            link.setAttribute("aria-disabled", "true");
        }
    }

    image.addEventListener("load", showImage);
    image.addEventListener("error", showPlaceholder);

    if (image.complete) {
        if (image.naturalWidth > 0) {
            showImage();
        } else {
            showPlaceholder();
        }
    }
});

// Animate technical-skill progress bars after the section is rendered.
document.querySelectorAll(".technical-skills-section").forEach(function(section) {
    section.classList.add("skills-animate");
    window.requestAnimationFrame(function() {
        window.requestAnimationFrame(function() {
            section.classList.add("is-visible");
        });
    });
});

// Validation du formulaire de contact.
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const fields = {
        prenom: document.getElementById("prenom"),
        nom: document.getElementById("nom"),
        email: document.getElementById("email"),
        objet: document.getElementById("objet"),
        message: document.getElementById("message")
    };

    function setFieldError(fieldName, message) {
        const field = fields[fieldName];
        const error = document.getElementById(fieldName + "-error");

        field.classList.toggle("input-error", Boolean(message));
        field.setAttribute("aria-invalid", Boolean(message).toString());
        error.textContent = message;
    }

    function validateField(fieldName) {
        const value = fields[fieldName].value.trim();

        if (!value) {
            setFieldError(fieldName, "This field is required.");
            return false;
        }

        if (fieldName === "email") {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(value)) {
                setFieldError(fieldName, "Please enter a valid email address.");
                return false;
            }
        }

        if (fieldName === "message" && value.length < 20) {
            setFieldError(fieldName, "Your message must contain at least 20 characters.");
            return false;
        }

        setFieldError(fieldName, "");
        return true;
    }

    Object.keys(fields).forEach(function(fieldName) {
        fields[fieldName].addEventListener("blur", function() {
            validateField(fieldName);
        });

        fields[fieldName].addEventListener("input", function() {
            if (fields[fieldName].classList.contains("input-error")) {
                validateField(fieldName);
            }
        });
    });

    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const fieldNames = Object.keys(fields);
        const isValid = fieldNames.map(validateField).every(Boolean);
        const confirmation = document.getElementById("form-confirmation");

        if (!isValid) {
            confirmation.textContent = "";
            const firstInvalidField = fieldNames.find(function(fieldName) {
                return fields[fieldName].getAttribute("aria-invalid") === "true";
            });
            fields[firstInvalidField].focus();
            return;
        }

        confirmation.textContent = "Your message has been sent successfully.";
        contactForm.reset();
        Object.keys(fields).forEach(function(fieldName) {
            setFieldError(fieldName, "");
        });
    });
}