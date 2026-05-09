import { describe, it, expect } from 'vitest';
import { parseSSEStream } from '../src/fetcher';

function createStream(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
}

describe('parseSSEStream', () => {
  it('should parse a single SSE event', async () => {
    const stream = createStream(
      'id:1\nevent:result\ndata:{"output":{"text":"hello"}}\n\n'
    );

    const events: any[] = [];
    for await (const event of parseSSEStream(stream)) {
      events.push(event);
    }

    expect(events).toHaveLength(1);
    expect(events[0].id).toBe('1');
    expect(events[0].event).toBe('result');
    expect(events[0].data).toBe('{"output":{"text":"hello"}}');
  });

  it('should parse multiple SSE events', async () => {
    const stream = createStream(
      'id:1\nevent:result\ndata:{"text":"hello"}\n\n' +
      'id:2\nevent:result\ndata:{"text":"world"}\n\n'
    );

    const events: any[] = [];
    for await (const event of parseSSEStream(stream)) {
      events.push(event);
    }

    expect(events).toHaveLength(2);
    expect(events[0].id).toBe('1');
    expect(events[1].id).toBe('2');
  });

  it('should skip comment lines', async () => {
    const stream = createStream(
      'id:1\n:HTTP_STATUS/200\nevent:result\ndata:{"text":"hello"}\n\n'
    );

    const events: any[] = [];
    for await (const event of parseSSEStream(stream)) {
      events.push(event);
    }

    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('{"text":"hello"}');
  });

  it('should flush remaining data on stream end', async () => {
    const stream = createStream(
      'id:1\nevent:result\ndata:{"text":"hello"}\n\n'
    );

    const events: any[] = [];
    for await (const event of parseSSEStream(stream)) {
      events.push(event);
    }

    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('{"text":"hello"}');
  });

  it('should handle empty stream', async () => {
    const stream = createStream('');

    const events: any[] = [];
    for await (const event of parseSSEStream(stream)) {
      events.push(event);
    }

    expect(events).toHaveLength(0);
  });
});
