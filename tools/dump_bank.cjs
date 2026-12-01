"use strict";
// Prints the seed-0 question bank as JSON for the slide matcher.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const dist=path.resolve(process.argv[2]||path.join(__dirname,"..","dist"));
const context=vm.createContext({});
for(const file of ["difficulty.js","concepts.js","application.js","engine.js"])vm.runInContext(fs.readFileSync(path.join(dist,file),"utf8"),context);
const bank=vm.runInContext("SR",context).bank(0);
process.stdout.write(JSON.stringify(bank.map(({id,skill,prompt,answer,explanation,source})=>({id,skill,prompt,answer,explanation,source})),null,1));
