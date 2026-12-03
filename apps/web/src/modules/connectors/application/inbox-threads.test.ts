import { describe, it, expect } from "vitest";
import { inboxThreads } from "@connectors/application/inbox-threads";
import type { InboxMsg } from "@connectors/application/useMailboxInbox.hook";

const msg = (o: Partial<InboxMsg>): InboxMsg => ({ uid: "", seen: true, flagged: false, from: "", subject: "", date: "", messageId: "", references: "", inReplyTo: "", ...o });

describe("inboxThreads", () => {
  it("fusiona mi respuesta enviada en el hilo recibido", () => {
    const recibido = msg({ uid: "1", messageId: "<a@x>", date: "Wed, 2 Dec 2026 10:00:00 -0400" });
    const miReply = msg({ uid: "9", messageId: "<b@x>", inReplyTo: "<a@x>", mine: true, folder: "Sent", date: "Wed, 2 Dec 2026 11:00:00 -0400" });
    const t = inboxThreads([recibido], [miReply]);
    expect(t).toHaveLength(1);
    expect(t[0]!.count).toBe(2);
    expect(t[0]!.root.uid).toBe("9"); // el más nuevo por fecha
  });

  it("descarta hilos solo-enviados (sin recibido)", () => {
    const soloMio = msg({ uid: "9", messageId: "<b@x>", mine: true, folder: "Sent", date: "Wed, 2 Dec 2026 11:00:00 -0400" });
    expect(inboxThreads([], [soloMio])).toHaveLength(0);
  });

  it("ordena el hilo por fecha, el recibido más nuevo manda si no hay enviado", () => {
    const viejo = msg({ uid: "1", messageId: "<a@x>", date: "Wed, 2 Dec 2026 09:00:00 -0400" });
    const nuevo = msg({ uid: "2", messageId: "<b@x>", inReplyTo: "<a@x>", date: "Wed, 2 Dec 2026 12:00:00 -0400" });
    const t = inboxThreads([viejo, nuevo], []);
    expect(t).toHaveLength(1);
    expect(t[0]!.root.uid).toBe("2");
  });
});
