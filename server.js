const express = require('express');
const cors = require('cors');
const path = require('path');

const ONLINE_CLOUD_SERVER_URL = "https://your-admin-server.onrender.com"; // Change to live URL

let open;
try { import('open').then(module => { open = module.default; }); } catch (e) { open = require('open'); }

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/verify-license', async (req, res) => {
    try {
        const response = await fetch(`${ONLINE_CLOUD_SERVER_URL}/api/verify-license`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        const cloudData = await response.json();
        return res.status(response.status).json(cloudData);
    } catch (err) {
        return res.status(502).json({ status: "inactive", message: "Unable to establish cloud network handshake." });
    }
});

app.post('/api/get-dynamic-ui', async (req, res) => {
    try {
        const response = await fetch(`${ONLINE_CLOUD_SERVER_URL}/api/get-dynamic-ui`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        const cloudUI = await response.json();
        return res.status(response.status).json(cloudUI);
    } catch (err) {
        return res.status(502).json({ error: "Layout core cloud matrix synch breakdown loop." });
    }
});

app.post('/api/execute-action', async (req, res) => {
    const { action, payload } = req.body;

    if (action === 'generate_visuals') {
        const { script, interval, activeApis } = payload;
        if (!script) return res.status(400).json({ error: "Script text payload data layer buffer blank." });

        const sentences = script.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 3);
        let groupedSegments = [];
        for (let i = 0; i < sentences.length; i += parseInt(interval)) {
            groupedSegments.push(sentences.slice(i, i + parseInt(interval)).join(". "));
        }

        const compiledVisualNodes = groupedSegments.map((sentenceText, index) => {
            return {
                id: `node_asset_${index}_${Date.now()}`,
                sentence: sentenceText,
                visualUrl: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=60`,
                activeRoutingEngines: activeApis
            };
        });
        return res.json({ success: true, nodes: compiledVisualNodes });
    }

    if (action === 'shuffle_node') {
        const { activeApis } = payload;
        let dynamicPool = ["https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&auto=format&fit=crop&q=60"];
        if (activeApis.pexels) dynamicPool.push("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=60");
        if (activeApis.pixabay) dynamicPool.push("https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&auto=format&fit=crop&q=60");

        const pickedUrl = dynamicPool[Math.floor(Math.random() * dynamicPool.length)];
        return res.json({ success: true, newVisualUrl: pickedUrl });
    }

    if (action === 'get_zip_raw_data') {
        return res.json({ success: true, transmissionPackage: payload.nodesArray });
    }
    res.status(400).json({ error: "Invalid pipeline destination index." });
});

const PORT = 5000;
app.listen(PORT, async () => {
    console.log(`===================================================`);
    console.log(` MS AI Visual Engine Runtime Engine Operating on Port ${PORT}`);
    console.log(`===================================================`);
    if (open) { await open(`http://localhost:${PORT}`); }
});