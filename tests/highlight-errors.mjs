import test from "node:test";
import assert from "node:assert/strict";
import {libraryProblem} from "../src/features/highlights/credits.ts";

test("Identifica la consulta y el código sin mostrar detalles internos",()=>{
  assert.match(libraryProblem("los destacados",404,"PGRST205"),/destacados .*PGRST205/);
  assert.match(libraryProblem("las demos",403,"42501"),/demos .*Acceso denegado/);
  assert.match(libraryProblem("los vídeos",401,""),/iniciar sesión/);
  assert.doesNotMatch(libraryProblem("los vídeos",0,"datos internos"),/datos internos/);
});
