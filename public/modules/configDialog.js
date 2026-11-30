

export function createConfigDialog() {

    let activeDialog = null;

    function open(title, groups, config = {}) {

        return new Promise((resolve, reject) => {

            if (activeDialog) {
                reject(new Error("ConfigDialog already open"));
                return;
            }

            // Dialog erzeugen
            const dialog = document.createElement("dialog");
            dialog.className = "config-dialog";

            const form = document.createElement("form");
            form.method = "dialog";

            dialog.append(form);

            // Überschrift
            const header = document.createElement("h3");
            header.textContent = title;
            form.append(header);

            const inputs = [];    // new Map();

            // Checkbox-Gruppen erzeugen
            for (const group of groups) {

                const fieldset = document.createElement("fieldset");

                const legend = document.createElement("legend");
                legend.textContent = group.title;
                fieldset.append(legend);

                for (const item of group.items) {

                    const label = document.createElement("label");
                    const input = document.createElement("input");
                    input.name = item.name;

                    input.type = "checkbox";
                    if (typeof item.type !== "undefined") {
                        input.type = item.type;
                    }
                    if (input.type === "radio") {
                        input.value = item.value;
                        if (config[input.name] === input.value) {
                            input.checked = true;
                        } else {
                            input.checked = false;
                        }
                    }
                    if (input.type === "checkbox") {
                        input.checked = Boolean(
                            config[item.name] ?? item.checked ?? false
                        );
                    }
                    input.disabled = Boolean(item.disabled);
                    label.append(
                        input,
                        document.createTextNode(item.label)
                    );
                    fieldset.append(label);
                    //inputs.set(item.name, input);
                    inputs.push(input);
                }
                form.append(fieldset);
            }

            // Buttons
            const footer = document.createElement("footer");

            const cancelButton = document.createElement("button");
            cancelButton.type = "submit";
            cancelButton.value = "cancel";
            cancelButton.textContent = "Abbrechen";

            const okButton = document.createElement("button");
            okButton.type = "submit";
            okButton.value = "ok";
            okButton.textContent = "Übernehmen";

            footer.append(cancelButton, okButton);
            form.append(footer);

            // Dialog auswerten und entfernen
            dialog.addEventListener("close", () => {

                let result = null;

                if (dialog.returnValue === "ok") {

                    result = { ...config };
                    // inputs ist ein set
                    /*
                    for (const [name, input] of inputs) {
                        debugger;
                        if (input.type === "radio") {
                            if (input.checked === true) {
                                result[name] = input.value;
                            }
                        } else if (input.type === "checkbox") {
                            result[name] = input.checked;
                        }
                    }
                    */
                    for (let input of inputs) {
                        debugger;
                        let name = $(input).attr("name");
                        if (input.type === "radio") {
                            if (input.checked === true) {
                                result[name] = $(input).val();
                            }
                        } else if (input.type === "checkbox") {
                            result[name] = input.checked;
                        }
                    }
                }

                dialog.remove();
                activeDialog = null;

                resolve(result);

            }, { once: true });

            // Dialog anzeigen
            document.body.append(dialog);
            activeDialog = dialog;

            try {
                dialog.showModal();
            } catch (error) {
                dialog.remove();
                activeDialog = null;
                reject(error);
            }
        });
    }

    function close() {

        if (activeDialog) {
            activeDialog.close("cancel");
        }
    }

    function isOpen() {

        return activeDialog !== null;
    }

    return {
        open,
        close,
        isOpen
    };
}