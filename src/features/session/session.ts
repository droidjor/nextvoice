export function sessionAction(event:string, viewer:string, account?:string) {
  if (event === "SIGNED_OUT" || (event === "INITIAL_SESSION" && !account)) return "login";
  if (account && account !== viewer) return "reload";
  return "stay";
}

export async function endSession(signOut:(options:{scope:"local"}) => Promise<{error:unknown}>) {
  try {
    const { error } = await signOut({scope:"local"});
    return error === null;
  } catch {
    return false;
  }
}
