import test from "node:test";
import assert from "node:assert/strict";
import {draftFormat,draftPath,matchesDraft} from "../src/features/community/draft.ts";
test("Participación · formatos y límites independientes",()=>{
 assert.equal(draftFormat("audio/mpeg").limit,3145728);
 assert.equal(draftFormat("video/mp4").limit,20971520);
 assert.equal(draftFormat("audio/wav"),null);
});
test("Participación · separar cuentas y revisiones sin usar el nombre original",()=>{
 const a={revision:"one",kind:"audio"};
 assert.equal(draftPath("fan",a),"fan/el-quinto-eco/one.mp3");
 assert.notEqual(draftPath("fan",a),draftPath("pro",a));
 assert.notEqual(draftPath("fan",a),draftPath("fan",{...a,revision:"two"}));
});
test("Participación · no sobrescribir ni borrar una versión posterior",()=>{
 const current={revision:"latest"};
 assert.ok(matchesDraft("new",null));
 assert.ok(matchesDraft("latest",current));
 for(const rev of [null,"old","new"]) assert.ok(!matchesDraft(rev,current));
 assert.ok(!matchesDraft("old",null));
});
