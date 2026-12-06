console.log("Focus Shield ML Content Script running");

function blockPage() {
    if (document.getElementById("eduBlocker")) return;

    const overlay = document.createElement("div");
    overlay.id = "eduBlocker";
    overlay.innerHTML = `
        <div class="block-card">
            <div class="block-icon">🚫</div>
            <h1 class="block-title">Brain Rot Detected</h1>
            <p class="block-text">This page is not educational. Get back to work.</p>
        </div>
    `;
    document.body.appendChild(overlay);
    
    // Stop videos from playing in the background
    document.querySelectorAll('video').forEach(vid => vid.remove());
}

async function analyzeContent() {
    // Grab the most relevant text depending on the site to keep it fast
    let pageText = document.title + " " + document.body.innerText.substring(0, 1000); 

    try {
        const response = await fetch("https://focus-shield-api.onrender.com/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ page_text: pageText })
        });

        const result = await response.json();
        console.log("ML Risk Score:", result.risk_score);

        if (result.blocked) {
            blockPage();
        }
    } catch (error) {
        console.error("Focus Shield Error: ML server unreachable.", error);
    }
}

// Check toggle state before running
chrome.storage.local.get(['shieldEnabled'], function(data) {
    const isEnabled = data.shieldEnabled !== false; // Default to true
    if (isEnabled) {
        // Run immediately, then check periodically for infinite scroll (Twitter/IG)
        setTimeout(analyzeContent, 2000);
        setInterval(analyzeContent, 10000);
    } else {
        console.log("Focus Shield is currently OFF.");
    }
});
