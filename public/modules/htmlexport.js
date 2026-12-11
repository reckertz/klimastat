/**
 * htmlexport.js - Bereitstellen von HTML-Auszügen
 * mit spezieller Aufbereitung 
 * copyHtml2Clipboarid,
 * copyHtml2Window
 */

let oksign = "&#10003;"; // Haken "✓" oder &#x25CB;
let cancelsign = "&#10005;"; // x oder &#x25CF;
let okletter = "✓";
let cancelletter = "✕"; // soll font-abhängig sein, also Vorsicht

async function copyHtml2Clipboard(pageelement) {
    let page;
    if (typeof pageelement === "string") {
        page = document.getElementById(pageelement);
    }
    let config = {
        title: "html",
        remove: "script, link, style, [data-noexport]"
    };
    let clone = await convertElement(page, config);
    let clonehtml = clone.outerHTML;
    let container = $("<div>").html(clonehtml);

    await navigator.clipboard.write([
        new ClipboardItem({
            "text/html": new Blob(
                [clonehtml],
                { type: "text/html" }
            ),
            "text/plain": new Blob(
                [container.text()],
                { type: "text/plain" }
            )
        })
    ]);
    console.log("copied to clipboard");
}

async function copyHtml2Window(pageelement, title = "Auszug") {
    let page;
    if (typeof pageelement === "string") {
        page = document.getElementById(pageelement);
    }
    let config = {
        title: "html",
        remove: "script, link, style, [data-noexport]"
    };
    let clone = await convertElement(page, config);
    let clonehtml = clone.outerHTML;

    const content = `<!DOCTYPE html>
        <html lang="de">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1">
            <title>${title}</title>
        </head>
        <body>
            ${clonehtml}
        </body>
        </html>`;

    const blob = new Blob([content], {
        type: "text/html;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}


async function copyArray2Window(elements, title = "Auszug", config) {
    let page;
    let clonehtml = "";
    for (let pageelement of elements) {
        if (typeof pageelement === "string") {
            page = document.getElementById(pageelement);
        }
        if (typeof config === "undefined") {
            config = {
                buttons: "sel",
                yscaling: "each",
            };
        }

        config.title = "html";
        config.remove = "script, link, style, [data-noexport]";

        let clone = await convertElement(page, config);
        clonehtml += clone.outerHTML;
        clonehtml += "<br><br>";
    }
    const content = `<!DOCTYPE html>
        <html lang="de">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1">
            <title>${title}</title>
        </head>
        <body>
            ${clonehtml}
        </body>
        </html>`;

    const blob = new Blob([content], {
        type: "text/html;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}


async function copyHTML(html) {
    const container = $("<div>").html(html);
    try {
        await navigator.clipboard.write([
            new ClipboardItem({
                "text/html": new Blob(
                    [html],
                    { type: "text/html" }
                ),
                "text/plain": new Blob(
                    [container.text()],
                    { type: "text/plain" }
                )
            })
        ]);
    } catch (err) {
        kli6900.putMessage("clipboard failed " + err, 3);
    }
}


async function convertElement(source, config) {
    // buttons: sel oder all

    // skip elements
    let skipclasses = ["menu-content", "article-actions", "article-menu", "datamenu", "helpinformation", "helpdownload", "datadownload"];
    for (let skipclass of skipclasses) {
        if ($(source).hasClass(skipclass)) {
            return null;
        }
    }
    if (typeof source.tagName !== "undefined") {
        /*
        if (source.tagName.toLowerCase() === "span") {
            source.style.color = "black";
            if (source.textContent === okletter) {
                debugger;
                //source.textContent = ".. " + source.textContent;

                let buttonhtml = "<span>&nbsp;&nbsp;</span><span style='display:inline;margin:5px;background-color:white;color:black;'>";
                buttonhtml += okletter;
                buttonhtml += "</span>";
                buttonhtml += "<span>&nbsp;&nbsp;</span>";
                source.innerHTML = buttonhtml;
                source.paddingLeft = 20;
            }
        }
        */
        if (source.tagName.toLowerCase() === "button") {
            //button alle weg außer:  datasetfilter mit varname=stationkey und okletter in span
            if ($(source).attr("varname") === "stationkey" || config.buttons === "sel") {
                let status = $(source).find("span").first().text();
                if (status === okletter) {
                    const clone = source.cloneNode(true);
                    clone.removeAttribute("style");
                    clone.removeAttribute("class");
                    //$(obj).children("span").eq(0).css("color", "red");   // erstes span
                    let text = $(clone).children("span").eq(1).text();
                    $(clone).children("span").eq(0).css("color", "black");   // erstes span
                    $(clone).children("span").eq(1).css("color", "black");  // zweites span
                    let buttonhtml = "<span>&nbsp;&nbsp;</span>";
                    buttonhtml += "<span style='display:inline;margin:5px;background-color:white;color:black;'>";
                    buttonhtml += okletter;
                    buttonhtml += "</span>";
                    //buttonhtml += "<span></span>";
                    buttonhtml += "<span style='display:inline;margin:5px;background-color:white;color:black;'>";
                    buttonhtml += text;
                    buttonhtml += "</span>";
                    buttonhtml += "<span>&nbsp;&nbsp;</span>";
                    clone.innerHTML = buttonhtml;
                    return clone;
                } else {
                    return null;
                }
            } else {
                return null;
            }
        }
    }

    try {
        //console.log(source.tagName);
        //console.log($(source).css("color"), $(source).css("backgroundColor"));
    } catch (err) {
        return source.cloneNode();
    }

    // Textknoten
    if (source.nodeType === Node.TEXT_NODE) {
        return source.cloneNode();
    }

    // Kommentare etc. ignorieren
    if (source.nodeType !== Node.ELEMENT_NODE) {
        return null;
    }

    // Vom Export ausgeschlossene Elemente
    if (source.matches(config.remove)) {
        return null;
    }

    // Leaflet
    if (source.classList.contains("leaflet-container")) {
        return await convertLeaflet(source);
    }

    // ChartJS und andere Canvas-Elemente
    if (source.tagName === "CANVAS") {
        return convertCanvas(source);
    }

    // Images
    if (source.tagName === "IMG") {
        return await convertImage(source);
    }

    // Normale HTML- und SVG-Elemente
    //let x = source.cloneNode(false);
    //let y = x.innerHTML;
    const clone = source.cloneNode(false);
    clone.removeAttribute("style");
    clone.removeAttribute("class");

    copyCSS(source, clone);
    cleanAttributes(clone);

    // Aktuellen Zustand von Eingabefeldern übernehmen
    copyState(source, clone);

    // Rekursive Bearbeitung der untergeordneten Elemente
    for (const child of source.childNodes) {
        const converted = await convertElement(child, config);
        if (converted) {
            /*
            if (converted.nodeType === 3) {
                // reiner Textknoten
                if (converted.textContent.includes(okletter)) {
                    converted.textContent = "   " + okletter;
                }
            }
            */
            clone.appendChild(converted);
        }
    }

    if (source.tagName === "TEXTAREA") {
        clone.textContent = source.value;
    }

    return clone;
}

function copyState(source, target) {
    switch (source.tagName) {
        case "INPUT":
            if (source.type !== "file") {
                target.setAttribute("value", source.value);
            }
            target.toggleAttribute("checked", source.checked);
            break;
        case "OPTION":
            target.toggleAttribute("selected", source.selected);
            break;
        case "DETAILS":
            target.toggleAttribute("open", source.open);
            break;
    }
}

function cleanAttributes(element) {
    for (const attr of [...element.attributes]) {
        if (attr.name.toLowerCase().startsWith("on")) {
            element.removeAttribute(attr.name);
        }
        if (/^\s*javascript:/i.test(attr.value)) {
            element.removeAttribute(attr.name);
        }
    }
}


const cssProperties = {

    common: [
        "color",
        "background-color",
        "font-family",
        "font-size",
        "font-weight",
        "font-style",
        "text-align",
        "text-decoration",
        "vertical-align"
    ],

    table: [
        "border-collapse",
        "border-spacing",
        "border"
    ],

    cell: [
        "border-top",
        "border-bottom",
        "border-left",
        "border-right",
        "padding-top",
        "padding-bottom",
        "padding-left",
        "padding-right"
    ],

    paragraph: [
        "margin-top",
        "margin-bottom",
        "line-height"
    ]
};

function copyCSS(source, target) {

    const css = window.getComputedStyle(source);

    for (const property of cssProperties.common) {

        const value = css.getPropertyValue(property);

        if (!value) continue;

        if (property === "background-color") {
            if (value === "rgba(0, 0, 0, 0)") continue;
            if (value === "transparent") continue;
        }

        target.style.setProperty(property, value);
    }

    /*
    const properties = [...cssProperties.common];

    switch (source.tagName) {
        case "TABLE":
            properties.push(...cssProperties.table);
            break;
        case "TD":
        case "TH":
            properties.push(...cssProperties.cell);
            break;
        case "P":
        case "H1":
        case "H2":
        case "H3":
        case "H4":
        case "H5":
        case "H6":
            properties.push(...cssProperties.paragraph);
            break;
    }

    for (const property of properties) {
        const value = css.getPropertyValue(property);
        if (value) {
            target.style.setProperty(property, value);
        }
    }
    */
}



async function convertImage(source) {

    const clone = source.cloneNode(false);
    copyCSS(source, clone);
    cleanAttributes(clone);
    const url = source.currentSrc || source.src;
    clone.removeAttribute("srcset");
    clone.removeAttribute("sizes");
    clone.removeAttribute("loading");
    if (url.startsWith("data:")) {
        clone.src = url;
        return clone;
    }
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Image-Export fehlgeschlagen: " + url);
    }
    const blob = await response.blob();
    clone.src = await blobToBase64(blob);
    return clone;
}


function blobToBase64(blob) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

function convertCanvas(canvas) {
    const img = createExportImage(
        canvas,
        canvas.toDataURL("image/png")
    );
    return img;
}

function createExportImage(source, dataURL) {

    const img = document.createElement("img");
    const rect = source.getBoundingClientRect();

    img.src = dataURL;

    img.style.display = "block";
    img.style.width = rect.width + "px";
    img.style.maxWidth = "100%";
    img.style.height = "auto";
    img.style.backgroundColor = "white";

    return img;
}


async function convertLeaflet(map) {
    // map als leaflet object
    return new Promise((resolve, reject) => {
        leafletImage(map, (err, canvas) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(
                createExportImage(
                    map.getContainer(),
                    canvas.toDataURL("image/png")
                )
            );
        });
    });
};

export {
    copyHtml2Clipboard,
    copyArray2Window,
    copyHtml2Window,
    convertElement,
    copyHTML
}
