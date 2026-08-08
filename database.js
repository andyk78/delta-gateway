const storage =
    require("./services/storage");


const database =
    storage.load();


module.exports =
    database;