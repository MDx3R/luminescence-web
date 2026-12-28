import { describe, expect, it } from "vitest";

import { isApiSseEvent, readApiSseStream, type ApiSseEvent } from "./sse";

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

describe("isApiSseEvent", () => {
  it("проверяет все типы событий единого SSE-формата и отбрасывает невалидные объекты", () => {
    expect(
      isApiSseEvent({
        type: "start",
        message_id: "m-1",
        status: "streaming",
      })
    ).toBe(true);
    expect(
      isApiSseEvent({
        type: "step",
        message_id: "m-1",
        step: {
          step_type: "retrieval",
          label: "Поиск по источникам",
          detail: "Найдено фрагментов: 3",
          status: "done",
        },
      })
    ).toBe(true);
    expect(
      isApiSseEvent({
        type: "citations",
        message_id: "m-1",
        citations: [],
      })
    ).toBe(true);
    expect(
      isApiSseEvent({
        type: "delta",
        message_id: "m-1",
        content: "токен",
      })
    ).toBe(true);
    expect(
      isApiSseEvent({
        type: "done",
        message_id: "m-1",
        status: "completed",
        text: "Готово",
      })
    ).toBe(true);
    expect(
      isApiSseEvent({
        type: "error",
        message_id: "m-1",
        error: "Rate limit",
      })
    ).toBe(true);

    expect(isApiSseEvent({ type: "unknown" })).toBe(false);
    expect(isApiSseEvent(null)).toBe(false);
  });
});

describe("readApiSseStream", () => {
  it("собирает start/step/citations/delta/done из разрезанного UTF-8 потока", async () => {
    const events = [
      'data: {"type":"start","message_id":"msg-1","status":"streaming"}\n\n',
      'data: {"type":"step","message_id":"msg-1","step":{"step_type":"retrieval","label":"Поиск по источникам","detail":"Найдено фрагментов: 2","status":"done"}}\n\n',
      'data: {"type":"citations","message_id":"msg-1","citations":[{"index":1,"source_id":"s-1","source_name":"RAG.pdf","where_label":"с. 4"}]}\n\n',
      'data: {"type":"delta","message_id":"msg-1","content":"Привет, "}\n\n',
      'data: {"type":"delta","message_id":"msg-1","content":"мир [1]!"}\n\n',
      'data: {"type":"done","message_id":"msg-1","status":"completed","text":"Привет, мир [1]!","generation_info":{"model_id":"deepseek/deepseek-v4.1-flash","duration_ms":470}}\n\n',
    ].join("");

    const response = createChunkedResponse([
      events.slice(0, 50),
      events.slice(50, 210),
      events.slice(210, 390),
      events.slice(390),
    ]);

    const seen: ApiSseEvent[] = [];
    const text = await readApiSseStream(response, (event) => {
      seen.push(event);
    });

    expect(text).toBe("Привет, мир [1]!");
    expect(seen.map((item) => item.type)).toEqual([
      "start",
      "step",
      "citations",
      "delta",
      "delta",
      "done",
    ]);
  });

  it("корректно разбирает фреймы с разделителями CRLF (\\r\\n\\r\\n)", async () => {
    const response = createChunkedResponse([
      'data: {"type":"delta","content":"Раз "}\r\n\r\n',
      'data: {"type":"delta","content":"два"}\r\n\r\n',
      'data: {"type":"done","status":"completed"}\r\n\r\n',
    ]);

    const types: string[] = [];
    const text = await readApiSseStream(response, (event) => {
      types.push(event.type);
    });

    expect(text).toBe("Раз два");
    expect(types).toEqual(["delta", "delta", "done"]);
  });

  it("игнорирует невалидный JSON и комментарии SSE без падения", async () => {
    const response = createChunkedResponse([
      ": keep-alive\n\n",
      "data: {broken json}\n\n",
      'data: {"type":"delta","content":"OK"}\n\n',
    ]);

    const seen: ApiSseEvent[] = [];
    const text = await readApiSseStream(response, (event) => seen.push(event));

    expect(text).toBe("OK");
    expect(seen).toHaveLength(1);
  });
});
