const SERVER_URL = window.location.origin;

document.addEventListener('DOMContentLoaded', async () => {
    const licenseInput = document.getElementById('license-key');
    const verifyBtn = document.getElementById('verify-btn');
    const statusMsg = document.getElementById('status-message');
    const cloudContainer = document.getElementById('dynamic-cloud-container');

    let currentSelectedNiche = "Finance";
    let globalActiveVisualNodes = [];

    const savedKey = localStorage.getItem('savedLicenseKey');
    if (savedKey) licenseInput.value = savedKey;

    function getOrCreateDeviceId() {
        let machineId = localStorage.getItem('ms_desktop_device_id');
        if (!machineId) {
            machineId = 'desktop_node_' + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('ms_desktop_device_id', machineId);
        }
        return machineId;
    }

    verifyBtn.addEventListener('click', async () => {
        const inputKey = licenseInput.value.trim();
        if (!inputKey) return showStatus("Please enter a license key.", "#f85149");

        const deviceId = getOrCreateDeviceId();
        showStatus("Routing cross-verification packages across network...", "#58a6ff");

        try {
            const response = await fetch(`${SERVER_URL}/api/verify-license`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ licenseKey: inputKey, deviceId: deviceId })
            });
            const data = await response.json();

            if (response.ok && data.status === "active") {
                localStorage.setItem('savedLicenseKey', inputKey);

                const uiResponse = await fetch(`${SERVER_URL}/api/get-dynamic-ui`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ licenseKey: inputKey })
                });
                const uiData = await uiResponse.json();

                if (uiResponse.ok && uiData.success) {
                    showStatus("Workspace Node Secure Access Confirmed.", "#58a6ff");
                    cloudContainer.innerHTML = uiData.features[0].html;
                    attachUIStateInterceptors();
                }
            } else {
                showStatus(data.message || "License signature handshake failed.", "#f85149");
                cloudContainer.innerHTML = "";
            }
        } catch (err) {
            showStatus("Server processing uplink node time-out error.", "#f85149");
        }
    });

    function attachUIStateInterceptors() {
        const scriptBox = document.getElementById('video-script');
        const intervalBox = document.getElementById('sentence-interval');
        const counterText = document.getElementById('char-counter');
        const estimatedCountSpan = document.getElementById('estimated-count');

        document.querySelectorAll('.niche-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.niche-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                currentSelectedNiche = card.getAttribute('data-niche');
                calculateLiveBrollEstimation(scriptBox.value, intervalBox.value, estimatedCountSpan);
            });
        });

        scriptBox.addEventListener('input', () => {
            const charCount = scriptBox.value.length;
            counterText.innerText = `${charCount.toLocaleString()} chars`;
            if (charCount > 20000) counterText.style.color = "#ffb74d";
            calculateLiveBrollEstimation(scriptBox.value, intervalBox.value, estimatedCountSpan);
        });

        intervalBox.addEventListener('input', () => {
            calculateLiveBrollEstimation(scriptBox.value, intervalBox.value, estimatedCountSpan);
        });
    }

    function calculateLiveBrollEstimation(text, interval, displayTarget) {
        if (!text || text.trim().length === 0) {
            displayTarget.innerText = "0";
            return;
        }
        const cleanSentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 3);
        const totalBrolls = Math.ceil(cleanSentences.length / (parseInt(interval) || 1));
        displayTarget.innerText = totalBrolls;
    }

    document.addEventListener('click', async (event) => {
        const targetElement = event.target;
        const currentKey = licenseInput.value.trim();

        if (!targetElement.classList.contains('dynamic-btn') && !targetElement.classList.contains('shuffle-icon-btn')) return;
        const actionCommand = targetElement.getAttribute('data-action');

        const collectActiveApisState = () => {
            return {
                gemini: document.getElementById('use-gemini')?.checked || false,
                unsplash: document.getElementById('use-unsplash')?.checked || false,
                pexels: document.getElementById('use-pexels')?.checked || false,
                pixabay: document.getElementById('use-pixabay')?.checked || false
            };
        };

        if (actionCommand === 'generate_visuals') {
            const scriptText = document.getElementById('video-script').value.trim();
            const intervalVal = document.getElementById('sentence-interval').value;
            const ratioVal = document.getElementById('aspect-ratio').value;

            if (!scriptText) return showStatus("Script content query block cannot be empty.", "#f85149");
            showStatus("Deploying parsing tasks across workspace workers...", "#58a6ff");

            try {
                const response = await fetch(`${SERVER_URL}/api/execute-action`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        licenseKey: currentKey,
                        action: actionCommand,
                        payload: { script: scriptText, interval: intervalVal, niche: currentSelectedNiche, ratio: ratioVal, activeApis: collectActiveApisState() }
                    })
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    globalActiveVisualNodes = result.nodes;
                    const feedBox = document.getElementById('visual-nodes-feed');
                    feedBox.innerHTML = "";

                    globalActiveVisualNodes.forEach((node, index) => {
                        feedBox.innerHTML += `
                            <div class="visual-node-row" id="row_${node.id}">
                                <img src="${node.visualUrl}" class="preview-thumb" id="img_${node.id}">
                                <div class="node-text-box"><strong>[Segment ${index+1}]:</strong> ${node.sentence}</div>
                                <button class="shuffle-icon-btn" data-action="shuffle_node" data-node-id="${node.id}">🔀 Shuffle</button>
                            </div>
                        `;
                    });

                    document.getElementById('preview-workspace').style.display = "block";
                    document.getElementById('download-zip-btn').style.display = "block";
                    showStatus("Workspace array generated successfully.", "#58a6ff");
                }
            } catch (err) {
                showStatus("Internal rendering local module processing fault.", "#f85149");
            }
        }

        if (actionCommand === 'shuffle_node') {
            const nodeId = targetElement.getAttribute('data-node-id');
            showStatus("Swapping structural asset sequence stream data...", "#58a6ff");

            try {
                const response = await fetch(`${SERVER_URL}/api/execute-action`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        licenseKey: currentKey,
                        action: "shuffle_node",
                        payload: { activeApis: collectActiveApisState() }
                    })
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    document.getElementById(`img_${nodeId}`).src = result.newVisualUrl;
                    const referencePointer = globalActiveVisualNodes.find(n => n.id === nodeId);
                    if (referencePointer) referencePointer.visualUrl = result.newVisualUrl;
                    showStatus("Asset sequence stream rotated successfully.", "#58a6ff");
                }
            } catch (err) {
                showStatus("Local worker node shuffle task allocation error.", "#f85149");
            }
        }

        if (actionCommand === 'compile_zip_download') {
            const projectTitleName = document.getElementById('video-title').value.trim() || "MS_Workspace_Project";
            showStatus("Packing data logs downstream...", "#58a6ff");

            try {
                const response = await fetch(`${SERVER_URL}/api/execute-action`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        licenseKey: currentKey,
                        action: "get_zip_raw_data",
                        payload: { nodesArray: globalActiveVisualNodes }
                    })
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    showStatus("Assembling zip package archives locally inside thread streams...", "#58a6ff");

                    const zip = new JSZip();
                    const metadataRegistryLogs = [];

                    result.transmissionPackage.forEach((item, idx) => {
                        zip.file(`Segment_${idx+1}_Script.txt`, item.sentence);
                        metadataRegistryLogs.push({
                            segment: idx + 1,
                            text: item.sentence,
                            resourceUrl: item.visualUrl
                        });
                    });

                    zip.file("Project_Manifest.json", JSON.stringify({
                        title: projectTitleName,
                        niche: currentSelectedNiche,
                        totalSegments: result.transmissionPackage.length,
                        registry: metadataRegistryLogs
                    }, null, 2));

                    const blobPackage = await zip.generateAsync({ type: "blob" });
                    const downloadUrl = window.URL.createObjectURL(blobPackage);
                    
                    const triggerLink = document.createElement('a');
                    triggerLink.href = downloadUrl;
                    triggerLink.download = `${projectTitleName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.zip`;
                    document.body.appendChild(triggerLink);
                    triggerLink.click();
                    triggerLink.remove();

                    showStatus("Package downloaded!", "#58a6ff");
                }
            } catch (err) {
                showStatus("Local thread file archiving module system failure.", "#f85149");
            }
        }
    });

    function showStatus(text, color) {
        statusMsg.innerText = text;
        statusMsg.style.color = color;
        statusMsg.style.display = "block";
    }
});