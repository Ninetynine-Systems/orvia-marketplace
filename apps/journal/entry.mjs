import {connect} from "./orvia-sdk.mjs";

const entry = document.querySelector("#entry");
const status = document.querySelector("[role=status]");
const save = document.querySelector("#save");
const reload = document.querySelector("#reload");
const name = "today.md";
let dir, revision;

async function read() {
    try { return await dir.readText(name); }
    catch (error) {
        if (error.code === "notFound") return {text:"", revision:null};
        throw error;
    }
}

function problem(error) {
    status.textContent = "Journal unavailable (" + (error.code ?? "unknown") + "). Reopen to try again.";
}

async function refresh() {
    const result = await read();
    if (!entry || !entry.disabled) {
        document.querySelector("pre").textContent = result.text || "No entry yet.";
        if (!entry) { status.textContent = ""; return; }
        document.querySelector("section").hidden = false;
        status.textContent = "Compare both copies before saving your draft.";
    } else {
        entry.value = result.text;
        entry.disabled = false;
        status.textContent = "";
    }
    revision = result.revision;
    save.disabled = false;
}

try {
    const sdk = await connect({apiMajor:1, minimumApiMinor:0});
    dir = await sdk.fs.app({mode:entry ? "readwrite" : "read"});
    await refresh();
    if (entry) {
        reload.onclick = async () => {
            reload.disabled = true;
            save.disabled = true;
            try { await refresh(); } catch (error) { problem(error); }
            finally { reload.disabled = false; }
        };
        save.onclick = async () => {
            save.disabled = true;
            reload.hidden = true;
            const text = entry.value;
            try {
                ({revision} = await dir.writeText(name, text, {ifRevision:revision}));
                document.querySelector("section").hidden = true;
                status.textContent = text === entry.value ? "Saved." : "New changes are still unsaved.";
                sdk.log?.info("journal.saved");
                save.disabled = false;
            } catch (error) {
                reload.hidden = false;
                status.textContent = ["conflict","alreadyExists"].includes(error.code)
                    ? "Another editor saved a change. Your draft is still here."
                    : "Save unconfirmed. Check the saved copy before trying again.";
            }
        };
    } else {
        sdk.lifecycle.onChange(state => {
            if (state === "active") refresh().catch(problem);
        });
    }
    window.addEventListener("pagehide", event => { if (!event.persisted) dir.close(); });
} catch (error) { problem(error); }
