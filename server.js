/*jshint laxbreak:true,evil:true, sub:true */
/*global module,process,require,define,root,global,self,this,console,alert */
/*global sysbase,__dirname,window */
"use strict";
console.log("START");
let express = require('express');
let fs = require("fs");
let path = require("path");
let bodyParser = require('body-parser');

let http = require("http");
let https = require("https");

let kli6190s = require("./kli6190s.js");

let httpsoptions = {};
if (fs.existsSync("C:/Tools/mkcert/example.com+5-key.pem")) {
    httpsoptions = {
        key: fs.readFileSync("C:/Tools/mkcert/example.com+5-key.pem", "utf8"),
        cert: fs.readFileSync("C:/Tools/mkcert/example.com+5.pem", "utf8")
        //ca: fs.readFileSync("C:\OpenSSL-Win64\bin\PEM\chain.pem", "utf8")
    };
}

let app = express();

//app.use(compression({
//    threshold: 64
//}));

app.use(express.json({
    limit: '50mb'
}));  // for JSON bodies

app.use(express.urlencoded({
    limit: '50mb', extended: true
})); // for forms

app.use(bodyParser.json({
    limit: '150mb',
    parameterLimit: 100000,
    extended: true
}));

app.use(bodyParser.urlencoded({
    limit: '150mb',
    extended: true,
    parameterLimit: 100000
}));


let sqlite3 = require('sqlite3');
let db = null;
let dbdir = path.join(__dirname, '..', '..', 'projekte', 're-klima');
if (!fs.existsSync(dbdir)) {
    fs.mkdirSync(dbdir, { recursive: true });
}
let dbfilename = path.join(dbdir, 'klidata.db3');
db = new sqlite3.Database(dbfilename);

console.log(dbfilename);

(async function () {
    let dbpath = null;
    dbpath = path.join("E:", "Projekte");
    if (!fs.existsSync(dbpath)) {
        fs.mkdirSync(dbpath);
    }
    dbpath = path.join(dbpath, "klimastatistik");
    if (!fs.existsSync(dbpath)) {
        fs.mkdirSync(dbpath);
    }
    dbpath = path.join(dbpath, "statdb.db3");
    let astatement = "ATTACH DATABASE '" + dbpath + "' AS statdb";
    let ret = await new Promise(function (resolve, reject) {
        db.run(astatement, err => {
            if (err && !err.message.includes('already attached')) {
                throw err;
            } else {
                console.log(dbpath + " ATTACH AS statdb");
            }
            resolve();
        });
    });

    let ret00 = await new Promise(async function (resolve, reject) {
        let indrnd = "T" + 100;
        let createInd = "CREATE INDEX IF NOT EXISTS ";
        createInd += " statdb.ind" + indrnd + "_" + "KLIGEONAMES";
        createInd += " ON KLIGEONAMES (";
        createInd += " latitude DESC, longitude";
        createInd += ")";
        db.run(createInd, function (err) {
            console.log("createInd:", createInd, err);
            resolve({ err });
        });
    });

    let ret00A = await new Promise(async function (resolve, reject) {
        let indrnd = "T" + 101;
        let createInd = "CREATE INDEX IF NOT EXISTS ";
        createInd += " statdb.ind" + indrnd + "_" + "KLIGEONAMES";
        createInd += " ON KLIGEONAMES (";
        createInd += " latitude, longitude";
        createInd += ")";
        db.run(createInd, function (err) {
            console.log("createInd:", createInd, err);
            resolve({ err });
        });
    });

    let ret01 = await new Promise(async function (resolve, reject) {
        db.all("PRAGMA index_list('KLIGEONAMES')", function (err, indexlist) {
            resolve({ err, indexlist });
        });
    });
    let ret02 = await new Promise(async function (resolve, reject) {
        if (typeof ret01.indexlist === "object") {
            let ind = -1;
            let indexcontrol = {};
            let tobedeleted = [];
            for (let index of ret01.indexlist) {
                ind++;
                console.log(ind, index.name);
                let indexname = index.name;
                let ret03 = await new Promise(async function (resolve, reject) {
                    db.all("PRAGMA index_info('" + indexname + "')", function (err, indexfields) {
                        let fieldscontrol = "";
                        let fieldsarray = [];
                        for (let field of indexfields) {
                            console.log("index_info " + indexname + ":" + JSON.stringify(field) + " " + err);
                            fieldsarray.push(JSON.stringify(field));
                        }
                        let fieldskey = fieldsarray.join("|");
                        if (typeof indexcontrol[fieldskey] === "undefined") {
                            indexcontrol[fieldskey] = indexname;
                            console.log("NEW:", indexname, fieldskey);
                        } else {
                            tobedeleted.push(indexname);
                            console.log("DEL:", indexname, fieldskey);
                        }
                        resolve();
                    });
                });
            }
            console.log(tobedeleted);
        }
    });

    /*
    indFields ist ein String, kommasepariert, <fieldname> und "ASC" or "DESC"
    let indrnd = "T" + Math.floor(Math.random() * 100000) + 1;
    let createInd = "CREATE INDEX IF NOT EXISTS ";
    createInd += " ind" + indrnd + "_" + ret.sorparms.table;
    createInd += " ON " + ret.sorparms.table + "(";
    createInd += indFields;
    createInd += ")";
    db.run(createInd, function (err) {
        perftimer.sor.CREATEIND = new Date() - perftimer.sor.start;
        perftimer.sor.start = new Date();
        callback210a(null, res, ret);
        return;
    });
    */

    //console.log("index_list KLIGEONAMES:" + JSON.stringify(indexlist) + " " + err);
    // array mit Elementen: name ='ind1000KLIGEONAMES'; origin ='c';partial =0;seq =0;unique =0;
    /*
    if (typeof indexlist === "object") {
        let ind = -1;
        for (let index of indexlist) {
            ind++;
            console.log(ind, index.name);
            let indexname = indexlist.name;
            db.all("PRAGMA index_info('" + indexname + "')", function (err, indexfields) {
                for (let field of indexfields) {
                    console.log("index_info " + indexname + ":" + JSON.stringify(indexfields) + " " + err);
                }
            });
        }
    }
    */

    /*
    let indexName = "indT505491_KLICOUNTRYCODES_fips";
    let columnName = "fips";
    let exists = indexlist.some(idx => idx.name === indexName);
    if (exists) {
        console.log(`Index ${indexName} existiert bereits.`);
    } else {
        // Schritt 2: Index anlegen
        const sql = `CREATE INDEX ${indexName} ON ${tableName}(${columnName})`;
        db.run(sql, (err) => {
            if (err) {
                console.error("Fehler beim Erstellen des Index:", err.message);
            } else {
                console.log(`Index ${indexName} wurde erstellt.`);
            }
        });
    }
    */

})().catch(console.error);

/*
// ATTACH der Statistikdatenbank für komfortablen JOIN
let ret = await new Promise(function (resolve, reject) {
    let dbpath = null;
    dbpath = path.join("E:", "Projekte");
    if (!fs.existsSync(dbpath)) {
        fs.mkdirSync(dbpath);
    }
    dbpath = path.join(dbpath, "klimastatistik");
    if (!fs.existsSync(dbpath)) {
        fs.mkdirSync(dbpath);
    }
    dbpath = path.join(dbpath, "statdb.db3");
    let astatement = "ATTACH DATABASE '" + dbpath + "' AS statdb";
    db.run(astatement, err => {
        if (err && !err.message.includes('already attached')) {
            throw err;
        } else {
            console.log(dbpath + " ATTACH AS statdb");
        }
        resolve();
    });
});
*/

app.use(function (req, res, next) {
    let ip = req.ip;
    if (ip.startsWith("::ffff:")) {
        ip = ip.substring(7);
    }
    console.log("REQUEST: " + ip + " => " + req.protocol + "://" + req.headers.host + " path: " + req.path);

    if (req.path.startsWith("/images")) {
        let imagefilename = path.basename(req.path);
        let imagepath = path.join(__dirname, "public", "css", "images", imagefilename);
        console.log("1-" + imagepath);
        res.sendFile(path.resolve(imagepath));
        return;
    }
    if (req.path.startsWith("/node_modules")) {
        console.log("1-" + path.resolve(__dirname + req.path));
        res.sendFile(path.resolve(__dirname + req.path));
        return;
    }
    next();
});

app.get("/", function (req, res) {
    let startpage = "start.html";
    res.sendFile(startpage, { root: "public" });
});

app.use(express.static(path.join(__dirname, 'public')));

app.get("/ping", (req, res) => {
    res.sendStatus(204);
});

// registrierung der express-Event-Handler - module - command Mimik
app.post('/checkNaturalTiles', async function (req, res) {
    let ret = await kli6190s.createImageTiles();
    let smsg = JSON.stringify(ret);
    res.writeHead(200, {
        'Content-Type': 'application/text',
        "Access-Control-Allow-Origin": "*"
    });
    res.end(smsg);
    return;
});
/**
 * getallrecordsx - eingeschränkt generischer SQL-SELECT mit POST
 * sel: SELECT, skip, limit
 * deprecated: projection, sort, table, firma
 */
app.post('/getallrecordsx', async function (req, res) {
    let timeout = 10 * 60 * 1000; // hier: gesetzter Default
    if (req.body && typeof req.body.timeout !== "undefined" && req.body.timeout.length > 0) {
        timeout = req.body.timeout;
        req.setTimeout(parseInt(timeout));
    }

    let reqparm = {};
    if (req.body.sel !== "undefined") {
        reqparm.sel = req.body.sel;
    }
    if (req.body.skip !== "undefined") {
        reqparm.skip = req.body.skip;
    }
    if (req.body.limit !== "undefined") {
        reqparm.limit = req.body.limit;
    }
    let sql = reqparm.sel;
    // var rootdir = path.dirname(require.main.filename);
    let startTime = new Date();
    let ret = await new Promise(function (resolve, reject) {
        db.all(sql, function (err, records) {
            if (err) {
                console.log(err.stack);
                resolve({
                    error: true,
                    message: err.message,
                    records: null
                });
            } else {
                resolve({
                    error: false,
                    message: "read",
                    records: records
                });
            }
        });
    });
    let smsg = JSON.stringify(ret);
    res.writeHead(200, {
        'Content-Type': 'application/text',
        "Access-Control-Allow-Origin": "*"
    });
    res.end(smsg);
    return;
});

app.get('/getsourceanalysis', async function (req, res) {

    var timeout = 10 * 60 * 1000; // hier: gesetzter Default
    if (req.query && typeof req.query.timeout !== "undefined" && req.query.timeout.length > 0) {
        timeout = req.query.timeout;
        req.setTimeout(parseInt(timeout));
    }
    // var rootdir = path.dirname(require.main.filename);
    let doc1000 = require("./doc1000.js");
    let result = await doc1000.getsourceanalysis(req, null, res);  //, function (res, ret) {
    // in ret liegen error, message und record
    var smsg = JSON.stringify(result.ret);
    res.writeHead(200, {
        'Content-Type': 'application/text',
        "Access-Control-Allow-Origin": "*"
    });
    res.end(smsg);
    return;
});

let httpsServer;
async function startServer() {
    await kli6190s.prepareDB(db);

    if (Object.keys(httpsoptions).length > 0) {
        http.createServer(app).listen(3034);
        console.log("http an 3034 gestartet");
        httpsServer = https.createServer(httpsoptions, app).listen(3035);
        console.log("https an 3035 gestartet");
    } else {
        httpsServer = app.listen(3000, function () {
            console.log('Example app listening on port: 3000');
        });
    }
}
startServer();