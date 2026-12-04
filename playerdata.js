async function loadPlayer() {

    // Get the player's name from the URL
    const params = new URLSearchParams(window.location.search);
    const playerName = params.get("name");

    // Get all of our data
    const players = await getPlayers();
    const completions = await getCompletions();
    const levelRows = await getSheet("Levels");
    const progressEntries = await getProgress();

    // Turn the level rows into level objects
    const levels = levelRows.map(row => {

        return {
            levelID: row[0],
            name: row[1],
            rank: Number(row[2]),
            points: Number(row[3]),
            creator: row[4],
            verifier: row[5],
            thumbnail: row[6],
            status: row[7],
            creatorPoints: Number(row[9]) || 0
        };

    });

    // Find this player
    const player = players.find(player =>
        player.name === playerName
    );

    // Get all levels that are currently ranked
    const rankedLevels = levels.filter(level =>
    level.status === "Ranked"
    );

    // Get the ranked levels this player has beaten
    const beatenRankedLevels = rankedLevels.filter(level =>
        completions.some(completion =>
            completion.player === playerName &&
            completion.levelID === level.levelID
        ) || level.verifier === playerName
    );

    // Calculate list completion as a percentage
    const completionPercentage = rankedLevels.length > 0
        ? (beatenRankedLevels.length / rankedLevels.length) * 100
        : 0;

    // Display the result
    document.getElementById("player-completion").textContent =
        `${completionPercentage.toFixed(1)}% (${beatenRankedLevels.length}/${rankedLevels.length})`;

    // Display the player's hardest completed level
    document.getElementById("player-hardest").textContent = 
        player.hardest && player.hardest.trim() 
            ? player.hardest 
            : "Not specified";

    const bioElement = document.getElementById("player-bio");

    if(player.bio && player.bio.trim()) {
        bioElement.textContent = player.bio;
    } else {
        bioElement.textContent = "Nothing here yet.";
    }
    

    

    // Create the HTML for this player's tags
    const tagHTML = createTagHTML(player);

    // Find the tag container
    const tagContainer = document.getElementById("player-tags");

    // Display the player's tags
    tagContainer.innerHTML = (tagHTML);

    // Find this player's completions
    const playerCompletions = completions.filter(completion =>
        completion.player === playerName
    );

    
// Find this player's current progress
// Hide progress for levels they have completed
const playerProgress = progressEntries
    .filter(entry =>
        entry.player === playerName &&
        !playerCompletions.some(completion =>
            completion.levelID === entry.levelID
        )
    )
    .map(entry => ({
        ...entry,
        level: levels.find(level =>
            level.levelID === entry.levelID
        )
    }))
    .filter(entry => entry.level !== undefined);

// Find the progress section
const progressList = document.getElementById("player-progress");

// Display progress entries
if (playerProgress.length === 0) {

    progressList.textContent =
        "This player has no recorded progress.";

} else {

    playerProgress.forEach(entry => {

        const progressElement = document.createElement("div");
        progressElement.className = "level progress-level";

        const levelLink = document.createElement("a");
        levelLink.href = `level.html?id=${encodeURIComponent(entry.level.levelID)}`;
        levelLink.className = "progress-level-link";

        const thumbnail = document.createElement("img");
        thumbnail.src = entry.level.thumbnail;
        thumbnail.alt = `${entry.level.name} thumbnail`;
        thumbnail.className = "level-thumbnail";

        const levelName = document.createElement("strong");
        levelName.textContent = entry.level.name;

        levelLink.appendChild(thumbnail);
        levelLink.appendChild(levelName);

        const progressText = document.createElement("span");
        progressText.className = "progress-description";
        progressText.textContent = entry.progress;

        progressElement.appendChild(levelLink);
        progressElement.appendChild(progressText);

        progressList.appendChild(progressElement);

    });

}


    // Find the actual level information for each completion
    // Exclude levels that this player verified
    const completedLevels = playerCompletions.map(completion => {

        return levels.find(level =>
            level.levelID === completion.levelID
        );

    }).filter(level =>
        level !== undefined &&
        level.verifier !== playerName
    );

    // Sort completed levels by rank
    completedLevels.sort((a, b) => a.rank - b.rank);

    // Find the levels this player verified
    const verifiedLevels = levels.filter(level =>
        level.verifier === playerName &&
        level.status === "Ranked"
    );

    // Sort verified levels by rank
    verifiedLevels.sort((a, b) => a.rank - b.rank);

    // Find the levels this player created
    const createdLevels = levels.filter(level =>
    level.creator === playerName
    );

    // Calculate the player's Creator Points
    let totalCreatorPoints = 0;

    createdLevels.forEach(level => {
        totalCreatorPoints += level.creatorPoints;
    });

    // Calculate the player's total points
    let totalPoints = 0;

    // Add points from completed levels
    completedLevels.forEach(level => {
        totalPoints += level.points;
    });

    // Add points from verified levels
    verifiedLevels.forEach(level => {
        totalPoints += level.points;
    });

    // Display the player's name
    document.getElementById("player-name").textContent =
        player.name;

    // Display the player's Discord avatar
    const avatarElement = document.getElementById("player-avatar");

    if (player.avatar) {
        avatarElement.src = player.avatar;
        avatarElement.style.display = "inline-block";
    } else {
        avatarElement.style.display = "none";
    }

    // Display their total points
    document.getElementById("player-points").innerHTML = `
        <img
            src="emojis/GJ_bigStar_001-uhd.png"
            class="custom-emoji"
            alt=""
        >
        ${totalPoints} points
    `;

    // Display their Creator Points
    document.getElementById("player-creator-points").innerHTML = `
        <img
            src="emojis/GJ_hammerIcon_001-uhd.png"
            class="custom-emoji"
            alt=""
        >
        ${totalCreatorPoints} List Creator Points
    `;

    // Find the completed levels section
    const list = document.getElementById("completed-levels");

    // Check if the player has no completed levels
    if (completedLevels.length === 0) {

        list.textContent =
            "This player has not completed any levels yet.";

    }

    // Create an entry for every completed level
    completedLevels.forEach(level => {

        // Find this completion
        const completion = playerCompletions.find(completion =>
            completion.levelID === level.levelID
        );

        // Decide what to display for the completion
        let completionButton;

        if (completion && completion.proof) {

            completionButton = `
                <a
                    href="${completion.proof}"
                    target="_blank"
                    class="completion-button"
                >
                    Completion
                </a>
            `;

        } else {

            completionButton = `
                <span class="completion-button live-completion">
                    Live Completion
                </span>
            `;

        }

        // Create the level element
        const levelElement = document.createElement("div");

        levelElement.classList.add("completed-level");

        // Create the HTML for the level
        levelElement.innerHTML = (`
            <a
                href="level.html?id=${level.levelID}"
                class="completed-level-link"
            >

                <img
                    src="${level.thumbnail}"
                    alt="${level.name} thumbnail"
                    class="level-thumbnail"
                >

                <div class="rank">
                    #${level.rank}
                </div>

                <div class="level-info">

                    <div class="level-name">
                        ${level.name}
                    </div>

                </div>

                <div class="points">
                    ${level.points} pts
                </div>

            </a>

            ${completionButton}
        `);

        list.appendChild(levelElement);

    });

    // Find the verified levels section
    const verifiedList = document.getElementById("verified-levels");

    // Check if the player has verified any levels
    if (verifiedLevels.length === 0) {

        verifiedList.textContent =
            "This player has not verified any levels yet.";

    } else {

        // Create an entry for every verified level
        verifiedLevels.forEach(level => {

            // Find this verification in the Completions sheet
            const verification = playerCompletions.find(completion =>
                completion.levelID === level.levelID
            );

            // Decide what to display for the verification
            let completionButton;

            if (verification && verification.proof) {

                completionButton = `
                    <a
                        href="${verification.proof}"
                        target="_blank"
                        class="completion-button"
                    >
                        Completion
                    </a>
                `;

            } else {

                completionButton = `
                    <span class="completion-button live-completion">
                        Live Completion
                    </span>
                `;

            }

            // Create the level element
            const levelElement = document.createElement("div");

            // Use the same styling as completed levels
            levelElement.classList.add("completed-level");

            // Create the HTML for the level
            levelElement.innerHTML = (`
                <a
                    href="level.html?id=${level.levelID}"
                    class="completed-level-link"
                >

                    <img
                        src="${level.thumbnail}"
                        alt="${level.name} thumbnail"
                        class="level-thumbnail"
                    >

                    <div class="rank">
                        #${level.rank}
                    </div>

                    <div class="level-info">

                        <div class="level-name">
                            ${level.name}
                        </div>

                    </div>

                    <div class="points">
                        ${level.points} pts
                    </div>

                </a>

                ${completionButton}
            `);

            verifiedList.appendChild(levelElement);

        });

    }
    
    // Find the created levels section
    const createdList = document.getElementById("created-levels");

    // Check if the player has not created any levels
    if (createdLevels.length === 0) {

        createdList.textContent =
            "This player has not created any levels yet.";

    } else {

        // Create an entry for every level they created
        createdLevels.forEach(level => {

            // Create the level element    
            const levelElement = document.createElement("div");

            levelElement.classList.add("level");

            // Create the HTML for the level
            levelElement.innerHTML = (`
                    <a
                        href="level.html?id=${level.levelID}"
                        class="level-link"
                    >

                    <img
                        src="${level.thumbnail}"
                        alt="${level.name} thumbnail"
                        class="level-thumbnail"
                    >

                    <div class="rank">
                        #${level.rank}
                    </div>

                    <div class="level-info">

                        <div class="level-name">
                            ${level.name}
                        </div>

                    </div>

                    <div class="points">
                        ${level.status}
                    </div>

                </a>
            `);

            createdList.appendChild(levelElement);

        });

    }
    

}

loadPlayer();
