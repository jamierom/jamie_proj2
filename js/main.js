const themeButton = document.querySelector("#theme-button");
const savedCount = document.querySelector("#saved-count");
const cardList = document.querySelector("#story-cards");
const readMoreButton = document.querySelector("#read-more");
const contactForm = document.querySelector("#contact-form");
const savedIds = new Set();

try {
    const storedIds = JSON.parse(localStorage.getItem("fang-saved") || "[]");
    stories.forEach(story => {
        if (Array.isArray(storedIds) && storedIds.includes(story.id)) {
            savedIds.add(story.id);
        }
    });
    if (localStorage.getItem("fang-theme") === "light") {
        document.documentElement.dataset.bsTheme = "light";
    }
} catch {
    // The features still work for the current page if storage is unavailable.
}

// Apply the theme to Bootstrap and keep the toggle label in sync.
function updateTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.bsTheme = theme;
    themeButton.textContent = isDark ? "Dark mode: On" : "Dark mode: Off";
    themeButton.setAttribute("aria-pressed", String(isDark));
}

// Switch between the two colour modes and remember the choice.
function toggleTheme() {
    const theme = document.documentElement.dataset.bsTheme === "dark" ? "light" : "dark";
    updateTheme(theme);
    remember("fang-theme", theme);
}

// Save a preference when the browser allows local storage.
function remember(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // The current page already reflects the change.
    }
}

// Render the course-authored story data into the hub’s Bootstrap grid.
function renderCards() {
    cardList.innerHTML = stories.map(story => {
        const isSaved = savedIds.has(story.id);
        return `
            <div class="col-12 md:col-6 lg:col-4">
                <article class="card story-card h-100">
                    <img class="card-img-top" src="images/${story.image}" alt="${story.alt}" loading="lazy">
                    <div class="card-body d-flex flex-column">
                        <p class="eyebrow">${story.category}</p>
                        <h3 class="card-title">${story.title}</h3>
                        <p class="card-text">${story.description}</p>
                        <div class="d-flex flex-wrap gap-3 mt-auto">
                            <a class="btn-solid theme-primary fang-button" href="detail.html?story=${story.id}" aria-label="Details: ${story.title}">Details</a>
                            <button type="button" class="${isSaved ? "btn-solid theme-primary fang-button" : "btn-outline theme-secondary"}"
                                data-save="${story.id}" aria-label="Save story: ${story.title}" aria-pressed="${isSaved}">
                                ${isSaved ? "Saved" : "Save"}
                            </button>
                        </div>
                    </div>
                </article>
            </div>`;
    }).join("");
}

// Handle all Save buttons through one listener and keep focus on the clicked button.
function toggleSaved(event) {
    const button = event.target.closest("button[data-save]");
    if (!button) return;
    const id = button.dataset.save;
    if (savedIds.has(id)) {
        savedIds.delete(id);
    } else {
        savedIds.add(id);
    }

    const isSaved = savedIds.has(id);
    button.textContent = isSaved ? "Saved" : "Save";
    button.setAttribute("aria-pressed", String(isSaved));
    button.classList.toggle("btn-solid", isSaved);
    button.classList.toggle("fang-button", isSaved);
    button.classList.toggle("theme-primary", isSaved);
    button.classList.toggle("btn-outline", !isSaved);
    button.classList.toggle("theme-secondary", !isSaved);
    savedCount.textContent = savedIds.size;
    remember("fang-saved", JSON.stringify([...savedIds]));
}

// Fill the detail page using the story named in the URL, or the cover story.
function renderStory() {
    const id = new URLSearchParams(window.location.search).get("story");
    const story = stories.find(item => item.id === id) || stories.find(item => item.id === "evan");
    document.title = story.title + " | The Daily Fang";
    document.querySelector("#story-title").textContent = story.title;
    document.querySelector("#story-category").textContent = story.category;
    document.querySelector("#story-lead").textContent = story.description;
    document.querySelector("#story-overview").textContent = story.overview;
    document.querySelector("#extended-story").textContent = story.extra;
    const image = document.querySelector("#story-image");
    image.src = "images/" + story.image;
    image.alt = story.alt;
    document.querySelector("#story-source").href = story.source;
    document.querySelector("#faq-question").textContent = story.question;
    document.querySelector("#faq-answer").textContent = story.answer;
    document.querySelector("#story-points").innerHTML = story.points.map(point => `<li>${point}</li>`).join("");
    document.querySelector("#story-metadata").innerHTML = `
        <dt>Subject</dt><dd>${story.subject}</dd>
        <dt>Category</dt><dd>${story.category}</dd>
        <dt>Coverage</dt><dd>${story.date}</dd>`;
}

// Reveal or collapse the additional article paragraph.
function toggleReadMore() {
    const extra = document.querySelector("#extended-story");
    const isOpening = extra.hidden;
    extra.hidden = !isOpening;
    readMoreButton.textContent = isOpening ? "Show less" : "Read more";
    readMoreButton.setAttribute("aria-expanded", String(isOpening));
}

// Show how many of the message’s characters have been used.
function updateMessageCount() {
    const message = document.querySelector("#message");
    document.querySelector("#message-count").textContent =
        `${message.value.length} / ${message.maxLength} characters`;
}

// Confirm a valid demo submission without sending or storing form data.
function confirmContact(event) {
    event.preventDefault();
    contactForm.reset();
    updateMessageCount();
    document.querySelector("#form-status").textContent = "Form checked successfully. No message was sent.";
}

updateTheme(document.documentElement.dataset.bsTheme);
themeButton.addEventListener("click", toggleTheme);
savedCount.textContent = savedIds.size;

if (cardList) {
    renderCards();
    cardList.addEventListener("click", toggleSaved);
}
if (readMoreButton) {
    renderStory();
    readMoreButton.addEventListener("click", toggleReadMore);
}
if (contactForm) {
    updateMessageCount();
    document.querySelector("#message").addEventListener("input", updateMessageCount);
    contactForm.addEventListener("submit", confirmContact);
}