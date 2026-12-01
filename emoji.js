
const customEmojis = {
    creator_points: "./emojis/GJ_hammerIcon_001-uhd.png",
    ball: "./emojis/gj_ballBtn_off_001-uhd.png",
    ufo: "./emojis/gj_birdBtn_off_001-uhd.png",
    wave: "./emojis/gj_dartBtn_off_001-uhd.png",
    cube: "./emojis/gj_iconBtn_off_001-uhd.png",
    robot: "./emojis/gj_robotBtn_off_001-uhd.png",
    ship: "./emojis/gj_shipBtn_off_001-uhd.png",
    spider: "./emojis/gj_spiderBtn_off_001-uhd.png",
    swing: "./emojis/gj_swingBtn_off_001-uhd.png",
    discord: "./emojis/gj_discordIcon_001-uhd.png",
    youtube: "./emojis/gj_ytIcon_001-uhd.png",
    list: "./emojis/GJ_listAddBtn_001-uhd.png",
    trophy: "./emojis/rankIcon_top10_001-uhd.png",
    arrow: "./emojis/backArrowPlain_01_001-uhd.png",
    star: "./emojis/GJ_bigStar_001-uhd.png",
    paint: "./emojis/GJ_paintBtn_001-uhd.png",
    grey_star: "./emojis/GJ_starsIcon_gray_001-uhd.png",
    rate_star: "./emojis/GJ_sStarsIcon_001-uhd.png",
    slow: "./emojis/boost_01_001-uhd.png",
    fast: "./emojis/boost_05_001-uhd.png",
    timings: "./emojis/spike_01_001-uhd.png",
    memory: "./emojis/d_key01_001-uhd.png",
    gimmicky: "./emojis/edit_eeFALBtn_001-uhd.png",
    learny: "./emojis/d_potion01_001-uhd.png",
    flow: "./emojis/gj_streakBtn_off_001-uhd 2.png",
    duals: "./emojis/portal_11_front_001-uhd.png",
    high_cps: "./emojis/GJ_sTrendingIcon_001-uhd.png",
    short: "./emojis/d_time01_001-uhd.png",
    medium: "./emojis/d_time01_001-uhd.png",
    long: "./emojis/d_time01_001-uhd.png",
    xl: "./emojis/d_time01_001-uhd.png",
};


function scanForEmojis(root = document.body, enableTooltips = false) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach(node => {
        const regex = /:([a-zA-Z0-9_]+):/g;
        const text = node.nodeValue;
        const fragment = document.createDocumentFragment();

        let lastIndex = 0;
        let match;

        while ((match = regex.exec(text)) !== null) {
            const imagePath = customEmojis[match[1]];
            if (!imagePath) continue;

            fragment.appendChild(
                document.createTextNode(text.slice(lastIndex, match.index))
            );

            const image = document.createElement("img");
            image.src = imagePath;
            image.alt = match[0];
            image.className = "custom-emoji";

            if (enableTooltips) {
                const wrapper = document.createElement("span");
                const name = match[1]
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, letter => letter.toUpperCase());

                wrapper.className = "custom-emoji-tooltip";
                wrapper.dataset.emojiName = name;
                wrapper.setAttribute("role", "button");
                wrapper.setAttribute("tabindex", "0");
                wrapper.setAttribute("aria-label", name);

                wrapper.appendChild(image);
                fragment.appendChild(wrapper);
            } else {
                fragment.appendChild(image);
            }

            lastIndex = regex.lastIndex;
        }

        if (lastIndex === 0) return;

        fragment.appendChild(
            document.createTextNode(text.slice(lastIndex))
        );

        node.replaceWith(fragment);
    });
}

// Handle tooltip clicks and clicks outside the emojis
document.addEventListener("click", event => {
    const wrapper = event.target.closest(".custom-emoji-tooltip");

    document.querySelectorAll(".custom-emoji-tooltip.is-active")
        .forEach(element => {
            if (element !== wrapper) {
                element.classList.remove("is-active");
            }
        });

    if (wrapper) {
        wrapper.classList.toggle("is-active");
    }
});

// Support keyboard interaction
document.addEventListener("keydown", event => {
    if (
        (event.key === "Enter" || event.key === " ") &&
        event.target.matches(".custom-emoji-tooltip")
    ) {
        event.preventDefault();
        event.target.click();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    scanForEmojis();
});
