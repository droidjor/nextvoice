type ReplyKey = Pick<KeyboardEvent, "key" | "shiftKey" | "ctrlKey" | "altKey" |
  "metaKey" | "repeat" | "isComposing" | "keyCode" | "defaultPrevented">;

export function replyKey(event: ReplyKey, desktop: boolean, enabled: boolean) {
  if (!desktop || event.key !== "Enter" || event.defaultPrevented ||
      event.isComposing || event.keyCode === 229 ||
      event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return "native";
  return enabled && !event.repeat ? "send" : "ignore";
}
