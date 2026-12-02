/*jshint sub:true,laxbreak:true,evil:true,esversion:8 */
/*global $,window,module,define,root,global,async,self,this,document,alert */
/*global sysbase,kli6900 */
(function () {
    "use strict";
    var kli6900 = {};
    // test
    var root = typeof self === 'object' && self.self === self && self ||
        typeof global === 'object' && global.global === global && global ||
        this;
    /**
     * kli6900 - Systemmoduln für die Klima-App
     */
    kli6900.initUI = function (mode) {
        // config = kli6900.getConfig();
        /**
         * Icons für die Navigation und die Bedienung
         *
         */
        $("nav")
            .append($("<div/>", {
                css: {
                    float: "left"
                }
            })
                .append($("<button/>", {
                    class: "btn btn-danger klirestart",
                    html: "&#x1F680;",
                    title: "Zurück zum Hauptmenue",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        let gurl = "index.html?target=kli1000";
                        window.open(gurl, "_self");
                        /*
                          let gurl = "index.html?target=kla1000";
                          let restartWindow = window.open("", "kla1000");
                          console.log("restarted");
                        */
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-danger newmessages",
                    title: "Nachrichten",
                    html: "0",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        kli6900.showMessages();
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-info",
                    title: "SQL Kontrolle",
                    html: "SQL",
                    css: {
                        "font-weight": "bolder",
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        let h = $(".klicontainerrowwrapper").height();
                        let w = $(".klicontainerrowwrapper").width();
                        let gurl = "index.html?target=kla1100";
                        $('<a href="' + gurl + '" target="_blank">SQL</a>')[0].click();
                        return;
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-info klistorage",
                    html: "&#x1F50D;", // U+1F50D
                    title: "Storage",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: async function (evt) {
                        evt.preventDefault();
                        async function hello() {
                            // https://web.dev/storage-for-the-web/
                            if (navigator.storage && navigator.storage.estimate) {
                                const quota = await navigator.storage.estimate();
                                // quota.usage -> Number of bytes used.
                                // quota.quota -> Maximum number of bytes available.
                                let smsg = "Available Storage for IndexedDB etc.";
                                let percentageUsed = (quota.usage / quota.quota) * 100;
                                percentageUsed = percentageUsed.toLocaleString('de-DE', {
                                    minimumFractionDigits: 2
                                });
                                smsg += "\nYou've used " + percentageUsed + "% of the available storage.";
                                let remaining = quota.quota - quota.usage;
                                remaining = remaining.toLocaleString('de-DE', {
                                    minimumFractionDigits: 0
                                });
                                smsg += "\nYou can write up to " + remaining + " more bytes.";
                                smsg += "\nFor technical reasons this information may be unsecure";
                                alert(smsg);
                            } else {
                                alert("Storage Management not available");
                            }
                        }
                        await hello();
                        return;
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-info",
                    html: "&#x1F3A8;", // U+1F50D
                    title: "Color-Palette",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        //navigateTo kla1005
                        let gurl = "index.html?target=kla1005";
                        let wname = "_blank";
                        let kla1005handle2 = window.open(gurl, wname); // , wparms
                        kla1005handle2.focus();
                    }
                }))


                .append($("<button/>", {
                    class: "btn btn-info kliprintcontext",
                    html: "PDF", // "&#x1F5A8;",
                    title: "Drucken",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        let targetmodule = $(".klicontainer").attr("pageid");
                        let targetfunction = "printDiv";
                        /*
                        let parameters = $(".klicontainer").html();
                        try {
                            window[targetmodule][targetfunction](parameters);
                        } catch (err) {
                            alert(err);
                        }
                        */
                        if (typeof window[targetmodule] !== "undefined" && typeof window[targetmodule][targetfunction] !== "undefined") {
                            let parameters = {
                                html: $(".klicontainer").html(),
                                output: "print",
                            };
                            try {
                                window[targetmodule][targetfunction](parameters);
                            } catch (err) {
                                alert(err);
                            }
                        }
                        return;
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-info kliprintcontext",
                    html: "&#x1F5A8;",
                    title: "HTML-Ausgabe",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        let targetmodule = $(".klicontainer").attr("pageid");
                        let targetfunction = "printDiv";
                        let parameters = $(".klicontainer").html();
                        try {
                            window[targetmodule][targetfunction](parameters);
                        } catch (err) {
                            alert(err);
                        }
                        //kla7100.printDiv($(".klicontainer").html());
                        return;
                    }
                }))

                .append($("<button/>", {
                    class: "btn btn-info klisavecontext",
                    html: "&#x1F4BE;", // FLOPPY DISK  U+1F4BE  FLOPPY DISK &#x1F4BE
                    title: "Sichern HTML und Editieren",
                    css: {
                        float: "left",
                        "margin-left": "20px"
                    },
                    click: function (evt) {
                        evt.preventDefault();
                        let targetmodule = $(".klicontainer").attr("pageid");
                        let targetfunction = "printDiv";
                        if (typeof window[targetmodule] !== "undefined" && typeof window[targetmodule][targetfunction] !== "undefined") {
                            let parameters = {
                                html: $(".klicontainer").html(),
                                output: "file",
                                save: true
                            };
                            try {
                                window[targetmodule][targetfunction](parameters);
                            } catch (err) {
                                alert(err);
                            }
                        }
                        //kla7100.printDiv($(".klicontainer").html());
                        return;
                    }
                }))
                /*
                .append($("<button/>", {
                    class: "btn btn-warning",
                    style: "float: left; margin-left: 20px;",
                    html: "C",
                    title: "Analyse des Source mit Graphischer Aufbereitung der Calls",
                    click: async function (evt) {
                        evt.preventDefault();
                        let list = $(document.querySelectorAll('div[pageid]')).toArray();
                        let pageid = $(list[0]).attr("pageid");
                        if (typeof pageid === "string" && pageid !== "undefined") {
                            let gurl = "index.html?target=ghd6010";
                            gurl += "&caller=" + pageid;
                            gurl += "&modus=old";
                            //let link = "<a href='" + gurl + "' target=_blank>" + stationid + "</a>";
                            let wname = "_blank";
                            let ghd6010handle1 = window.open(gurl, wname);
                            ghd6010handle1.focus();
                        }
                    }
                }))
                */
                .append($("<button/>", {
                    class: "btn btn-warning",
                    style: "float: left; margin-left: 20px;",
                    html: "C*",
                    title: "Analyse des Source", // mit Graphischer Aufbereitung der Calls",
                    click: async function (evt) {
                        evt.preventDefault();
                        let list = $(document.querySelectorAll('div[pageid]')).toArray();
                        let pageid = $(list[0]).attr("pageid");
                        if (typeof pageid === "string" && pageid !== "undefined") {
                            let gurl = "index.html?target=doc3010";
                            gurl += "&caller=" + pageid;
                            gurl += "&modus=new";
                            //let link = "<a href='" + gurl + "' target=_blank>" + stationid + "</a>";
                            let wname = "_blank";
                            let doc3010handle1 = window.open(gurl, wname);
                            doc3010handle1.focus();
                        }
                    }
                }))

                // CAT FACE WITH WRY SMILE	U+1F63C	CAT FACE WITH WRY SMILE	ð¼
                .append($("<span/>", {
                    class: "klishorttitle",
                    css: {
                        "margin-left": "10px",
                        "font-weight": "bold"
                    },
                    html: "&nbsp;",
                }))
                .append($("<span/>", {
                    class: "klimessage",
                    css: {
                        "margin-left": "10px",
                        //display: "inline-block",
                        display: "grid",   // "table-cell",
                        width: "100%",
                        /*-ms-word-wrap: normal;*/
                        "word-wrap": "break-word"
                    },
                    html: "&nbsp;",
                }))
            );
        // $(".newmessages").hide();

    };

    globalThis.msgcount = 0;
    globalThis.messages = [];
    let messageTimer = null;
    kli6900.putMessage = function (message, severity, protocol) {
        if (typeof severity === "boolean" && typeof protocol === "undefined") {
            protocol = severity;
            severity = 3;
        }
        console.log("MSG:" + message);
        if (message.indexOf("SQLITE_ERROR") >= 0) {
            console.trace();
        }
        msgcount++;
        if (typeof severity === "undefined") {
            severity = 1;
        }
        messages.unshift({
            message: message,
            severity: severity
        });
        if (messages.length > 50) {
            messages.pop();
        }
        // einen roten Punkt setzen für neue Nachrichten
        // $(".newmessages").show();
        //$(".newmessages").css("background-color", "pink");
        //$(".newmessages").html(msgcount);

        //if ($(".klimessage").text().trim().length > 0 && message.length > 0) {

        clearTimeout(messageTimer);
        messageTimer = null;
        let duration = 0;
        if (severity === 1) {
            duration = 3;
        } else if (severity === 2) {
            duration = 8;
        }
        let target;
        for (target of ["#headertext", ".klimessage" ]) {
            if (typeof $(target) !== "undefined") {
                if ($(target).length > 0 && message.length > 0) {
                    $(target).html(message);
                }
                if ( severity ===  1) {
                    $(target).css("background-color", "white");
                } else if ( severity ===  2) {
                    $(target).css("background-color", "lightgreen");
                } else {
                    $(target).css("background-color", "pink");
                }
                break;
            }
        }
        if (duration > 0) {
            messageTimer = setTimeout(() => {
                $(target).text("");
                messageTimer = null;
            }, duration * 1000);
        }
        /*
        if (typeof severity !== "undefined" && severity > 3) {
            let splay = [100, 200, 300, 200, 100];
            let a = dtm.data(splay);
            dtm.music().note(a.range(60, 90)).play().for(3);
        }
        */
        if (typeof protocol !== "undefined" && protocol === true) {
            console.log(message);
        }
    };

    kli6900.showMessages = function () {
        let html = "";
        //html += '<div class="modal-dialog modal-dialog-scrollable">';
        html += "<div>Meldungen</div>";
        if (messages.length > 0) {
            html += "<ul>";
            for (let imsg = 0; imsg < messages.length; imsg++) {
                html += "<li";
                if (messages[imsg].severity > 2) {
                    html += " style='background-color:pink;font-weight: bold;'";
                } else if (messages[imsg].severity > 1) {
                    html += " style='font-weight: bold;'";
                }
                html += ">";
                html += messages[imsg].message;
                html += "</li>";
            }
            html += "</ul>";
        }
        //html += "</div>";
        let sm = bootstrap.showAlert({
            modalDialogClass: "modal-dialog modal-dialog-centered modal-dialog-scrollable",
            backdrop: true,
            keyboard: true,
            show: true,
            title: "Meldungen",
            body: html
        });
        $(".newmessages").css("background-color", "grey");
        msgcount = 0;
    };

    kli6900.scrollTop = function (target, vpixels) {
        let targetid = target;
        if (typeof target === "object") {
            targetid = $(target).attr("id");
        }
        let targetSlider = document.getElementById(targetid);
        let navHeight = document.querySelector("nav").offsetHeight;
        if (typeof navHeight === "undefined" || navHeight === null) {
            if (typeof vpixels !== "undefined") {
                navHeight = vpixels;
            } else {
                navHeight = 0;
            }
        }
        let rect = targetSlider.getBoundingClientRect();
        let top = window.scrollY + rect.top - navHeight;
        window.scrollTo({
            top,
            behavior: "instant"
        });

    }

    /**
     * getPerformance - Initialisierung mit Timestamp, sonst wird Default now gesetzt
     * @param {*} lasttime - aktuelle Zeitangabe als date, ist "von-Time"
     * @returns string mit Performance in Sekunden, " " und aktueller ISO-Timestamp
     */
    kli6900.getPerformance = function (lasttime) {
        let newdate = new Date();
        if (typeof lasttime === "undefined" || lasttime === null) {
            return "0" + " " + newdate.toISOString();
        }
        let newtime = newdate.getTime();
        let diffInMs = newtime - lasttime;
        return (diffInMs / 1000).toFixed(3) + " " + newdate.toISOString();
    };

    kli6900.calculateAutoHeight = function () {
        const element = document.querySelector('.overflow-auto');
        const viewportHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        element.style.maxHeight = `${viewportHeight - elementTop - 20}px`;
    };

    /**
     * Berechnet die Scrollbar-Width eines DOM-Elementes
     * @param {*} el
     */
    kli6900.getScrollbarWidth = function (el) {
        // https://stackoverflow.com/questions/986937/how-can-i-get-the-browsers-scrollbar-sizes;
        var parent, child, width;
        if (width === undefined) {
            parent = $('<div style="width:50px;height:50px;overflow:auto"><div/></div>').appendTo('body');
            child = parent.children();
            width = child.innerWidth() - child.height(99).innerWidth();
            parent.remove();
        }
        return width;
    };

    kli6900.getHtmlFromDOM = async function (pageid) {
        // pageid steht als id für ein DOM-Element mit children


    }



    kli6900.copyHtml2Clipboard = function (windowContent) {

        let blobarray = [];
        blobarray.push(windowContent);

        let blobHtml = new Blob(blobarray, { // htmlContent
            type: "text/html"
        });

        let clipboardItemInput = new ClipboardItem({
            'text/html': blobHtml
        });

        navigator.clipboard.write([clipboardItemInput])
            .then(() => {
                kli6900.putMessage("Copy to clipboard successfull", 2);
                console.log("Content copied to clipboard successfully!");
            })
            .catch((error) => {
                kli6900.putMessage("Copy to clipboard Error:" + error, 3);
                console.log("Error copying content to clipboard:", error);
            });
    };


    /**
     * getOneOf10Colors - Stellt Farben bereit 0-9 indiziert
     * Farbpalette von https://gist.github.com/AndiH/c957b4d769e628f506bd eigentlich Python, aber leicht zu konvertieren (gute Quelle):
     * @param {*} icolor
     */
    kli6900.getOneOf20Colors = function (icolor) {
        if (typeof icolor !== "number" || icolor < 0 || icolor > 19) {
            return "#000000";
        }
        const rgb20 = [
            "#D62728",
            "#1F77B4",
            "#2CA02C",
            "#FF7F0E",
            "#FFBB78",
            "#9467BD",
            "#E377C2",
            "#8C564B",
            "#FF9896",
            "#7F7F7F",
            "#C5B0D5",
            "#C49C94",
            "#F7B6D2",
            "#C7C7C7",
            "#BCBD22",
            "#DBDB8D",
            "#9EDAE5",
            "#AEC7E8",
            "#98DF8A",
            "#17BECF"
        ];
        return rgb20[icolor];
    };


    /**
    * kla6900.getContrastYIQ - von ChatGPT
    *
    * @param {any} hexcolor -
    * @returns {any} - contrast-color black or white
    */
    kli6900.getContrastYIQ = function (hexcolor) {
        // falls #xxx → in #xxxxxx erweitern
        if (hexcolor.length === 4) {
            hexcolor = "#" + [...hexcolor.slice(1)].map(c => c + c).join("");
        }
        // RGB-Werte extrahieren
        const r = parseInt(hexcolor.substr(1, 2), 16);
        const g = parseInt(hexcolor.substr(3, 2), 16);
        const b = parseInt(hexcolor.substr(5, 2), 16);
        // Wahrgenommene Helligkeit (YIQ-Formel)
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        // Entscheidung: schwarz oder weiß
        return (brightness > 128) ? "#000000" : "#ffffff";
    };

    /**
      * kli6900.getOneOf20ColorShades - Farben und Shades holen, colorname und Kontrastfarbe
      * von ChatGPT
      *
      * @param {any} colorIndex - 0 bis 20 für die Grundfarben
      * @param {any} shadefactor = Bleibe im Bereich 0.7 – 1.4 (hell ↔ dunkel).
      *
      * @returns {any} - color, colorname, colorshade, fontcolor (black oder white je nach Kontrast)
      */
    kli6900.getOneOf20ColorShades = function (colorIndex, shadefactor = 1) {
        //Hex Beschreibung
        let newcolors = [
            ["#4477AA", "Blau (Basis, neutral)"],
            ["#66CCEE", "Hellblau / Cyan"],
            ["#228833", "Grün"],
            ["#44AA99", "Türkisgrün"],
            ["#117733", "Dunkelgrün"],
            ["#999933", "Oliv"],
            ["#DDCC77", "Sand / Gelblich"],
            ["#CC6677", "Altrosa / Rötlich"],
            ["#882255", "Purpur"],
            ["#AA4499", "Magenta"],
            ["#332288", "Tiefviolett"],
            ["#88CCEE", "Hellcyan (kühle Linie)"],
            ["#EE7733", "Orange"],
            ["#FF9900", "Leuchtend Orange"],
            ["#E69F00", "Goldgelb (Okabe & Ito)"],
            ["#56B4E9", "Sky Blue"],
            ["#009E73", "Smaragdgrün"],
            ["#F0E442", "Zitronengelb"],
            ["#D55E00", "Rostrot"],
            ["#CC79A7", "Pinkviolett"]
        ];

        let cindex = colorIndex % 20;  // macht Plaus ziemlich überflüssig
        let color = newcolors[cindex][0];
        let colorname = newcolors[cindex][1];
        let colorshade = shadeColor(color, shadefactor);
        let fontcolor = kli6900.getContrastYIQ(colorshade);  // vorher  cellcolor
        return ({
            color: color,
            colorname: colorname,
            colorshade: colorshade,
            fontcolor: fontcolor
        });
        /*
        for (let i = 0; i < 20; i++) {
            $("#colortable2")
                .append($("<tr/>", {
                    id: "colorrow2_" + i
                }));
            let color = newcolors[i][0];
            let fontcolor = kla6900.getContrastYIQ(color);
            $("#colorrow2_" + i)
                .append($("<td/>", {
                    css: {
                        color: fontcolor,
                        "background-color": color
                    },
                    html: i + " '" + color + "'"
                }));
            for (let j = 0.7; j <= 1.4; j += 0.1) {
                let factor = j;
                let cellcolor = shadeColor(color, factor)  // {(color, j);
                let fontcolor = kla6900.getContrastYIQ(cellcolor);
                $("#colorrow2_" + i)
                    .append($("<td/>", {
                        css: {
                            color: fontcolor,
                            "background-color": cellcolor
                        },
                        html: "'" + cellcolor + "'"
                    }));
            }
        }
        */

        function shadeColor(hex, lightFactor = 1.0) {
            // Convert hex → HSL
            // Bleibe im Bereich 0.7 – 1.4 (hell ↔ dunkel).
            const h = hex.replace('#', '');
            let r = parseInt(h.substring(0, 2), 16) / 255;
            let g = parseInt(h.substring(2, 4), 16) / 255;
            let b = parseInt(h.substring(4, 6), 16) / 255;

            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            let hDeg, s, l;
            l = (max + min) / 2;

            if (max === min) {
                hDeg = s = 0; // Grauwerte
            } else {
                const d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r: hDeg = (g - b) / d + (g < b ? 6 : 0); break;
                    case g: hDeg = (b - r) / d + 2; break;
                    case b: hDeg = (r - g) / d + 4; break;
                }
                hDeg /= 6;
            }

            // Apply lightness scaling safely
            l = Math.max(0, Math.min(1, l * lightFactor));

            // Convert HSL → RGB
            let rOut, gOut, bOut;
            if (s === 0) {
                rOut = gOut = bOut = l;
            } else {
                const hue2rgb = (p, q, t) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1 / 6) return p + (q - p) * 6 * t;
                    if (t < 1 / 2) return q;
                    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                    return p;
                };
                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                rOut = hue2rgb(p, q, hDeg + 1 / 3);
                gOut = hue2rgb(p, q, hDeg);
                bOut = hue2rgb(p, q, hDeg - 1 / 3);
            }

            return (
                "#" +
                Math.round(rOut * 255).toString(16).padStart(2, "0") +
                Math.round(gOut * 255).toString(16).padStart(2, "0") +
                Math.round(bOut * 255).toString(16).padStart(2, "0")
            );
        }
    };


    /**
     * Schaltjahr bzw. leapyear
     * Vorgabe djahr als numeric oder string, return true/false
     */
    kli6900.isleapyear = function (djahr) {
        if (typeof djahr === "string") djahr = parseInt(djahr);
        var isleapy = (djahr % 4 === 0 && djahr % 100 !== 0) || djahr % 400 === 0;
        return isleapy;
    };


    /**
    * kli6900.harmonizeDecimalPrecision
    *
    * @param {any} value - string oder number oder null/"null"/undefined/NaN
    * @param {any} maxprecision -
    *
    * @returns {any} - String mit "null" oder Zahl mit maximaler Dezimalpräzision oder weniger, wenn gegeben
    */
    kli6900.harmonizeDecimalPrecision = function (value, maxprecision) {
        let valuestring = "";
        if (typeof maxprecision === "undefined") {
            maxprecision = 3;
        }
        if (typeof value === "undefined" || value === null || value === "null") {
            return "null";
        }
        if (typeof value === "string") {
            valuestring = value;
        } else {
            valuestring = value.toString();
        }
        let decimals = 0;
        if (valuestring.indexOf(".") >= 0) {
            decimals = valuestring.split(".")[1].length;
        }
        if (decimals <= maxprecision) {
            return valuestring;
        } else {
            return parseFloat(valuestring).toFixed(maxprecision);
        }
    };



    /**
    * kli6900.seededRandom - wiederholbare, deterministische Random-Zahlen gemäß seed
    * damit können Random-Auswertungen mit unterschiedlichen seeds wiederholt und verglichen werden
    *
    * @param {any} seed - Vorgabe einer Zahl
    * @returns {any} - random-number zwischen 0 und 1 wie bei Math.random
    */
    kli6900.seededRandom = function (seed) {
        let m = 0x80000000; // 2**31
        let a = 1103515245;
        let c = 12345;
        let state = seed ? seed : Math.floor(Math.random() * (m - 1));
        return function () {
            state = (a * state + c) % m;
            return state / (m - 1);
        };
    };

    /**
     * kli6900.getTrivial - Einfache Analyse Zahlenarray
     * @param {*} data
     * @param {*} doround - wenn true (default), dann auf 1 Dezimalstelle runden
     * @param {*} korr - wenn true (default ist false), dann null für missing setzen
     * return min, avg, max, sum, counted, missing, missingseqmax als Object, kann null's enthalten
     * außerdem Indices: imin, imax
     * NEU: realcounted, zählt Werte ungleich 0.0, wichtig z.B. für PRCP
     */
    kli6900.getTrivial = function (data, doround, korr) {
        let numdata = [];
        if (typeof doround === "undefined") {
            doround = true;
        }
        if (typeof korr === "undefined") {
            korr = false;
        }
        let imin = null;
        let imax = null
        let min = null;
        let max = null;
        let sum = 0;
        let anz = 0;
        let realanz = 0;
        let missing = 0;
        let missingseq = 0;
        let missingseqmax = 0;
        if (typeof data === "string" && data.length > 0) {
            data = JSON.parse(data);
        }
        if (typeof data === "object" && Array.isArray(data) && data.length > 0) {
            for (var itriv = 0; itriv < data.length; itriv++) {
                let ival = data[itriv];
                if (typeof data[itriv] === "object" && data[itriv] !== null && typeof data[itriv].y !== "undefined") {
                    ival = data[itriv].y;
                }
                if (ival === null || ival === "null" || ival === "") {
                    missing++;
                    missingseq++;
                    if (korr === true) {
                        data[itriv] = null;
                    }
                } else {
                    if (missingseq > 0) {
                        if (missingseq > missingseqmax) {
                            missingseqmax = missingseq;
                        }
                        missingseq = 0;
                    }
                    if (typeof ival === "string") {
                        ival = parseFloat(ival);
                    }
                    if (korr === true) {
                        data[itriv] = ival;
                    }
                    if (min === null) {
                        min = ival;
                        imin = itriv;
                    } else if (ival < min) {
                        min = ival;
                        imin = itriv;
                    }
                    if (max === null) {
                        max = ival;
                        imax = itriv;
                    } else if (ival > max) {
                        max = ival;
                        imax = itriv;
                    }
                    if (typeof ival !== "number" || !Number.isFinite(ival)) {
                        debugger;
                    }
                    sum += ival;
                    anz += 1;
                    if (ival !== 0.0) {
                        realanz++;
                    }
                }
            }
        } else {
            data = [];
        }
        if (missingseq > missingseqmax) {
            missingseqmax = missingseq;
        }
        if (anz > 0) {
            if (doround === true) {
                return {
                    min: min.toFixed(1),
                    imin: imin,
                    avg: (sum / anz).toFixed(1),
                    max: max.toFixed(1),
                    imax: imax,
                    sum: sum,
                    missing: missing,
                    missingseqmax: missingseqmax,
                    counted: anz,
                    realcounted: realanz
                };
            } else {
                return {
                    min: min,
                    imin: imin,
                    avg: (sum / anz),
                    max: max,
                    imax: imax,
                    sum: sum,
                    missing: missing,
                    missingseqmax: missingseqmax,
                    counted: anz,
                    realcounted: realanz
                };
            }
        } else {
            return {
                min: null,
                avg: null,
                max: null,
                sum: null,
                missing: data.length,
                missingseqmax: missingseqmax,
                counted: anz,
                realcounted: realanz
            };
        }
    };

    /**
     * getYearQuality Qualität der Daten in einem Jahr prüfen
     * für TMIN und TMAX erst mal
     * 1. Einlaufende oder auslaufende Lücke > 30 tage
     * 2. verteilte Lücken > 20%
     * Vorgabe array für das Jahr mit Temperaturdaten,
     * Prüfung gegen null oder "null" sowie Typ oder ""
     * return true/false
     *
     * @param {*} yeararray
     * @returns
            error: error, true or false
            message: "Qualitätskontrolle",
            total: iges, - gesamtzahl der Werte im Array
            goods: hasgood, - Gesamtzahl gute Werte
            bads: bads, - Gesamtzahl fehlende Werte ("Missing Data")
            badstarter: badstarter - Fehlende Daten am Anfang, daraus kann der erste Tag berechnet werden
            badender: badender - Fehlende Daten am Ende, daraus kann der letzte Tag berechnet werden
            kla6900.fromTTT2MMTT = function (tyear, tint) - separat aufrufen,
            weil hier das Jahr nicht beachtet wird
            einfache Abfrage if(kal6900.getYearQuality(yeararray).error === false)
     */
    kli6900.getYearQuality = function (yeararray) {
        let iges = yeararray.length;
        let hasgood = 0;
        let badstarter = 0;
        let badender = 0;
        let bads = 0;
        for (let i = 0; i < iges; i++) {
            let isbad = false;
            if (yeararray[i] === null || yeararray[i] === "null") {
                isbad = true;
            } else if (yeararray[i] === "") {
                isbad = true;
            }
            if (isbad === false) {
                hasgood++;
                badender = 0;
            } else {
                bads++;
            }
            if (hasgood === 0) {
                badstarter++;
            }
            if (hasgood > 0 && isbad === true) {
                badender++;
            }

        }
        let error = false;
        if (badstarter > 30 || badender > 30) {
            error = true;
        } else if (hasgood / iges < .95) {
            // console.log((hasgood / iges * 100).toFixed(1));
            if (hasgood / iges < .75) {
                error = true;
            } else {
                error = false;
            }
        } else {
            error = false;
        }
        return {
            error: error,
            message: "Qualitätskontrolle",
            total: iges,
            goods: hasgood,
            bads: bads,
            badstarter: badstarter,
            badender: badender
        };
    };

    /**
    * kli6900.lincoordinates
    *
    * @param {any} lat - latitude, wird zu float
    * @param {any} lon - longitude, wird zu float
    * @param {any} radiusKm - int (muss)
    *
    * @returns {any} - Koordinaten für eine BoundingBox latN, lonW, latS, lonE
    */
    kli6900.lincoordinates = function (lat, lon, radiusKm) {
        lat = parseFloat(lat);
        lon = parseFloat(lon);
        const earthRadiusKmPerDeg = 111.32;
        // Umrechnung in Radiant
        const latRad = lat * Math.PI / 180;
        const deltaLat = radiusKm / earthRadiusKmPerDeg;
        const deltaLon = radiusKm / (earthRadiusKmPerDeg * Math.cos(latRad));
        let minLat = lat - deltaLat;
        let maxLat = lat + deltaLat;
        let minLon = lon - deltaLon;
        let maxLon = lon + deltaLon;
        // Clamp Latitude auf gültigen Bereich [-90, 90]
        minLat = Math.max(-90, minLat);
        maxLat = Math.min(90, maxLat);
        // Longitude korrekt normalisieren auf [-180, 180]
        minLon = ((minLon + 180) % 360 + 360) % 360 - 180;
        maxLon = ((maxLon + 180) % 360 + 360) % 360 - 180;
        return {
            //minLat,
            //maxLat,
            //minLon,
            //maxLon
            error: false,
            message: "calculated",
            latN: maxLat,
            lonW: minLon,
            latS: minLat,
            lonE: maxLon
        };
    };


    /**
     * lindistance - Lineare Distanz auf der Erdkugel, angenähert
     * https://snipplr.com/view/25479/calculate-distance-between-two-points-with-latitude-and-longitude-coordinates/
     * modifiziert
     */
    kli6900.lindistance = function (lat1, lon1, lat2, lon2) {
        let R = 6371; // km (change this constant to get miles)
        let dLat = (lat2 - lat1) * Math.PI / 180;
        let dLon = (lon2 - lon1) * Math.PI / 180;
        let a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        let d = R * c;
        return Math.round(d);
    };



    /**
    * kli6900.getScriptA - Prüfen, ob das Modul schon geladen ist nachladen, wenn erforderlich
    * simuliert in eta require mit dedizierten Regeln
    *
    * @param {any} target - Vorgabe: moduleName, prefix/moduleName, moduleName.js, prefix/moduleName.suffix
    * prefix können lib/ und js/ sind, js/ ist der Default für das Prefix und .js für das Suffix
    *
    * @returns {any} - das Modul wird geladen und window[moduleName] steht zur Verfügung, 
    * usage danach z.B. window[modulName].show(parms);
    */
    kli6900.getScriptA = async function (target) {

        function splitName(value) {


            let prefix = "";
            let suffix = "";
            let name = value;

            if (name.startsWith("lib/")) {
                prefix = "lib/";
                name = name.slice(4);
            } else if (name.startsWith("js/")) {
                prefix = "js/";
                name = name.slice(3);
            }

            if (name.endsWith(".js")) {
                suffix = ".js";
                name = name.slice(0, -3);
            }
            let modulename = name;
            return { prefix, modulename, suffix };
        }

        if (typeof target === "undefined" || target === null || typeof target === "string" && target.length === 0) {
            return ({
                error: true,
                message: target + " no definition"
            });
        }

        let { prefix, modulename, suffix } = splitName(target);

        if (typeof window[modulename] !== "undefined") {
            return ({
                error: false,
                message: modulename + " already loaded"
            });
        }

        let url = "";
        if (prefix === "") {
            url += "js/";
        } else {
            url += prefix;
        }
        url += modulename;
        if (suffix === "") {
            url += ".js";
        } else {
            url += suffix;
        }

        let ret = await new Promise(function (resolve, reject) {
            const script = document.createElement("script");
            script.src = url;
            script.onload = function () {
                resolve({
                    error: false,
                    message: modulename + " loaded"
                });
            };
            script.onerror = function () {
                // reject(new Error(`Fehler beim Laden: ${url}`));
                resolve({
                    error: true,
                    message: modulename + " not loaded from " + url
                });
            };
            document.head.appendChild(script);
        });
        return ret;
    };


    /**
     * getCookie - holt Cookie oder Pseudocookie aus localStorage
     * und gibt object zurück (!)
     * @param {*} cookiename
     * returns cookie-Inhalt als Objekt (!) oder null
     */
    kli6900.getCookie = function (cookiename) {
        let emptycookie = null;
        try {
            let cookiestring = Cookies.get(cookiename);
            // spezielle Abfrage, kommt wegen API
            if (typeof cookiestring === "undefined" || cookiestring === "undefined" || cookiestring === null || cookiestring.length === 0) {
                if (kli6900.isStorageAvailable) {
                    let newcookie = localStorage.getItem(cookiename);
                    if (typeof newcookie === "undefined" || newcookie === null) {
                        return emptycookie;
                    } else {
                        return JSON.parse(newcookie);
                    }
                }
            } else {
                // Default-Setzungen für klimaquizparms
                let cookieobj = cookiestring;
                if (typeof cookiestring === "string") {
                    cookieobj = JSON.parse(cookiestring);
                }
                if (cookiename === "klimaquizparms") {
                    let haschanged = false;
                    if (typeof cookieobj.guestmode === "undefined") {
                        haschanged = true;
                        if (cookieobj.firstname === "GAST" || cookieobj.firstname === "GUEST") {
                            cookieobj.guestmode = "true";
                        } else {
                            cookieobj.guestmode = "false";
                        }
                    }
                    if (typeof cookieobj.language === "undefined") {
                        let lan = navigator.language;
                        cookieobj.language = lan;
                        if (!lan.startsWith("de")) {
                            cookieobj.language = "en-US";
                        } else {
                            cookieobj.language = "de";
                        }
                    }
                    if (haschanged === true) {
                        kli6900.setCookie("klimaquizparms", cookieobj);
                    }
                }
                return cookieobj;
            }
        } catch (err) {
            return emptycookie;
        }
    };

    /**
     * setCookie - setzt Cookie oder Pseudocookie in localStorage
     * Cookie als String, Pseudocookie als object
     * @param {*} cookiename
     * @param {*} cookiestring
     * @param {*} cookieparms
     * returns true oder false, wenn es nicht geklappt hat
     */
    kli6900.setCookie = function (cookiename, cookiestring, cookieparms) {
        let config = {};
        if (cookiename !== "config") {
            config = kli6900.getCookie("config");
            if (config === null) {
                config = {
                    nocookie: false
                }
            }
        } else {
            config.nocookie = false;
        }
        let cookiedata;
        if (typeof cookiestring === "string") {
            cookiedata = JSON.parse(cookiestring);
        } else {
            cookiedata = kli6900.cloneObject(cookiestring);
            cookiestring = JSON.stringify(cookiedata);
        }
        if (config.nocookie === false) {
            if (typeof cookieparms === "undefined") {
                cookieparms = {
                    expires: 1000, // Tage
                    SameSite: "Strict"
                };
            }
            Cookies.set(cookiename, cookiestring, cookieparms);
            return true;
        } else {
            if (kli6900.isStorageAvailable) {
                localStorage.setItem(cookiename, cookiestring);
                return true;
            } else {
                return false;
            }
        }
    };


    /**
     * isStorageAvailable - localStorage (dft) und sessionStorage
     * @param {*} type
     * @returns true oder error mit code und name oder false
     */
    kli6900.isStorageAvailable = function (type) {
        let storage;
        if (typeof type === "undefined" || type === null || type.length === 0) {
            type = "localStorage";
        }
        try {
            storage = window[type];
            var x = '__storage_test__';
            storage.setItem(x, x);
            storage.removeItem(x);
            return true;
        } catch (e) {
            return e instanceof DOMException && (
                // everything except Firefox
                e.code === 22 ||
                // Firefox
                e.code === 1014 ||
                // test name field too, because code might not be present
                // everything except Firefox
                e.name === 'QuotaExceededError' ||
                // Firefox
                e.name === 'NS_ERROR_DOM_QUOTA_REACHED') &&
                // acknowledge QuotaExceededError only if there's something already stored
                (storage && storage.length !== 0);
        }
    };


    /**
     * deep copy für Objekte, Arrays etc.
     * https://www.codementor.io/avijitgupta/deep-copying-in-js-7x6q8vh5d
     */
    kli6900.cloneObject = function (o) {
        if (o === null) return null;
        var output, v, key;
        output = Array.isArray(o) ? [] : {};
        for (key in o) {
            if (key.startsWith("_")) {
                console.log("***cloneObject-1***:" + key);
                continue;
            }
            try {
                if (typeof o === "boolean") {
                    output[key] = o[key];
                } else if (typeof o === "string") {
                    output[key] = o[key];
                } else if (typeof o === "object") {
                    v = o[key];
                    output[key] = (typeof v === "object") ? kli6900.cloneObject(v) : v;
                } else if (o.hasOwnProperty(key)) {
                    v = o[key];
                    output[key] = (typeof v === "object") ? kli6900.cloneObject(v) : v;
                } else {
                    console.log("***cloneObject-2***:" + key);
                    console.log(JSON.stringify(o[key]));
                    //console.trace();
                    continue;
                }
            } catch (err) {
                console.log(err.stack);
                alert(err);
                alert(key + "=>" + typeof (o[key]));
                if (typeof (o[key]) !== "object") {
                    alert(key + "=>" + o[key] + " : " + typeof (o[key]));
                }

            }
        }
        return output;
    };



    /**
     * standardisierte Mimik zur Integration mit App, Browser und node.js
     */
    if (typeof module === 'object' && module.exports) {
        // Node.js
        module.exports = kli6900;
    } else if (typeof define === 'function' && define.amd) {
        // AMD / RequireJS
        define([], function () {
            return kli6900;
        });
    } else {
        // included directly via <script> tag
        root.kli6900 = kli6900;
    }
}());