import { describe, expect, it } from "vitest";

import {
  isLuminaryStreamChunk,
  readLuminarySseStream,
  type LuminaryStreamChunk,
} from "./sse";

function createChunkedResponse(chunks: readonly string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const piece of chunks) {
        controller.enqueue(encoder.encode(piece));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { "Content-Type": "text/event-stream" },
  });
}

describe("isLuminaryStreamChunk", () => {
  it("проверяет валидный StreamingMessageResponse и отбрасывает некорректные объекты", () => {
    expect(
      isLuminaryStreamChunk({
        message_id: "m-1",
        state: "delta",
        content: "Привет",
        author: "assistant",
        status: "streaming",
      })
    ).toBe(true);

    expect(
      isLuminaryStreamChunk({
        message_id: "m-1",
        state: "unknown",
        content: "x",
        author: "assistant",
        status: "streaming",
      })
    ).toBe(false);

    expect(isLuminaryStreamChunk(null)).toBe(false);
  });
});

describe("readLuminarySseStream", () => {
  it("собирает delta-чанки, разрезанные по произвольным границам байтов, и передаёт все события", async () => {
    const startEvent =
      'data: {"message_id":"msg-1","state":"start","content":"","author":"assistant","status":"streaming"}\n\n';
    const delta1 =
      'data: {"message_id":"msg-1","state":"delta","content":"Привет, ","author":"assistant","status":"streaming"}\n\n';
    const delta2 =
      'data: {"message_id":"msg-1","state":"delta","content":"мир!","author":"assistant","status":"streaming"}\n\n';
    const endEvent =
      'data: {"message_id":"msg-1","state":"end","content":"","author":"assistant","status":"completed"}\n\n';

    const combined = `${startEvent}${delta1}${delta2}${endEvent}`;
    // Режем поток в середине JSON-объекта и разделителя \n\n.
    const response = createChunkedResponse([
      combined.slice(0, 40),
      combined.slice(40, 145),
      combined.slice(145, 250),
      combined.slice(250),
    ]);

    const seen: LuminaryStreamChunk[] = [];
    const accumulated = await readLuminarySseStream(response, (chunk) => {
      seen.push(chunk);
    });

    expect(accumulated).toBe("Привет, мир!");
    expect(seen.map((item) => item.state)).toEqual([
      "start",
      "delta",
      "delta",
      "end",
    ]);
    expect(seen[3]?.status).toBe("completed");
  });

  it("корректно разбирает фреймы с разделителями CRLF (\\r\\n\\r\\n)", async () => {
    const response = createChunkedResponse([
      'data: {"message_id":"m-crlf","state":"delta","content":"Раз ","author":"assistant","status":"streaming"}\r\n\r\n',
      'data: {"message_id":"m-crlf","state":"delta","content":"два","author":"assistant","status":"streaming"}\r\n\r\n',
      'data: {"message_id":"m-crlf","state":"end","content":"","author":"assistant","status":"completed"}\r\n\r\n',
    ]);

    const states: string[] = [];
    const text = await readLuminarySseStream(response, (chunk) => {
      states.push(chunk.state);
    });

    expect(text).toBe("Раз два");
    expect(states).toEqual(["delta", "delta", "end"]);
  });

  it("игнорирует невалидный JSON и комментарии SSE без падения", async () => {
    const response = createChunkedResponse([
      ": keep-alive\n\n",
      "data: {broken json}\n\n",
      'data: {"message_id":"m-2","state":"delta","content":"OK","author":"assistant","status":"streaming"}\n\n',
    ]);

    const seen: LuminaryStreamChunk[] = [];
    const text = await readLuminarySseStream(response, (chunk) =>
      seen.push(chunk)
    );

    expect(text).toBe("OK");
    expect(seen).toHaveLength(1);
  });
});
