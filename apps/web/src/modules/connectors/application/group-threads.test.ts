import { describe, it, expect } from "vitest";
import { groupThreads } from "@connectors/application/group-threads";
import type { InboxMsg } from "@connectors/application/useMailboxInbox.hook";

const msg = (o: Partial<InboxMsg>): InboxMsg => ({ uid: "", seen: true, flagged: false, from: "", subject: "", date: "", messageId: "", references: "", inReplyTo: "", ...o });

describe("groupThreads", () => {
  it("une la respuesta con el original por In-Reply-To (1 fila, root = más reciente)", () => {
    const reply = msg({ uid: "2", messageId: "<b@x>", inReplyTo: "<a@x>", subject: "Re: Hola" });
    const original = msg({ uid: "1", messageId: "<a@x>", subject: "Hola" });
    const t = groupThreads([reply, original]); // más reciente primero
    expect(t).toHaveLength(1);
    expect(t[0]!.count).toBe(2);
    expect(t[0]!.root.uid).toBe("2");
  });

  it("une por la cadena References (multi-nivel)", () => {
    const c = msg({ uid: "3", messageId: "<c@x>", references: "<a@x> <b@x>" });
    const b = msg({ uid: "2", messageId: "<b@x>", inReplyTo: "<a@x>" });
    const a = msg({ uid: "1", messageId: "<a@x>" });
    const t = groupThreads([c, b, a]);
    expect(t).toHaveLength(1);
    expect(t[0]!.count).toBe(3);
  });

  it("deja correos no relacionados en hilos separados", () => {
    const t = groupThreads([msg({ uid: "1", messageId: "<a@x>" }), msg({ uid: "2", messageId: "<b@x>" })]);
    expect(t).toHaveLength(2);
    expect(t.every((x) => x.count === 1)).toBe(true);
  });

  it("sin Message-ID cae en su propio hilo por uid", () => {
    const t = groupThreads([msg({ uid: "1" }), msg({ uid: "2" })]);
    expect(t).toHaveLength(2);
  });
});
