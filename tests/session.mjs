import test from "node:test";
import assert from "node:assert/strict";
import { endSession, sessionAction } from "../src/features/session/session.ts";

test("Cerrar sesión solo se aplica a la sesión actual",async () => {
  let options;
  const ok = await endSession(async input => { options=input; return {error:null}; });
  assert.deepEqual(options,{scope:"local"});
  assert.equal(ok,true);
});
test("Un error de Supabase o de red no confirma el cierre",async () => {
  assert.equal(await endSession(async () => ({error:new Error()})),false);
  assert.equal(await endSession(async () => { throw new Error(); }),false);
});
test("Volver al acceso al cerrar sesión o al iniciar sin cuenta",() => {
  assert.equal(sessionAction("SIGNED_OUT","fan"),"login");
  assert.equal(sessionAction("INITIAL_SESSION","pro"),"login");
});
test("Cambiar de cuenta renueva la vista y renovar el token propio la conserva",() => {
  assert.equal(sessionAction("SIGNED_IN","fan","pro"),"reload");
  assert.equal(sessionAction("INITIAL_SESSION","pro","pro"),"stay");
  assert.equal(sessionAction("TOKEN_REFRESHED","fan","fan"),"stay");
});
